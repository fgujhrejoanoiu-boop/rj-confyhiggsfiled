"""Domain adapter for R17-F29 R02 Multilingual TTS & R10 Voice Command Mode."""

from __future__ import annotations

import math
from collections.abc import Callable
from typing import Any

from core.r17_platform.resilience import TenantCircuitBreaker
from core.voice_multimodal.r02_multilingual_tts_r10_voice_command_mode_schema import (
    VoiceSessionCreateRequest,
)

CONTRACT_REF = "OWN-09:contracts.audio.tts.http.v1"
_COMMAND_KEYWORDS: tuple[str, ...] = ("pause", "render", "cancel", "export")


def detect_command_intent(transcript_text: str, *, command_mode: bool) -> str | None:
    """Recognize an explicit standalone command hint, not conversational speech."""
    if not command_mode:
        return None
    normalized = transcript_text.strip().casefold().rstrip(".!?").rstrip()
    return normalized if normalized in _COMMAND_KEYWORDS else None


def build_vad_frame_schedule(
    transcript_text: str,
    *,
    codec: str,
    vad_threshold: float,
) -> dict[str, Any]:
    """Estimate frame counts from text length. No audio or VAD model is used."""
    text_len = max(len(transcript_text.strip()), 1)
    frame_ms = 32
    estimated_duration_ms = max(320, text_len * 55)
    total_frames = max(1, math.ceil(estimated_duration_ms / frame_ms))
    silence_hangover_frames = max(4, round((1.0 - vad_threshold) * 16))
    return {
        "engine": "text_length_estimate",
        "requested_codec": codec,
        "frame_ms": frame_ms,
        "vad_threshold": vad_threshold,
        "estimated_duration_ms": estimated_duration_ms,
        "total_frames": total_frames,
        "endpoint_frame": total_frames + silence_hangover_frames,
        "silence_hangover_frames": silence_hangover_frames,
        "estimated_chunks": total_frames,
    }


class MultilingualVoiceAdapter:
    """Prepares local text metadata without invoking speech or action providers."""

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
        # Do not invoke a provider or execute a command from text metadata.
        return (
            {
                "contract_ref": CONTRACT_REF,
                "owner": "OWN-09",
                "status": "pending",
                "locale": req.locale,
                "voice_profile": req.voice_profile,
                "codec": req.codec,
                "vad_threshold": req.vad_threshold,
                "command_mode": req.command_mode,
                "command_hint": command_intent,
                "command_executed": False,
                "audio_generated": False,
                "reported_ttfa_ms": req.ttfa_ms,
                "frame_estimate": vad_schedule,
                "synthesis_mode": "text_metadata_preview",
            },
            False,
            None,
        )
