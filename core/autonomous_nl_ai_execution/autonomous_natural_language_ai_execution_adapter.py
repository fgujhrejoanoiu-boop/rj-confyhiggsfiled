"""Domain adapter for R17-F80 Autonomous Natural-Language AI Execution.

Builds a signed, deterministic creative workflow proposal. No GPU dispatch,
provider calls, or inferred approvals are performed.
"""

from __future__ import annotations

import hashlib
import hmac
from typing import Any, Callable

from core.autonomous_nl_ai_execution.autonomous_natural_language_ai_execution_schema import (
    AutonomousNlAiExecutionCreateRequest,
)
from core.r17_platform.resilience import (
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
        # Keep the legacy injection argument for compatibility, but never dispatch.
        # A governed execution integration must be implemented independently.

    def sign_plan(self, body: dict[str, Any]) -> str:
        return hmac.new(
            self._signing_secret,
            canonical_json(body).encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

    def verify_plan_signature(self, body: dict[str, Any], signature: str) -> bool:
        if not isinstance(signature, str) or not signature.isascii():
            return False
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

        nodes = set(req.mcp_tools)
        if len(nodes) != len(req.mcp_tools):
            raise ValueError("Duplicate MCP tools are not permitted.")
        edges = [(edge.source_node, edge.target_node) for edge in req.dag_edges]
        if len(edges) != len(set(edges)):
            raise ValueError("Duplicate DAG edges are not permitted.")
        # The shared sorter rejects references outside the declared tool list.
        topo_order, dag_depth = kahn_topological_sort(sorted(nodes), edges)
        body = {
            "plan_version": 1,
            "tenant_id": tenant_id,
            "objective_sha256": sha256_hex(req.objective_prompt),
            "mcp_tools": sorted(nodes),
            "dag_edges": [list(edge) for edge in sorted(edges)],
            "dag_topological_order": topo_order,
            "dag_depth": dag_depth,
            "shot_count": req.shot_count,
            "estimated_gpu_usd": req.estimated_gpu_usd,
            "max_gpu_usd": req.max_gpu_usd,
            "max_retries_per_shot": req.max_retries_per_shot,
            "nsfw_safety_filter": True,
            "cost_estimate_verified": False,
            "safety_screened": False,
            "execution_verified": False,
            "hitl_gate_required": True,
            "hitl_approved": False,
        }
        # Stable candidate seeds; these are neither rendered assets nor worker checkpoints.
        seed_base = int(sha256_hex(canonical_json(body))[:8], 16)
        body["shot_schedule"] = [
            {
                "shot_index": index + 1,
                "seed": (seed_base + index) % (2**32),
                "state": "planned",
            }
            for index in range(req.shot_count)
        ]
        return (
            {
                **body,
                "status": "awaiting_hitl_approval",
                "signed_plan": body,
                "plan_signature": self.sign_plan(body),
                "metadata": dict(req.metadata),
            },
            False,
            None,
        )

    def verify_stored_plan(self, payload: dict[str, Any], tenant_id: str) -> bool:
        body = payload.get("signed_plan")
        if not isinstance(body, dict) or body.get("plan_version") != 1:
            return False
        return (
            body.get("tenant_id") == tenant_id
            and all(payload.get(key) == value for key, value in body.items())
            and self.verify_plan_signature(body, payload.get("plan_signature"))
        )
