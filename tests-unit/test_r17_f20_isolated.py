"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F20."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f20_routes import (
    build_f20_runtime,
    register_r17_f20_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f20-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/stripe-usage-metering-self-serve-billing"
SHORT_PREFIX = "/api/v2/r17/billing-metering"
CREATE_PAYLOAD = {
    "plan_tier": "pro",
    "billing_period": "2026-12",
    "usage_events": [
        {"dimension": "gpu_seconds", "units": 1200},
        {"dimension": "api_calls", "units": 5000},
    ],
    "stripe_customer_ref": "cus_atelier_001",
}
PATCH_PAYLOAD = {
    "expected_version": 1,
    "status": "archived",
    "billing_note": "reviewed",
}


@pytest.mark.asyncio
async def test_f20_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f20_runtime(db_path=tmp_path / "f20_api.db", env=env)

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
    register_r17_f20_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f20")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F20" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f20",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f20",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f20",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f20",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F20"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f20",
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

        unconfirmed_invoice = await client.patch(
            f"{ROADMAP_PREFIX}/{rid}",
            json={"expected_version": 1, "status": "invoiced"},
            headers={"X-API-Key": token_a},
        )
        assert unconfirmed_invoice.status == 409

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
async def test_f20_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f20_runtime(db_path=tmp_path / "f20_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f20_routes(app, runtime)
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


def test_f20_local_estimate_is_not_an_entitlement_or_stripe_submission():
    from core.billing_metering import (
        BillingMeteringCreateRequest,
        StripeBillingMeteringAdapter,
    )

    def submit(_estimate):
        pytest.fail("An estimate does not submit usage or create an invoice.")

    req = BillingMeteringCreateRequest.model_validate(CREATE_PAYLOAD)
    adapter = StripeBillingMeteringAdapter(
        signing_secret=TEST_SECRET.encode(), pool_fn=submit
    )
    result, _, _ = adapter.evaluate_billing_window(tenant_id="tenant-a", req=req)
    assert result["billing_mode"] == "local_estimate"
    assert result["entitlement_allowed"] is False
    assert result["estimated_within_quota"] is True
    assert result["total_cents"] >= 0
    assert "stripe_ack" not in result


def _signed_invoice(*, stamp=12345, customer="cus_fixture", amount=2900, mode=False):
    import json
    import hashlib
    import hmac

    secret = b"synthetic-webhook-secret-only-for-fixture"
    event = {
        "object": "event",
        "id": "evt_fixture",
        "type": "invoice.paid",
        "livemode": mode,
        "data": {
            "object": {
                "object": "invoice",
                "id": "in_fixture",
                "customer": customer,
                "amount_paid": amount,
                "currency": "usd",
                "status": "paid",
            }
        },
    }
    raw = json.dumps(event, separators=(",", ":")).encode()
    sig = hmac.new(secret, str(stamp).encode() + b"." + raw, hashlib.sha256).hexdigest()
    return raw, f"t={stamp},v1={sig}", secret


def test_f20_verified_invoice_inbox_persists_replay(tmp_path):
    from sqlalchemy import create_engine, select, func
    from concurrent.futures import ThreadPoolExecutor
    from core.billing_metering.provider_receipts import (
        ingest_invoice_receipt,
        install_receipt_schema,
        receipts,
    )

    url = f"sqlite:///{tmp_path / 'receipts.db'}"
    engine = create_engine(url)
    install_receipt_schema(engine)
    raw, sig, secret = _signed_invoice()
    kwargs = dict(
        raw=raw,
        signature=sig,
        signing_secret=secret,
        customer_to_tenant={"cus_fixture": "tenant-a"},
        now=12345,
    )
    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(
            pool.map(lambda _: ingest_invoice_receipt(engine, **kwargs), range(2))
        )
    assert sorted(replay for _, replay in results) == [False, True]
    engine.dispose()
    engine = create_engine(url)
    assert ingest_invoice_receipt(engine, **kwargs)[1]
    with engine.connect() as conn:
        assert conn.scalar(select(func.count()).select_from(receipts)) == 1
    changed, changesig, _ = _signed_invoice(amount=2901)
    with pytest.raises(ValueError, match="Conflicting"):
        ingest_invoice_receipt(
            engine, **{**kwargs, "raw": changed, "signature": changesig}
        )
    with pytest.raises(ValueError, match="Conflicting"):
        ingest_invoice_receipt(
            engine, **{**kwargs, "customer_to_tenant": {"cus_fixture": "tenant-b"}}
        )
    engine.dispose()


def test_f20_webhook_signature_and_scope_fail_closed(tmp_path):
    from sqlalchemy import create_engine
    from core.billing_metering.provider_receipts import (
        ingest_invoice_receipt,
        install_receipt_schema,
    )

    engine = create_engine(f"sqlite:///{tmp_path / 'invalid.db'}")
    install_receipt_schema(engine)
    raw, sig, secret = _signed_invoice()
    kwargs = dict(
        raw=raw,
        signature=sig,
        signing_secret=secret,
        customer_to_tenant={"cus_fixture": "tenant-a"},
        now=12345,
    )
    for patch in [
        {"now": 12646},
        {"now": 12044},
        {"raw": raw + b" "},
        {"signature": sig + ",t=12345"},
        {"expected_live_mode": True},
        {"expected_account": "acct_other"},
    ]:
        with pytest.raises(ValueError):
            ingest_invoice_receipt(engine, **{**kwargs, **patch})
    with pytest.raises(PermissionError):
        ingest_invoice_receipt(engine, **{**kwargs, "customer_to_tenant": {}})
    engine.dispose()


def test_f20_estimate_integer_bounds_and_invoice_unverified():
    from core.billing_metering import (
        BillingMeteringCreateRequest,
        StripeBillingMeteringAdapter,
    )
    from pydantic import ValidationError

    with pytest.raises(ValidationError):
        BillingMeteringCreateRequest.model_validate(
            {
                **CREATE_PAYLOAD,
                "usage_events": [{"dimension": "gpu_seconds", "units": 1.5}],
            }
        )
    req = BillingMeteringCreateRequest.model_validate(
        {
            **CREATE_PAYLOAD,
            "usage_events": [{"dimension": "gpu_seconds", "units": 3601}],
        }
    )
    result, _, _ = StripeBillingMeteringAdapter(
        signing_secret=TEST_SECRET.encode()
    ).evaluate_billing_window(tenant_id="a", req=req)
    assert result["total_cents"] == 2902
    assert not result["invoice_verified"] and not result["entitlement_allowed"]
    assert result["entitlement_check_ms"] is None
