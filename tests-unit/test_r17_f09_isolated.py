"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F09."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f09_routes import (
    build_f09_runtime,
    register_r17_f09_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f09-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/r22-authzed-rebac-tenant-isolation"
SHORT_PREFIX = "/api/v2/r17/rebac"
CREATE_PAYLOAD = {
    "schema_version": "contracts.auth.rebac.grpc.v1",
    "subject_id": "user_alpha",
    "permission": "read",
    "resource_type": "workflow",
    "resource_id": "wf_001",
    "tuples": [
        {
            "object_type": "workflow",
            "object_id": "wf_001",
            "relation": "viewer",
            "subject_type": "user",
            "subject_id": "user_alpha",
        }
    ],
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "resolved"}


@pytest.mark.asyncio
async def test_f09_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f09_runtime(db_path=tmp_path / "f09_api.db", env=env)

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
    register_r17_f09_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f09")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F09" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f09",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f09",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f09",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f09",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F09"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f09",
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

        denied_update = await client.patch(
            f"{ROADMAP_PREFIX}/{rid}",
            json={"expected_version": 1, "status": "allowed"},
            headers={"X-API-Key": token_a},
        )
        assert denied_update.status == 409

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
async def test_f09_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f09_runtime(db_path=tmp_path / "f09_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f09_routes(app, runtime)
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
    "provider_mode", ["unconfigured", "unavailable", "malformed", "confirmed"]
)
def test_f09_authorization_requires_a_provider_decision(provider_mode):
    from core.auth.rebac import ReBACCheckCreateRequest, ReBACTenantIsolationAdapter

    request = ReBACCheckCreateRequest.model_validate(CREATE_PAYLOAD)

    def provider(tenant_id, checked_request):
        assert tenant_id == "tenant-a"
        assert checked_request.subject_id == request.subject_id
        if provider_mode == "unavailable":
            raise TimeoutError
        assert checked_request.tuples == []
        return {
            "allowed": None if provider_mode == "malformed" else True,
            "checked_scope": {
                "tenant_id": tenant_id,
                "subject_id": request.subject_id,
                "permission": request.permission,
                "resource_type": request.resource_type,
                "resource_id": request.resource_id,
                "requested_consistency_token": request.consistency_zed_token,
            },
            "consistency_zed_token": "fixture-token",
        }

    adapter = ReBACTenantIsolationAdapter(
        pool_fn=None if provider_mode == "unconfigured" else provider
    )
    result, degraded, _ = adapter.evaluate(tenant_id="tenant-a", request=request)
    assert result["allowed"] is (provider_mode == "confirmed")
    assert degraded is (provider_mode in {"malformed", "unavailable"})


def _provider_response(tenant, request):
    return {
        "allowed": True,
        "checked_scope": {
            "tenant_id": tenant,
            "subject_id": request.subject_id,
            "permission": request.permission,
            "resource_type": request.resource_type,
            "resource_id": request.resource_id,
            "requested_consistency_token": request.consistency_zed_token,
        },
        "consistency_zed_token": "fixture-token",
    }


@pytest.mark.parametrize(
    "fault", ["scope", "missing_token", "malformed_relations", "nan_latency"]
)
def test_f09_invalid_provider_scope_or_evidence_denied(fault):
    from core.auth.rebac import ReBACCheckCreateRequest, ReBACTenantIsolationAdapter

    request = ReBACCheckCreateRequest.model_validate(
        {**CREATE_PAYLOAD, "consistency_zed_token": "wanted"}
    )

    def provider(tenant, checked):
        result = _provider_response(tenant, checked)
        if fault == "scope":
            result["checked_scope"]["tenant_id"] = "other"
        elif fault == "missing_token":
            result.pop("consistency_zed_token")
        elif fault == "malformed_relations":
            result["matched_relations"] = "owner"
        elif fault == "nan_latency":
            result["latency_ms"] = float("nan")
        return result

    result, degraded, _ = ReBACTenantIsolationAdapter(pool_fn=provider).evaluate(
        tenant_id="a", request=request
    )
    assert not result["allowed"] and degraded


def test_f09_reserves_historical_decision_once_and_detects_tampering(tmp_path):
    from core.r17_platform.db import ConflictError
    from copy import deepcopy

    calls = []

    def provider(tenant, checked):
        calls.append(checked)
        assert checked.tuples == []
        reserved = svc.repo.list_for_tenant(tenant_id=tenant)
        assert len(reserved) == 1 and reserved[0].status == "denied"
        response = _provider_response(tenant, checked)
        response["outbox_checksum"] = "untrusted"
        return response

    svc = build_f09_runtime(
        db_path=tmp_path / "reserve.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=provider,
    ).service
    first, replay = svc.create_or_replay("a", "actor", "one", CREATE_PAYLOAD)
    assert not replay and first["version"] == 2
    assert first["payload"]["evaluation"]["allowed"]
    assert first["payload"]["outbox_checksum"] != "untrusted"
    assert first["historical_decision_valid"] and not first["authorization_current"]
    assert svc.create_or_replay("a", "actor", "one", CREATE_PAYLOAD)[1]
    with pytest.raises(ConflictError):
        svc.create_or_replay(
            "a", "actor", "one", {**CREATE_PAYLOAD, "resource_id": "other"}
        )
    assert len(calls) == 1
    assert svc.verify("a", first["id"])["valid"]
    altered = deepcopy(first["payload"]["evaluation"])
    altered["reason"] = "tampered"
    svc.repo.update_optimistic(
        tenant_id="a",
        actor_id="actor",
        resource_id=first["id"],
        expected_version=2,
        new_status="allowed",
        payload_updates={"evaluation": altered},
        event_type="test",
    )
    fetched = svc.get("a", first["id"])
    assert (
        not fetched["historical_decision_valid"]
        and not fetched["authorization_current"]
    )
    assert (
        fetched["status"] == "denied"
        and not fetched["payload"]["evaluation"]["allowed"]
    )
    assert not svc.verify("a", first["id"])["valid"]
