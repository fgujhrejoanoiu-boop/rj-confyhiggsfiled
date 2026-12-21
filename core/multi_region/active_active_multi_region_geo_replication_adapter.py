"""Domain adapter for R17-F36 Active-Active Multi-Region Geo-Replication."""

from __future__ import annotations

from typing import Any, Callable

from core.multi_region.active_active_multi_region_geo_replication_schema import (
    MultiRegionShardCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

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
    """Build local routing proposals without provisioning Geo-DNS."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        """Accept legacy arguments without granting provider authority."""

    def build_routing_table(
        self, *, tenant_id: str, req: MultiRegionShardCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        home = req.home_region.strip().lower()
        replicas = validate_region_topology(home, req.replica_regions)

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
        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F36,
            "owner": "R17",
            "home_region": home,
            "replica_regions": replicas,
            "consistency_mode": req.consistency_mode,
            "geo_dns_weight": req.geo_dns_weight,
            "routing_digest": routing_digest,
            "reported_edge_ttfb_ms": req.edge_ttfb_ms,
            "replication_mode": "local_preview",
            "replication_started": False,
            "sla_met": None,
            "status": "preview",
        }

        return base_payload, False, None
