"""R17-F14 Pydantic v2 schemas for R24 Hybrid Lexical-Vector Search Adapter."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class SearchCorpusDoc(BaseModel):
    model_config = ConfigDict(extra="forbid")

    doc_id: str = Field(..., min_length=1, max_length=128)
    text: str = Field(..., min_length=1, max_length=8000)
    embedding: list[float] = Field(..., min_length=2, max_length=256)
    metadata: dict[str, Any] = Field(default_factory=dict)


class HybridSearchCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    schema_version: Literal["contracts.search.hybrid.http.v1"] = (
        "contracts.search.hybrid.http.v1"
    )
    index_name: str = Field(..., min_length=1, max_length=128)
    query_text: str = Field(..., min_length=1, max_length=1024)
    query_embedding: list[float] = Field(..., min_length=2, max_length=256)
    documents: list[SearchCorpusDoc] = Field(..., min_length=1, max_length=200)
    top_k: int = Field(default=5, ge=1, le=50)
    rrf_k: int = Field(default=60, ge=1, le=200)


class HybridSearchUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: Literal["synced", "reindexing", "degraded", "archived"]
    checkpoint_note: str | None = Field(default=None, max_length=512)
