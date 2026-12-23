"""Domain adapter for R17-F40 Final Platform Integration (P5 Atelier Creative Studio)."""

from __future__ import annotations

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

SLA_FALLBACK_LATENCY_MS = 500.0  # Published target; a preview does not measure it.
CONTRACT_REF_F40 = "COL-23:contracts.platform.sdk.p1_p8.v1"


def validate_platform_pipeline_dag(
    pipeline_stages: list[str], stage_edges: list[tuple[str, str]]
) -> list[str]:
    """Kahn's algorithm cycle detection for platform integration pipeline graphs."""
    nodes: set[str] = set(pipeline_stages)
    if len(nodes) != len(pipeline_stages):
        raise ValueError("Pipeline stage names must be unique.")
    adjacency: dict[str, list[str]] = {}
    indegree: dict[str, int] = {stage: 0 for stage in nodes}

    for source, target in sorted(set(stage_edges)):
        if source not in nodes or target not in nodes:
            raise ValueError("Every edge must connect declared stages.")
        if source == target:
            raise ValueError("Cycle detected in platform integration pipeline graph.")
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
    """Validate a local binding proposal without issuing provider authority."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        """Accept legacy constructor arguments without dispatching."""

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
        proposal_digest = sha256_hex(binding_canonical)

        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F40,
            "owner": "R17",
            "platform_id": req.platform_id,
            "sdk_version": req.sdk_version,
            "pipeline_stages": list(req.pipeline_stages),
            "stage_edges": [list(edge) for edge in req.stage_edges],
            "topological_order": topological_order,
            "standalone_capable": req.standalone_capable,
            "reported_fallback_latency_ms": req.fallback_latency_ms,
            "sla_met": None,
            "proposal_digest": proposal_digest,
            "execution_mode": "local_preview",
            "binding_performed": False,
            "status": "preview",
        }

        return base_payload, False, None
