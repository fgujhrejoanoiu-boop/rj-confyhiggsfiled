"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F55."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f55_routes import (
    build_f55_runtime,
    register_r17_f55_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f55-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/multi-view-product-shoot-consistency"
SHORT_PREFIX = "/api/v2/r17/multiview-product-shoot"
CREATE_PAYLOAD = {
    "sku_id": "SKU-SNEAKER-09",
    "brand_vault_id": "vault-brand-01",
    "camera_views": ["front", "three_quarter", "side"],
    "ic_light_preset": "clean_ecomm_white",
    "inpaint_mask_lock": True,
    "logo_ocr_target": 0.99,
}
PATCH_PAYLOAD = {"expected_version": 1, "metadata": {"note": "reviewed locally"}}


@pytest.mark.asyncio
async def test_f55_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f55_runtime(db_path=tmp_path / "f55_api.db", env=env)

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
    register_r17_f55_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f55")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F55" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f55",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f55",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f55",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f55",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F55"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f55",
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

        invalid_status = await client.patch(
            f"{ROADMAP_PREFIX}/{rid}",
            json={"expected_version": 1, "status": "verified"},
            headers={"X-API-Key": token_a},
        )
        assert invalid_status.status == 400
        assert created_data["status"] == "planned"
        assert created_data["payload"]["production_verified"] is False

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
async def test_f55_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f55_runtime(db_path=tmp_path / "f55_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f55_routes(app, runtime)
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


def test_f55_no_legacy_pool_and_preset_resigned(tmp_path):
    calls = []
    runtime = build_f55_runtime(
        db_path=tmp_path / "plan.db",
        env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET},
        pool_fn=lambda p: calls.append(p),
    )
    svc = runtime.service
    plan, _ = svc.create_or_replay(
        tenant_id="a",
        actor_id="actor",
        idempotency_key="plan",
        raw_payload=CREATE_PAYLOAD,
    )
    assert not calls
    assert svc.adapter.verify_plan(plan["payload"], "a")
    changed = svc.update(
        tenant_id="a",
        actor_id="actor",
        resource_id=plan["id"],
        raw_payload={"expected_version": 1, "ic_light_preset": "golden_hour"},
    )
    assert (
        changed["payload"]["shoot_signature_hmac"]
        != plan["payload"]["shoot_signature_hmac"]
    )
    assert svc.adapter.verify_plan(changed["payload"], "a") and not calls
    assert not svc.adapter.verify_plan(changed["payload"], "b")


def test_f55_legacy_claim_can_archive_not_promote(tmp_path):
    svc = build_f55_runtime(
        db_path=tmp_path / "legacy.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    ).service
    rec, _ = svc.repo.create_idempotent(
        tenant_id="a",
        actor_id="actor",
        idempotency_key="legacy",
        request_fingerprint="legacy",
        status="ready",
        payload={
            "status": "ready",
            "shoot_signature_hmac": "fake",
            "render_pool_ack": "fake",
        },
        event_type="fixture",
    )
    old = svc.get(tenant_id="a", resource_id=rec.id)
    assert old["status"] == "legacy_unverified"
    assert (
        "shoot_signature_hmac" not in old["payload"]
        and "render_pool_ack" not in old["payload"]
    )
    result = svc.update(
        tenant_id="a",
        actor_id="actor",
        resource_id=rec.id,
        raw_payload={"expected_version": 1, "status": "archived"},
    )
    assert result["status"] == "archived"
