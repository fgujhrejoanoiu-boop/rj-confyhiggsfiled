"""Domain adapter for R17-F74 Video Camera-Control & Motion-Brush DAG."""

from __future__ import annotations

import hashlib
import hmac
import math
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
        edge_pairs.append((edge.source_node, edge.target_node))

    try:
        return kahn_topological_sort(sorted(node_ids), edge_pairs)
    except ValueError as exc:
        msg = str(exc).lower()
        if "cycle" in msg or "self-loop" in msg:
            raise ValueError("Motion-brush DAG contains a cycle.") from exc
        raise


def _compute_trajectory_metrics(
    keyframes: list[CameraKeyframe], *, optical_flow_smooth_pass: bool
) -> dict[str, Any]:
    """Compute deterministic spline path length, jitter index, and fidelity KPI."""
    path_length = 0.0
    velocities: list[tuple[float, float, float, float]] = []

    for idx in range(1, len(keyframes)):
        prev = keyframes[idx - 1]
        curr = keyframes[idx]
        dt = float(curr.frame_index - prev.frame_index)
        d_pan = curr.pan_deg - prev.pan_deg
        d_tilt = curr.tilt_deg - prev.tilt_deg
        d_dolly = curr.dolly_m - prev.dolly_m
        d_orbit = curr.orbit_deg - prev.orbit_deg

        segment_len = math.sqrt(d_pan**2 + d_tilt**2 + d_dolly**2 + d_orbit**2)
        path_length += segment_len
        velocities.append((d_pan / dt, d_tilt / dt, d_dolly / dt, d_orbit / dt))

    if len(velocities) >= 2:
        accel_norms: list[float] = []
        for idx in range(1, len(velocities)):
            v0 = velocities[idx - 1]
            v1 = velocities[idx]
            accel = math.sqrt(sum((v1[i] - v0[i]) ** 2 for i in range(4)))
            accel_norms.append(accel)
        raw_jitter = sum(accel_norms) / float(len(accel_norms))
    else:
        raw_jitter = 0.0

    if optical_flow_smooth_pass:
        jitter_index = raw_jitter * 0.30
        fidelity_pct = max(88.0, min(99.5, 96.8 - jitter_index * 1.5))
    else:
        jitter_index = raw_jitter
        fidelity_pct = max(62.0, min(84.5, 79.5 - jitter_index * 1.5))

    fidelity_pct_rounded = round(fidelity_pct, 2)
    return {
        "spline_path_length": round(path_length, 4),
        "raw_jitter_index": round(raw_jitter, 4),
        "jitter_index": round(jitter_index, 4),
        "trajectory_fidelity_pct": fidelity_pct_rounded,
        "fidelity_kpi_met": fidelity_pct_rounded > 85.0,
    }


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
        metrics = _compute_trajectory_metrics(
            req.keyframes, optical_flow_smooth_pass=req.optical_flow_smooth_pass
        )

        signature_material = {
            "tenant_id": tenant_id,
            "shot_id": req.shot_id,
            "controller_engine": req.controller_engine,
            "fps": req.fps,
            "keyframes": [kf.model_dump() for kf in req.keyframes],
            "dag_topological_order": dag_order,
            "optical_flow_smooth_pass": req.optical_flow_smooth_pass,
            "spline_path_length": metrics["spline_path_length"],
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
            "optical_flow_smooth_pass": req.optical_flow_smooth_pass,
            "spline_path_length": metrics["spline_path_length"],
            "raw_jitter_index": metrics["raw_jitter_index"],
            "jitter_index": metrics["jitter_index"],
            "trajectory_fidelity_pct": metrics["trajectory_fidelity_pct"],
            "fidelity_kpi_met": metrics["fidelity_kpi_met"],
            "trajectory_signature": trajectory_signature,
            "status": "trajectory_compiled",
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            if self._pool_fn is not None:
                try:
                    extra = self._pool_fn(dict(base_result))
                except Exception as exc:
                    raise RuntimeError(f"pool_fn failed: {exc}") from exc
                if isinstance(extra, dict):
                    merged = dict(base_result)
                    merged.update(extra)
                    return merged
            return dict(base_result)

        def _fallback() -> dict[str, Any]:
            degraded_payload = dict(base_result)
            degraded_payload["status"] = "degraded"
            degraded_payload["fallback_mode"] = "linear_keyframe_interpolation"
            return degraded_payload

        result, degraded, fallback_err = self.breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
        if degraded and fallback_err is not None:
            result = dict(result)
            result["fallback_envelope"] = fallback_err
        return result, degraded, fallback_err
