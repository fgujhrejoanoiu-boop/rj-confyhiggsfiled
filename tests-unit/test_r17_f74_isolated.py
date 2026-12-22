"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F74."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f74_routes import (
    build_f74_runtime,
    register_r17_f74_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f74-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/video-camera-control-and-motion-brush-dag"
SHORT_PREFIX = "/api/v2/r17/video-camera-motion-brush"
CREATE_PAYLOAD = {
    "shot_id": "shot-dolly-01",
    "controller_engine": "CameraCtrl+MotionBrush",
    "fps": 24,
    "keyframes": [
        {
            "frame_index": 0,
            "pan_deg": 0.0,
            "tilt_deg": 0.0,
            "dolly_m": 0.0,
            "orbit_deg": 0.0,
        },
        {
            "frame_index": 24,
            "pan_deg": 12.0,
            "tilt_deg": -4.0,
            "dolly_m": 2.5,
            "orbit_deg": 15.0,
        },
    ],
    "motion_brush_edges": [
        {"source_node": "camera_spline", "target_node": "optical_flow_smooth"}
    ],
    "optical_flow_smooth_pass": True,
    "metadata": {"scene": "intro"},
}
PATCH_PAYLOAD = {"expected_version": 1, "metadata": {"reviewed": True}}


@pytest.mark.asyncio
async def test_f74_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f74_runtime(db_path=tmp_path / "f74_api.db", env=env)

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
    register_r17_f74_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f74")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F74" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f74",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f74",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f74",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f74",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F74"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1
        payload = created_data["payload"]
        assert payload["status"] == "trajectory_draft"
        assert payload["trajectory_fidelity_pct"] is None
        assert payload["fidelity_kpi_met"] is None
        assert payload["optical_flow_smooth_pass"] is False
        assert payload["optical_flow_requested"] is True
        assert len(payload["frame_samples"]) == 25
        assert payload["frame_samples"][12]["pan_deg"] == 6.0
        assert payload["frame_samples"][24]["dolly_m"] == 2.5
        assert payload["motion_brush_edges"] == CREATE_PAYLOAD["motion_brush_edges"]
        false_completion = await client.patch(
            f"{SHORT_PREFIX}/{rid}",
            json={"expected_version": 1, "status": "completed"},
            headers={"X-API-Key": token_a},
        )
        assert false_completion.status == 400

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f74",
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
async def test_f74_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f74_runtime(db_path=tmp_path / "f74_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f74_routes(app, runtime)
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


def test_f74_signed_draft_samples_and_graph_integrity():
    from copy import deepcopy
    from core.video_camera_motion_brush import (
        VideoCameraMotionBrushAdapter,
        VideoCameraMotionBrushCreateRequest,
    )

    calls = []
    adapter = VideoCameraMotionBrushAdapter(
        signing_secret=b"test", pool_fn=lambda payload: calls.append(payload)
    )
    payload = deepcopy(CREATE_PAYLOAD)
    payload["keyframes"].insert(1, {"frame_index": 12, "pan_deg": 6.123456789})
    req = VideoCameraMotionBrushCreateRequest.model_validate(payload)
    result, degraded, error = adapter.evaluate(tenant_id="tenant-test", req=req)
    assert result["frame_samples"][12]["pan_deg"] == 6.123456789
    assert [frame["frame_index"] for frame in result["frame_samples"]] == list(
        range(25)
    )
    material = result["trajectory_signature_material"]
    signature = result["trajectory_signature"]
    assert adapter.verify_trajectory_signature(material, signature)
    tampered = deepcopy(material)
    tampered["motion_brush_edges"][0]["target_node"] = "other"
    assert not adapter.verify_trajectory_signature(tampered, signature)
    assert not calls and not degraded and error is None
    payload["motion_brush_edges"] *= 2
    with pytest.raises(ValueError, match="Duplicate"):
        adapter.evaluate(
            tenant_id="tenant-test",
            req=VideoCameraMotionBrushCreateRequest.model_validate(payload),
        )
