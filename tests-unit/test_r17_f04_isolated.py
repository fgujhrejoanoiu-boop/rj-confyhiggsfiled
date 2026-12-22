"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F04."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f04_routes import (
    build_f04_runtime,
    register_r17_f04_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f04-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/multi-gpu-pipeline-parallelism"
SHORT_PREFIX = "/api/v2/r17/multi-gpu"
CREATE_PAYLOAD = {
    "schema_version": "contracts.diffusion.graph.v1",
    "pipeline_name": "wan_ring_4gpu",
    "world_size": 4,
    "strategy": "pipeline_parallel",
    "stages": [
        {
            "stage_id": "s0",
            "gpu_index": 0,
            "vram_budget_mb": 40960,
            "layer_range": [0, 15],
        },
        {
            "stage_id": "s1",
            "gpu_index": 1,
            "vram_budget_mb": 40960,
            "layer_range": [16, 31],
        },
    ],
    "edges": [["s0", "s1"]],
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "scheduled"}


@pytest.mark.asyncio
async def test_f04_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f04_runtime(db_path=tmp_path / "f04_api.db", env=env)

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
    register_r17_f04_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f04")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F04" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f04",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f04",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f04",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f04",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F04"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f04",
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
async def test_f04_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f04_runtime(db_path=tmp_path / "f04_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f04_routes(app, runtime)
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


@pytest.mark.parametrize("reject_result", [False, True])
def test_f04_pool_cannot_change_shard_placement(reject_result):
    from core.multi_gpu import MultiGPUPipelineAdapter, MultiGPUPipelineCreateRequest

    request = MultiGPUPipelineCreateRequest.model_validate(CREATE_PAYLOAD)
    attempts = []

    def pool(plan):
        attempts.append(list(plan["execution_order"]))
        plan["execution_order"].reverse()
        if reject_result:
            return {"per_gpu_vram_mb": {"0": 1}}
        return {"worker_job": "fixture"}

    result, degraded, error = MultiGPUPipelineAdapter(pool_fn=pool).plan_pipeline(
        tenant_id="tenant-a", request=request
    )
    assert attempts and all(order == ["s0", "s1"] for order in attempts)
    assert result["execution_order"] == ["s0", "s1"]
    assert result["per_gpu_vram_mb"]["0"] == 40960
    assert degraded is reject_result
    if reject_result:
        assert error["code"] == "OWN12_PROVIDER_UNAVAILABLE"
    else:
        assert error is None and result["worker_job"] == "fixture"


def test_f04_plan_digest_binds_edges_and_recomputes_from_stages(tmp_path):
    from copy import deepcopy

    runtime = build_f04_runtime(
        db_path=tmp_path / "digest.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    service = runtime.service
    body = deepcopy(CREATE_PAYLOAD)
    body["stages"].append(
        {
            "stage_id": "s2",
            "gpu_index": 2,
            "vram_budget_mb": 1024,
            "layer_range": [32, 47],
        }
    )
    body["edges"] = [["s0", "s2"]]
    a, _ = service.create_or_replay("tenant-a", "actor-a", "a", body)
    body["edges"].append(["s1", "s2"])
    b, _ = service.create_or_replay("tenant-a", "actor-a", "b", body)
    assert a["payload"]["execution_order"] == b["payload"]["execution_order"]
    assert a["payload"]["dag_depth"] == b["payload"]["dag_depth"]
    assert a["payload"]["shard_plan_digest"] != b["payload"]["shard_plan_digest"]
    assert service.adapter.verify_plan_digest(a["payload"])
    for field, value in [
        ("edges", []),
        ("per_gpu_vram_mb", {}),
        ("stages", body["stages"][:-1]),
        ("plan", {}),
    ]:
        assert not service.adapter.verify_plan_digest({**a["payload"], field: value})
    legacy = deepcopy(a["payload"])
    legacy.pop("shard_plan_digest_version")
    assert not service.adapter.verify_plan_digest(legacy)
