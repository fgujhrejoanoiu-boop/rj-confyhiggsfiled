"""Domain adapter for R17-F11 R07 Telemetry, Error & Usage Metering Hook (OWN-14)."""

from __future__ import annotations

import hashlib
import hmac
from copy import deepcopy
from typing import Any, Callable

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)
from core.telemetry.r07_telemetry_error_usage_metering_hook_schema import (
    TelemetryMeteringCreateRequest,
    TelemetrySpanInput,
)

MAX_CPU_OVERHEAD_SLA_PCT = 1.5


def adaptive_head_tail_sample(
    *,
    spans: list[TelemetrySpanInput],
    head_sample_rate: float,
    latency_threshold_ms: float,
    cost_anomaly_threshold_usd: float,
) -> dict[str, Any]:
    """Head + tail adaptive sampler preserving 100% of error, high-latency, and cost-anomaly spans."""
    retained: list[dict[str, Any]] = []
    error_count = 0
    high_latency_count = 0
    cost_anomaly_count = 0
    total_cost_usd = 0.0

    for span in spans:
        total_cost_usd += span.cost_usd
        reasons: list[str] = []
        if span.is_error:
            error_count += 1
            reasons.append("error")
        if span.latency_ms >= latency_threshold_ms:
            high_latency_count += 1
            reasons.append("high_latency")
        if span.cost_usd >= cost_anomaly_threshold_usd:
            cost_anomaly_count += 1
            reasons.append("cost_anomaly")

        if not reasons and head_sample_rate > 0.0:
            bucket = int(sha256_hex(span.trace_id)[:8], 16) / float(0xFFFFFFFF)
            if bucket <= head_sample_rate:
                reasons.append("head_sample")

        if reasons:
            retained.append(
                {
                    "trace_id": span.trace_id,
                    "latency_ms": span.latency_ms,
                    "is_error": span.is_error,
                    "cost_usd": round(span.cost_usd, 6),
                    "retention_reasons": reasons,
                }
            )

    return {
        "total_spans": len(spans),
        "retained_spans": retained,
        "retained_trace_ids": [item["trace_id"] for item in retained],
        "error_count": error_count,
        "high_latency_count": high_latency_count,
        "cost_anomaly_count": cost_anomaly_count,
        "total_cost_usd": round(total_cost_usd, 6),
    }


class TelemetryMeteringHookAdapter:
    """Evaluates SLO burn rate, adaptive trace sampling, and signed metering envelopes."""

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

    def evaluate_window(
        self, *, tenant_id: str, req: TelemetryMeteringCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        sampled = adaptive_head_tail_sample(
            spans=req.spans,
            head_sample_rate=req.head_sample_rate,
            latency_threshold_ms=req.latency_threshold_ms,
            cost_anomaly_threshold_usd=req.cost_anomaly_threshold_usd,
        )
        total = sampled["total_spans"]
        error_rate = sampled["error_count"] / float(total)
        error_budget = max(1e-9, 1.0 - req.slo_target_availability)
        burn_rate = round(error_rate / error_budget, 4)
        cpu_sla_ok = req.cpu_overhead_pct < MAX_CPU_OVERHEAD_SLA_PCT
        window_status = (
            "slo_breach"
            if (burn_rate > 1.0 or not cpu_sla_ok or sampled["cost_anomaly_count"] > 0)
            else "healthy"
        )

        base_payload: dict[str, Any] = {
            "contract": "contracts.telemetry.otel.v1",
            "owner": "OWN-14",
            "service_name": req.service_name,
            "window_seconds": req.window_seconds,
            "slo_target_availability": req.slo_target_availability,
            "error_rate": round(error_rate, 6),
            "slo_burn_rate": burn_rate,
            "cpu_overhead_pct": req.cpu_overhead_pct,
            "cpu_sla_within_budget": cpu_sla_ok,
            "status": window_status,
            **sampled,
        }
        digest = hmac.new(
            self.signing_secret,
            canonical_json(base_payload).encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()
        base_payload["telemetry_digest"] = digest

        pool_fn = self.pool_fn
        if pool_fn is None:
            return {**base_payload, "export_mode": "local_ring"}, False, None

        def _primary() -> dict[str, Any]:
            result = {**base_payload, "export_mode": "otel_collector"}
            remote = pool_fn({"tenant_id": tenant_id, "telemetry": deepcopy(result)})
            if not isinstance(remote, dict):
                raise RuntimeError(
                    "Telemetry collector returned an invalid acknowledgment."
                )
            result["collector_ack"] = deepcopy(remote)
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["export_mode"] = "local_ring_fallback"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
