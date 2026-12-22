"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F26."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f26_routes import (
    build_f26_runtime,
    register_r17_f26_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f26-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/r25-branded-email-edge-inbound-reply-pipe"
SHORT_PREFIX = "/api/v2/r17/comms-email"
CREATE_PAYLOAD = {
    "from_domain": "mail.atelier.example",
    "recipient_email": "alice@atelier.example",
    "subject": "Render Complete",
    "body_text": "Workflow finished cleanly.",
    "mta_sts_mode": "enforce",
    "reply_thread_id": "thr-b6-1",
    "enqueue_latency_ms": 34.0,
}
PATCH_PAYLOAD = {
    "expected_version": 1,
    "mta_sts_mode": "testing",
    "subject": "Render Complete - updated",
}


@pytest.mark.asyncio
async def test_f26_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f26_runtime(db_path=tmp_path / "f26_api.db", env=env)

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
    register_r17_f26_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f26")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F26" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f26",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f26",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f26",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f26",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F26"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1
        assert created_data["status"] == "draft"
        assert created_data["payload"]["delivery_verified"] is False
        assert "reply_token" not in created_data["payload"]
        assert "dkim_signature" not in created_data["payload"]

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f26",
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
        assert (await healthz.json())["relay_mode"] == "metadata_preview"

        verified = await client.post(
            f"{SHORT_PREFIX}/{rid}/verify", headers={"X-API-Key": token_a}
        )
        assert verified.status == 200
        verification = await verified.json()
        assert verification["verification_scope"] == "local_audit_chain"
        assert verification["audit_verification_scope"] in {
            "legacy_local_chain",
            "v2_checkpoint_digests_and_current_state",
        }
        cross_tenant_verify = await client.post(
            f"{SHORT_PREFIX}/{rid}/verify", headers={"X-API-Key": token_b}
        )
        assert cross_tenant_verify.status == 404

        sse = await client.get(
            f"{ROADMAP_PREFIX}/{rid}/stream", headers={"X-API-Key": token_a}
        )
        assert sse.status == 200
        assert "text/event-stream" in sse.headers.get("Content-Type", "")
        assert "com.atelier.r17." in await sse.text()

        fabricated_delivery = await client.patch(
            f"{ROADMAP_PREFIX}/{rid}",
            json={**PATCH_PAYLOAD, "status": "delivered"},
            headers={"X-API-Key": token_a},
        )
        assert fabricated_delivery.status == 400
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
async def test_f26_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f26_runtime(db_path=tmp_path / "f26_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f26_routes(app, runtime)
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


def test_preview_never_calls_relay():
    from core.comms_email import BrandedEmailEdgeAdapter, EmailEdgeCreateRequest

    def relay(_payload):
        pytest.fail("preview must not call a relay")

    result, degraded, error = BrandedEmailEdgeAdapter(
        signing_secret=TEST_SECRET.encode(), pool_fn=relay
    ).dispatch_email(
        tenant_id="test-tenant", req=EmailEdgeCreateRequest(**CREATE_PAYLOAD)
    )
    assert result["relay_mode"] == "metadata_preview"
    assert result["status"] == "draft"
    assert result["delivery_verified"] is False
    assert degraded is False and error is None


def test_mail_metadata_validation():
    from pydantic import ValidationError
    from core.comms_email import EmailEdgeCreateRequest

    for field, value in [
        ("from_domain", "mail..example"),
        ("recipient_email", "not-an-address"),
        ("subject", "bad\nheader"),
        ("dkim_selector", "invalid.label"),
    ]:
        with pytest.raises(ValidationError):
            EmailEdgeCreateRequest(**{**CREATE_PAYLOAD, field: value})
    result = EmailEdgeCreateRequest(
        **{**CREATE_PAYLOAD, "recipient_email": "Alice@EXAMPLE.COM"}
    )
    assert result.recipient_email == "Alice@example.com"


def test_legacy_reply_tokens_fail_closed(tmp_path):
    import hashlib
    import hmac

    runtime = build_f26_runtime(
        db_path=tmp_path / "f26_legacy.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
    )
    old = hmac.new(
        TEST_SECRET.encode(), b"tenant-a:reply:thread", hashlib.sha256
    ).hexdigest()
    assert (
        runtime.service.verify_reply_token(
            tenant_id="tenant-a", thread_id="thread", token=old
        )
        is False
    )
