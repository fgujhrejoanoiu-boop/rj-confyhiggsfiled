"""Domain adapter for R17-F65 Per-GPU-Second & Token Metering Bridge."""

from __future__ import annotations

from collections.abc import Callable
from fractions import Fraction
from typing import Any

from core.gpu_token_metering_bridge.per_gpu_second_token_metering_bridge_schema import (
    GpuTokenMeteringBridgeCreateRequest,
)

# Illustrative local rates, not a quote or an authoritative billing source.
_HOURLY_CENTS = {"l4": 69, "a40": 59, "l40s": 109, "a100_80g": 209, "h100_pcie": 289}


class GpuTokenMeteringBridgeAdapter:
    """Estimate costs from caller inputs without charging or reconciling usage."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        meter_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        pass

    def evaluate(
        self, *, tenant_id: str, req: GpuTokenMeteringBridgeCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        elapsed = req.end_monotonic_ns - req.start_monotonic_ns
        # 1 hour = 3600s; 1 USD = 100 cents. The two nanosecond scales cancel.
        gpu_nano_usd = round(Fraction(elapsed * _HOURLY_CENTS[req.gpu_sku], 360000))
        token_nano_usd = req.prompt_tokens * 500 + req.output_tokens * 1500
        return (
            {
                "status": "preview",
                "job_id": req.job_id,
                "gpu_sku": req.gpu_sku,
                "elapsed_ns": elapsed,
                "estimated_gpu_nano_usd": gpu_nano_usd,
                "estimated_token_nano_usd": token_nano_usd,
                "estimated_total_nano_usd": gpu_nano_usd + token_nano_usd,
                "pricing_basis": "illustrative_local_rates",
                "billing_authorized": False,
            },
            False,
            None,
        )
