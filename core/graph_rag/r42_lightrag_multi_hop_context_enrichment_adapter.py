"""Domain adapter for R17-F28 R42 LightRAG Multi-Hop Context Enrichment."""

from __future__ import annotations

import collections
import heapq
from typing import Any, Callable

from core.graph_rag.r42_lightrag_multi_hop_context_enrichment_schema import (
    GraphRagEnrichCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

CONTRACT_REF_F28 = "OWN-08:contracts.rag.graph.http.v1"


def _kahn_topological_sort(
    entities: list[str],
    relations: list[tuple[str, str]],
) -> tuple[list[str], dict[str, list[str]]]:
    """Validate acyclicity via Kahn's algorithm and return deterministic ordering."""
    node_set = set(entities)
    unique_relations = sorted(set(relations))
    for src, dst in unique_relations:
        node_set.add(src)
        node_set.add(dst)

    nodes = sorted(node_set)
    adjacency: dict[str, list[str]] = {node: [] for node in nodes}
    in_degree: dict[str, int] = {node: 0 for node in nodes}

    for src, dst in unique_relations:
        adjacency[src].append(dst)
        in_degree[dst] += 1

    ready = [node for node, degree in in_degree.items() if degree == 0]
    heapq.heapify(ready)
    ordered: list[str] = []

    while ready:
        current = heapq.heappop(ready)
        ordered.append(current)
        for neighbor in adjacency[current]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                heapq.heappush(ready, neighbor)

    if len(ordered) != len(nodes):
        raise ValueError("Cycle detected in LightRAG entity relation graph.")

    return ordered, adjacency


def _expand_multi_hop_context(
    seed_entities: list[str],
    adjacency: dict[str, list[str]],
    max_hops: int,
) -> list[dict[str, Any]]:
    """Compute the shortest directed hop from selected seeds in a local graph."""
    seeds = sorted(set(seed_entities))
    visited: dict[str, int] = {entity: 0 for entity in seeds}
    queue: collections.deque[tuple[str, int]] = collections.deque(
        (entity, 0) for entity in seeds
    )

    while queue:
        node, hop = queue.popleft()
        if hop >= max_hops:
            continue
        for neighbor in adjacency.get(node, ()):
            if neighbor not in visited:
                visited[neighbor] = hop + 1
                queue.append((neighbor, hop + 1))

    return [
        {"entity": entity, "hop": visited[entity]}
        for entity in sorted(visited, key=lambda name: (visited[name], name))
    ]


class LightRagGraphAdapter:
    """Traverses caller-supplied graphs without retrieving or indexing a corpus."""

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

    def enrich_context(
        self,
        *,
        tenant_id: str,
        req: GraphRagEnrichCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        topo_order, adjacency = _kahn_topological_sort(req.entities, req.relations)
        sorted_entities = sorted(adjacency)
        sorted_relations = sorted(set(req.relations))
        if req.seed_entities is None:
            incoming = {dst for _, dst in sorted_relations}
            seeds = [entity for entity in sorted_entities if entity not in incoming]
        else:
            seeds = sorted(set(req.seed_entities))
            if any(seed not in adjacency for seed in seeds):
                raise ValueError("Seed entities must exist in the supplied graph.")

        context_nodes = _expand_multi_hop_context(seeds, adjacency, req.max_hops)
        entity_fingerprint = sha256_hex(
            canonical_json(
                {
                    "tenant_id": tenant_id,
                    "corpus_id": req.corpus_id,
                    "entities": sorted_entities,
                    "relations": sorted_relations,
                }
            )
        )
        # Caller-provided data is not an authorized request to a corpus backend.
        return (
            {
                "contract_ref": CONTRACT_REF_F28,
                "owner": "OWN-08",
                "status": "pending",
                "corpus_id": req.corpus_id,
                "query_text": req.query_text,
                "entities": sorted_entities,
                "relations": [list(edge) for edge in sorted_relations],
                "seed_entities": seeds,
                "max_hops": req.max_hops,
                "topo_order": topo_order,
                "context_nodes": context_nodes,
                "entity_fingerprint": entity_fingerprint,
                "reported_query_latency_ms": req.query_latency_ms,
                "reported_query_within_target": req.query_latency_ms < 200.0,
                "retrieval_mode": "local_graph_preview",
                "retrieval_verified": False,
            },
            False,
            None,
        )
