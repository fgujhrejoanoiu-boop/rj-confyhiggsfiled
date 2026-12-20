"""Domain adapter for R17-F80 Autonomous Natural-Language AI Execution.

Implements comfy-mcp tool orchestration, Kahn DAG cycle verification,
hard GPU spend ceilings (max_gpu_usd), mandatory NSFW safety filtering,
HITL approval gates for large batches/high spend, and HMAC-SHA256 plan signing.
"""

from __future__ import annotations

import hashlib
import hmac
from typing import Any, Callable

from core.autonomous_nl_ai_execution.autonomous_natural_language_ai_execution_schema import (
    AutonomousNlAiExecutionCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    kahn_topological_sort,
    sha256_hex,
)


class AutonomousNlAiExecutionAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self.breaker = TenantCircuitBreaker(failure_threshold=5, open_window_sec=30.0)

    def sign_plan(self, body: dict[str, Any]) -> str:
        return hmac.new(
            self._signing_secret,
            canonical_json(body).encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

    def verify_plan_signature(self, body: dict[str, Any], signature: str) -> bool:
        expected = self.sign_plan(body)
        return hmac.compare_digest(expected, signature)

    def evaluate(
        self, *, tenant_id: str, req: AutonomousNlAiExecutionCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        if not req.nsfw_safety_filter:
            raise ValueError(
                "Mandatory safety guardrail: nsfw_safety_filter must remain enabled."
            )
        if req.estimated_gpu_usd > req.max_gpu_usd:
            raise ValueError(
                f"GPU spend ceiling exceeded: estimated ${req.estimated_gpu_usd:.2f} > max ${req.max_gpu_usd:.2f}."
            )

        nodes_set = set(req.mcp_tools)
        edges: list[tuple[str, str]] = []
        for edge in req.dag_edges:
            nodes_set.add(edge.source_node)
            nodes_set.add(edge.target_node)
            edges.append((edge.source_node, edge.target_node))
        topo_order, dag_depth = kahn_topological_sort(sorted(nodes_set), edges)

        hitl_gate_required = (req.shot_count > 4 or req.estimated_gpu_usd > 10.0) and (
            not req.hitl_approved
        )
        status = "awaiting_hitl_approval" if hitl_gate_required else "dispatched"

        plan_body = {
            "tenant_id": tenant_id,
            "objective_sha256": sha256_hex(req.objective_prompt),
            "dag_topological_order": topo_order,
            "dag_depth": dag_depth,
            "shot_count": req.shot_count,
            "estimated_gpu_usd": req.estimated_gpu_usd,
            "max_gpu_usd": req.max_gpu_usd,
        }
        plan_signature = self.sign_plan(plan_body)

        result: dict[str, Any] = {
            "status": status,
            "objective_sha256": plan_body["objective_sha256"],
            "mcp_tools": list(req.mcp_tools),
            "dag_topological_order": topo_order,
            "shot_count": req.shot_count,
            "estimated_gpu_usd": req.estimated_gpu_usd,
            "max_gpu_usd": req.max_gpu_usd,
            "max_retries_per_shot": req.max_retries_per_shot,
            "nsfw_safety_filter": req.nsfw_safety_filter,
            "hitl_gate_required": hitl_gate_required,
            "hitl_approved": req.hitl_approved,
            "plan_signature": plan_signature,
            "metadata": dict(req.metadata),
        }

        if self._pool_fn is not None:
            if self.breaker.state(tenant_id) == "open":
                result["status"] = "degraded"
                return (
                    result,
                    True,
                    {
                        "code": "OWN12_CIRCUIT_OPEN",
                        "message": "Autonomous GPU dispatcher circuit open; queued deterministic checkpoint.",
                    },
                )
            try:
                hook_out = self._pool_fn(dict(result))
                self.breaker.record_success(tenant_id)
                if isinstance(hook_out, dict):
                    result.update(hook_out)
            except Exception as exc:
                self.breaker.record_failure(tenant_id)
                result["status"] = "degraded"
                return (
                    result,
                    True,
                    {
                        "code": "OWN12_AUTONOMOUS_EXEC_DEGRADED",
                        "message": str(exc),
                    },
                )

        return result, False, None
