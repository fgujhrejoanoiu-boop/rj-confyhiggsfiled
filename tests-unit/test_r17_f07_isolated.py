"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F07."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f07_routes import (
    build_f07_runtime,
    register_r17_f07_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f07-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/simplified-parameter-form-mode-apps"
SHORT_PREFIX = "/api/v2/r17/form-apps"
CREATE_PAYLOAD = {
    "schema_version": "contracts.diffusion.graph.v1",
    "app_name": "hero_portrait_app",
    "workflow_lockfile_digest": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "fields": [{"name": "prompt", "field_type": "string", "required": True}],
    "max_retry_attempts": 3,
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "paused"}


@pytest.mark.asyncio
async def test_f07_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f07_runtime(db_path=tmp_path / "f07_api.db", env=env)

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
    register_r17_f07_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f07")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F07" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f07",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f07",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f07",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f07",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F07"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f07",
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
async def test_f07_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f07_runtime(db_path=tmp_path / "f07_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f07_routes(app, runtime)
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


@pytest.mark.parametrize(
    "fields",
    [
        [{"name": "mode", "field_type": "enum"}],
        [
            {
                "name": "mode",
                "field_type": "enum",
                "choices": ["preview"],
                "default_value": "full",
            }
        ],
        [{"name": "count", "field_type": "integer", "default_value": True}],
        [
            {"name": "count", "field_type": "integer"},
            {"name": "count", "field_type": "integer"},
        ],
    ],
)
def test_f07_rejects_invalid_field_contracts(fields):
    from pydantic import ValidationError
    from core.simplified import SimplifiedFormAppCreateRequest

    with pytest.raises(ValidationError):
        SimplifiedFormAppCreateRequest.model_validate(
            {**CREATE_PAYLOAD, "fields": fields}
        )


def test_f07_compiles_standard_json_schema_types():
    from core.simplified import SimplifiedFormAppAdapter, SimplifiedFormAppCreateRequest

    req = SimplifiedFormAppCreateRequest.model_validate(
        {
            **CREATE_PAYLOAD,
            "fields": [
                {"name": "ratio", "field_type": "float", "default_value": 1.5},
                {
                    "name": "preset",
                    "field_type": "enum",
                    "choices": ["preview", "final"],
                },
                {
                    "name": "asset",
                    "field_type": "image_ref",
                    "default_value": "asset-1",
                },
            ],
        }
    )
    result, _, _ = SimplifiedFormAppAdapter().compile_form_app(
        tenant_id="tenant-a", req=req
    )
    schema = result["form_schema"]
    assert schema["properties"] == {
        "ratio": {"type": "number", "default": 1.5},
        "preset": {"type": "string", "enum": ["preview", "final"]},
        "asset": {"type": "string", "default": "asset-1"},
    }


@pytest.mark.parametrize("returns_conflict", [False, True])
def test_f07_delivery_cannot_replace_compiled_schema(returns_conflict):
    from core.simplified import SimplifiedFormAppAdapter, SimplifiedFormAppCreateRequest

    request = SimplifiedFormAppCreateRequest.model_validate(CREATE_PAYLOAD)

    def pool(value):
        value["form_schema"]["properties"].clear()
        if returns_conflict:
            return {"form_schema": value["form_schema"]}
        return {"delivery_job": "local-fixture"}

    result, degraded, _ = SimplifiedFormAppAdapter(pool_fn=pool).compile_form_app(
        tenant_id="tenant-a", req=request
    )
    assert result["form_schema"]["properties"] == {"prompt": {"type": "string"}}
    assert degraded is returns_conflict
    if not degraded:
        assert result["delivery_job"] == "local-fixture"


def test_f07_delivery_reserved_before_callback_and_replay(tmp_path):
    from core.r17_platform.db import ConflictError

    calls = []

    def callback(plan):
        calls.append(plan)
        records = runtime.service.repo.list_for_tenant(tenant_id="tenant-a")
        assert len(records) == 1
        assert records[0].payload["delivery_state"] == "reserved"
        return {"job": "fixture", "webhook_delivery_verified": True}

    runtime = build_f07_runtime(
        db_path=tmp_path / "reservation.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=callback,
    )
    args = dict(
        tenant_id="tenant-a",
        actor_id="a",
        idempotency_key="one",
        raw_payload=CREATE_PAYLOAD,
    )
    first, replay = runtime.service.create_or_replay(**args)
    assert not replay and first["version"] == 2
    assert first["payload"]["delivery_state"] == "callback_returned"
    assert first["payload"]["webhook_delivery_verified"] is False
    assert runtime.service.create_or_replay(**args)[1]
    with pytest.raises(ConflictError):
        runtime.service.create_or_replay(
            **{**args, "raw_payload": {**CREATE_PAYLOAD, "app_name": "wrong"}}
        )
    assert len(calls) == 1


def test_f07_verify_detects_modified_compiled_schema(tmp_path):
    runtime = build_f07_runtime(
        db_path=tmp_path / "tamper.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    svc = runtime.service
    first, _ = svc.create_or_replay(
        tenant_id="a", actor_id="a", idempotency_key="one", raw_payload=CREATE_PAYLOAD
    )
    assert svc.verify(tenant_id="a", resource_id=first["id"])["valid"]
    svc.repo.update_optimistic(
        tenant_id="a",
        actor_id="a",
        resource_id=first["id"],
        expected_version=1,
        new_status="published",
        payload_updates={"form_schema": {"type": "object"}},
        event_type="test",
    )
    assert not svc.verify(tenant_id="a", resource_id=first["id"])["valid"]
