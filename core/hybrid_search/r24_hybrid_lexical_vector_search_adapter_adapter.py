"""R17-F14 R24 Hybrid Lexical-Vector Search Adapter: BM25, int8 ANN, RRF & fallback."""

from __future__ import annotations

import math
import unicodedata
from copy import deepcopy
from collections import Counter
from typing import Any, Callable

from core.hybrid_search.r24_hybrid_lexical_vector_search_adapter_schema import (
    HybridSearchCreateRequest,
    SearchCorpusDoc,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)


def _tokenize(text: str) -> list[str]:
    tokens: list[str] = []
    current = ""
    for char in unicodedata.normalize("NFKC", text).casefold():
        category = unicodedata.category(char)[0]
        if category in {"L", "N"} or (category == "M" and current):
            current += char
        elif current:
            tokens.append(current)
            current = ""
    if current:
        tokens.append(current)
    return tokens


def _quantize_int8(vector: list[float]) -> list[int]:
    max_abs = max((abs(value) for value in vector), default=0.0)
    if max_abs == 0.0:
        return [0] * len(vector)
    return [
        max(-127, min(127, int(round((value / max_abs) * 127)))) for value in vector
    ]


def bm25_rank(
    query_text: str,
    docs: list[SearchCorpusDoc],
    k1: float = 1.5,
    b: float = 0.75,
) -> list[tuple[str, float]]:
    """Rank corpus documents using Okapi BM25 with deterministic doc_id tie-breaking."""
    if not docs:
        return []

    query_tokens = _tokenize(query_text)
    doc_tokens: list[tuple[str, list[str], Counter[str]]] = []
    doc_freq: Counter[str] = Counter()
    total_length = 0

    for doc in docs:
        tokens = _tokenize(doc.text)
        counts = Counter(tokens)
        doc_tokens.append((doc.doc_id, tokens, counts))
        total_length += len(tokens)
        for term in counts:
            doc_freq[term] += 1

    num_docs = len(docs)
    avg_doc_len = (total_length / num_docs) if total_length > 0 else 1.0

    scored: list[tuple[str, float]] = []
    for doc_id, tokens, counts in doc_tokens:
        doc_len = len(tokens)
        score = 0.0
        for term in query_tokens:
            tf = counts.get(term, 0)
            if tf == 0:
                continue
            df = doc_freq[term]
            idf = math.log(((num_docs - df + 0.5) / (df + 0.5)) + 1.0)
            denom = tf + k1 * (1.0 - b + b * (doc_len / avg_doc_len))
            score += idf * ((tf * (k1 + 1.0)) / denom)
        if score > 0:
            scored.append((doc_id, score))

    scored.sort(key=lambda item: (-item[1], item[0]))
    return [(doc_id, round(score, 6)) for doc_id, score in scored]


def quantized_ann_rank(
    query_embedding: list[float],
    docs: list[SearchCorpusDoc],
) -> list[tuple[str, float]]:
    """Rank corpus documents using symmetric int8 scalar quantization and cosine similarity."""
    query_dim = len(query_embedding)
    if query_dim == 0:
        raise ValueError("query_embedding must be non-empty.")

    for doc in docs:
        if len(doc.embedding) != query_dim:
            raise ValueError(
                f"Embedding dimension mismatch for doc '{doc.doc_id}': "
                f"expected {query_dim}, got {len(doc.embedding)}."
            )

    q_query = _quantize_int8(query_embedding)
    query_norm = math.sqrt(sum(val * val for val in q_query))

    scored: list[tuple[str, float]] = []
    for doc in docs:
        q_doc = _quantize_int8(doc.embedding)
        doc_norm = math.sqrt(sum(val * val for val in q_doc))
        if query_norm == 0.0 or doc_norm == 0.0:
            similarity = 0.0
        else:
            dot = sum(a * b for a, b in zip(q_query, q_doc, strict=True))
            similarity = max(-1.0, min(1.0, dot / (query_norm * doc_norm)))
        scored.append((doc.doc_id, round(similarity, 6)))

    scored.sort(key=lambda item: (-item[1], item[0]))
    return scored


