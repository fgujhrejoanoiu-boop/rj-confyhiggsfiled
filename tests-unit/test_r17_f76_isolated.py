"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F76."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f76_routes import (
    build_f76_runtime,
    register_r17_f76_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f76-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/automated-nsfw-brand-safety-visual-gate"
SHORT_PREFIX = "/api/v2/r17/nsfw-brand-safety-gate"
CREATE_PAYLOAD = {
    "asset_sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "classifier_backend": "Hybrid_Dual_Pass",
    "nsfw_score": 0.04,
    "brand_risk_score": 0.05,
    "safety_threshold": 0.25,
    "detected_category": "safe",
    "studio_art_allowlist": [],
    "metadata": {"campaign": "launch-v1"},
}
PATCH_PAYLOAD = {"expected_version": 1, "metadata": {"reviewed": True}}


@pytest.mark.asyncio
async def test_f76_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f76_runtime(db_path=tmp_path / "f76_api.db", env=env)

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
    register_r17_f76_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f76")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F76" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f76",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f76",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f76",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f76",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F76"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1
        assert created_data["status"] == "review_required"
        result = created_data["payload"]
        assert result["return_allowed"] is False
        assert result["classifier_verified"] is False
        assert result["unsafe_escape_rate_pct"] is None
        assert result["escape_kpi_met"] is None
        flagged = await client.post(
            SHORT_PREFIX,
            json={
                **create_body,
                "nsfw_score": 0.8,
                "safety_threshold": 0.95,
                "detected_category": "artistic_anatomy",
                "studio_art_allowlist": ["artistic_anatomy"],
            },
            headers={"X-API-Key": token_a, "Idempotency-Key": "untrusted-override"},
        )
        assert flagged.status == 201
        flagged_data = await flagged.json()
        assert flagged_data["status"] == "blocked"
        assert flagged_data["payload"]["return_allowed"] is False
        assert flagged_data["payload"]["allowlist_applied"] is False
        false_status = await client.patch(
            f"{SHORT_PREFIX}/{rid}",
            json={"expected_version": 1, "status": "approved"},
            headers={"X-API-Key": token_a},
        )
        assert false_status.status == 400

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f76",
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
async def test_f76_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f76_runtime(db_path=tmp_path / "f76_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f76_routes(app, runtime)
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


def test_f76_hard_blocks_and_legacy_projection(tmp_path):
    from core.nsfw_brand_safety_gate.automated_nsfw_brand_safety_visual_gate_schema import (
        NsfwBrandSafetyGateCreateRequest,
    )
    from core.r17_platform.db import StoredRecord

    runtime = build_f76_runtime(
        db_path=tmp_path / "intake.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    calls = []
    runtime.service.adapter._pool_fn = lambda payload: calls.append(payload)
    req = NsfwBrandSafetyGateCreateRequest.model_validate(CREATE_PAYLOAD)
    result, degraded, error = runtime.service.adapter.evaluate(
        tenant_id="tenant-a", req=req
    )
    assert not calls and not degraded and error is None
    assert result["signature_scope"] == "untrusted_intake_v1"
    for category in ("csam", "ncii"):
        req = NsfwBrandSafetyGateCreateRequest.model_validate(
            {**CREATE_PAYLOAD, "detected_category": category}
        )
        with pytest.raises(ValueError, match="Hard safety block"):
            runtime.service.adapter.evaluate(tenant_id="tenant-a", req=req)
    legacy = StoredRecord(
        "legacy",
        "tenant-a",
        "idem",
        "fingerprint",
        "approved",
        1,
        {
            "status": "approved",
            "return_allowed": True,
            "escape_kpi_met": True,
            "policy_signature": "old",
        },
        "checksum",
        None,
        "now",
        "now",
    )
    projected = runtime.service._serialize(legacy)
    assert projected["status"] == "review_required"
    assert projected["payload"]["return_allowed"] is False
    assert projected["payload"]["policy_signature"] is None
    assert legacy.payload["return_allowed"] is True
