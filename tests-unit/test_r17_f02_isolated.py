"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F02."""

from __future__ import annotations

import sys

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f02_routes import (
    build_f02_runtime,
    register_r17_f02_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f02-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/headless-serverless-gpu-worker-api"
SHORT_PREFIX = "/api/v2/r17/workers"
CREATE_PAYLOAD = {
    "schema_version": "contracts.diffusion.graph.v1",
    "lockfile_digest": "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
    "gpu_class": "a100_80gb",
    "max_concurrency": 4,
    "backpressure_watermark": 0.8,
    "inputs": {"frames": 24},
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "queued", "max_concurrency": 8}


@pytest.mark.asyncio
async def test_f02_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f02_runtime(db_path=tmp_path / "f02_api.db", env=env)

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
    register_r17_f02_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f02")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F02" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f02",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f02",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f02",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f02",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F02"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1
        assert not created_data["payload"]["zero_copy_stream_ready"]
        assert not created_data["payload"]["execution_verified"]
        rejected = await client.patch(
            f"{SHORT_PREFIX}/{rid}",
            json={"expected_version": 1, "status": "completed"},
            headers={"X-API-Key": token_a},
        )
        assert rejected.status == 400

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f02",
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
        assert (await verified.json())["plan_signature_valid"] is True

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
        assert patched_data["payload"]["effective_batch_window"] == 6
        assert (
            patched_data["payload"]["plan_signature"]
            != created_data["payload"]["plan_signature"]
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
async def test_f02_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f02_runtime(db_path=tmp_path / "f02_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f02_routes(app, runtime)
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


@pytest.mark.parametrize("mode", ["metadata", "conflict", "malformed"])
def test_f02_worker_result_preserves_backpressure_plan(mode):
    from core.headless import HeadlessWorkerAdapter, HeadlessWorkerCreateRequest

    req = HeadlessWorkerCreateRequest.model_validate(CREATE_PAYLOAD)
    baseline, _, _ = HeadlessWorkerAdapter().dispatch_worker_job(
        tenant_id="tenant-a", req=req
    )
    seen = []

    def pool(plan):
        seen.append(plan["effective_batch_window"])
        plan["effective_batch_window"] = 99
        if mode == "malformed":
            return None
        if mode == "conflict":
            return {"effective_batch_window": 99}
        return {"worker_job": "test-job"}

    result, degraded, error = HeadlessWorkerAdapter(pool_fn=pool).dispatch_worker_job(
        tenant_id="tenant-a", req=req
    )
    assert all(window == 3 for window in seen)
    if mode == "metadata":
        assert seen == [3] and not degraded and error is None
        assert result == {
            **baseline,
            "worker_job": "test-job",
            "execution_mode": "serverless_gpu_pool",
        }
    else:
        assert seen and degraded and error["code"] == "OWN12_PROVIDER_UNAVAILABLE"
        assert result == baseline


def test_f02_reserve_before_dispatch_and_tenant_cache_binding(tmp_path):
    from core.r17_platform.db import ConflictError

    calls = []

    def pool(plan):
        calls.append(plan)
        assert runtime.service.repo.list_for_tenant(tenant_id=plan["tenant_id"])
        return {"worker_job": "fixture"}

    runtime = build_f02_runtime(
        db_path=tmp_path / "reserve.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=pool,
    )
    svc = runtime.service

    def create(tenant, body):
        return svc.create_or_replay(
            tenant_id=tenant, actor_id="actor", idempotency_key="same", raw_payload=body
        )

    a, _ = create("tenant-a", CREATE_PAYLOAD)
    replay, is_replay = create("tenant-a", CREATE_PAYLOAD)
    assert is_replay and replay["id"] == a["id"] and len(calls) == 1
    with pytest.raises(ConflictError):
        create("tenant-a", {**CREATE_PAYLOAD, "max_concurrency": 16})
    b, _ = create("tenant-b", CREATE_PAYLOAD)
    assert (
        b["payload"]["cache_key_sha256"] != a["payload"]["cache_key_sha256"]
        and len(calls) == 2
    )
    assert not a["payload"]["zero_copy_stream_ready"]
    assert svc.verify(tenant_id="tenant-a", resource_id=a["id"])["valid"]


def test_f02_verified_local_chunk_windows_share_immutable_buffer():
    import hashlib
    from core.headless.headless_serverless_gpu_worker_api_adapter import (
        iter_verified_windows,
    )

    content = b"1234567890"
    digest = hashlib.sha256(content).hexdigest()
    windows = list(iter_verified_windows(content, digest, chunk_bytes=3, window=2))
    assert [len(w) for w in windows] == [2, 2]
    assert all(v.obj is content and v.readonly for w in windows for v in w)
    assert b"".join(bytes(v) for w in windows for v in w) == content
    with pytest.raises(ValueError):
        next(iter_verified_windows(content, "a" * 64, chunk_bytes=3, window=2))
    with pytest.raises(ValueError):
        next(iter_verified_windows(content, digest, chunk_bytes=3, window=0))


def test_f02_tampered_and_legacy_plans_fail_closed(tmp_path):
    from dataclasses import replace

    runtime = build_f02_runtime(
        db_path=tmp_path / "tamper.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    svc = runtime.service
    rec, _ = svc.create_or_replay(
        tenant_id="a",
        actor_id="actor",
        idempotency_key="test",
        raw_payload=CREATE_PAYLOAD,
    )
    stored = svc.repo.get_by_id(tenant_id="a", resource_id=rec["id"])
    svc.repo.get_by_id = lambda **kwargs: replace(
        stored, payload={**stored.payload, "effective_batch_window": 64}
    )
    assert not svc.verify(tenant_id="a", resource_id=rec["id"])["valid"]
    assert (
        svc.get(tenant_id="a", resource_id=rec["id"])["status"] == "legacy_unverified"
    )
    svc.repo.get_by_id = lambda **kwargs: replace(
        stored, status="completed", payload={"zero_copy_stream_ready": True}
    )
    assert (
        svc.get(tenant_id="a", resource_id=rec["id"])["status"] == "legacy_unverified"
    )
    assert not svc.get(tenant_id="a", resource_id=rec["id"])["payload"][
        "zero_copy_stream_ready"
    ]


def test_f02_link_fails_closed_without_f01_verifier(tmp_path, monkeypatch):
    monkeypatch.setitem(
        sys.modules, "core.deterministic.deterministic_workflow_lockfiles_service", None
    )
    calls = []
    runtime = build_f02_runtime(
        db_path=tmp_path / "missing_f01.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=lambda data: calls.append(data),
    )
    with pytest.raises(ValueError, match="verification is unavailable"):
        runtime.service.create_or_replay(
            tenant_id="a",
            actor_id="actor",
            idempotency_key="linked",
            raw_payload={**CREATE_PAYLOAD, "lockfile_record_id": "no-f01"},
        )
    assert calls == []
    assert runtime.service.list_items(tenant_id="a") == []
