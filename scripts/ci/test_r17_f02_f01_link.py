"""Run with F01 and F02 installed on the current foundation."""

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f01_routes import build_f01_runtime, register_r17_f01_routes
from api_server.routes.r17_f02_routes import build_f02_runtime, register_r17_f02_routes
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV

SECRET = "r17-cross-feature-test-signing-secret-with-disposable-entropy-0123456789"
LOCK = "/api/v2/r17/lockfiles"
WORK = "/api/v2/r17/workers"


@pytest.mark.asyncio
async def test_actual_verified_lockfile_links_and_revocation(tmp_path):
    env = {R17_AUTH_SIGNING_SECRET_ENV: SECRET}
    db = tmp_path / "both.db"
    f01 = build_f01_runtime(db_path=db, env=env)
    calls = []
    f02 = build_f02_runtime(db_path=db, env=env, pool_fn=lambda x: calls.append(x))
    token, _ = f01.auth_store.issue_api_key(
        tenant_id="a", actor_id="a-op", roles=["operator"]
    )
    other, _ = f01.auth_store.issue_api_key(
        tenant_id="b", actor_id="b-op", roles=["operator"]
    )
    headers = {"X-API-Key": token, "Idempotency-Key": "same-key"}
    foreign = {"X-API-Key": other, "Idempotency-Key": "same-key"}
    app = web.Application()
    register_r17_f01_routes(app, f01)
    register_r17_f02_routes(app, f02)
    lock = {
        "schema_version": "contracts.diffusion.graph.v1",
        "workflow_name": "link_test",
        "global_seed": 42,
        "nodes": [
            {
                "node_id": "a",
                "class_type": "Loader",
                "seed": 1,
                "model_digest_sha256": "a" * 64,
                "inputs": {},
            }
        ],
        "edges": [],
    }
    async with TestClient(TestServer(app)) as client:
        res = await client.post(LOCK, json=lock, headers=headers)
        assert res.status == 201, await res.text()
        record = await res.json()
        digest = record["payload"]["lockfile_digest"]
        rid = record["id"]
        assert record["payload"]["manifest_signature_valid"]
        plan = {"lockfile_digest": digest, "lockfile_record_id": rid}
        res = await client.post(WORK, json=plan, headers=foreign)
        assert res.status == 400, await res.text()
        res = await client.post(
            WORK, json={**plan, "lockfile_digest": "b" * 64}, headers=headers
        )
        assert res.status == 400, await res.text()
        res = await client.post(WORK, json=plan, headers=headers)
        assert res.status == 201, await res.text()
        worker = await res.json()
        wid = worker["id"]
        assert wid != rid and worker["tenant_id"] == "a"
        assert worker["payload"]["plan_version"] == 3
        assert worker["payload"]["lockfile_record_id"] == rid
        assert worker["payload"]["lockfile_record_version"] == record["version"]
        assert worker["payload"]["lockfile_link_current"] is True
        assert worker["payload"]["execution_verified"] is False
        assert calls == []
        res = await client.post(WORK, json=plan, headers=headers)
        assert res.status == 200 and (await res.json())["id"] == wid
        res = await client.get(f"{WORK}/{wid}", headers=foreign)
        assert res.status == 404
        res = await client.delete(f"{LOCK}/{rid}", headers=headers)
        assert res.status == 200
        res = await client.get(f"{WORK}/{wid}", headers=headers)
        stale = await res.json()
        assert stale["status"] == "lockfile_link_stale"
        assert stale["payload"]["lockfile_link_current"] is False
        assert stale["payload"]["plan_signature_valid"] is True
        res = await client.patch(
            f"{WORK}/{wid}",
            headers=headers,
            json={"expected_version": 1, "status": "queued"},
        )
        assert res.status == 409
        res = await client.patch(
            f"{WORK}/{wid}",
            headers=headers,
            json={"expected_version": 1, "status": "cancelled"},
        )
        assert res.status == 200
        assert (await res.json())["status"] == "cancelled"
        assert calls == []
