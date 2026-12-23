"""Domain adapter for R17-F37 Cross-Org Federated Sharing & Data Marketplace."""

from __future__ import annotations

from collections import deque
from typing import Any, Callable

from core.federation.cross_org_federated_sharing_data_marketplace_schema import (
    FederationLinkCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

CONTRACT_REF_F37 = "Core-Unique:internal.core.v1"


def validate_federation_trust_dag(
    partner_org_id: str, edges: list[tuple[str, str]]
) -> list[str]:
    """Kahn's algorithm cycle detection for cross-org federation trust graphs."""
    nodes: set[str] = {partner_org_id}
    adjacency: dict[str, list[str]] = {}
    indegree: dict[str, int] = {partner_org_id: 0}

    for parent, child in edges:
        if parent == child:
            raise ValueError(f"Cycle detected in federation trust graph: '{parent}'.")
        nodes.add(parent)
        nodes.add(child)
        adjacency.setdefault(parent, []).append(child)
        indegree.setdefault(parent, 0)
        indegree[child] = indegree.get(child, 0) + 1

    queue = deque(sorted(n for n in nodes if indegree.get(n, 0) == 0))
    order: list[str] = []
    while queue:
        current = queue.popleft()
        order.append(current)
        for nxt in sorted(adjacency.get(current, [])):
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                queue.append(nxt)

    if len(order) != len(nodes):
        raise ValueError("Cycle detected in federation trust graph.")
    return order


class CrossOrgFederationAdapter:
    """Validate a local proposal without partner negotiation or grants."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        """Accept legacy arguments without granting provider authority."""

    def negotiate_link(
        self, *, tenant_id: str, req: FederationLinkCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        topological_order = validate_federation_trust_dag(
            req.partner_org_id, req.trust_edges
        )
        caps = sorted({c.strip().lower() for c in req.shared_capabilities if c.strip()})

        handshake_canonical = canonical_json(
            {
                "tenant_id": tenant_id,
                "partner_org_id": req.partner_org_id,
                "shared_capabilities": caps,
                "dataset_scope": req.dataset_scope,
                "trust_edges": sorted(set(req.trust_edges)),
                "topological_order": topological_order,
            }
        )
        handshake_digest = sha256_hex(handshake_canonical)
        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F37,
            "owner": "R17",
            "partner_org_id": req.partner_org_id,
            "shared_capabilities": caps,
            "dataset_scope": req.dataset_scope,
            "topological_order": topological_order,
            "handshake_digest": handshake_digest,
            "reported_negotiation_ms": req.negotiation_ms,
            "handshake_mode": "local_preview",
            "access_granted": False,
            "sla_met": None,
            "status": "preview",
        }

        return base_payload, False, None
