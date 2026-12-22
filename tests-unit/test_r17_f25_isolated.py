"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F25."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f25_routes import (
    build_f25_runtime,
    register_r17_f25_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f25-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/r16-feature-flags-controlled-rollout-sdk"
SHORT_PREFIX = "/api/v2/r17/feature-flags"
CREATE_PAYLOAD = {
    "flag_key": "new-canvas-v2",
    "subject_key": "user-42",
    "rollout_percent": 50,
    "variants": ["control", "treatment"],
    "kill_switch": False,
}
PATCH_PAYLOAD = {
    "expected_version": 1,
    "status": "archived",
    "rollout_note": "snapshot archived",
}


@pytest.mark.asyncio
async def test_f25_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f25_runtime(db_path=tmp_path / "f25_api.db", env=env)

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
    register_r17_f25_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f25")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F25" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f25",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f25",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f25",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f25",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F25"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1
        assert created_data["payload"]["eval_mode"] == "local_rollout_preview"
        assert created_data["payload"]["bucket_version"] == "murmur3-x86-32-v1"

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f25",
            },
        )
        assert replayed.status == 200
        replayed_data = await replayed.json()
        assert replayed_data["id"] == rid
        assert replayed_data["idempotent_replay"] is True
        assert replayed_data["payload"] == created_data["payload"]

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

        forged_rollout = await client.patch(
            f"{ROADMAP_PREFIX}/{rid}",
            json={**PATCH_PAYLOAD, "status": "rolled_out"},
            headers={"X-API-Key": token_a},
        )
        assert forged_rollout.status == 400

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
async def test_f25_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f25_runtime(db_path=tmp_path / "f25_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f25_routes(app, runtime)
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


def test_murmur_vectors_and_scoped_bucketing():
    from core.feature_flags.r16_feature_flags_controlled_rollout_sdk_adapter import (
        _bucket_input,
        _murmur3,
        compute_sticky_bucket,
    )

    assert _murmur3(b"") == 0
    assert _murmur3(b"foo") == 4138058784
    assert _murmur3(b"hello") == 613153351
    assert _bucket_input("rollout", "a:b", "c", "d") != _bucket_input(
        "rollout", "a", "b:c", "d"
    )
    users = [f"editor-{i}" for i in range(100)]
    baseline = [compute_sticky_bucket("a", "preview", key) for key in users]
    assert baseline == [compute_sticky_bucket("a", "preview", key) for key in users]
    assert baseline != [compute_sticky_bucket("b", "preview", key) for key in users]
    assert all(0 <= x < 100 for x in baseline)


def test_rollout_boundaries_kill_switch_and_registry_failure():
    from core.feature_flags import FeatureFlagCreateRequest, FeatureFlagRolloutAdapter

    adapter = FeatureFlagRolloutAdapter(signing_secret=TEST_SECRET.encode())
    for percent, kill, want in [
        (0, False, False),
        (100, False, True),
        (100, True, False),
    ]:
        request = FeatureFlagCreateRequest(
            **{**CREATE_PAYLOAD, "rollout_percent": percent, "kill_switch": kill}
        )
        result, degraded, err = adapter.evaluate_flag(tenant_id="a", req=request)
        assert degraded is False and err is None
        assert result["enabled"] is want
        assert result["assigned_variant"] == ("treatment" if want else "control")
        if kill:
            assert result["status"] == "killed"

    def unavailable(_payload):
        raise RuntimeError("registry offline")

    request = FeatureFlagCreateRequest(**{**CREATE_PAYLOAD, "rollout_percent": 100})
    normal, _, _ = adapter.evaluate_flag(tenant_id="a", req=request)
    failed, degraded, _ = FeatureFlagRolloutAdapter(
        signing_secret=TEST_SECRET.encode(), pool_fn=unavailable
    ).evaluate_flag(tenant_id="a", req=request)
    assert degraded is True
    assert failed["status"] == "degraded"
    assert failed["enabled"] is False
    assert failed["assigned_variant"] == "control"
    assert failed["flag_digest"] != normal["flag_digest"]


def test_duplicate_and_blank_variant_names_rejected():
    from pydantic import ValidationError
    from core.feature_flags import FeatureFlagCreateRequest

    for names in [["control", " control "], ["control", "  "]]:
        with pytest.raises(ValidationError):
            FeatureFlagCreateRequest(**{**CREATE_PAYLOAD, "variants": names})
