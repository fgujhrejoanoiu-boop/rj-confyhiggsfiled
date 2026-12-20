"""Domain adapter for R17-F60 Semantic Model, LoRA & Output Search."""

from __future__ import annotations

import math
import re
from typing import Any, Callable

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)
from core.semantic_asset_search.semantic_model_lora_output_search_schema import (
    FEATURE_CODE,
    KPI_TARGET,
    SemanticAssetSearchCreateRequest,
)

_TOKEN_RE = re.compile(r"[a-z0-9]+")


def _cosine_similarity(vec_a: list[float], vec_b: list[float]) -> float:
    dot = sum(a * b for a, b in zip(vec_a, vec_b))
    norm_a = math.sqrt(sum(a * a for a in vec_a))
    norm_b = math.sqrt(sum(b * b for b in vec_b))
    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0
    return round(dot / (norm_a * norm_b), 6)


def _lexical_overlap(query_text: str, tags: list[str]) -> float:
    query_tokens = set(_TOKEN_RE.findall(query_text.lower()))
    if not query_tokens or not tags:
        return 0.0
    tag_tokens: set[str] = set()
    for tag in tags:
        tag_tokens.update(_TOKEN_RE.findall(tag.lower()))
    if not tag_tokens:
        return 0.0
    return round(len(query_tokens & tag_tokens) / len(query_tokens), 6)


class SemanticAssetSearchAdapter:
    """Computes hybrid CLIP + lexical search scores with workspace scoping."""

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
        self,
        *,
        tenant_id: str,
        req: SemanticAssetSearchCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        cosine_sim = _cosine_similarity(req.clip_embedding, req.reference_embedding)
        lexical_score = _lexical_overlap(req.query_text, req.tags)
        hybrid_score = round(0.7 * max(0.0, cosine_sim) + 0.3 * lexical_score, 6)
        needs_vlm_auto_tagger = not req.tags
        estimated_query_latency_ms = round(18.0 + min(req.top_k, 100) * 0.25, 2)
        meets_60ms_kpi = estimated_query_latency_ms < 60.0
        workspace_scope_key = sha256_hex(f"{tenant_id}:{req.workspace_id}")

        manifest = {
            "feature_code": FEATURE_CODE,
            "tenant_id": tenant_id,
            "workspace_id": req.workspace_id,
            "workspace_scope_key": workspace_scope_key,
            "asset_kind": req.asset_kind,
            "query_text": req.query_text,
            "tags": list(req.tags),
            "top_k": req.top_k,
            "cosine_similarity": cosine_sim,
            "lexical_score": lexical_score,
            "hybrid_score": hybrid_score,
            "needs_vlm_auto_tagger": needs_vlm_auto_tagger,
            "estimated_query_latency_ms": estimated_query_latency_ms,
            "meets_60ms_kpi": meets_60ms_kpi,
        }
        canonical = canonical_json(manifest)
        index_entry_sha256 = sha256_hex(canonical)
        search_attestation_hmac = hmac_sha256_hex(self._signing_secret, canonical)

        base_payload: dict[str, Any] = {
            "status": "indexed",
            "workspace_id": req.workspace_id,
            "workspace_scope_key": workspace_scope_key,
            "asset_kind": req.asset_kind,
            "query_text": req.query_text,
            "tags": list(req.tags),
            "top_k": req.top_k,
            "cosine_similarity": cosine_sim,
            "lexical_score": lexical_score,
            "hybrid_score": hybrid_score,
            "needs_vlm_auto_tagger": needs_vlm_auto_tagger,
            "estimated_query_latency_ms": estimated_query_latency_ms,
            "meets_60ms_kpi": meets_60ms_kpi,
            "index_entry_sha256": index_entry_sha256,
            "search_attestation_hmac": search_attestation_hmac,
            "kpi_target": KPI_TARGET,
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            if self._pool_fn is not None:
                result["index_ack"] = self._pool_fn(manifest)
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            return result

        return self.breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
