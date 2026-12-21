"""Domain adapter for R17-F49 Real-Time WebGPU Interactive Canvas."""

from __future__ import annotations

from typing import Any, Callable

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)
from core.webgpu_canvas.realtime_webgpu_interactive_canvas_schema import (
    WebGpuCanvasCreateRequest,
)


class WebGpuCanvasAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        """Accept legacy constructor arguments without dispatching a stream."""

    def evaluate_session(
        self,
        *,
        tenant_id: str,
        req: WebGpuCanvasCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        session_spec = {
            "tenant_id": tenant_id,
            "session_label": req.session_label,
            "model_mode": req.model_mode,
            "resolution": req.resolution,
            "target_latency_ms": req.target_latency_ms,
            "draft_downscale_enabled": req.draft_downscale_enabled,
        }
        session_digest_sha256 = sha256_hex(canonical_json(session_spec))
        base_payload: dict[str, Any] = {
            "status": "preview",
            "evidence_scope": "local_preview",
            "stream_started": False,
            "session_label": req.session_label,
            "model_mode": req.model_mode,
            "resolution": req.resolution,
            "target_latency_ms": req.target_latency_ms,
            "sla_met": None,
            "observed_latency_ms": None,
            "draft_downscale_enabled": req.draft_downscale_enabled,
            "session_digest_sha256": session_digest_sha256,
            "kpi_target": "<200ms stroke update",
            "metadata": dict(req.metadata),
        }

        return base_payload, False, None
