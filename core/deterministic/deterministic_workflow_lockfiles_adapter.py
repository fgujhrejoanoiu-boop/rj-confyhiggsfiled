"""R17-F01 Deterministic DAG compiler adapter with per-tenant circuit breaker and <500ms offline fallback."""

from __future__ import annotations

from typing import Any, Callable

from core.deterministic.deterministic_workflow_lockfiles_schema import (
    LockfileCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    kahn_topological_sort,
    sha256_hex,
)


class DeterministicLockfileAdapter:
    def __init__(
        self,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self._pool_fn = pool_fn
        self.circuit_breaker = circuit_breaker or TenantCircuitBreaker()

    def _compile_offline(self, req: LockfileCreateRequest) -> dict[str, Any]:
        node_ids = [n.node_id for n in req.nodes]
        ordered_nodes, depth = kahn_topological_sort(node_ids, req.edges)
        node_map = {n.node_id: n.model_dump() for n in req.nodes}
        pinned_manifest = [
            {
                "node_id": nid,
                "class_type": node_map[nid]["class_type"],
                "seed": node_map[nid]["seed"],
                "model_digest_sha256": node_map[nid]["model_digest_sha256"],
                "node_digest": sha256_hex(canonical_json(node_map[nid])),
            }
            for nid in ordered_nodes
        ]
        graph_digest = sha256_hex(
            canonical_json(
                {
                    "schema_version": req.schema_version,
                    "workflow_name": req.workflow_name,
                    "global_seed": req.global_seed,
                    "ordered_nodes": ordered_nodes,
                    "pinned_manifest": pinned_manifest,
                    "edges": sorted(req.edges),
                }
            )
        )
        return {
            "schema_version": req.schema_version,
            "workflow_name": req.workflow_name,
            "global_seed": req.global_seed,
            "topological_order": ordered_nodes,
            "dag_depth": depth,
            "node_count": len(ordered_nodes),
            "edge_count": len(req.edges),
            "pinned_manifest": pinned_manifest,
            "lockfile_digest": graph_digest,
            "execution_mode": "deterministic_offline_compiler",
        }

    def compile_lockfile(
        self, *, tenant_id: str, req: LockfileCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        # Always validate DAG determinism first so cyclic graphs fail closed with 400
        baseline = self._compile_offline(req)

        if self._pool_fn is None:
            return baseline, False, None

        def _primary() -> dict[str, Any]:
            extra = self._pool_fn(baseline)
            merged = dict(baseline)
            merged.update(extra)
            merged["execution_mode"] = "comfyui_execution_pool"
            return merged

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id,
            primary_fn=_primary,
            fallback_fn=lambda: baseline,
        )
