"""Domain adapter for R17-F59 Collaborative CRDT Node-Graph Canvas with Kahn DAG cycle check."""

from __future__ import annotations

from collections import deque
from typing import Any, Callable

from core.crdt_node_graph_canvas.collaborative_crdt_node_graph_canvas_schema import (
    CrdtNodeGraphCanvasCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)

_EDIT_ROLES = {"admin", "editor"}


def kahn_topological_sort(
    node_ids: list[str], edges: list[tuple[str, str]]
) -> list[str]:
    """Run Kahn's algorithm; raise ValueError on unknown nodes or DAG cycles."""
    node_set = set(node_ids)
    if len(node_set) != len(node_ids):
        raise ValueError("Duplicate node IDs detected in CRDT node graph.")

    indegree: dict[str, int] = {nid: 0 for nid in node_ids}
    adjacency: dict[str, list[str]] = {nid: [] for nid in node_ids}
    for src, dst in edges:
        if src not in node_set or dst not in node_set:
            raise ValueError(
                f"Edge ({src!r} -> {dst!r}) references an unknown node ID."
            )
        if src == dst:
            raise ValueError(f"DAG cycle detected: self-loop on node '{src}'.")
        adjacency[src].append(dst)
        indegree[dst] += 1

    queue = deque(sorted(nid for nid, deg in indegree.items() if deg == 0))
    order: list[str] = []
    while queue:
        current = queue.popleft()
        order.append(current)
        for nxt in sorted(adjacency[current]):
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                queue.append(nxt)

    if len(order) != len(node_ids):
        raise ValueError("DAG cycle detected during CRDT graph merge validation.")
    return order


class CrdtNodeGraphCanvasAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self.breaker = TenantCircuitBreaker(failure_threshold=5, open_window_sec=30.0)

    def evaluate(
        self, *, tenant_id: str, req: CrdtNodeGraphCanvasCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        if req.actor_graph_role not in _EDIT_ROLES:
            raise ValueError(
                f"R22 graph edit role '{req.actor_graph_role}' cannot mutate CRDT canvas."
            )

        node_ids = [n.id for n in req.nodes]
        topo_order = kahn_topological_sort(node_ids, req.edges)
        peer_count = len(req.crdt_clock)
        estimated_drag_sync_ms = round(
            12.5 + peer_count * 2.2 + len(node_ids) * 0.15, 2
        )
        meets_40ms_kpi = estimated_drag_sync_ms < 40.0

        canonical_state = {
            "tenant_id": tenant_id,
            "graph_id": req.graph_id,
            "crdt_clock": dict(sorted(req.crdt_clock.items())),
            "topological_order": topo_order,
            "edges": [list(e) for e in req.edges],
        }
        crdt_state_sha256 = sha256_hex(canonical_json(canonical_state))
        crdt_merge_hmac = hmac_sha256_hex(
            self._signing_secret,
            canonical_json(
                {
                    "tenant_id": tenant_id,
                    "graph_id": req.graph_id,
                    "crdt_state_sha256": crdt_state_sha256,
                }
            ),
        )

        base_result: dict[str, Any] = {
            "graph_id": req.graph_id,
            "actor_graph_role": req.actor_graph_role,
            "crdt_clock": dict(sorted(req.crdt_clock.items())),
            "node_count": len(req.nodes),
            "edge_count": len(req.edges),
            "topological_order": topo_order,
            "dag_acyclic": True,
            "estimated_drag_sync_ms": estimated_drag_sync_ms,
            "meets_40ms_kpi": meets_40ms_kpi,
            "crdt_state_sha256": crdt_state_sha256,
            "crdt_merge_hmac": crdt_merge_hmac,
            "status": "synced",
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            if self._pool_fn is not None:
                extra = self._pool_fn(dict(base_result))
                if isinstance(extra, dict):
                    merged = dict(base_result)
                    merged.update(extra)
                    return merged
            return dict(base_result)

        def _fallback() -> dict[str, Any]:
            degraded_payload = dict(base_result)
            degraded_payload["status"] = "degraded"
            degraded_payload["fallback_mode"] = "local_crdt_snapshot_queue"
            return degraded_payload

        return self.breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
