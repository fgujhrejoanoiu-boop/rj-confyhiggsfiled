"""Domain adapter for R17-F35 Self-Optimizing Autonomous Domain Agent v2."""

from __future__ import annotations

from collections import deque
from typing import Any, Callable

from core.autonomous_v2.self_optimizing_autonomous_domain_agent_v2_schema import (
    AutonomousAgentRunCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

CONTRACT_REF_F35 = "Core-Unique:internal.core.v1"


def validate_agent_plan_dag(
    plan_steps: list[str], step_edges: list[tuple[str, str]]
) -> list[str]:
    """Kahn's algorithm cycle detection for autonomous agent plan graphs."""
    nodes: set[str] = set(plan_steps)
    if len(nodes) != len(plan_steps) or any(
        not step.strip() or len(step) > 128 for step in plan_steps
    ):
        raise ValueError("Invalid or duplicate agent plan steps.")
    if len(step_edges) > 256 or len(set(step_edges)) != len(step_edges):
        raise ValueError("Invalid or duplicate agent plan edges.")
    adjacency: dict[str, list[str]] = {}
    indegree: dict[str, int] = {step: 0 for step in nodes}

    for source, target in step_edges:
        if source == target:
            raise ValueError("Cycle detected in autonomous agent plan graph.")
        if source not in nodes or target not in nodes:
            raise ValueError("Unknown agent plan step.")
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
        raise ValueError("Cycle detected in autonomous agent plan graph.")
    return order


class AutonomousAgentV2Adapter:
    """Validate local plan previews without executing or signing them."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        """Accept legacy constructor arguments without granting dispatch authority."""

    def evaluate_plan(
        self, *, tenant_id: str, req: AutonomousAgentRunCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        topological_order = validate_agent_plan_dag(req.plan_steps, req.step_edges)

        plan_canonical = canonical_json(
            {
                "tenant_id": tenant_id,
                "goal_id": req.goal_id,
                "plan_steps": req.plan_steps,
                "step_edges": [list(edge) for edge in req.step_edges],
                "topological_order": topological_order,
                "max_iterations": req.max_iterations,
            }
        )
        plan_digest = sha256_hex(plan_canonical)
        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F35,
            "owner": "R17",
            "goal_id": req.goal_id,
            "plan_steps": list(req.plan_steps),
            "step_edges": [list(edge) for edge in req.step_edges],
            "topological_order": topological_order,
            "max_iterations": req.max_iterations,
            "reported_spin_up_ms": req.spin_up_ms,
            "sla_met": None,
            "plan_digest": plan_digest,
            "execution_mode": "local_preview",
            "execution_started": False,
            "status": "preview",
        }

        return base_payload, False, None
