"""R17-F01 Deterministic DAG compiler adapter with per-tenant circuit breaker and <500ms offline fallback."""

from __future__ import annotations

from copy import deepcopy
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
        if len(set(node_ids)) != len(node_ids):
            raise ValueError("Duplicate workflow node IDs are not allowed.")
        if len(set(req.edges)) != len(req.edges):
            raise ValueError("Duplicate workflow edges are not allowed.")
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
            "graph_edges": [list(edge) for edge in sorted(req.edges)],
            "pinned_manifest": pinned_manifest,
            "lockfile_digest": graph_digest,
            "execution_mode": "deterministic_offline_compiler",
        }

    @property
    def has_pool(self) -> bool:
        return self._pool_fn is not None

    def compile_local(self, req: LockfileCreateRequest) -> dict[str, Any]:
        return self._compile_offline(req)

    @staticmethod
    def verify_manifest(payload: dict[str, Any]) -> bool:
        try:
            manifest = payload["pinned_manifest"]
            nodes = [n["node_id"] for n in manifest]
            edges = [tuple(edge) for edge in payload["graph_edges"]]
            if len(set(nodes)) != len(nodes) or len(set(edges)) != len(edges):
                return False
            order, depth = kahn_topological_sort(nodes, edges)
            if (
                order != nodes
                or order != payload["topological_order"]
                or depth != payload["dag_depth"]
                or len(nodes) != payload["node_count"]
                or len(edges) != payload["edge_count"]
            ):
                return False
            digest = sha256_hex(
                canonical_json(
                    {
                        "schema_version": payload["schema_version"],
                        "workflow_name": payload["workflow_name"],
                        "global_seed": payload["global_seed"],
                        "ordered_nodes": order,
                        "pinned_manifest": manifest,
                        "edges": sorted(edges),
                    }
                )
            )
            return digest == payload["lockfile_digest"]
        except (KeyError, TypeError, ValueError, AttributeError):
            return False

    def compile_lockfile(
        self, *, tenant_id: str, req: LockfileCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        # Always validate DAG determinism first so cyclic graphs fail closed with 400
        baseline = self._compile_offline(req)

        pool_fn = self._pool_fn
        if pool_fn is None:
            return baseline, False, None

        def _primary() -> dict[str, Any]:
            extra = pool_fn(deepcopy(baseline))
            if not isinstance(extra, dict) or any(
                key in extra and extra[key] != value
                for key, value in baseline.items()
                if key != "execution_mode"
            ):
                raise RuntimeError("Execution pool returned an inconsistent lockfile.")
            merged = {**extra, **baseline}
            merged["execution_mode"] = "comfyui_execution_pool"
            return merged

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id,
            primary_fn=_primary,
            fallback_fn=lambda: baseline,
        )
