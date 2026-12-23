"""Domain adapter for R17-F56 Frame-Accurate Video Inpainting & Paintout."""

from __future__ import annotations

from typing import Any, Callable
import hmac

from core.r17_platform.resilience import (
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
        # Preview does not dispatch uncontrolled rendering.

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

        manifest = {
            "tenant_id": tenant_id,
            "clip_id": req.clip_id,
            "resolution": req.resolution,
            "duration_sec": req.duration_sec,
            "fps": req.fps,
            "total_frames": total_frames,
            "mask_track_mode": req.mask_track_mode,
            "inpaint_target": req.inpaint_target,
            "keyframe_indices": sorted_kf,
        }
        plan_digest = sha256_hex(canonical_json(manifest))
        plan_signature = hmac_sha256_hex(
            self._signing_secret, f"r17-f56-plan-v1:{plan_digest}"
        )

        base_result: dict[str, Any] = {
            "clip_id": req.clip_id,
            "resolution": req.resolution,
            "duration_sec": req.duration_sec,
            "fps": req.fps,
            "total_frames": total_frames,
            "mask_track_mode": req.mask_track_mode,
            "bidirectional_tracking_requested": bidirectional,
            "mask_tracking_verified": False,
            "inpaint_target": req.inpaint_target,
            "keyframe_indices": sorted_kf,
            "estimated_render_sec": estimated_render_sec,
            "plan_digest": plan_digest,
            "plan_signature": plan_signature,
            "evidence_scope": "local_plan",
            "estimate_basis": "configuration_heuristic",
            "status": "planned",
            "metadata": dict(req.metadata),
        }

        return base_result, False, None

    def verify_plan(self, payload: dict[str, Any], tenant_id: str) -> bool:
        try:
            if payload.get("evidence_scope") != "local_plan":
                return False
            manifest = {
                key: payload[key]
                for key in (
                    "clip_id",
                    "resolution",
                    "duration_sec",
                    "fps",
                    "total_frames",
                    "mask_track_mode",
                    "inpaint_target",
                    "keyframe_indices",
                )
            }
            manifest["tenant_id"] = tenant_id
            pin = sha256_hex(canonical_json(manifest))
            sig = payload["plan_signature"]
            return (
                payload["plan_digest"] == pin
                and isinstance(sig, str)
                and sig.isascii()
                and hmac.compare_digest(
                    sig, hmac_sha256_hex(self._signing_secret, f"r17-f56-plan-v1:{pin}")
                )
            )
        except (KeyError, ValueError, TypeError):
            return False