def reciprocal_rank_fusion(
    lexical_ranks: list[tuple[str, float]],
    vector_ranks: list[tuple[str, float]],
    rrf_k: int = 60,
    top_k: int = 5,
) -> list[dict[str, Any]]:
    """Fuse lexical and vector rankings via Reciprocal Rank Fusion with deterministic tie-breaking."""
    lexical_map: dict[str, tuple[int, float]] = {
        doc_id: (rank, score)
        for rank, (doc_id, score) in enumerate(lexical_ranks, start=1)
    }
    vector_map: dict[str, tuple[int, float]] = {
        doc_id: (rank, score)
        for rank, (doc_id, score) in enumerate(vector_ranks, start=1)
    }

    all_doc_ids = set(lexical_map) | set(vector_map)
    fused: list[tuple[float, str, dict[str, Any]]] = []

    for doc_id in all_doc_ids:
        rrf_score = 0.0
        lex_entry = lexical_map.get(doc_id)
        vec_entry = vector_map.get(doc_id)

        if lex_entry is not None:
            rrf_score += 1.0 / (rrf_k + lex_entry[0])
        if vec_entry is not None:
            rrf_score += 1.0 / (rrf_k + vec_entry[0])

        rounded_rrf = round(rrf_score, 6)
        fused.append(
            (
                rrf_score,
                doc_id,
                {
                    "doc_id": doc_id,
                    "rrf_score": rounded_rrf,
                    "lexical_rank": lex_entry[0] if lex_entry is not None else None,
                    "lexical_score": lex_entry[1] if lex_entry is not None else None,
                    "vector_rank": vec_entry[0] if vec_entry is not None else None,
                    "vector_score": vec_entry[1] if vec_entry is not None else None,
                },
            )
        )

    fused.sort(key=lambda item: (-item[0], item[1]))
    results: list[dict[str, Any]] = []
    for rank, (_, _, entry) in enumerate(fused[:top_k], start=1):
        results.append({"rank": rank, **entry})
    return results


class HybridSearchAdapter:
    def __init__(
        self,
        *,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self._pool_fn = pool_fn
        self.circuit_breaker = circuit_breaker or TenantCircuitBreaker()

    @property
    def has_pool(self) -> bool:
        return self._pool_fn is not None

    def _compute_checkpoint_digest(
        self,
        *,
        request_digest: str,
        index_name: str,
        query_text: str,
        search_mode: str,
        rrf_k: int,
        top_k: int,
        results: list[dict[str, Any]],
    ) -> str:
        return sha256_hex(
            canonical_json(
                {
                    "request_digest": request_digest,
                    "index_name": index_name,
                    "query_text": query_text,
                    "search_mode": search_mode,
                    "rrf_k": rrf_k,
                    "top_k": top_k,
                    "results": results,
                }
            )
        )

    def _run_lexical_fallback(self, req: HybridSearchCreateRequest) -> dict[str, Any]:
        lexical_ranks = bm25_rank(req.query_text, req.documents)
        results = reciprocal_rank_fusion(
            lexical_ranks,
            [],
            rrf_k=req.rrf_k,
            top_k=req.top_k,
        )
        search_mode = "lexical_only_fallback"
        checkpoint_digest = self._compute_checkpoint_digest(
            request_digest=sha256_hex(
                canonical_json(
                    req.model_dump(exclude={"documents": {"__all__": {"metadata"}}})
                )
            ),
            index_name=req.index_name,
            query_text=req.query_text,
            search_mode=search_mode,
            rrf_k=req.rrf_k,
            top_k=req.top_k,
            results=results,
        )
        return {
            "schema_version": req.schema_version,
            "index_name": req.index_name,
            "query_text": req.query_text,
            "document_count": len(req.documents),
            "embedding_dim": len(req.query_embedding),
            "top_k": req.top_k,
            "rrf_k": req.rrf_k,
            "search_mode": search_mode,
            "status": "degraded",
            "index_execution_verified": False,
            "results": results,
            "checkpoint_digest": checkpoint_digest,
        }

    def _run_primary_hybrid(
        self, req: HybridSearchCreateRequest, tenant_id: str
    ) -> dict[str, Any]:
        lexical_ranks = bm25_rank(req.query_text, req.documents)
        vector_ranks = quantized_ann_rank(req.query_embedding, req.documents)
        results = reciprocal_rank_fusion(
            lexical_ranks,
            vector_ranks,
            rrf_k=req.rrf_k,
            top_k=req.top_k,
        )
        search_mode = "hybrid_bm25_int8_ann_rrf"
        checkpoint_digest = self._compute_checkpoint_digest(
            request_digest=sha256_hex(
                canonical_json(
                    req.model_dump(exclude={"documents": {"__all__": {"metadata"}}})
                )
            ),
            index_name=req.index_name,
            query_text=req.query_text,
            search_mode=search_mode,
            rrf_k=req.rrf_k,
            top_k=req.top_k,
            results=results,
        )
        payload: dict[str, Any] = {
            "schema_version": req.schema_version,
            "index_name": req.index_name,
            "query_text": req.query_text,
            "document_count": len(req.documents),
            "embedding_dim": len(req.query_embedding),
            "top_k": req.top_k,
            "rrf_k": req.rrf_k,
            "search_mode": search_mode,
            "status": "synced",
            "index_execution_verified": False,
            "results": results,
            "checkpoint_digest": checkpoint_digest,
        }
        if self._pool_fn is not None:
            extra = self._pool_fn({"tenant_id": tenant_id, **deepcopy(payload)})
            if extra != {"checkpoint_digest": checkpoint_digest}:
                raise RuntimeError(
                    "Search adapter returned an invalid checkpoint acknowledgement."
                )
        return payload

    def execute_hybrid_search(
        self,
        *,
        tenant_id: str,
        req: HybridSearchCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id,
            primary_fn=lambda: self._run_primary_hybrid(req, tenant_id),
            fallback_fn=lambda: self._run_lexical_fallback(req),
            max_retries=1,
        )
