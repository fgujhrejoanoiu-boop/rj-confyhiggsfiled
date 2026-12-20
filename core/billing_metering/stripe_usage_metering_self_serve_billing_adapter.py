"""Domain adapter for R17-F20 Stripe/Usage Metering & Self-Serve Billing (OWN-14)."""

from __future__ import annotations

import hashlib
import hmac
import time
from typing import Any, Callable

from core.billing_metering.stripe_usage_metering_self_serve_billing_schema import (
    BillingMeteringCreateRequest,
    UsageMeterEvent,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
)

DIMENSIONS: tuple[str, ...] = ("gpu_seconds", "api_calls", "storage_gb")

PLAN_BASE_CENTS: dict[str, int] = {
    "free": 0,
    "pro": 2_900,
    "team": 9_900,
    "enterprise": 49_900,
}

PLAN_QUOTAS: dict[str, dict[str, int]] = {
    "free": {
        "gpu_seconds": 300,
        "api_calls": 1_000,
        "storage_gb": 5,
    },
    "pro": {
        "gpu_seconds": 3_600,
        "api_calls": 50_000,
        "storage_gb": 100,
    },
    "team": {
        "gpu_seconds": 18_000,
        "api_calls": 250_000,
        "storage_gb": 500,
    },
    "enterprise": {
        "gpu_seconds": 100_000,
        "api_calls": 2_000_000,
        "storage_gb": 5_000,
    },
}

OVERAGE_UNIT_CENTS: dict[str, dict[str, int]] = {
    "free": {
        "gpu_seconds": 0,
        "api_calls": 0,
        "storage_gb": 0,
    },
    "pro": {
        "gpu_seconds": 2,
        "api_calls": 1,
        "storage_gb": 25,
    },
    "team": {
        "gpu_seconds": 1,
        "api_calls": 1,
        "storage_gb": 15,
    },
    "enterprise": {
        "gpu_seconds": 1,
        "api_calls": 1,
        "storage_gb": 10,
    },
}


def aggregate_usage_and_bill(
    plan_tier: str, events: list[UsageMeterEvent]
) -> dict[str, Any]:
    """Aggregate usage events by dimension and compute exact integer-cent billing."""
    if plan_tier not in PLAN_QUOTAS:
        raise ValueError(f"Unsupported plan tier: {plan_tier!r}")

    quotas = PLAN_QUOTAS[plan_tier]
    rates = OVERAGE_UNIT_CENTS[plan_tier]
    base_cents = PLAN_BASE_CENTS[plan_tier]

    totals: dict[str, int] = {dim: 0 for dim in DIMENSIONS}
    for event in events:
        totals[event.dimension] += int(event.units)

    included_units: dict[str, int] = {}
    overage_units: dict[str, int] = {}
    overage_cents_by_dim: dict[str, int] = {}
    total_overage_units = 0
    total_overage_cents = 0

    for dim in DIMENSIONS:
        used = totals[dim]
        quota = quotas[dim]
        included = min(used, quota)
        overage = max(0, used - quota)
        dim_overage_cents = overage * rates[dim]

        included_units[dim] = included
        overage_units[dim] = overage
        overage_cents_by_dim[dim] = dim_overage_cents
        total_overage_units += overage
        total_overage_cents += dim_overage_cents

    total_cents = base_cents + total_overage_cents
    if plan_tier == "free" and total_overage_units > 0:
        status = "quota_exceeded"
    elif total_overage_units > 0:
        status = "overage_warning"
    else:
        status = "active"

    return {
        "plan_tier": plan_tier,
        "base_cents": base_cents,
        "usage_totals": totals,
        "quotas": dict(quotas),
        "included_units": included_units,
        "overage_units": overage_units,
        "overage_cents_by_dimension": overage_cents_by_dim,
        "total_overage_units": total_overage_units,
        "overage_cents": total_overage_cents,
        "total_cents": total_cents,
        "total_metered_units": sum(totals.values()),
        "status": status,
    }


class StripeBillingMeteringAdapter:
    """Evaluates windowed usage billing, entitlements, and signed billing digests."""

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

    def evaluate_billing_window(
        self, *, tenant_id: str, req: BillingMeteringCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        started = time.perf_counter()
        aggregated = aggregate_usage_and_bill(req.plan_tier, req.usage_events)
        entitlement_check_ms = round((time.perf_counter() - started) * 1000.0, 4)

        base_payload: dict[str, Any] = {
            "contract": "contracts.telemetry.otel.v1",
            "owner": "OWN-14",
            "feature_id": "R17-F20",
            "tenant_id": tenant_id,
            "billing_period": req.billing_period,
            "stripe_customer_ref": req.stripe_customer_ref,
            "event_count": len(req.usage_events),
            "entitlement_check_ms": entitlement_check_ms,
            "entitlement_allowed": aggregated["status"] != "quota_exceeded",
            **aggregated,
        }
        billing_digest = hmac.new(
            self.signing_secret,
            canonical_json(base_payload).encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()
        base_payload["billing_digest"] = billing_digest

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["billing_mode"] = "stripe_live_metered"
            if self.pool_fn is not None:
                remote = self.pool_fn({"tenant_id": tenant_id, "billing": result})
                result["stripe_ack"] = remote
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["billing_mode"] = "cached_grace_entitlement"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
