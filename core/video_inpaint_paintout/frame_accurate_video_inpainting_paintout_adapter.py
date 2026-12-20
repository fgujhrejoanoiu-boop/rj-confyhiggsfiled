"""Domain adapter for R17-F56 Frame-Accurate Video Inpainting & Paintout."""

from __future__ import annotations

from typing import Any, Callable

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)
from core.video_inpaint_paintout.frame_accurate_video_inpainting_paintout_schema import (
    VideoInpaintPaintoutCreateRequest,
)

_RES_COST_MULTIPLIER = {
    "720p": 0.65,
    "1080p": 1.0,
    "4k": 2.4,
}


class VideoInpaintPaintoutAdapter:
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
        self, *, tenant_id: str, req: VideoInpaintPaintoutCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        total_frames = max(1, int(round(req.duration_sec * req.fps)))
        sorted_kf = sorted(set(req.keyframe_indices))
        bidirectional = req.mask_track_mode == "bidirectional_sam2"
        res_mult = _RES_COST_MULTIPLIER[req.resolution]
        # 5s 1080p 24fps (120 frames) -> ~11.4s (<15s KPI target)
        estimated_render_sec = round(
            (total_frames / 120.0) * 11.4 * res_mult * (1.05 if bidirectional else 1.0),
            3,
        )
        mask_drift_px = 0.65 if bidirectional else 2.8
        meets_15s_kpi = estimated_render_sec < 15.0

        mask_track_sha256 = sha256_hex(
            canonical_json(
                {
                    "tenant_id": tenant_id,
                    "clip_id": req.clip_id,
                    "keyframes": sorted_kf,
                    "mask_track_mode": req.mask_track_mode,
                    "inpaint_target": req.inpaint_target,
                }
            )
        )
        frame_attestation_hmac = hmac_sha256_hex(
            self._signing_secret,
            canonical_json(
                {
                    "tenant_id": tenant_id,
                    "clip_id": req.clip_id,
                    "mask_track_sha256": mask_track_sha256,
                    "total_frames": total_frames,
                }
            ),
        )

        base_result: dict[str, Any] = {
            "clip_id": req.clip_id,
            "resolution": req.resolution,
            "duration_sec": req.duration_sec,
            "fps": req.fps,
            "total_frames": total_frames,
            "mask_track_mode": req.mask_track_mode,
            "bidirectional_tracking": bidirectional,
            "inpaint_target": req.inpaint_target,
            "keyframe_indices": sorted_kf,
            "estimated_render_sec": estimated_render_sec,
            "meets_15s_kpi": meets_15s_kpi,
            "mask_drift_px": mask_drift_px,
            "mask_track_sha256": mask_track_sha256,
            "frame_attestation_hmac": frame_attestation_hmac,
            "status": "planned",
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            if self._pool_fn is not None:
                extra = self._pool_fn(dict(base_result))
                if isinstance(extra, dict):
                    merged = dict(base_result)
                    merged.update(extra)
                    return merged
            return dict(base_result)

        def _fallback() -> dict[str, Any]:
            degraded_payload = dict(base_result)
            degraded_payload["status"] = "degraded"
            degraded_payload["fallback_mode"] = "cpu_keyframe_mask_hold"
            return degraded_payload

        return self.breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
