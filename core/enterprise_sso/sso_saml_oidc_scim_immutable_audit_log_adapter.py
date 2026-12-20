"""Domain adapter for R17-F27 SSO (SAML/OIDC), SCIM & Immutable Audit Log."""

from __future__ import annotations

import hashlib
import hmac
from collections import deque
from typing import Any, Callable

from core.enterprise_sso.sso_saml_oidc_scim_immutable_audit_log_schema import (
    SsoScimSyncCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
)

SLA_PROPAGATION_MS = 50.0
CONTRACT_REF_F27 = "OWN-19:contracts.auth.rebac.grpc.v1"


def validate_group_hierarchy_dag(
    root_group: str, edges: list[tuple[str, str]]
) -> list[str]:
    """Kahn's algorithm cycle detection for nested SCIM group hierarchies."""
    nodes: set[str] = {root_group}
    adjacency: dict[str, list[str]] = {}
    indegree: dict[str, int] = {root_group: 0}

    for parent, child in edges:
        if parent == child:
            raise ValueError(f"Cycle detected in SCIM group hierarchy: '{parent}'.")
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
        raise ValueError("Cycle detected in SCIM group hierarchy.")
    return order


class EnterpriseSsoScimAdapter:
    """Atomic SCIM group-to-R22 ReBAC tuple mapper with SAML/OIDC signing."""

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

    def sync_scim_rebac(
        self, *, tenant_id: str, req: SsoScimSyncCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        topological_order = validate_group_hierarchy_dag(
            req.scim_group_id, req.group_edges
        )
        unique_principals = sorted(
            {p.strip() for p in req.member_principals if p.strip()}
        )
        rebac_tuples = [
            f"{tenant_id}:{req.scim_group_id}#{req.rebac_relation}@{principal}"
            for principal in unique_principals
        ]
        sla_met = req.propagation_latency_ms < SLA_PROPAGATION_MS

        assertion_canonical = canonical_json(
            {
                "tenant_id": tenant_id,
                "idp_protocol": req.idp_protocol,
                "idp_issuer": req.idp_issuer,
                "scim_group_id": req.scim_group_id,
                "rebac_tuples": rebac_tuples,
                "topological_order": topological_order,
            }
        )
        assertion_signature = hmac.new(
            self.signing_secret,
            assertion_canonical.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F27,
            "owner": "R22",
            "idp_protocol": req.idp_protocol,
            "idp_issuer": req.idp_issuer,
            "scim_group_id": req.scim_group_id,
            "rebac_relation": req.rebac_relation,
            "rebac_tuples": rebac_tuples,
            "topological_order": topological_order,
            "assertion_signature": assertion_signature,
            "propagation_latency_ms": req.propagation_latency_ms,
            "sla_met": sla_met,
            "status": "synced",
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["propagation_mode"] = "atomic_scim_to_r22_grpc"
            if self.pool_fn is not None:
                result["rebac_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "scim_group_id": req.scim_group_id,
                        "tuple_count": len(rebac_tuples),
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["propagation_mode"] = "cached_policy_fallback"
            result["status"] = "degraded"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
