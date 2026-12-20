"""Domain adapter for R17-F65 Per-GPU-Second & Token Metering Bridge."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.gpu_token_metering_bridge.per_gpu_second_token_metering_bridge_schema import (
    FEATURE_CODE,
    GpuTokenMeteringBridgeCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)

_GPU_HOURLY_USD: dict[str, float] = {
    "l4": 0.69,
    "a40": 0.59,
    "l40s": 1.09,
    "a100_80g": 2.09,
    "h100_pcie": 2.89,
}
_PROMPT_TOKEN_USD = 0.0000005
_OUTPUT_TOKEN_USD = 0.0000015


class GpuTokenMeteringBridgeAdapter:
    """Computes monotonic GPU-second and token metering receipts with attestation."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        meter_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._meter_fn = meter_fn
        self.breaker = TenantCircuitBreaker(
            failure_threshold=5,
            open_window_sec=30.0,
        )

    def evaluate(
        self,
        *,
        tenant_id: str,
        req: GpuTokenMeteringBridgeCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        hourly_rate = _GPU_HOURLY_USD[req.gpu_sku]
        elapsed_gpu_sec = round(
            (req.end_monotonic_ns - req.start_monotonic_ns) / 1_000_000_000.0, 6
        )
        billed_gpu_sec = elapsed_gpu_sec
        unbilled_gpu_sec = 0.0
        gpu_cost_usd = round((billed_gpu_sec / 3600.0) * hourly_rate, 6)
        token_cost_usd = round(
            (req.prompt_tokens * _PROMPT_TOKEN_USD)
            + (req.output_tokens * _OUTPUT_TOKEN_USD),
            6,
        )
        total_cost_usd = round(gpu_cost_usd + token_cost_usd, 6)

        manifest: dict[str, Any] = {
            "feature_code": FEATURE_CODE,
            "tenant_id": tenant_id,
            "job_id": req.job_id,
            "gpu_sku": req.gpu_sku,
            "hourly_rate_usd": hourly_rate,
            "start_monotonic_ns": req.start_monotonic_ns,
            "end_monotonic_ns": req.end_monotonic_ns,
            "elapsed_gpu_sec": elapsed_gpu_sec,
            "billed_gpu_sec": billed_gpu_sec,
            "unbilled_gpu_sec": unbilled_gpu_sec,
            "prompt_tokens": req.prompt_tokens,
            "output_tokens": req.output_tokens,
            "nvml_utilization_pct": req.nvml_utilization_pct,
            "gpu_cost_usd": gpu_cost_usd,
            "token_cost_usd": token_cost_usd,
            "total_cost_usd": total_cost_usd,
        }
        canonical = canonical_json(manifest)
        metering_receipt_sha256 = sha256_hex(canonical)
        billing_attestation_hmac = hmac_sha256_hex(self._signing_secret, canonical)

        base_payload: dict[str, Any] = {
            "status": "metered",
            "job_id": req.job_id,
            "gpu_sku": req.gpu_sku,
            "hourly_rate_usd": hourly_rate,
            "start_monotonic_ns": req.start_monotonic_ns,
            "end_monotonic_ns": req.end_monotonic_ns,
            "elapsed_gpu_sec": elapsed_gpu_sec,
            "billed_gpu_sec": billed_gpu_sec,
            "unbilled_gpu_sec": unbilled_gpu_sec,
            "prompt_tokens": req.prompt_tokens,
            "output_tokens": req.output_tokens,
            "nvml_utilization_pct": req.nvml_utilization_pct,
            "gpu_cost_usd": gpu_cost_usd,
            "token_cost_usd": token_cost_usd,
            "total_cost_usd": total_cost_usd,
            "metering_receipt_sha256": metering_receipt_sha256,
            "billing_attestation_hmac": billing_attestation_hmac,
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            if self._meter_fn is not None:
                result["meter_ack"] = self._meter_fn(manifest)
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
