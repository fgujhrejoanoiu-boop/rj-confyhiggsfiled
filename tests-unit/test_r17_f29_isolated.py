"""Isolated end-to-end API, Auth, IDOR, SSE, rate-limit, and console tests for R17-F29."""

from __future__ import annotations

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
import pytest

from api_server.routes.r17_f29_routes import (
    build_f29_runtime,
    register_r17_f29_routes,
)
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV
from core.r17_platform.resilience import TenantTokenBucketLimiter

TEST_SECRET = "r17-f29-isolated-test-signing-secret-with-strong-entropy-0123456789"
ROADMAP_PREFIX = (
    "/api/v2/rj_confyhiggsfiled/r02-multilingual-tts-r10-voice-command-mode"
)
SHORT_PREFIX = "/api/v2/r17/voice-multimodal"
CREATE_PAYLOAD = {
    "locale": "hi-IN",
    "voice_profile": "kalighat_narrator",
    "transcript_text": "render scene one now",
    "codec": "opus",
    "vad_threshold": 0.55,
    "command_mode": True,
    "ttfa_ms": 115.0,
}
PATCH_PAYLOAD = {"expected_version": 1, "status": "archived"}


@pytest.mark.asyncio
async def test_f29_isolated_crud_auth_idor_sse_and_console(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f29_runtime(db_path=tmp_path / "f29_api.db", env=env)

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
    register_r17_f29_routes(app, runtime)
    create_body = dict(CREATE_PAYLOAD)

    async with TestClient(TestServer(app)) as client:
        console_resp = await client.get("/console/r17/f29")
        assert console_resp.status == 200
        assert console_resp.headers.get("Cache-Control") == "no-store"
        html = await console_resp.text()
        assert "R17-F29" in html
        assert SHORT_PREFIX in html

        unauth = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "x-tenant-id": "tenant-a",
                "x-actor-id": "spoof",
                "x-actor-roles": "admin",
                "Idempotency-Key": "idem-unauth-f29",
            },
        )
        assert unauth.status == 401

        forbidden = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_ro,
                "Idempotency-Key": "idem-ro-f29",
            },
        )
        assert forbidden.status == 403

        bad_req = await client.post(
            ROADMAP_PREFIX,
            json={"unexpected_field": 123},
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-bad-f29",
            },
        )
        assert bad_req.status == 400

        created = await client.post(
            ROADMAP_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f29",
            },
        )
        assert created.status == 201
        assert created.headers.get("Cache-Control") == "no-store"
        created_data = await created.json()
        rid = created_data["id"]
        assert created_data["feature_id"] == "R17-F29"
        assert created_data["tenant_id"] == "tenant-a"
        assert created_data["version"] == 1
        assert created_data["status"] == "pending"
        assert created_data["payload"]["audio_generated"] is False
        assert created_data["payload"]["command_hint"] is None
        assert created_data["payload"]["command_executed"] is False
        assert (
            created_data["payload"]["frame_estimate"]["engine"]
            == "text_length_estimate"
        )
        assert "stream_signature" not in created_data["payload"]

        replayed = await client.post(
            SHORT_PREFIX,
            json=create_body,
            headers={
                "X-API-Key": token_a,
                "Idempotency-Key": "idem-create-f29",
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

        unsupported = await client.patch(
            f"{SHORT_PREFIX}/{rid}",
            json={"expected_version": 1, "status": "completed"},
            headers={"X-API-Key": token_a},
        )
        assert unsupported.status == 400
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
async def test_f29_rate_limit_429_and_signed_session(tmp_path) -> None:
    env = {R17_AUTH_SIGNING_SECRET_ENV: TEST_SECRET}
    runtime = build_f29_runtime(db_path=tmp_path / "f29_rl.db", env=env)
    runtime.service.limiter = TenantTokenBucketLimiter(capacity=1, refill_per_sec=0.0)

    session_token, _ = runtime.auth_store.issue_signed_session(
        tenant_id="tenant-rl",
        actor_id="actor-rl",
        roles=["operator"],
        signing_secret=TEST_SECRET.encode("utf-8"),
    )
    app = web.Application()
    register_r17_f29_routes(app, runtime)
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


def test_voice_preview_has_no_provider_side_effects_or_substring_commands():
    from core.voice_multimodal import (
        MultilingualVoiceAdapter,
        VoiceSessionCreateRequest,
    )
    from core.voice_multimodal.r02_multilingual_tts_r10_voice_command_mode_adapter import (
        detect_command_intent,
    )

    assert detect_command_intent("Pause!", command_mode=True) == "pause"
    assert detect_command_intent("pause", command_mode=False) is None
    for phrase in ("pause later", "do not cancel", "renderer", "পজ করুন"):
        assert detect_command_intent(phrase, command_mode=True) is None

    def speech(_payload):
        pytest.fail("text preview must not call a speech provider")

    adapter = MultilingualVoiceAdapter(
        signing_secret=TEST_SECRET.encode(), pool_fn=speech
    )
    req = VoiceSessionCreateRequest(**{**CREATE_PAYLOAD, "transcript_text": "pause"})
    result, _, _ = adapter.synthesize_session(tenant_id="example-tenant", req=req)
    assert result["command_hint"] == "pause"
    assert result["command_executed"] is False
    assert result["audio_generated"] is False
    assert result["synthesis_mode"] == "text_metadata_preview"
