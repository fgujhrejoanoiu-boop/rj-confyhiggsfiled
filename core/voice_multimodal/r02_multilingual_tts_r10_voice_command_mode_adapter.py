"""Domain adapter for R17-F29 R02 Multilingual TTS & R10 Voice Command Mode."""

from __future__ import annotations

import hashlib
import hmac
import math
from collections.abc import Callable
from typing import Any

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)
from core.voice_multimodal.r02_multilingual_tts_r10_voice_command_mode_schema import (
    VoiceSessionCreateRequest,
)

CONTRACT_REF = "OWN-09:contracts.audio.tts.http.v1"
_COMMAND_KEYWORDS: tuple[str, ...] = ("pause", "render", "cancel", "export")


def detect_command_intent(transcript_text: str, *, command_mode: bool) -> str | None:
    """Detect a deterministic voice command intent when command mode is active."""
    if not command_mode:
        return None
    normalized = transcript_text.strip().lower()
    for keyword in _COMMAND_KEYWORDS:
        if keyword in normalized:
            return keyword
    return "general_command"


def build_vad_frame_schedule(
    transcript_text: str,
    *,
    codec: str,
    vad_threshold: float,
) -> dict[str, Any]:
    """Compute Silero VAD endpointing schedule and deterministic chunk count."""
    text_len = max(len(transcript_text.strip()), 1)
    frame_ms = 32
    estimated_duration_ms = max(320, text_len * 55)
    total_frames = max(1, math.ceil(estimated_duration_ms / frame_ms))
    silence_hangover_frames = max(4, round((1.0 - vad_threshold) * 16))
    bytes_per_chunk = 320 if codec == "opus" else 1280
    estimated_bytes = total_frames * bytes_per_chunk
    chunk_count = max(1, math.ceil(estimated_bytes / bytes_per_chunk))

    return {
        "engine": "silero_vad_v5",
        "frame_ms": frame_ms,
        "vad_threshold": vad_threshold,
        "estimated_duration_ms": estimated_duration_ms,
        "total_frames": total_frames,
        "endpoint_frame": total_frames + silence_hangover_frames,
        "silence_hangover_frames": silence_hangover_frames,
        "chunk_count": chunk_count,
    }


class MultilingualVoiceAdapter:
    """Synthesizes multilingual TTS stream metadata with HMAC-SHA256 signatures."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self.signing_secret = signing_secret
        self.pool_fn = pool_fn
        self.circuit_breaker = circuit_breaker or TenantCircuitBreaker()

    def synthesize_session(
        self, *, tenant_id: str, req: VoiceSessionCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        vad_schedule = build_vad_frame_schedule(
            req.transcript_text,
            codec=req.codec,
            vad_threshold=req.vad_threshold,
        )
        command_intent = detect_command_intent(
            req.transcript_text, command_mode=req.command_mode
        )
        sla_met = req.ttfa_ms < 220.0

        digest_material = {
            "tenant_id": tenant_id,
            "locale": req.locale,
            "voice_profile": req.voice_profile,
            "transcript_text": req.transcript_text,
            "codec": req.codec,
            "vad_threshold": req.vad_threshold,
            "command_mode": req.command_mode,
            "command_intent": command_intent,
            "chunk_count": vad_schedule["chunk_count"],
        }
        canonical = canonical_json(digest_material)
        stream_digest = sha256_hex(canonical)
        stream_signature = hmac.new(
            self.signing_secret, canonical.encode("utf-8"), hashlib.sha256
        ).hexdigest()

        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF,
            "owner": "OWN-09",
            "status": "streaming",
            "locale": req.locale,
            "voice_profile": req.voice_profile,
            "codec": req.codec,
            "vad_threshold": req.vad_threshold,
            "command_mode": req.command_mode,
            "command_intent": command_intent,
            "ttfa_ms": req.ttfa_ms,
            "sla_met": sla_met,
            "chunk_count": vad_schedule["chunk_count"],
            "vad_schedule": vad_schedule,
            "stream_digest": stream_digest,
            "stream_signature": stream_signature,
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "streaming"
            result["synthesis_mode"] = "multilingual_tts_stream"
            if self.pool_fn is not None:
                result["pool_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "locale": req.locale,
                        "codec": req.codec,
                        "stream_digest": stream_digest,
                        "chunk_count": vad_schedule["chunk_count"],
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            result["synthesis_mode"] = "text_only_fallback"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
