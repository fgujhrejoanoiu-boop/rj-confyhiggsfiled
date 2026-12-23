"""Domain adapter for R17-F59 Collaborative CRDT Node-Graph Canvas with Kahn DAG cycle check."""

from __future__ import annotations

from collections import deque
from typing import Any, Callable

from core.crdt_node_graph_canvas.collaborative_crdt_node_graph_canvas_schema import (
    CrdtNodeGraphCanvasCreateRequest,
)
from core.r17_platform.resilience import (
    canonical_json,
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
        self._pool_fn = pool_fn

    def evaluate(
        self, *, tenant_id: str, req: CrdtNodeGraphCanvasCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        if req.actor_graph_role not in _EDIT_ROLES:
            raise ValueError(
                f"R22 graph edit role '{req.actor_graph_role}' cannot mutate CRDT canvas."
            )

        node_ids = [n.id for n in req.nodes]
        topo_order = kahn_topological_sort(node_ids, req.edges)
        if len(set(req.edges)) != len(req.edges):
            raise ValueError("Duplicate graph edges are not allowed.")

        snapshot = {
            "tenant_id": tenant_id,
            "graph_id": req.graph_id,
            "crdt_clock": dict(sorted(req.crdt_clock.items())),
            "nodes": sorted((n.id, n.type) for n in req.nodes),
            "edges": sorted(req.edges),
        }
        return (
            {
                "status": "preview",
                "graph_id": req.graph_id,
                "crdt_clock": snapshot["crdt_clock"],
                "node_count": len(req.nodes),
                "edge_count": len(req.edges),
                "topological_order": topo_order,
                "dag_acyclic": True,
                "graph_snapshot_sha256": sha256_hex(canonical_json(snapshot)),
                "metadata": dict(req.metadata),
            },
            False,
            None,
        )
