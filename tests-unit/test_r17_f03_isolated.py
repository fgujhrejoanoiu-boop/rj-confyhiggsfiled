"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F03."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f03_routes import (
    build_f03_runtime,
    register_r17_f03_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f03-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/fp8-nf4-tensorrt-dynamic-compile"
SHORT_PREFIX = "/api/v2/r17/fp8-compile"
CREATE_PAYLOAD = {
    "schema_version": "contracts.diffusion.graph.v1",
    "model_id": "flux-dev-fp8",
    "precision": "fp8_e4m3fn",
    "engine_target": "tensorrt",
    "vector_clock": {"pod-1": 1},
    "delta_ops": [{"key": "cfg", "value": 3.5}],
    "max_batch_size": 4,
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "compacted"}


@pytest.mark.asyncio
async def test_f03_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f03_runtime(db_path=tmp_path / "f03_api.db", env=env)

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
    register_r17_f03_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f03")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F03" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f03",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f03",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f03",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f03",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F03"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f03",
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
        assert (await patched.json())["version"] == 2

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
async def test_f03_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f03_runtime(db_path=tmp_path / "f03_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f03_routes(app, runtime)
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


@pytest.mark.parametrize("mode", ["metadata", "conflict", "malformed", "timeout"])
def test_f03_compile_retry_preserves_reconciled_snapshot(mode):
    from core.fp8_nf4 import FP8DynamicCompileAdapter

    args = {
        "tenant_id": "tenant-a",
        "model_id": "example",
        "precision": "fp8_e4m3fn",
        "engine_target": "tensorrt",
        "max_batch_size": 2,
        "base_clock": {"a": 1},
        "incoming_clock": {"a": 2},
        "existing_ops": [],
        "incoming_ops": [{"key": "cfg", "value": {"scale": 3}}],
    }
    baseline, _, _ = FP8DynamicCompileAdapter().compile_and_reconcile(**args)
    seen = []

    def pool(request):
        seen.append(request["delta_ops"][0]["value"]["scale"])
        request["delta_ops"][0]["value"]["scale"] = 99
        request["vector_clock"]["a"] = 99
        if mode == "timeout":
            raise TimeoutError
        if mode == "malformed":
            return None
        if mode == "conflict":
            return {"compacted_state": {"cfg": {"scale": 99}}}
        return {"compile_job": "test-job"}

    result, degraded, error = FP8DynamicCompileAdapter(
        pool_fn=pool
    ).compile_and_reconcile(**args)
    assert args["incoming_ops"][0]["value"]["scale"] == 3
    assert seen and all(scale == 3 for scale in seen)
    if mode == "metadata":
        assert seen == [3] and not degraded and error is None
        assert result == {
            **baseline,
            "compile_job": "test-job",
            "execution_mode": "primary_pool",
        }
    else:
        assert degraded and error["code"] == "OWN12_PROVIDER_UNAVAILABLE"
        assert result == {
            **baseline,
            "execution_mode": "deterministic_offline_fallback",
        }


def test_f03_stale_patch_does_not_dispatch_compile(tmp_path):
    from core.r17_platform.db import ConflictError

    calls = []
    runtime = build_f03_runtime(
        db_path=tmp_path / "stale.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=lambda payload: calls.append(payload) or {},
    )
    service = runtime.service
    record, _ = service.create_or_replay("tenant-a", "actor-a", "new", CREATE_PAYLOAD)
    service.update_optimistic("tenant-a", "actor-a", record["id"], PATCH_PAYLOAD)
    assert len(calls) == 2
    with pytest.raises(ConflictError):
        service.update_optimistic("tenant-a", "actor-a", record["id"], PATCH_PAYLOAD)
    assert len(calls) == 2


def test_f03_verify_detects_tampered_snapshot_projection(tmp_path):
    from dataclasses import replace

    runtime = build_f03_runtime(
        db_path=tmp_path / "verify.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    service = runtime.service
    record, _ = service.create_or_replay("tenant-a", "actor-a", "new", CREATE_PAYLOAD)
    assert service.verify("tenant-a", record["id"])["valid"]
    original = service.repo.get_by_id(tenant_id="tenant-a", resource_id=record["id"])
    for key, value in [
        ("compacted_state", {"cfg": 999}),
        ("kernel_profile", {}),
        ("tombstones", ["cfg"]),
    ]:
        service.repo.get_by_id = lambda **kwargs: replace(
            original, payload={**original.payload, key: value}
        )
        assert not service.verify("tenant-a", record["id"])["valid"]
