"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F73."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f73_routes import (
    build_f73_runtime,
    register_r17_f73_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f73-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = "/api/v2/rj_confyhiggsfiled/automated-upscale-denoise-and-print-300dpi"
SHORT_PREFIX = "/api/v2/r17/automated-upscale-print-300dpi"
CREATE_PAYLOAD = {
    "asset_id": "billboard-keyart-01",
    "upscaler_engine": "SUPIR_v0Q",
    "source_width_px": 2048,
    "source_height_px": 1024,
    "scale_factor": 4,
    "tile_size_px": 1024,
    "latent_overlap_px": 128,
    "denoise_strength": 0.35,
    "target_dpi": 300,
    "cmyk_icc_profile": "ISOcoated_v2_300_eci.icc",
    "metadata": {"campaign": "q4"},
}
PATCH_PAYLOAD = {"expected_version": 1, "metadata": {"reviewed": True}}


@pytest.mark.asyncio
async def test_f73_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f73_runtime(db_path=tmp_path / "f73_api.db", env=env)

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
    register_r17_f73_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f73")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F73" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f73",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f73",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f73",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f73",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F73"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1
        payload = created_data["payload"]
        assert payload["status"] == "print_plan"
        assert payload["tile_seam_delta"] is None
        assert payload["print_proof_signature"] is None
        # A single tile covers a 1024px axis, even with a smaller stride.
        exact = await client.post(
            SHORT_PREFIX,
            json={**create_body, "source_width_px": 256, "source_height_px": 256},
            headers={"X-API-Key": token_a, "Idempotency-Key": "exact-tile"},
        )
        assert exact.status == 201
        plan = (await exact.json())["payload"]
        assert plan["total_tiles"] == 1
        assert plan["tile_x_intervals"] == [[0, 1024]]
        assert plan["tile_y_intervals"] == [[0, 1024]]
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
                "Idempotency-Key": "idem-create-f73",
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
async def test_f73_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f73_runtime(db_path=tmp_path / "f73_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f73_routes(app, runtime)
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


def test_f73_tile_plan_covers_odd_edges_without_provider():
    from core.automated_upscale_print_300dpi import (
        AutomatedUpscalePrintAdapter,
        AutomatedUpscalePrintCreateRequest,
    )

    calls = []
    adapter = AutomatedUpscalePrintAdapter(
        signing_secret=b"test", pool_fn=lambda payload: calls.append(payload)
    )
    req = AutomatedUpscalePrintCreateRequest.model_validate(
        {
            **CREATE_PAYLOAD,
            "source_width_px": 257,
            "source_height_px": 601,
        }
    )
    result, degraded, error = adapter.evaluate(tenant_id="tenant-test", req=req)
    assert result["tile_x_intervals"] == [[0, 1024], [896, 1028]]
    assert result["tile_y_intervals"] == [[0, 1024], [896, 1920], [1792, 2404]]
    assert result["total_tiles"] == 6
    assert result["rendered"] is False
    assert result["icc_conversion_verified"] is False
    assert not calls and not degraded and error is None
