"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F45."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f45_routes import (
    build_f45_runtime,
    register_r17_f45_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f45-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/deterministic-seed-dag-hash-lock"
SHORT_PREFIX = "/api/v2/r17/deterministic-dag-lock"
CREATE_PAYLOAD = {
    "lock_name": "lookdev-v1",
    "seed": 42,
    "oci_image_digest": "sha256:bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    "graph_nodes": ["n1", "n2"],
    "graph_edges": [["n1", "n2"]],
    "ssim_target": 0.999,
}
PATCH_PAYLOAD = {"expected_version": 1, "ssim_target": 1.0}


@pytest.mark.asyncio
async def test_f45_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f45_runtime(db_path=tmp_path / "f45_api.db", env=env)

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
    register_r17_f45_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f45")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F45" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f45",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f45",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f45",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f45",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F45"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1
        assert created_data["status"] == "planned"
        assert not created_data["payload"]["replay_verified"]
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
                "Idempotency-Key": "idem-create-f45",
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
        assert (await verified.json())["lock_signature_valid"]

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
            patched_data["payload"]["lock_digest_sha256"]
            != created_data["payload"]["lock_digest_sha256"]
        )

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
async def test_f45_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f45_runtime(db_path=tmp_path / "f45_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f45_routes(app, runtime)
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


def test_f45_exact_seed_pins_tenant_and_artifact_bytes(tmp_path):
    from copy import deepcopy
    from io import BytesIO
    import hashlib
    from core.deterministic_dag_lock.deterministic_seed_dag_hash_lock_adapter import (
        verify_artifact_streams,
    )
    from core.deterministic_dag_lock.deterministic_seed_dag_hash_lock_schema import (
        DeterministicDagLockCreateRequest,
    )

    calls = []
    runtime = build_f45_runtime(
        db_path=tmp_path / "lock.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=lambda x: calls.append(x) or {"status": "verified"},
    )
    svc = runtime.service
    fixture = b"synthetic saved frame"
    outputs = {"frame.png": hashlib.sha256(fixture).hexdigest()}
    body = {
        **CREATE_PAYLOAD,
        "seed": str(2**64 - 1),
        "graph_content_sha256": "a" * 64,
        "expected_artifacts": outputs,
        "model_digests": {"model": "c" * 64},
    }
    rec, _ = svc.create_or_replay(
        tenant_id="tenant-a",
        actor_id="actor-a",
        idempotency_key="lock",
        raw_payload=body,
    )
    payload = rec["payload"]
    assert payload["seed"] == str(2**64 - 1)
    assert svc.adapter.verify_lock(payload, "tenant-a") and not svc.adapter.verify_lock(
        payload, "tenant-b"
    )
    modified = deepcopy(payload)
    modified["model_digests"]["model"] = "d" * 64
    assert not svc.adapter.verify_lock(modified, "tenant-a")
    assert verify_artifact_streams(outputs, {"frame.png": BytesIO(fixture)})
    assert not verify_artifact_streams(outputs, {"frame.png": BytesIO(fixture + b"x")})
    assert not verify_artifact_streams(outputs, {})
    for changes in [
        {"seed": 2**64},
        {"seed": True},
        {"seed": 3.0},
        {"oci_image_digest": "sha256:short"},
        {"graph_nodes": ["n1", "n1"]},
        {"cuda_algo_flags": ["CUDNN_DETERMINISTIC=0"]},
        {"expected_artifacts": {"../bad": "a" * 64}},
    ]:
        with pytest.raises(ValueError):
            svc.adapter.evaluate_lock(
                tenant_id="tenant-a",
                req=DeterministicDagLockCreateRequest.model_validate(
                    {**body, **changes}
                ),
            )
    assert not calls


def test_f45_legacy_lock_not_verified(tmp_path):
    runtime = build_f45_runtime(
        db_path=tmp_path / "old.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    svc = runtime.service
    rec, _ = svc.repo.create_idempotent(
        tenant_id="tenant-a",
        actor_id="actor-a",
        idempotency_key="old",
        request_fingerprint="old",
        status="verified",
        payload={"status": "verified"},
        event_type="legacy",
    )
    assert (
        svc.get(tenant_id="tenant-a", resource_id=rec.id)["status"]
        == "legacy_unverified"
    )
    assert not svc.verify(tenant_id="tenant-a", resource_id=rec.id)["valid"]
