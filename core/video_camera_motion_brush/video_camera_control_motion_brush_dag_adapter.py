"""Domain adapter for R17-F74 Video Camera-Control & Motion-Brush DAG."""

from __future__ import annotations

import hashlib
import hmac
from typing import Any, Callable

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    kahn_topological_sort,
)
from core.video_camera_motion_brush.video_camera_control_motion_brush_dag_schema import (
    CameraKeyframe,
    MotionBrushEdge,
    VideoCameraMotionBrushCreateRequest,
)


def _validate_keyframes(keyframes: list[CameraKeyframe]) -> None:
    """Validate strictly increasing frame_index values across keyframes."""
    for idx in range(1, len(keyframes)):
        prev_frame = keyframes[idx - 1].frame_index
        curr_frame = keyframes[idx].frame_index
        if curr_frame <= prev_frame:
            raise ValueError(
                f"Keyframe frame_index must be strictly increasing "
                f"(got {prev_frame} followed by {curr_frame} at index {idx})."
            )


def _compile_motion_brush_dag(edges: list[MotionBrushEdge]) -> tuple[list[str], int]:
    """Run deterministic Kahn topological sort and reject cycles."""
    if not edges:
        return [], 0

    node_ids: set[str] = set()
    edge_pairs: list[tuple[str, str]] = []
    for edge in edges:
        node_ids.add(edge.source_node)
        node_ids.add(edge.target_node)
        pair = (edge.source_node, edge.target_node)
        if pair in edge_pairs:
            raise ValueError("Duplicate motion-brush edge.")
        edge_pairs.append(pair)

    try:
        return kahn_topological_sort(sorted(node_ids), edge_pairs)
    except ValueError as exc:
        msg = str(exc).lower()
        if "cycle" in msg or "self-loop" in msg:
            raise ValueError("Motion-brush DAG contains a cycle.") from exc
        raise


def _interpolate_frames(keyframes: list[CameraKeyframe]) -> list[dict[str, Any]]:
    """Produce deterministic, bounded linear samples in the input units."""
    axes = ("pan_deg", "tilt_deg", "dolly_m", "orbit_deg")
    samples: list[dict[str, Any]] = []
    for start, end in zip(keyframes, keyframes[1:]):
        span = end.frame_index - start.frame_index
        for frame in range(start.frame_index, end.frame_index):
            if frame == start.frame_index:
                samples.append(start.model_dump())
                continue
            fraction = (frame - start.frame_index) / span
            samples.append(
                {
                    "frame_index": frame,
                    **{
                        axis: round(
                            getattr(start, axis)
                            + fraction * (getattr(end, axis) - getattr(start, axis)),
                            8,
                        )
                        for axis in axes
                    },
                }
            )
    samples.append(keyframes[-1].model_dump())
    return samples


class VideoCameraMotionBrushAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self.breaker = TenantCircuitBreaker(failure_threshold=5, open_window_sec=30.0)

    def sign_trajectory(self, payload: dict[str, Any]) -> str:
        """Compute deterministic HMAC-SHA256 signature for trajectory payload."""
        raw = canonical_json(payload).encode("utf-8")
        return hmac.new(self._signing_secret, raw, hashlib.sha256).hexdigest()

    def verify_trajectory_signature(
        self, payload: dict[str, Any], signature: str
    ) -> bool:
        """Verify HMAC-SHA256 trajectory signature in constant time."""
        expected = self.sign_trajectory(payload)
        return hmac.compare_digest(expected, signature)

    def evaluate(
        self, *, tenant_id: str, req: VideoCameraMotionBrushCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        _validate_keyframes(req.keyframes)
        dag_order, dag_depth = _compile_motion_brush_dag(req.motion_brush_edges)
        frames = _interpolate_frames(req.keyframes)
        edges = [edge.model_dump() for edge in req.motion_brush_edges]
        signature_material = {
            "tenant_id": tenant_id,
            "shot_id": req.shot_id,
            "controller_engine": req.controller_engine,
            "fps": req.fps,
            "keyframes": [kf.model_dump() for kf in req.keyframes],
            "dag_topological_order": dag_order,
            "motion_brush_edges": edges,
            "frame_samples": frames,
            "optical_flow_requested": req.optical_flow_smooth_pass,
            "interpolation": "linear",
        }
        trajectory_signature = self.sign_trajectory(signature_material)

        frame_span = req.keyframes[-1].frame_index - req.keyframes[0].frame_index
        base_result: dict[str, Any] = {
            "shot_id": req.shot_id,
            "controller_engine": req.controller_engine,
            "fps": req.fps,
            "keyframe_count": len(req.keyframes),
            "frame_span": frame_span,
            "dag_topological_order": dag_order,
            "dag_depth": dag_depth,
            "optical_flow_requested": req.optical_flow_smooth_pass,
            "optical_flow_smooth_pass": False,
            "motion_brush_edges": edges,
            "keyframes": signature_material["keyframes"],
            "frame_samples": frames,
            "interpolation": "linear",
            "spline_path_length": None,
            "raw_jitter_index": None,
            "jitter_index": None,
            "trajectory_fidelity_pct": None,
            "fidelity_kpi_met": None,
            "trajectory_signature": trajectory_signature,
            "trajectory_signature_material": signature_material,
            "status": "trajectory_draft",
            "rendered": False,
            "metadata": dict(req.metadata),
        }

        return base_result, False, None
