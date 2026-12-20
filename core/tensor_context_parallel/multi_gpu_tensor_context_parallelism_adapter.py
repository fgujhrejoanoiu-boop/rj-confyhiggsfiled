"""Domain adapter for R17-F51 Multi-GPU Tensor/Context Parallelism."""

from __future__ import annotations

from typing import Any, Callable

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)
from core.tensor_context_parallel.multi_gpu_tensor_context_parallelism_schema import (
    FEATURE_CODE,
    KPI_TARGET,
    TensorContextParallelCreateRequest,
)

_RES_BASE_VRAM_GB = {"720p": 36.0, "1080p": 76.0, "4k": 152.0}
_MAX_H100_VRAM_GB = 80.0


class TensorContextParallelAdapter:
    """Computes Ring-Attention + xDiT multi-GPU sharding plans with VRAM OOM guards."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self._cb = circuit_breaker or TenantCircuitBreaker()

    def evaluate(
        self,
        *,
        tenant_id: str,
        req: TensorContextParallelCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        base_vram = _RES_BASE_VRAM_GB[req.resolution] * (req.duration_sec / 10.0)
        vram_per_gpu_gb = round(
            (base_vram / req.gpu_count)
            + (18.0 if req.model_family == "wan2.2" else 14.0),
            2,
        )
        if vram_per_gpu_gb > _MAX_H100_VRAM_GB:
            raise ValueError(
                f"Estimated VRAM {vram_per_gpu_gb}GB/GPU exceeds 80GB H100 limit; "
                "increase gpu_count or lower resolution."
            )

        scaling_efficiency = 0.84 if req.async_all_gather else 0.72
        estimated_speedup = round(1.0 + (req.gpu_count - 1) * scaling_efficiency, 2)
        manifest = {
            "feature_code": FEATURE_CODE,
            "tenant_id": tenant_id,
            "model_family": req.model_family,
            "gpu_count": req.gpu_count,
            "resolution": req.resolution,
            "duration_sec": req.duration_sec,
            "ring_attention_chunks": req.ring_attention_chunks,
            "async_all_gather": req.async_all_gather,
            "nvlink_isolated_pod": req.nvlink_isolated_pod,
            "vram_per_gpu_gb": vram_per_gpu_gb,
        }
        canonical = canonical_json(manifest)
        plan_sha256 = sha256_hex(canonical)
        plan_signature_hmac = hmac_sha256_hex(self._signing_secret, canonical)

        base_payload: dict[str, Any] = {
            "status": "planned",
            "model_family": req.model_family,
            "gpu_count": req.gpu_count,
            "resolution": req.resolution,
            "duration_sec": req.duration_sec,
            "ring_attention_chunks": req.ring_attention_chunks,
            "async_all_gather": req.async_all_gather,
            "nvlink_isolated_pod": req.nvlink_isolated_pod,
            "vram_per_gpu_gb": vram_per_gpu_gb,
            "estimated_speedup": estimated_speedup,
            "plan_sha256": plan_sha256,
            "plan_signature_hmac": plan_signature_hmac,
            "kpi_target": KPI_TARGET,
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            if self._pool_fn is not None:
                result["nvlink_ack"] = self._pool_fn(manifest)
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            return result

        return self._cb.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
