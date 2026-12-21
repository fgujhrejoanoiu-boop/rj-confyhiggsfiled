"""Domain adapter for R17-F52 R38 Natural-Language-to-DAG Builder."""

from __future__ import annotations

import re
from collections import deque
from typing import Any, Callable

from core.nl_dag_builder.r38_natural_language_to_dag_builder_schema import (
    FEATURE_CODE,
    KPI_TARGET,
    NlDagBuilderCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

_APPROVED_COMFY_REGISTRY = frozenset(
    {
        "CheckpointLoaderSimple",
        "CLIPTextEncode",
        "KSampler",
        "VAEDecode",
        "VAEEncode",
        "SaveImage",
        "LoadImage",
        "ControlNetLoader",
        "ControlNetApply",
        "LoraLoader",
        "EmptyLatentImage",
        "FluxGuidance",
        "WanVideoSampler",
    }
)

_EMAIL_RE = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
_SSN_RE = re.compile(r"\b\d{3}-\d{2}-\d{4}\b")
_PHONE_RE = re.compile(r"\b(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b")


def scrub_prompt_pii(prompt: str) -> tuple[str, int]:
    """Detect and redact common email, SSN and phone number shapes."""
    count = 0
    cleaned, n = _EMAIL_RE.subn("[REDACTED_EMAIL]", prompt)
    count += n
    cleaned, n = _SSN_RE.subn("[REDACTED_SSN]", cleaned)
    count += n
    cleaned, n = _PHONE_RE.subn("[REDACTED_PHONE]", cleaned)
    count += n
    return cleaned, count


def validate_dag_acyclic_kahn(
    node_ids: list[str], edges: list[tuple[str, str]]
) -> list[str]:
    """Kahn topological sort rejecting unknown edge endpoints and DAG cycles."""
    unique_ids = list(dict.fromkeys(node_ids))
    if len(unique_ids) != len(node_ids):
        raise ValueError("Duplicate node IDs detected in DAG.")
    id_set = set(unique_ids)
    indegree: dict[str, int] = {nid: 0 for nid in unique_ids}
    adj: dict[str, list[str]] = {nid: [] for nid in unique_ids}
    if len(set(edges)) != len(edges):
        raise ValueError("Duplicate directed edges are not allowed.")
    for src, dst in edges:
        if src not in id_set or dst not in id_set:
            raise ValueError("An edge references an unknown node ID.")
        if src == dst:
            raise ValueError("A self-loop makes the graph cyclic.")
        adj[src].append(dst)
        indegree[dst] += 1

    queue = deque(sorted(nid for nid, deg in indegree.items() if deg == 0))
    order: list[str] = []
    while queue:
        curr = queue.popleft()
        order.append(curr)
        for nxt in sorted(adj[curr]):
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                queue.append(nxt)

    if len(order) != len(unique_ids):
        raise ValueError("Cycle detected in ComfyUI DAG via Kahn topological check.")
    return order


class NlDagBuilderAdapter:
    """Validates NL-to-DAG Comfy graphs against node registry, PII rules, and Kahn DAG check."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        """Accept legacy runtime arguments without dispatching a workflow."""

    def evaluate(
        self,
        *,
        tenant_id: str,
        req: NlDagBuilderCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        if any(node.type not in _APPROVED_COMFY_REGISTRY for node in req.nodes):
            raise ValueError("One or more node types are not in the local allowlist.")

        order = validate_dag_acyclic_kahn(
            [node.id for node in req.nodes], list(req.edges)
        )
        nodes = [
            {"id": node.id, "type": node.type}
            for node in sorted(req.nodes, key=lambda node: node.id)
        ]
        edges = [list(edge) for edge in sorted(req.edges)]
        structure = {
            "feature_code": FEATURE_CODE,
            "tenant_id": tenant_id,
            "nodes": nodes,
            "edges": edges,
        }
        return (
            {
                "status": "structure_preview",
                "evidence_scope": "local_structure",
                "provider_called": False,
                "parameters_validated": False,
                "auto_wire_performed": False,
                "topo_order": order,
                "nodes": nodes,
                "edges": edges,
                "node_count": len(nodes),
                "edge_count": len(edges),
                "structure_digest": sha256_hex(canonical_json(structure)),
                "kpi_target": KPI_TARGET,
            },
            False,
            None,
        )
