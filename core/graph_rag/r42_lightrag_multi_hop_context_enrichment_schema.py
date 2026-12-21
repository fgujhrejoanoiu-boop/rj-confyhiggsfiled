"""Pydantic schemas for R17-F28 R42 LightRAG Multi-Hop Context Enrichment."""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints


Entity = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=128)
]


class GraphRagEnrichCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    corpus_id: str = Field(min_length=2, max_length=128)
    query_text: str = Field(min_length=2, max_length=2000)
    entities: list[Entity] = Field(min_length=1, max_length=100)
    relations: list[tuple[Entity, Entity]] = Field(default_factory=list, max_length=300)
    seed_entities: list[Entity] | None = Field(
        default=None, min_length=1, max_length=100
    )
    max_hops: int = Field(default=2, ge=1, le=3)
    query_latency_ms: float = Field(default=84.0, ge=0.1, le=10000.0)


class GraphRagEnrichUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["archived"]
