"""Domain adapter for R17-F36 Active-Active Multi-Region Geo-Replication."""

from __future__ import annotations

import hashlib
import hmac
from typing import Any, Callable

from core.multi_region.active_active_multi_region_geo_replication_schema import (
    MultiRegionShardCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

SLA_EDGE_TTFB_MS = 80.0
CONTRACT_REF_F36 = "Core-Unique:internal.core.v1"


def validate_region_topology(home_region: str, replica_regions: list[str]) -> list[str]:
    """Validate that replica regions are normalized and never duplicate home_region."""
    home = home_region.strip().lower()
    normalized = sorted({r.strip().lower() for r in replica_regions if r.strip()})
    if home in normalized:
        raise ValueError(
            f"home_region '{home}' cannot be duplicated inside replica_regions."
        )
    if not normalized:
        raise ValueError("At least one distinct replica_region is required.")
    return normalized


class MultiRegionGeoAdapter:
    """Geo-DNS and tenant home-region shard routing table evaluator."""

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

    def build_routing_table(
        self, *, tenant_id: str, req: MultiRegionShardCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        home = req.home_region.strip().lower()
        replicas = validate_region_topology(home, req.replica_regions)
        sla_met = req.edge_ttfb_ms < SLA_EDGE_TTFB_MS

        routing_canonical = canonical_json(
            {
                "tenant_id": tenant_id,
                "home_region": home,
                "replica_regions": replicas,
                "consistency_mode": req.consistency_mode,
                "geo_dns_weight": req.geo_dns_weight,
            }
        )
        routing_digest = sha256_hex(routing_canonical)
        geo_dns_signature = hmac.new(
            self.signing_secret,
            routing_canonical.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F36,
            "owner": "R17",
            "home_region": home,
            "replica_regions": replicas,
            "consistency_mode": req.consistency_mode,
            "geo_dns_weight": req.geo_dns_weight,
            "routing_digest": routing_digest,
            "geo_dns_signature": geo_dns_signature,
            "edge_ttfb_ms": req.edge_ttfb_ms,
            "sla_met": sla_met,
            "status": "active",
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["replication_mode"] = "active_active_geo_dns"
            if self.pool_fn is not None:
                result["geo_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "home_region": home,
                        "routing_digest": routing_digest,
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["replication_mode"] = "home_region_pinned_fallback"
            result["status"] = "degraded"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
