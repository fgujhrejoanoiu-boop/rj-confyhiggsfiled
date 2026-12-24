"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F01."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f01_routes import (
    build_f01_runtime,
    register_r17_f01_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f01-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/deterministic-workflow-lockfiles"
SHORT_PREFIX = "/api/v2/r17/lockfiles"
CREATE_PAYLOAD = {
    "schema_version": "contracts.diffusion.graph.v1",
    "workflow_name": "lock_pipeline",
    "global_seed": 42,
    "nodes": [
        {
            "node_id": "n1",
            "class_type": "Loader",
            "seed": 1,
            "model_digest_sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
            "inputs": {},
        },
        {
            "node_id": "n2",
            "class_type": "KSampler",
            "seed": 2,
            "model_digest_sha256": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
            "inputs": {},
        },
    ],
    "edges": [["n1", "n2"]],
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "locked"}


@pytest.mark.asyncio
async def test_f01_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f01_runtime(db_path=tmp_path / "f01_api.db", env=env)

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
    register_r17_f01_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f01")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F01" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f01",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f01",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f01",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f01",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F01"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f01",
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
        assert (await verified.json())["manifest_signature_valid"] is True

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
async def test_f01_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f01_runtime(db_path=tmp_path / "f01_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f01_routes(app, runtime)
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


@pytest.mark.parametrize("duplicate", ["nodes", "edges"])
def test_f01_rejects_ambiguous_graph_before_dispatch(duplicate):
    from core.deterministic import DeterministicLockfileAdapter, LockfileCreateRequest

    payload = {**CREATE_PAYLOAD, duplicate: CREATE_PAYLOAD[duplicate] * 2}

    def pool(_lockfile):
        pytest.fail("an ambiguous graph must not reach the pool")

    adapter = DeterministicLockfileAdapter(pool_fn=pool)
    with pytest.raises(ValueError, match=f"Duplicate .*{duplicate[:-1]}"):
        adapter.compile_lockfile(
            tenant_id="tenant-a", req=LockfileCreateRequest.model_validate(payload)
        )


@pytest.mark.parametrize("conflicting_result", [False, True])
def test_f01_pool_cannot_change_canonical_lockfile(conflicting_result):
    from core.deterministic import DeterministicLockfileAdapter, LockfileCreateRequest

    req = LockfileCreateRequest.model_validate(CREATE_PAYLOAD)
    baseline, _, _ = DeterministicLockfileAdapter().compile_lockfile(
        tenant_id="tenant-a", req=req
    )

    def pool(lockfile):
        lockfile["pinned_manifest"][0]["seed"] = 999
        if conflicting_result:
            return {"pinned_manifest": lockfile["pinned_manifest"]}
        return {"worker_job": "job-123"}

    result, degraded, error = DeterministicLockfileAdapter(
        pool_fn=pool
    ).compile_lockfile(tenant_id="tenant-a", req=req)
    for key in ("pinned_manifest", "lockfile_digest", "topological_order"):
        assert result[key] == baseline[key]
    if conflicting_result:
        assert result == baseline
        assert degraded and error["code"] == "OWN12_PROVIDER_UNAVAILABLE"
    else:
        assert not degraded and error is None
        assert result["execution_mode"] == "comfyui_execution_pool"
        assert result["worker_job"] == "job-123"


def test_f01_reservation_precedes_callback_and_replay(tmp_path):
    from core.r17_platform.db import ConflictError

    calls = []

    def pool(baseline):
        calls.append(baseline)
        assert runtime.service.repo.list_for_tenant(tenant_id="tenant-a")
        return {"worker_job": "fixture"}

    runtime = build_f01_runtime(
        db_path=tmp_path / "reserved.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=pool,
    )
    svc = runtime.service

    def create(body):
        return svc.create_or_replay(
            tenant_id="tenant-a",
            actor_id="actor-a",
            idempotency_key="same",
            raw_payload=body,
        )

    first, replay = create(CREATE_PAYLOAD)
    assert not replay and len(calls) == 1
    second, replay = create(CREATE_PAYLOAD)
    assert replay and first["id"] == second["id"] and len(calls) == 1
    assert second["payload"]["worker_metadata"]["worker_job"] == "fixture"
    with pytest.raises(ConflictError):
        create({**CREATE_PAYLOAD, "global_seed": 11})
    assert len(calls) == 1


def test_f01_manifest_detects_persisted_tampering(tmp_path):
    from copy import deepcopy
    from dataclasses import replace

    runtime = build_f01_runtime(
        db_path=tmp_path / "manifest.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    svc = runtime.service
    record, _ = svc.create_or_replay(
        tenant_id="tenant-a",
        actor_id="actor-a",
        idempotency_key="signed",
        raw_payload=CREATE_PAYLOAD,
    )
    assert not record["payload"]["execution_verified"]
    assert svc.verify(tenant_id="tenant-a", resource_id=record["id"])["valid"]
    stored = svc.repo.get_by_id(tenant_id="tenant-a", resource_id=record["id"])
    for key, value in [
        ("graph_edges", []),
        ("pinned_manifest", []),
        ("dag_depth", 999),
    ]:
        mutated = deepcopy(stored.payload)
        mutated[key] = value
        svc.repo.get_by_id = lambda **kwargs: replace(stored, payload=mutated)
        assert not svc.verify(tenant_id="tenant-a", resource_id=record["id"])["valid"]
