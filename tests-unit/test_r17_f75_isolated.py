"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F75."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f75_routes import (
    build_f75_runtime,
    register_r17_f75_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f75-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/air-gapped-on-prem-sovereign-gpu-appliance"
SHORT_PREFIX = "/api/v2/r17/airgapped-sovereign-gpu-appliance"
CREATE_PAYLOAD = {
    "appliance_cluster_id": "sovereign-def-01",
    "cuda_container_digest": "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "offline_model_hub_uri": "oci://10.20.30.40:5000/models/flux-schnell",
    "egress_policy": "deny_all_external",
    "allowed_internal_cidrs": ["10.0.0.0/8", "172.16.0.0/12"],
    "pinned_driver_version": "550.90.07",
    "metadata": {"sector": "defense"},
}
PATCH_PAYLOAD = {"expected_version": 1, "metadata": {"reviewed": True}}


@pytest.mark.asyncio
async def test_f75_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f75_runtime(db_path=tmp_path / "f75_api.db", env=env)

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
    register_r17_f75_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f75")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F75" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f75",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f75",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f75",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f75",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F75"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1
        assert created_data["status"] == "manifest_review"
        payload = created_data["payload"]
        assert payload["zero_internet_egress_verified"] is False
        assert payload["driver_drift_blocked"] is False
        assert payload["offline_parity_pct"] is None
        assert payload["helm_pack_sha256"] is None
        for i, changes in enumerate(
            (
                {"offline_model_hub_uri": "file://remote.example/model"},
                {"offline_model_hub_uri": "oci://user:secret@10.20.30.40/models"},
                {"allowed_internal_cidrs": ["192.0.2.0/24"]},
                {"offline_model_hub_uri": "oci://192.168.1.20/models"},
            )
        ):
            rejected = await client.post(
                SHORT_PREFIX,
                json={**create_body, **changes},
                headers={"X-API-Key": token_a, "Idempotency-Key": f"bad-manifest-{i}"},
            )
            assert rejected.status == 400
        false_status = await client.patch(
            f"{SHORT_PREFIX}/{rid}",
            json={"expected_version": 1, "status": "deployed"},
            headers={"X-API-Key": token_a},
        )
        assert false_status.status == 400

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f75",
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
async def test_f75_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f75_runtime(db_path=tmp_path / "f75_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f75_routes(app, runtime)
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


def test_f75_static_manifest_and_legacy_projection(tmp_path):
    from core.airgapped_sovereign_gpu_appliance.air_gapped_on_prem_sovereign_gpu_appliance_schema import (
        AirgappedSovereignGpuApplianceCreateRequest,
    )
    from core.r17_platform.db import StoredRecord

    runtime = build_f75_runtime(
        db_path=tmp_path / "manifest.db", env={R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    )
    calls = []
    runtime.service.adapter._pool_fn = lambda payload: calls.append(payload)
    req = AirgappedSovereignGpuApplianceCreateRequest.model_validate(CREATE_PAYLOAD)
    result, degraded, error = runtime.service.adapter.evaluate(
        tenant_id="tenant-a", req=req
    )
    material = {
        "scope": "manifest_review_v1",
        "manifest_sha256": result["manifest_sha256"],
        **result["manifest"],
    }
    assert runtime.service.adapter.verify_bundle_signature(
        material, result["manifest_signature"]
    )
    assert not calls and not degraded and error is None
    assert result["deployment_authorized"] is False
    legacy = StoredRecord(
        "legacy",
        "tenant-a",
        "idem",
        "fingerprint",
        "deployed",
        1,
        {
            "status": "deployed",
            "zero_internet_egress_verified": True,
            "offline_parity_pct": 100.0,
            "offline_model_hub_uri": "legacy-input",
        },
        "checksum",
        None,
        "now",
        "now",
    )
    projected = runtime.service._serialize(legacy)
    assert projected["status"] == "legacy_unverified"
    assert projected["payload"]["offline_parity_pct"] is None
    assert projected["payload"]["offline_model_hub_uri"] is None
    assert projected["payload"]["zero_internet_egress_verified"] is False
    assert legacy.payload["zero_internet_egress_verified"] is True
