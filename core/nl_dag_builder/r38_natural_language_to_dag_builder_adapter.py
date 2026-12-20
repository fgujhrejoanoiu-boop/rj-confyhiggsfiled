"""Domain adapter for R17-F52 R38 Natural-Language-to-DAG Builder."""

from __future__ import annotations

from collections import deque
import re
from typing import Any, Callable

from core.nl_dag_builder.r38_natural_language_to_dag_builder_schema import (
    FEATURE_CODE,
    KPI_TARGET,
    NlDagBuilderCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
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
    """Redact emails, SSNs, and phone numbers so no raw prompt PII is stored."""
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
    for src, dst in edges:
        if src not in id_set or dst not in id_set:
            raise ValueError(f"Edge ({src} -> {dst}) references unknown node ID.")
        if src == dst:
            raise ValueError(f"Self-loop cycle detected on node '{src}'.")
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
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self._cb = circuit_breaker or TenantCircuitBreaker()

    def evaluate(
        self,
        *,
        tenant_id: str,
        req: NlDagBuilderCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        unknown_nodes = sorted(
            {
                node.type
                for node in req.nodes
                if node.type not in _APPROVED_COMFY_REGISTRY
            }
        )
        if unknown_nodes:
            raise ValueError(
                f"Hallucinated or unapproved ComfyUI node types: {', '.join(unknown_nodes)}"
            )

        topo_order = validate_dag_acyclic_kahn(
            [n.id for n in req.nodes], list(req.edges)
        )
        redacted_prompt, pii_redactions = scrub_prompt_pii(req.prompt)
        prompt_sha256 = sha256_hex(redacted_prompt)

        manifest = {
            "feature_code": FEATURE_CODE,
            "tenant_id": tenant_id,
            "prompt_sha256": prompt_sha256,
            "topo_order": topo_order,
            "node_count": len(req.nodes),
            "edge_count": len(req.edges),
            "auto_wire": req.auto_wire,
        }
        canonical = canonical_json(manifest)
        dag_sha256 = sha256_hex(canonical)
        dag_signature_hmac = hmac_sha256_hex(self._signing_secret, canonical)

        base_payload: dict[str, Any] = {
            "status": "compiled",
            "sanitized_prompt": redacted_prompt,
            "pii_redactions": pii_redactions,
            "prompt_sha256": prompt_sha256,
            "topo_order": topo_order,
            "node_count": len(req.nodes),
            "edge_count": len(req.edges),
            "auto_wire": req.auto_wire,
            "dag_sha256": dag_sha256,
            "dag_signature_hmac": dag_signature_hmac,
            "kpi_target": KPI_TARGET,
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            if self._pool_fn is not None:
                result["r38_llm_ack"] = self._pool_fn(manifest)
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            return result

        return self._cb.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
