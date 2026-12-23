"""Domain adapter for R17-F57 Real-Time Driving-Audio Avatar Node."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.driving_audio_avatar.real_time_driving_audio_avatar_node_schema import (
    DrivingAudioAvatarCreateRequest,
)


class DrivingAudioAvatarAdapter:
    """Expose configuration only, with no synthesis or consent authority."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        # Retain the runtime constructor contract; never dispatch a worker here.
        self._pool_fn = pool_fn

    def evaluate(
        self, *, tenant_id: str, req: DrivingAudioAvatarCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        return (
            {
                "status": "blocked_pending_consent",
                "engine": req.engine,
                "target_fps": req.target_fps,
                "audio_sample_rate_hz": req.audio_sample_rate_hz,
                "teeth_restoration_pass": req.teeth_restoration_pass,
                "duration_sec": req.duration_sec,
                "consent_verified": False,
                "worker_dispatched": False,
            },
            False,
            None,
        )
