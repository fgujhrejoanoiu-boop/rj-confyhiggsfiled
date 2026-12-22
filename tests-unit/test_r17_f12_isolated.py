"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F12."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f12_routes import (
    build_f12_runtime,
    register_r17_f12_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.mcp_gateway.typed_mcp_server_tool_schema_contract_adapter import (
    sign_capability_token,
)
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f12-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/typed-mcp-server-tool-schema-contract"
SHORT_PREFIX = "/api/v2/r17/mcp-gateway"
CREATE_PAYLOAD = {
    "tool_name": "workflow.execute",
    "capability_token": "eyJzY29wZXMiOlsibWNwOmludm9rZSJdLCJ0ZW5hbnRfaWQiOiJ0ZW5hbnQtYWxwaGEiLCJ0b29sX25hbWUiOiJ3b3JrZmxvdy5leGVjdXRlIn0.2190bbd562d077a2acb361ff6c0725635d9dfc622a3e5d39b7973e0e4db2c06c",
    "required_scopes": ["mcp:invoke"],
    "parameter_schema": {"prompt": "str", "steps": "int"},
    "arguments": {"prompt": "sunset", "steps": 20},
    "requires_human_approval": True,
}
PATCH_PAYLOAD = {
    "expected_version": 1,
    "status": "rejected",
    "approver_note": "not authorized",
}


@pytest.mark.asyncio
async def test_f12_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f12_runtime(db_path=tmp_path / "f12_api.db", env=env)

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
    register_r17_f12_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)
    create_body["capability_token"] = sign_capability_token(
        TEST_SECRET.encode("utf-8"),
        "tenant-a",
        create_body["tool_name"],
        create_body["required_scopes"],
    )

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f12")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F12" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f12",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f12",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f12",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f12",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F12"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f12",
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

        manual_execution = await client.patch(
            f"{ROADMAP_PREFIX}/{rid}",
            json={"expected_version": 1, "status": "executed"},
            headers={"X-API-Key": token_a},
        )
        assert manual_execution.status == 409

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
async def test_f12_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f12_runtime(db_path=tmp_path / "f12_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f12_routes(app, runtime)
    rl_body = dict(CREATE_PAYLOAD)
    rl_body["capability_token"] = sign_capability_token(
        TEST_SECRET.encode("utf-8"),
        "tenant-rl",
        rl_body["tool_name"],
        rl_body["required_scopes"],
    )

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


@pytest.mark.parametrize("requires_review", [True, False])
@pytest.mark.parametrize("executor_configured", [False, True])
def test_f12_validation_does_not_report_execution(requires_review, executor_configured):
    from core.mcp_gateway import MCPInvocationCreateRequest, TypedMCPGatewayAdapter

    payload = {
        **CREATE_PAYLOAD,
        "capability_token": sign_capability_token(
            TEST_SECRET.encode(),
            "tenant-a",
            CREATE_PAYLOAD["tool_name"],
            CREATE_PAYLOAD["required_scopes"],
        ),
        "requires_human_approval": requires_review,
    }

    def executor(_invocation):
        pytest.fail("An invocation must not reach an executor during validation.")

    adapter = TypedMCPGatewayAdapter(
        signing_secret=TEST_SECRET.encode(),
        pool_fn=executor if executor_configured else None,
    )
    request = MCPInvocationCreateRequest.model_validate(payload)
    result, _, _ = adapter.evaluate_invocation(tenant_id="tenant-a", req=request)
    assert result["status"] == "pending_approval"
    assert result["gateway_mode"] == "validation_only"
    assert "tool_output" not in result


def test_f12_capability_expiry_scope_and_malformed_input():
    from core.mcp_gateway import verify_capability_token

    secret = TEST_SECRET.encode()
    token = sign_capability_token(
        secret, "a", "tool", ["mcp:invoke"], ttl_seconds=10, now=100
    )
    args = dict(
        signing_secret=secret,
        expected_tenant_id="a",
        expected_tool_name="tool",
        required_scopes=["mcp:invoke"],
    )
    assert verify_capability_token(**args, token=token, now=109)[0]
    assert not verify_capability_token(**args, token=token, now=110)[0]
    assert not verify_capability_token(**args, token=token, now=99)[0]
    assert not verify_capability_token(
        **{**args, "expected_tenant_id": "b"}, token=token, now=105
    )[0]
    assert not verify_capability_token(**args, token="é." + ("a" * 64), now=105)[0]
    no_invoke = sign_capability_token(secret, "a", "tool", ["read"], now=100)
    assert not verify_capability_token(
        **{**args, "required_scopes": ["read"]}, token=no_invoke, now=102
    )[0]


def test_f12_compiled_schema_and_nested_json_bounds():
    from pydantic import ValidationError
    from core.mcp_gateway import MCPInvocationCreateRequest
    from core.mcp_gateway.typed_mcp_server_tool_schema_contract_adapter import (
        compile_parameter_schema,
        validate_typed_arguments,
    )

    compiled = compile_parameter_schema({"x": "int", "y": "float", "z": "dict"})
    assert compiled["additionalProperties"] is False
    assert compiled["properties"] == {
        "x": {"type": "integer"},
        "y": {"type": "number"},
        "z": {"type": "object"},
    }
    assert validate_typed_arguments({"x": "int"}, {"x": True})
    nested = {"n": float("nan")}
    with pytest.raises(ValidationError):
        MCPInvocationCreateRequest.model_validate(
            {**CREATE_PAYLOAD, "arguments": {"x": nested}}
        )
    deep = {}
    for _ in range(18):
        deep = {"next": deep}
    with pytest.raises(ValidationError):
        MCPInvocationCreateRequest.model_validate(
            {**CREATE_PAYLOAD, "arguments": {"x": deep}}
        )


def test_f12_signed_record_binding_and_rejected_cannot_reopen(tmp_path):
    from core.r17_platform.db import ConflictError

    svc = build_f12_runtime(
        db_path=tmp_path / "signed.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    ).service
    body = {
        **CREATE_PAYLOAD,
        "capability_token": sign_capability_token(
            TEST_SECRET.encode(),
            "a",
            CREATE_PAYLOAD["tool_name"],
            CREATE_PAYLOAD["required_scopes"],
        ),
    }
    first, _ = svc.create_or_replay(
        tenant_id="a", actor_id="actor", idempotency_key="one", raw_payload=body
    )
    assert (
        first["validation_record_valid"]
        and not first["payload"]["authorization_current"]
    )
    assert svc.verify(tenant_id="a", resource_id=first["id"])["valid"]
    svc.update_optimistic(
        tenant_id="a",
        actor_id="actor",
        resource_id=first["id"],
        raw_payload={"expected_version": 1, "status": "rejected"},
    )
    assert svc.verify(tenant_id="a", resource_id=first["id"])["valid"]
    with pytest.raises(ConflictError):
        svc.update_optimistic(
            tenant_id="a",
            actor_id="actor",
            resource_id=first["id"],
            raw_payload={"expected_version": 2, "status": "pending_approval"},
        )
    svc.repo.update_optimistic(
        tenant_id="a",
        actor_id="actor",
        resource_id=first["id"],
        expected_version=2,
        new_status="rejected",
        payload_updates={"validated_arguments": {"prompt": "changed", "steps": 20}},
        event_type="test",
    )
    assert not svc.verify(tenant_id="a", resource_id=first["id"])["valid"]
