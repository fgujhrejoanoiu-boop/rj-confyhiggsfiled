"""Domain adapter for R17-F21 Edge Caching, Streaming & Latency Optimization."""

from __future__ import annotations

import hashlib
import hmac
from typing import Any, Callable

from core.edge_perf.edge_caching_streaming_latency_optimization_schema import (
    EdgePerfCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

TARGET_REDUCTION_PCT = 40.0


def compute_latency_reduction_pct(
    baseline_p95_ms: float, cached_p95_ms: float
) -> float:
    """Compute P95 latency reduction percentage vs baseline."""
    return round(((baseline_p95_ms - cached_p95_ms) / baseline_p95_ms) * 100.0, 2)


class EdgePerfOptimizationAdapter:
    """Project latency from reported samples, without claiming cache execution."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self.signing_secret = signing_secret
        self.pool_fn = pool_fn
        self.circuit_breaker = circuit_breaker or TenantCircuitBreaker()

    def evaluate_benchmark(
        self, *, tenant_id: str, req: EdgePerfCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        reduction_pct = compute_latency_reduction_pct(
            req.baseline_p95_ms, req.cached_p95_ms
        )
        projected_sla_met = req.cached_p95_ms <= req.baseline_p95_ms * (
            1 - TARGET_REDUCTION_PCT / 100
        )
        cache_key_hash = sha256_hex(f"{tenant_id}:{req.cache_key}")

        base_payload: dict[str, Any] = {
            "contract": "internal.core.v1",
            "owner": "R17",
            "cache_key": req.cache_key,
            "cache_key_hash": cache_key_hash,
            "cache_tier": req.cache_tier,
            "coalesce_requests": req.coalesce_requests,
            "ttl_seconds": req.ttl_seconds,
            "baseline_p95_ms": req.baseline_p95_ms,
            "cached_p95_ms": req.cached_p95_ms,
            "latency_reduction_pct": reduction_pct,
            "sla_met": False,
            "projected_sla_met": projected_sla_met,
            "status": "degraded",
        }
        base_payload["perf_digest"] = hmac.new(
            self.signing_secret,
            canonical_json(base_payload).encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["cache_mode"] = "local_preview"
            # An availability probe is not evidence of workload execution.
            if self.pool_fn is not None:
                result["edge_ack"] = self.pool_fn(
                    {"tenant_id": tenant_id, "cache_key_hash": cache_key_hash}
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["cache_mode"] = "benchmark_fallback"
            result["status"] = "degraded"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
