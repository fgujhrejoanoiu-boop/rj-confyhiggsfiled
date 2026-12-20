"""Domain adapter for R17-F28 R42 LightRAG Multi-Hop Context Enrichment."""

from __future__ import annotations

import collections
import hashlib
import hmac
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

    ready = sorted(node for node, degree in in_degree.items() if degree == 0)
    ordered: list[str] = []

    while ready:
        current = ready.pop(0)
        ordered.append(current)
        for neighbor in adjacency[current]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                ready.append(neighbor)
                ready.sort()

    if len(ordered) != len(nodes):
        raise ValueError("Cycle detected in LightRAG entity relation graph.")

    return ordered, adjacency


def _expand_multi_hop_context(
    seed_entities: list[str],
    adjacency: dict[str, list[str]],
    max_hops: int,
) -> list[dict[str, Any]]:
    """Compute deterministic multi-hop hybrid graph context nodes up to max_hops."""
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
    """Enriches RAG queries with HMAC-signed multi-hop graph context and fallback."""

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
        sorted_entities = sorted(set(req.entities))
        sorted_relations = [[src, dst] for src, dst in sorted(set(req.relations))]
        context_nodes = _expand_multi_hop_context(
            sorted_entities, adjacency, req.max_hops
        )

        entity_fingerprint = sha256_hex(
            canonical_json(
                {
                    "corpus_id": req.corpus_id,
                    "entities": sorted_entities,
                    "relations": sorted_relations,
                }
            )
        )
        sla_met = req.query_latency_ms < 200.0

        signature_material = {
            "contract_ref": CONTRACT_REF_F28,
            "tenant_id": tenant_id,
            "corpus_id": req.corpus_id,
            "query_text": req.query_text,
            "entity_fingerprint": entity_fingerprint,
            "max_hops": req.max_hops,
            "context_nodes": context_nodes,
        }
        graph_signature = hmac.new(
            self.signing_secret,
            canonical_json(signature_material).encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F28,
            "owner": "OWN-08",
            "status": "enriched",
            "corpus_id": req.corpus_id,
            "query_text": req.query_text,
            "entities": sorted_entities,
            "relations": sorted_relations,
            "max_hops": req.max_hops,
            "topo_order": topo_order,
            "context_nodes": context_nodes,
            "entity_fingerprint": entity_fingerprint,
            "graph_signature": graph_signature,
            "query_latency_ms": req.query_latency_ms,
            "sla_met": sla_met,
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "enriched"
            result["retrieval_mode"] = "hybrid_graph_live"
            if self.pool_fn is not None:
                result["graph_pool_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "corpus_id": req.corpus_id,
                        "entity_fingerprint": entity_fingerprint,
                        "graph_signature": graph_signature,
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            result["retrieval_mode"] = "vector_local_fallback"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id,
            primary_fn=_primary,
            fallback_fn=_fallback,
        )
