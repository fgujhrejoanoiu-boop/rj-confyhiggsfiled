"""Domain adapter for R17-F37 Cross-Org Federated Sharing & Data Marketplace."""

from __future__ import annotations

import hashlib
import hmac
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

SLA_NEGOTIATION_MS = 50.0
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
    """Feature-negotiated capability handshake and signed cross-org federation link."""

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

    def build_handshake_token(self, *, tenant_id: str, partner_org_id: str) -> str:
        msg = f"{tenant_id}:federation:{partner_org_id}".encode("utf-8")
        return hmac.new(self.signing_secret, msg, hashlib.sha256).hexdigest()

    def verify_handshake_token(
        self, *, tenant_id: str, partner_org_id: str, token: str
    ) -> bool:
        expected = self.build_handshake_token(
            tenant_id=tenant_id, partner_org_id=partner_org_id
        )
        return hmac.compare_digest(expected, token)

    def negotiate_link(
        self, *, tenant_id: str, req: FederationLinkCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        topological_order = validate_federation_trust_dag(
            req.partner_org_id, req.trust_edges
        )
        caps = sorted({c.strip().lower() for c in req.shared_capabilities if c.strip()})
        sla_met = req.negotiation_ms < SLA_NEGOTIATION_MS

        handshake_canonical = canonical_json(
            {
                "tenant_id": tenant_id,
                "partner_org_id": req.partner_org_id,
                "shared_capabilities": caps,
                "dataset_scope": req.dataset_scope,
                "topological_order": topological_order,
            }
        )
        handshake_digest = sha256_hex(handshake_canonical)
        federation_token = self.build_handshake_token(
            tenant_id=tenant_id, partner_org_id=req.partner_org_id
        )

        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F37,
            "owner": "R17",
            "partner_org_id": req.partner_org_id,
            "shared_capabilities": caps,
            "dataset_scope": req.dataset_scope,
            "topological_order": topological_order,
            "handshake_digest": handshake_digest,
            "federation_token": federation_token,
            "negotiation_ms": req.negotiation_ms,
            "sla_met": sla_met,
            "status": "active",
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["handshake_mode"] = "mutual_capability_negotiation"
            if self.pool_fn is not None:
                result["partner_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "partner_org_id": req.partner_org_id,
                        "handshake_digest": handshake_digest,
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["handshake_mode"] = "cached_grant_readonly_fallback"
            result["status"] = "degraded"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
