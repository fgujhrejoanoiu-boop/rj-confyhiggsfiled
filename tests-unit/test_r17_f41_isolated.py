"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F41."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f41_routes import (
    build_f41_runtime,
    register_r17_f41_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f41-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/tensorrt-fp8-auto-graph-compiler"
SHORT_PREFIX = "/api/v2/r17/auto-graph-compiler"
CREATE_PAYLOAD = {
    "model_key": "flux-dev",
    "precision_mode": "fp8",
    "profile_bucket": "1024x1024",
    "target_gpu": "H100",
    "enable_cuda_graphs": True,
}
PATCH_PAYLOAD = {"expected_version": 1, "precision_mode": "fp16"}


@pytest.mark.asyncio
async def test_f41_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f41_runtime(db_path=tmp_path / "f41_api.db", env=env)

    token_a, _ = runtime.auth_store.issue_api_key(
        tenant_id="tenant-a", actor_id="actor-a", roles=["operator"]
    )
    token_b, _ = runtime.auth_store.issue_api_key(
        tenant_id="tenant-b", actor_id="actor-b", roles=["operator"]
    )
    token_ro, _ = runtime.auth_store.issue_api_key(
        tenant_id="tenant-a", actor_id="viewer-a", roles=["viewer"]
    )

    app = web.Application()
    register_r17_f41_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f41")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F41" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f41",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f41",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f41",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f41",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F41"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1
        assert created_data["status"] == "planned"
        assert created_data["payload"]["compilation_verified"] is False
        rejected = await client.patch(
            f"{SHORT_PREFIX}/{rid}",
            json={"expected_version": 1, "status": "verified"},
            headers={"X-API-Key": token_a},
        )
        assert rejected.status == 400

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f41",
            },
        )
        assert replayed.status == 200
        replayed_data = await replayed.json()
        assert replayed_data["id"] == rid
        assert replayed_data["idempotent_replay"] is True

        listed = await client.get(SHORT_PREFIX, headers={"X-API-Key": token_a})
        assert listed.status == 200
        assert any(item["id"] == rid for item in (await listed.json())["items"])

        fetched = await client.get(
            f"{SHORT_PREFIX}/{rid}", headers={"X-API-Key": token_a}
        )
        assert fetched.status == 200

        idor = await client.get(
            f"{ROADMAP_PREFIX}/{rid}", headers={"X-API-Key": token_b}
        )
        assert idor.status == 404

        healthz = await client.get(
            f"{SHORT_PREFIX}/healthz", headers={"X-API-Key": token_a}
        )
        assert healthz.status == 200

        verified = await client.post(
            f"{SHORT_PREFIX}/{rid}/verify", headers={"X-API-Key": token_a}
        )
        assert verified.status == 200
        assert (await verified.json())["profile_signature_valid"] is True

        sse = await client.get(
            f"{ROADMAP_PREFIX}/{rid}/stream", headers={"X-API-Key": token_a}
        )
        assert sse.status == 200
        assert "text/event-stream" in sse.headers.get("Content-Type", "")
        assert "com.atelier.r17." in await sse.text()

        patched = await client.patch(
            f"{ROADMAP_PREFIX}/{rid}",
            json=PATCH_PAYLOAD,
            headers={"X-API-Key": token_a},
        )
        assert patched.status == 200
        patched_data = await patched.json()
        assert patched_data["version"] == 2
        assert (
            patched_data["payload"]["plan_sha256"]
            != created_data["payload"]["plan_sha256"]
        )
        assert patched_data["payload"]["precision_mode"] == "fp16"

        stale = await client.patch(
            f"{ROADMAP_PREFIX}/{rid}",
            json=PATCH_PAYLOAD,
            headers={"X-API-Key": token_a},
        )
        assert stale.status == 409

        deleted = await client.delete(
            f"{ROADMAP_PREFIX}/{rid}", headers={"X-API-Key": token_a}
        )
        assert deleted.status == 200

        gone = await client.get(
            f"{ROADMAP_PREFIX}/{rid}", headers={"X-API-Key": token_a}
        )
        assert gone.status == 404


@pytest.mark.asyncio
async def test_f41_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f41_runtime(db_path=tmp_path / "f41_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f41_routes(app, runtime)
    rl_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        first = await client.post(
            SHORT_PREFIX,
            json=rl_body,
            headers={
                "Authorization": f"Bearer {session_token}",
                "Idempotency-Key": "rl-1",
            },
        )
        assert first.status == 201
        second = await client.post(
            SHORT_PREFIX,
            json=rl_body,
            headers={
                "Authorization": f"Bearer {session_token}",
                "Idempotency-Key": "rl-2",
            },
        )
        assert second.status == 429
        assert second.headers.get("Cache-Control") == "no-store"


def test_f41_dynamic_profile_is_bounded_and_signed(tmp_path):
    from copy import deepcopy
    from core.auto_graph_compiler.tensorrt_fp8_auto_graph_compiler_schema import (
        AutoGraphCompileCreateRequest,
    )

    calls = []
    runtime = build_f41_runtime(
        db_path=tmp_path / "profile.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=lambda spec: calls.append(spec) or {"compiled": True},
    )
    svc = runtime.service
    body = {
        **CREATE_PAYLOAD,
        "min_profile_bucket": "512x512",
        "max_profile_bucket": "2048x1536",
    }
    record, _ = svc.create_or_replay(
        tenant_id="tenant-a",
        actor_id="actor-a",
        idempotency_key="draft",
        raw_payload=body,
    )
    payload = record["payload"]
    assert payload["shape_profile"] == {
        "min": [512, 512],
        "opt": [1024, 1024],
        "max": [2048, 1536],
    }
    assert (
        not payload["compilation_verified"] and payload["estimated_speedup_x"] is None
    )
    assert svc.adapter.verify_profile(payload, "tenant-a")
    assert not svc.adapter.verify_profile(payload, "tenant-b")
    mutated = deepcopy(payload)
    mutated["shape_profile"]["max"][0] = 4096
    assert not svc.adapter.verify_profile(mutated, "tenant-a")
    for changes in [
        {"min_profile_bucket": "2048x512"},
        {"max_profile_bucket": "1024x512"},
        {"profile_bucket": "1024x０１２４"},
        {"min_profile_bucket": "63x64"},
    ]:
        with pytest.raises(ValueError):
            svc.adapter.compile_engine(
                tenant_id="tenant-a",
                req=AutoGraphCompileCreateRequest.model_validate({**body, **changes}),
            )
    assert not calls


def test_f41_legacy_claim_not_proven(tmp_path):
    runtime = build_f41_runtime(
        db_path=tmp_path / "legacy.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    svc = runtime.service
    rec, _ = svc.repo.create_idempotent(
        tenant_id="tenant-a",
        actor_id="actor-a",
        idempotency_key="legacy",
        request_fingerprint="legacy",
        status="compiled",
        payload={"status": "compiled", "estimated_speedup_x": 2.4},
        event_type="legacy",
    )
    assert (
        svc.get(tenant_id="tenant-a", resource_id=rec.id)["status"]
        == "legacy_unverified"
    )
    assert not svc.verify(tenant_id="tenant-a", resource_id=rec.id)["valid"]
