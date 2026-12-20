"""Pydantic schemas for R17-F60 Semantic Model, LoRA & Output Search."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

FEATURE_CODE = "R17-F60"
EVENT_TYPE_F60 = "com.atelier.r17.semantic_model_lora_output_search.v1"
KPI_TARGET = "<60ms semantic query latency"


class SemanticAssetSearchCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    workspace_id: str = Field(min_length=3, max_length=128)
    asset_kind: Literal["model", "lora", "output", "prompt"] = "output"
    query_text: str = Field(min_length=2, max_length=512)
    tags: list[str] = Field(default_factory=list, max_length=32)
    clip_embedding: list[float] = Field(
        default_factory=lambda: [0.6, 0.8], min_length=2, max_length=64
    )
    reference_embedding: list[float] = Field(
        default_factory=lambda: [0.6, 0.8], min_length=2, max_length=64
    )
    top_k: int = Field(default=10, ge=1, le=100)
    metadata: dict[str, str] = Field(default_factory=dict)

    @model_validator(mode="after")
    def _validate_embeddings(self) -> SemanticAssetSearchCreateRequest:
        if len(self.clip_embedding) != len(self.reference_embedding):
            raise ValueError(
                "clip_embedding and reference_embedding must have the same length."
            )
        if all(v == 0.0 for v in self.clip_embedding):
            raise ValueError("clip_embedding must not be an all-zero vector.")
        if all(v == 0.0 for v in self.reference_embedding):
            raise ValueError("reference_embedding must not be an all-zero vector.")
        return self


class SemanticAssetSearchPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["indexed", "retagging", "degraded", "archived"] | None = None
    tags: list[str] | None = Field(default=None, max_length=32)
    metadata: dict[str, str] | None = None
