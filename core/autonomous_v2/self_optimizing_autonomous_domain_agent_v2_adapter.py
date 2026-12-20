"""Domain adapter for R17-F35 Self-Optimizing Autonomous Domain Agent v2."""

from __future__ import annotations

import hashlib
import hmac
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

SLA_SPIN_UP_MS = 1500.0
CONTRACT_REF_F35 = "Core-Unique:internal.core.v1"


def validate_agent_plan_dag(
    plan_steps: list[str], step_edges: list[tuple[str, str]]
) -> list[str]:
    """Kahn's algorithm cycle detection for autonomous agent plan graphs."""
    nodes: set[str] = set(plan_steps)
    adjacency: dict[str, list[str]] = {}
    indegree: dict[str, int] = {step: 0 for step in nodes}

    for source, target in step_edges:
        if source == target:
            raise ValueError("Cycle detected in autonomous agent plan graph.")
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
        raise ValueError("Cycle detected in autonomous agent plan graph.")
    return order


class AutonomousAgentV2Adapter:
    """DAG-verified autonomous agent v2 planner with HMAC signing and fallback."""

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

    def evaluate_plan(
        self, *, tenant_id: str, req: AutonomousAgentRunCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        topological_order = validate_agent_plan_dag(req.plan_steps, req.step_edges)
        sla_met = req.spin_up_ms < SLA_SPIN_UP_MS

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
        execution_signature = hmac.new(
            self.signing_secret,
            plan_canonical.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F35,
            "owner": "R17",
            "goal_id": req.goal_id,
            "plan_steps": list(req.plan_steps),
            "step_edges": [list(edge) for edge in req.step_edges],
            "topological_order": topological_order,
            "max_iterations": req.max_iterations,
            "spin_up_ms": req.spin_up_ms,
            "sla_met": sla_met,
            "plan_digest": plan_digest,
            "execution_signature": execution_signature,
            "status": "running",
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["execution_mode"] = "autonomous_domain_pool"
            if self.pool_fn is not None:
                result["pool_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "goal_id": req.goal_id,
                        "step_count": len(topological_order),
                        "plan_digest": plan_digest,
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["execution_mode"] = "deterministic_fallback"
            result["status"] = "degraded"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
