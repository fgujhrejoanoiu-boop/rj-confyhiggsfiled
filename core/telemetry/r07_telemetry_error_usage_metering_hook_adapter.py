"""Domain adapter for R17-F11 R07 Telemetry, Error & Usage Metering Hook (OWN-14)."""

from __future__ import annotations

import hashlib
import hmac
from copy import deepcopy
from decimal import Decimal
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
    total_cost = sum((Decimal(str(span.cost_usd)) for span in spans), Decimal(0))
    traces = {}
    trace_cost = {}
    for span in spans:
        reasons = traces.setdefault(span.trace_id, set())
        trace_cost[span.trace_id] = trace_cost.get(span.trace_id, Decimal(0)) + Decimal(
            str(span.cost_usd)
        )
        if span.is_error:
            reasons.add("error")
        if span.latency_ms >= latency_threshold_ms:
            reasons.add("high_latency")
    for trace_id, reasons in traces.items():
        if trace_cost[trace_id] >= Decimal(str(cost_anomaly_threshold_usd)):
            reasons.add("cost_anomaly")
        if not reasons and head_sample_rate > 0:
            bucket = int(sha256_hex(trace_id)[:8], 16)
            if Decimal(bucket) < Decimal(str(head_sample_rate)) * Decimal(2**32):
                reasons.add("head_sample")

    for span in spans:
        reasons = traces[span.trace_id]
        if reasons:
            retained.append(
                {
                    "trace_id": span.trace_id,
                    "latency_ms": span.latency_ms,
                    "is_error": span.is_error,
                    "cost_usd": span.cost_usd,
                    "retention_reasons": sorted(reasons),
                }
            )
    return {
        "total_spans": len(spans),
        "retained_spans": retained,
        "retained_trace_ids": sorted({item["trace_id"] for item in retained}),
        "error_count": sum(span.is_error for span in spans),
        "high_latency_count": sum(
            span.latency_ms >= latency_threshold_ms for span in spans
        ),
        "cost_anomaly_count": sum(
            "cost_anomaly" in reasons for reasons in traces.values()
        ),
        "total_cost_usd": float(total_cost),
        "total_cost_exact_usd": format(total_cost, "f"),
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

    def verify_window(
        self,
        *,
        tenant_id: str,
        idempotency_key: str,
        fingerprint: str,
        payload: dict[str, Any],
    ) -> bool:
        signed_keys = (
            "digest_version",
            "tenant_id",
            "idempotency_key",
            "request_fingerprint",
            "input_policy",
            "measurements_verified",
            "contract",
            "owner",
            "service_name",
            "window_seconds",
            "slo_target_availability",
            "error_rate",
            "slo_burn_rate",
            "cpu_overhead_pct",
            "cpu_sla_within_budget",
            "status",
            "total_spans",
            "retained_spans",
            "retained_trace_ids",
            "error_count",
            "high_latency_count",
            "cost_anomaly_count",
            "total_cost_usd",
            "total_cost_exact_usd",
        )
        try:
            material = {k: payload[k] for k in signed_keys}
            signature = payload["telemetry_digest"]
            expected = hmac.new(
                self.signing_secret, canonical_json(material).encode(), hashlib.sha256
            ).hexdigest()
            return bool(
                material["digest_version"] == 2
                and material["tenant_id"] == tenant_id
                and material["idempotency_key"] == idempotency_key
                and material["request_fingerprint"] == fingerprint
                and isinstance(signature, str)
                and hmac.compare_digest(signature.encode(), expected.encode())
            )
        except (KeyError, TypeError, ValueError, AttributeError):
            return False

    def evaluate_window(
        self,
        *,
        tenant_id: str,
        req: TelemetryMeteringCreateRequest,
        idempotency_key: str | None = None,
        invoke_pool: bool = True,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        sampled = adaptive_head_tail_sample(
            spans=req.spans,
            head_sample_rate=req.head_sample_rate,
            latency_threshold_ms=req.latency_threshold_ms,
            cost_anomaly_threshold_usd=req.cost_anomaly_threshold_usd,
        )
        total = sampled["total_spans"]
        exact_rate = Decimal(sampled["error_count"]) / Decimal(total)
        error_budget = Decimal(1) - Decimal(str(req.slo_target_availability))
        exact_burn = exact_rate / error_budget
        error_rate = float(exact_rate)
        burn_rate = round(float(exact_burn), 4)
        cpu_sla_ok = req.cpu_overhead_pct < MAX_CPU_OVERHEAD_SLA_PCT
        window_status = (
            "slo_breach"
            if (
                exact_burn > Decimal(1)
                or not cpu_sla_ok
                or sampled["cost_anomaly_count"] > 0
            )
            else "healthy"
        )

        base_payload: dict[str, Any] = {
            "digest_version": 2,
            "tenant_id": tenant_id,
            "idempotency_key": idempotency_key,
            "request_fingerprint": sha256_hex(canonical_json(req.model_dump())),
            "input_policy": {
                "head_sample_rate": req.head_sample_rate,
                "latency_threshold_ms": req.latency_threshold_ms,
                "cost_anomaly_threshold_usd": req.cost_anomaly_threshold_usd,
            },
            "measurements_verified": False,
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
        if pool_fn is None or not invoke_pool:
            return {**base_payload, "export_mode": "local_ring"}, False, None

        def _primary() -> dict[str, Any]:
            result = {**base_payload, "export_mode": "otel_collector"}
            remote = pool_fn({"tenant_id": tenant_id, "telemetry": deepcopy(result)})
            if (
                not isinstance(remote, dict)
                or remote.get("accepted") is not True
                or remote.get("telemetry_digest") != digest
            ):
                raise RuntimeError(
                    "Telemetry collector returned an invalid acknowledgment."
                )
            result["collector_ack"] = {"accepted": True, "telemetry_digest": digest}
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["export_mode"] = "local_ring_fallback"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id,
            primary_fn=_primary,
            fallback_fn=_fallback,
            max_retries=1,
        )
