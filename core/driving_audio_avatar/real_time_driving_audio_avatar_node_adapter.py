"""Domain adapter for R17-F57 Real-Time Driving-Audio Avatar Node."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.driving_audio_avatar.real_time_driving_audio_avatar_node_schema import (
    FEATURE_CODE,
    KPI_TARGET,
    DrivingAudioAvatarCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)

_BASE_LIPSYNC_OFFSET_MS = {"musetalk": 18.5, "liveportrait": 24.0}
_TEETH_RESTORATION_OVERHEAD_MS = 4.5
_LIPSYNC_KPI_THRESHOLD_MS = 35.0


def estimate_lipsync_offset_ms(
    *, engine: str, teeth_restoration_pass: str
) -> tuple[float, bool]:
    """Compute deterministic lip-sync offset (ms) and 35ms KPI status."""
    offset = _BASE_LIPSYNC_OFFSET_MS[engine]
    if teeth_restoration_pass != "none":
        offset += _TEETH_RESTORATION_OVERHEAD_MS
    return offset, offset < _LIPSYNC_KPI_THRESHOLD_MS


class DrivingAudioAvatarAdapter:
    """Plans real-time driving-audio avatar synthesis with consent attestation."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self.breaker = TenantCircuitBreaker(failure_threshold=5, open_window_sec=30.0)

    def evaluate(
        self,
        *,
        tenant_id: str,
        req: DrivingAudioAvatarCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        voice_consent_sha256 = sha256_hex(req.voice_consent_token)
        face_consent_sha256 = sha256_hex(req.face_consent_token)
        estimated_lipsync_offset_ms, meets_35ms_kpi = estimate_lipsync_offset_ms(
            engine=req.engine,
            teeth_restoration_pass=req.teeth_restoration_pass,
        )

        consent_attestation = {
            "feature_code": FEATURE_CODE,
            "tenant_id": tenant_id,
            "avatar_id": req.avatar_id,
            "voice_consent_sha256": voice_consent_sha256,
            "face_consent_sha256": face_consent_sha256,
            "consent_verified": req.consent_verified,
        }
        consent_attestation_hmac = hmac_sha256_hex(
            self._signing_secret, canonical_json(consent_attestation)
        )

        manifest = {
            "feature_code": FEATURE_CODE,
            "tenant_id": tenant_id,
            "avatar_id": req.avatar_id,
            "audio_source_ref": req.audio_source_ref,
            "engine": req.engine,
            "voice_consent_sha256": voice_consent_sha256,
            "face_consent_sha256": face_consent_sha256,
            "consent_verified": req.consent_verified,
            "target_fps": req.target_fps,
            "audio_sample_rate_hz": req.audio_sample_rate_hz,
            "teeth_restoration_pass": req.teeth_restoration_pass,
            "duration_sec": req.duration_sec,
            "estimated_lipsync_offset_ms": estimated_lipsync_offset_ms,
            "meets_35ms_kpi": meets_35ms_kpi,
        }
        avatar_plan_digest = sha256_hex(canonical_json(manifest))

        base_payload: dict[str, Any] = {
            "status": "ready",
            "avatar_id": req.avatar_id,
            "audio_source_ref": req.audio_source_ref,
            "engine": req.engine,
            "voice_consent_sha256": voice_consent_sha256,
            "face_consent_sha256": face_consent_sha256,
            "consent_verified": req.consent_verified,
            "target_fps": req.target_fps,
            "audio_sample_rate_hz": req.audio_sample_rate_hz,
            "teeth_restoration_pass": req.teeth_restoration_pass,
            "duration_sec": req.duration_sec,
            "estimated_lipsync_offset_ms": estimated_lipsync_offset_ms,
            "meets_35ms_kpi": meets_35ms_kpi,
            "consent_attestation_hmac": consent_attestation_hmac,
            "avatar_plan_digest": avatar_plan_digest,
            "kpi_target": KPI_TARGET,
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            if self._pool_fn is not None:
                result["node_ack"] = self._pool_fn(manifest)
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            return result

        return self.breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
