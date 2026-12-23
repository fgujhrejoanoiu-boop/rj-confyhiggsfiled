"""Domain adapter for R17-F51 Multi-GPU Tensor/Context Parallelism."""

from __future__ import annotations

from math import ceil
from typing import Any, Callable

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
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
    """Estimate multi-GPU memory requirements without allocating a pod."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        """Accept legacy constructor arguments without allocating resources."""

    def evaluate(
        self,
        *,
        tenant_id: str,
        req: TensorContextParallelCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        base_vram = _RES_BASE_VRAM_GB[req.resolution] * (req.duration_sec / 10.0)
        model_overhead_gb = 18.0 if req.model_family == "wan2.2" else 14.0
        unrounded_vram = base_vram / req.gpu_count + model_overhead_gb
        min_gpu_count = ceil(base_vram / (_MAX_H100_VRAM_GB - model_overhead_gb))
        if req.gpu_count < min_gpu_count:
            raise ValueError(
                f"The local estimate requires at least {min_gpu_count} 80GB GPUs; "
                "increase gpu_count or lower workload size."
            )
        vram_per_gpu_gb = round(unrounded_vram, 2)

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
            "allocation_started": False,
            "isolation_verified": False,
            "estimate_basis": "configuration_heuristic",
            "estimated_min_gpu_count": min_gpu_count,
            "assumed_vram_budget_gb_per_gpu": _MAX_H100_VRAM_GB,
            "evidence_scope": "local_plan",
            "kpi_target": KPI_TARGET,
            "metadata": dict(req.metadata),
        }

        return base_payload, False, None
