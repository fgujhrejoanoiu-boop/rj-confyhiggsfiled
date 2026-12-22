"""Domain adapter for R17-F19 Zero-Friction Importer & Interactive Templates (R17)."""

from __future__ import annotations

from collections import deque
from copy import deepcopy
from typing import Any, Callable

from core.onboarding_importer.zero_friction_importer_interactive_templates_schema import (
    ImportedNodeSpec,
    OnboardingImporterCreateRequest,
)
from core.onboarding_importer.source_parser import KNOWN_CLASSES, parse_comfyui_prompt
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

MAX_LCP_SLA_MS = 1200.0

DISCLOSURE_TRANSITIONS: dict[str, str] = {
    "discovered": "imported",
    "imported": "template_configured",
    "template_configured": "completed",
    "completed": "completed",
}


def validate_import_dag(nodes: list[ImportedNodeSpec]) -> list[str]:
    """Validate imported node dependencies via Kahn's topological sort.

    Raises ValueError on duplicate node IDs, unknown dependencies, or cycles.
    """
    node_ids: set[str] = set()
    for node in nodes:
        if node.node_id in node_ids:
            raise ValueError(f"Duplicate node_id '{node.node_id}' in import DAG.")
        node_ids.add(node.node_id)

    in_degree: dict[str, int] = {node.node_id: 0 for node in nodes}
    adjacency: dict[str, list[str]] = {node.node_id: [] for node in nodes}

    for node in nodes:
        if len(set(node.depends_on)) != len(node.depends_on):
            raise ValueError("Duplicate workflow dependency.")
        for dep in node.depends_on:
            if dep not in node_ids:
                raise ValueError(
                    f"Unknown dependency '{dep}' referenced by node '{node.node_id}'."
                )
            adjacency[dep].append(node.node_id)
            in_degree[node.node_id] += 1

    queue: deque[str] = deque(
        sorted(node_id for node_id, deg in in_degree.items() if deg == 0)
    )
    topo_order: list[str] = []

    while queue:
        current = queue.popleft()
        topo_order.append(current)
        for neighbor in sorted(adjacency[current]):
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)

    if len(topo_order) != len(nodes):
        raise ValueError("Cycle detected in imported workflow DAG.")

    return topo_order


class OnboardingImporterAdapter:
    """Validates workflow DAGs, progressive disclosure state, and import digests."""

    def __init__(
        self,
        *,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self.pool_fn = pool_fn
        self.circuit_breaker = circuit_breaker or TenantCircuitBreaker()

    def import_template(
        self, *, tenant_id: str, req: OnboardingImporterCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        source_digest = None
        nodes = req.nodes
        if req.source_payload is not None:
            raw_nodes, prompt = parse_comfyui_prompt(
                req.source_format, req.source_payload
            )
            nodes = [ImportedNodeSpec.model_validate(node) for node in raw_nodes]
            source_digest = sha256_hex(canonical_json(prompt))
        topo_order = validate_import_dag(nodes)
        lcp_sla_within_budget = req.estimated_lcp_ms < MAX_LCP_SLA_MS
        next_stage = DISCLOSURE_TRANSITIONS[req.disclosure_stage]

        graph = [
            {
                "node_id": node.node_id,
                "node_type": node.node_type,
                "depends_on": sorted(set(node.depends_on)),
            }
            for node in sorted(nodes, key=lambda node: node.node_id)
        ]
        base_payload: dict[str, Any] = {
            "contract": "internal.core.v1",
            "owner": "R17",
            "source_format": req.source_format,
            "template_name": req.template_name,
            "node_count": len(nodes),
            "source_digest": source_digest,
            "source_parsed": source_digest is not None,
            "unresolved_node_types": sorted(
                {n.node_type for n in nodes} - KNOWN_CLASSES
            ),
            "workflow_execution_verified": False,
            "lcp_measured": False,
            "graph_digest": sha256_hex(canonical_json(graph)),
            "topological_order": topo_order,
            "disclosure_stage": req.disclosure_stage,
            "next_stage": next_stage,
            "estimated_lcp_ms": req.estimated_lcp_ms,
            "lcp_sla_within_budget": lcp_sla_within_budget,
            "status": req.disclosure_stage,
        }
        base_payload["import_digest"] = sha256_hex(canonical_json(base_payload))

        pool_fn = self.pool_fn
        if pool_fn is None:
            return (
                {**base_payload, "importer_mode": "local_template_preview"},
                False,
                None,
            )

        def _primary() -> dict[str, Any]:
            result = {**base_payload, "importer_mode": "native_importer"}
            remote = pool_fn({"tenant_id": tenant_id, "import": deepcopy(result)})
            if remote != {"import_digest": base_payload["import_digest"]}:
                raise RuntimeError("Importer returned an invalid acknowledgment.")
            result["importer_ack"] = deepcopy(remote)
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["importer_mode"] = "starter_template_fallback"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id,
            primary_fn=_primary,
            fallback_fn=_fallback,
            max_retries=1,
        )
