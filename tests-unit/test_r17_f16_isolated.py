"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F16."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f16_routes import (
    build_f16_runtime,
    register_r17_f16_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f16-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/frozen-v1-0-openapi-grpc-typed-client-sdks"
SHORT_PREFIX = "/api/v2/r17/sdk-v1"
CREATE_PAYLOAD = {
    "api_version": "1.0.0",
    "target_languages": ["python", "typescript"],
    "endpoints": [
        {
            "path": "/api/v2/r17/sdk-v1",
            "method": "POST",
            "request_schema": "SDKCreateRequest",
            "response_schema": "SDKResponse",
        }
    ],
    "freeze_contract": True,
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "deprecated", "release_note": "v1.1"}


@pytest.mark.asyncio
async def test_f16_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f16_runtime(db_path=tmp_path / "f16_api.db", env=env)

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
    register_r17_f16_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f16")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F16" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f16",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f16",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f16",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f16",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F16"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f16",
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
async def test_f16_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f16_runtime(db_path=tmp_path / "f16_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f16_routes(app, runtime)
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


def test_f16_rejects_duplicate_http_operations():
    from pydantic import ValidationError
    from core.sdk_v1 import SDKv1CreateRequest

    payload = {**CREATE_PAYLOAD, "endpoints": CREATE_PAYLOAD["endpoints"] * 2}
    with pytest.raises(ValidationError, match="Duplicate HTTP operation"):
        SDKv1CreateRequest.model_validate(payload)


def test_f16_shared_message_types_get_unique_deterministic_rpc_names():
    from core.sdk_v1 import SDKv1CreateRequest, compile_typed_sdk_manifest

    first = CREATE_PAYLOAD["endpoints"][0]
    operations = [first, {**first, "path": "/api/v2/r17/sdk-other"}]

    def compile_for(endpoints):
        return compile_typed_sdk_manifest(
            SDKv1CreateRequest.model_validate(
                {**CREATE_PAYLOAD, "endpoints": endpoints}
            )
        )

    manifest = compile_for(operations)
    assert manifest == compile_for(list(reversed(operations)))
    methods = manifest["grpc_service"]["methods"]
    assert len({method["rpc"] for method in methods}) == 2
    assert all(method["input"] == first["request_schema"] for method in methods)


def test_f16_real_artifacts_and_scope_binding():
    from copy import deepcopy
    from core.sdk_v1 import SDKv1CreateRequest, FrozenSDKv1Adapter

    req = SDKv1CreateRequest.model_validate(
        {
            **CREATE_PAYLOAD,
            "message_fields": {
                "SDKCreateRequest": [{"name": "prompt", "number": 1, "type": "string"}],
                "SDKResponse": [{"name": "ok", "number": 1, "type": "bool"}],
            },
        }
    )
    adapter = FrozenSDKv1Adapter(signing_secret=TEST_SECRET.encode())
    payload, _, _ = adapter.build_sdk_contract(tenant_id="a", req=req)
    manifest = payload["manifest"]
    assert manifest["placeholder_messages"] == []
    assert "optional string prompt = 1;" in manifest["proto_source"]
    assert manifest["openapi_document"]["components"]["schemas"]["SDKResponse"][
        "properties"
    ]["ok"] == {"type": "boolean"}
    assert adapter.verify_manifest("a", payload)
    assert not adapter.verify_manifest("b", payload)
    altered = deepcopy(payload)
    altered["manifest"]["proto_source"] += "message Injected {}"
    assert not adapter.verify_manifest("a", altered)
    assert (
        not payload["live_contract_verified"]
        and payload["gateway_validation_ms"] is None
    )


@pytest.mark.parametrize(
    "change",
    [
        {
            "endpoints": [
                {**CREATE_PAYLOAD["endpoints"][0], "request_schema": "x;message Evil"}
            ]
        },
        {
            "endpoints": [
                {**CREATE_PAYLOAD["endpoints"][0], "path": "/a/{x}"},
                {**CREATE_PAYLOAD["endpoints"][0], "path": "/a/{y}"},
            ]
        },
        {
            "message_fields": {
                "SDKResponse": [{"name": "ok", "number": 19000, "type": "bool"}]
            }
        },
        {
            "message_fields": {
                "SDKResponse": [
                    {"name": "ok", "number": 1, "type": "bool"},
                    {"name": "no", "number": 1, "type": "bool"},
                ]
            }
        },
    ],
)
def test_f16_invalid_contract_artifact_input(change):
    from pydantic import ValidationError
    from core.sdk_v1 import SDKv1CreateRequest

    with pytest.raises(ValidationError):
        SDKv1CreateRequest.model_validate({**CREATE_PAYLOAD, **change})


def test_f16_no_replay_registration_or_unfreeze(tmp_path):
    from core.r17_platform.db import ConflictError

    calls = []

    def pool(payload):
        calls.append(payload)
        return {"sdk_digest": payload["sdk_digest"]}

    runtime = build_f16_runtime(
        db_path=tmp_path / "registry.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=pool,
    )
    kwargs = dict(
        tenant_id="a", actor_id="a", idempotency_key="one", raw_payload=CREATE_PAYLOAD
    )
    result, _ = runtime.service.create_or_replay(**kwargs)
    replay, is_replay = runtime.service.create_or_replay(**kwargs)
    assert is_replay and len(calls) == 1
    with pytest.raises(ConflictError):
        runtime.service.update_optimistic(
            tenant_id="a",
            actor_id="a",
            resource_id=result["id"],
            raw_payload={"expected_version": replay["version"], "status": "draft"},
        )
