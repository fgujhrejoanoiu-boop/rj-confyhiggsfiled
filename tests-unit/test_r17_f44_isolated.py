"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F44."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f44_routes import (
    build_f44_runtime,
    register_r17_f44_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f44-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/workflow-to-serverless-api"
SHORT_PREFIX = "/api/v2/r17/workflow-api-publisher"
CREATE_PAYLOAD = {
    "workflow_slug": "portrait-api",
    "api_version": "v1",
    "nodes": ["load", "sample", "decode"],
    "edges": [["load", "sample"], ["sample", "decode"]],
    "min_replicas": 1,
    "max_replicas": 8,
    "required_scope": "workflow:invoke",
}
PATCH_PAYLOAD = {"expected_version": 1, "max_replicas": 12}


@pytest.mark.asyncio
async def test_f44_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f44_runtime(db_path=tmp_path / "f44_api.db", env=env)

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
    register_r17_f44_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f44")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F44" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f44",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f44",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f44",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f44",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F44"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1
        assert created_data["status"] == "planned"
        assert not created_data["payload"]["deployment_verified"]
        rejected = await client.patch(
            f"{SHORT_PREFIX}/{rid}",
            json={"expected_version": 1, "status": "published"},
            headers={"X-API-Key": token_a},
        )
        assert rejected.status == 400

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f44",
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
        assert (await verified.json())["manifest_signature_valid"]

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
            patched_data["payload"]["manifest_sha256"]
            != created_data["payload"]["manifest_sha256"]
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
async def test_f44_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f44_runtime(db_path=tmp_path / "f44_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f44_routes(app, runtime)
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


def test_f44_typed_contract_and_edges_are_signed(tmp_path):
    from copy import deepcopy
    from core.workflow_api_publisher.workflow_to_serverless_api_schema import (
        WorkflowApiEndpointCreateRequest,
    )
    from core.workflow_api_publisher.workflow_to_serverless_api_adapter import (
        bind_scalar_inputs,
    )

    calls = []
    runtime = build_f44_runtime(
        db_path=tmp_path / "contract.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=lambda p: calls.append(p) or {"status": "published"},
    )
    svc = runtime.service
    specs = [
        {
            "name": "seed",
            "node_id": "sample",
            "field": "seed",
            "type": "integer",
            "required": True,
        },
        {
            "name": "prompt",
            "node_id": "load",
            "field": "text",
            "type": "string",
            "required": False,
        },
    ]
    body = {**CREATE_PAYLOAD, "input_specs": specs}
    first, _ = svc.create_or_replay(
        tenant_id="tenant-a", actor_id="actor-a", idempotency_key="a", raw_payload=body
    )
    payload = first["payload"]
    document = payload["openapi_document"]
    operation = document["paths"][payload["endpoint_path"]]["post"]
    schema = operation["requestBody"]["content"]["application/json"]["schema"]
    assert schema["additionalProperties"] is False and schema["required"] == ["seed"]
    assert schema["properties"]["seed"]["type"] == "integer"
    assert "responses" in operation and "components" in document
    assert bind_scalar_inputs(specs, {"seed": 7, "prompt": "fixture"}) == {
        "sample": {"seed": 7},
        "load": {"text": "fixture"},
    }
    for invalid in [
        {},
        {"seed": True},
        {"seed": 3.5},
        {"seed": 1, "extra": 2},
        {"seed": 2**53},
    ]:
        with pytest.raises(ValueError):
            bind_scalar_inputs(specs, invalid)
    assert svc.adapter.verify_manifest(
        payload, "tenant-a"
    ) and not svc.adapter.verify_manifest(payload, "tenant-b")
    mutated = deepcopy(payload)
    mutated["edges"].append(["load", "decode"])
    assert not svc.adapter.verify_manifest(mutated, "tenant-a")
    new, _ = svc.create_or_replay(
        tenant_id="tenant-a",
        actor_id="actor-a",
        idempotency_key="b",
        raw_payload={
            **body,
            "edges": [["load", "sample"], ["sample", "decode"], ["load", "decode"]],
        },
    )
    assert new["payload"]["manifest_sha256"] != payload["manifest_sha256"]
    for changes in [
        {"workflow_slug": "../bad"},
        {"api_version": "v1/escape"},
        {"nodes": ["sample", "sample"]},
        {"edges": [["load", "sample"]] * 2},
        {"input_specs": [{**specs[0], "node_id": "unknown"}]},
        {"input_specs": [specs[0], {**specs[0], "name": "seed2"}]},
    ]:
        with pytest.raises(ValueError):
            svc.adapter.evaluate(
                tenant_id="tenant-a",
                req=WorkflowApiEndpointCreateRequest.model_validate(
                    {**body, **changes}
                ),
            )
    assert not calls


def test_f44_legacy_publish_unverified(tmp_path):
    runtime = build_f44_runtime(
        db_path=tmp_path / "legacy.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    svc = runtime.service
    rec, _ = svc.repo.create_idempotent(
        tenant_id="tenant-a",
        actor_id="actor-a",
        idempotency_key="old",
        request_fingerprint="old",
        status="published",
        payload={"status": "published"},
        event_type="legacy",
    )
    assert (
        svc.get(tenant_id="tenant-a", resource_id=rec.id)["status"]
        == "legacy_unverified"
    )
    assert not svc.verify(tenant_id="tenant-a", resource_id=rec.id)["valid"]
