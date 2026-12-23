"""Domain adapter for R17-F60 Semantic Model, LoRA & Output Search."""

from __future__ import annotations

import math
import re
from typing import Any, Callable

from core.semantic_asset_search.semantic_model_lora_output_search_schema import (
    SemanticAssetSearchCreateRequest,
)

_TOKEN_RE = re.compile(r"[a-z0-9]+")


def _cosine_similarity(vec_a: list[float], vec_b: list[float]) -> float:
    # Scale first so finite extreme values do not overflow or underflow norms.
    scale_a = max(map(abs, vec_a))
    scale_b = max(map(abs, vec_b))
    unit_a = [x / scale_a for x in vec_a]
    unit_b = [x / scale_b for x in vec_b]
    score = math.fsum(a * b for a, b in zip(unit_a, unit_b, strict=True))
    score /= math.hypot(*unit_a) * math.hypot(*unit_b)
    return round(max(-1.0, min(1.0, score)), 6)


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
    """Score one caller-supplied pair without querying any asset index."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        # Keep runtime wiring compatible; preview never dispatches a provider.
        pass

    def evaluate(
        self, *, tenant_id: str, req: SemanticAssetSearchCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        similarity = _cosine_similarity(req.clip_embedding, req.reference_embedding)
        lexical = _lexical_overlap(req.query_text, req.tags)
        return (
            {
                "status": "preview",
                "asset_kind": req.asset_kind,
                "workspace_id": req.workspace_id,
                "cosine_similarity": similarity,
                "lexical_score": lexical,
                "hybrid_score": round(0.7 * max(0.0, similarity) + 0.3 * lexical, 6),
            },
            False,
            None,
        )
