"""Pydantic schemas for R17-F28 R42 LightRAG Multi-Hop Context Enrichment."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class GraphRagEnrichCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    corpus_id: str = Field(min_length=2, max_length=128)
    query_text: str = Field(min_length=2, max_length=2000)
    entities: list[str] = Field(min_length=1, max_length=100)
    relations: list[tuple[str, str]] = Field(default_factory=list)
    max_hops: int = Field(default=2, ge=1, le=3)
    query_latency_ms: float = Field(default=84.0, ge=0.1, le=10000.0)


class GraphRagEnrichUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    max_hops: int | None = Field(default=None, ge=1, le=3)
    status: Literal["enriched", "indexed", "degraded", "archived"] | None = None
