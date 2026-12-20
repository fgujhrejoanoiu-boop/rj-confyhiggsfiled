"""Domain adapter for R17-F40 Final Platform Integration (P5 Atelier Creative Studio)."""

from __future__ import annotations

import hashlib
import hmac
from collections import deque
from typing import Any, Callable

from core.platform_integration.final_platform_integration_schema import (
    PlatformBindingCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

SLA_FALLBACK_LATENCY_MS = 500.0
CONTRACT_REF_F40 = "COL-23:contracts.platform.sdk.p1_p8.v1"


def validate_platform_pipeline_dag(
    pipeline_stages: list[str], stage_edges: list[tuple[str, str]]
) -> list[str]:
    """Kahn's algorithm cycle detection for platform integration pipeline graphs."""
    nodes: set[str] = set(pipeline_stages)
    adjacency: dict[str, list[str]] = {}
    indegree: dict[str, int] = {stage: 0 for stage in nodes}

    for source, target in stage_edges:
        if source == target:
            raise ValueError("Cycle detected in platform integration pipeline graph.")
        nodes.add(source)
        nodes.add(target)
        adjacency.setdefault(source, []).append(target)
        indegree.setdefault(source, 0)
        indegree[target] = indegree.get(target, 0) + 1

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
        raise ValueError("Cycle detected in platform integration pipeline graph.")
    return order


class PlatformIntegrationAdapter:
    """DAG-verified platform integration binder with HMAC signing and fallback."""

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

    def evaluate_binding(
        self, *, tenant_id: str, req: PlatformBindingCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        if not req.standalone_capable:
            raise ValueError(
                "R17 standalone independence guarantee must remain enabled."
            )

        topological_order = validate_platform_pipeline_dag(
            req.pipeline_stages, req.stage_edges
        )
        sla_met = req.fallback_latency_ms < SLA_FALLBACK_LATENCY_MS

        binding_canonical = canonical_json(
            {
                "tenant_id": tenant_id,
                "platform_id": req.platform_id,
                "sdk_version": req.sdk_version,
                "pipeline_stages": req.pipeline_stages,
                "stage_edges": [list(edge) for edge in req.stage_edges],
                "topological_order": topological_order,
                "standalone_capable": req.standalone_capable,
            }
        )
        zed_token = sha256_hex(binding_canonical)
        sdk_binding_signature = hmac.new(
            self.signing_secret,
            binding_canonical.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F40,
            "owner": "R17",
            "platform_id": req.platform_id,
            "sdk_version": req.sdk_version,
            "pipeline_stages": list(req.pipeline_stages),
            "stage_edges": [list(edge) for edge in req.stage_edges],
            "topological_order": topological_order,
            "standalone_capable": req.standalone_capable,
            "fallback_latency_ms": req.fallback_latency_ms,
            "sla_met": sla_met,
            "zed_token": zed_token,
            "sdk_binding_signature": sdk_binding_signature,
            "status": "bound",
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["execution_mode"] = "platform_sdk_bound"
            if self.pool_fn is not None:
                result["pool_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "platform_id": req.platform_id,
                        "sdk_version": req.sdk_version,
                        "stage_count": len(topological_order),
                        "zed_token": zed_token,
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["execution_mode"] = "standalone_fallback"
            result["status"] = "degraded"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
