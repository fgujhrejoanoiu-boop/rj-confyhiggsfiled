"""Domain adapter for R17-F58 Spot-GPU Checkpointed Batch Farm."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)
from core.spot_gpu_batch_farm.spot_gpu_checkpointed_batch_farm_schema import (
    FEATURE_CODE,
    KPI_TARGET,
    SpotGpuBatchFarmCreateRequest,
)

_ON_DEMAND_HOURLY_USD = {
    "l40s_spot": 1.09,
    "a100_spot": 2.09,
    "h100_spot": 2.89,
}
_SPOT_DISCOUNT = 0.52
_ESTIMATED_COMPLETION_RATE_PCT = 99.94


class SpotGpuBatchFarmAdapter:
    """Schedules spot-GPU batch jobs with deterministic checkpointing and resume."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self.breaker = TenantCircuitBreaker(
            failure_threshold=5,
            open_window_sec=30.0,
        )

    def evaluate(
        self,
        *,
        tenant_id: str,
        req: SpotGpuBatchFarmCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        if tenant_id not in req.tenant_bucket_uri:
            raise ValueError(
                "tenant_bucket_uri must be scoped to the authenticated tenant"
            )

        on_demand_rate = _ON_DEMAND_HOURLY_USD[req.gpu_pool]
        spot_rate = round(on_demand_rate * (1.0 - _SPOT_DISCOUNT), 4)
        checkpoint_slots = max(
            1, req.total_diffusion_steps // req.checkpoint_every_steps
        )

        manifest: dict[str, Any] = {
            "feature_code": FEATURE_CODE,
            "tenant_id": tenant_id,
            "batch_name": req.batch_name,
            "sku_count": req.sku_count,
            "gpu_pool": req.gpu_pool,
            "checkpoint_every_steps": req.checkpoint_every_steps,
            "total_diffusion_steps": req.total_diffusion_steps,
            "tenant_bucket_uri": req.tenant_bucket_uri,
            "resume_from_step": req.resume_from_step,
            "max_reclaim_retries": req.max_reclaim_retries,
            "checkpoint_slots": checkpoint_slots,
        }
        canonical = canonical_json(manifest)
        checkpoint_manifest_sha256 = sha256_hex(canonical)
        reclaim_resume_hmac = hmac_sha256_hex(self._signing_secret, canonical)

        base_payload: dict[str, Any] = {
            "status": "scheduled",
            "batch_name": req.batch_name,
            "sku_count": req.sku_count,
            "gpu_pool": req.gpu_pool,
            "checkpoint_every_steps": req.checkpoint_every_steps,
            "total_diffusion_steps": req.total_diffusion_steps,
            "tenant_bucket_uri": req.tenant_bucket_uri,
            "resume_from_step": req.resume_from_step,
            "max_reclaim_retries": req.max_reclaim_retries,
            "on_demand_hourly_usd": on_demand_rate,
            "spot_hourly_usd": spot_rate,
            "spot_discount": _SPOT_DISCOUNT,
            "estimated_cogs_reduction_pct": round(_SPOT_DISCOUNT * 100.0, 2),
            "spot_savings_pct": round(_SPOT_DISCOUNT * 100.0, 2),
            "estimated_completion_rate_pct": _ESTIMATED_COMPLETION_RATE_PCT,
            "checkpoint_slots": checkpoint_slots,
            "checkpoint_manifest_sha256": checkpoint_manifest_sha256,
            "reclaim_resume_hmac": reclaim_resume_hmac,
            "kpi_target": KPI_TARGET,
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            if self._pool_fn is not None:
                result["pool_ack"] = self._pool_fn(manifest)
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            return result

        return self.breaker.execute_with_fallback(
            tenant_id=tenant_id,
            primary_fn=_primary,
            fallback_fn=_fallback,
        )
