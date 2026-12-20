"""Domain adapter for R17-F49 Real-Time WebGPU Interactive Canvas."""

from __future__ import annotations

from typing import Any, Callable

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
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
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self.circuit_breaker = circuit_breaker or TenantCircuitBreaker()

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
        session_hmac = hmac_sha256_hex(
            self._signing_secret, f"{tenant_id}:{session_digest_sha256}"
        )

        base_payload: dict[str, Any] = {
            "status": "streaming",
            "session_label": req.session_label,
            "model_mode": req.model_mode,
            "resolution": req.resolution,
            "target_latency_ms": req.target_latency_ms,
            "sla_met": req.target_latency_ms < 200.0,
            "draft_downscale_enabled": req.draft_downscale_enabled,
            "session_digest_sha256": session_digest_sha256,
            "session_hmac": session_hmac,
            "kpi_target": "<200ms stroke update",
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            if self._pool_fn is not None:
                result["stream_ack"] = self._pool_fn(session_spec)
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
