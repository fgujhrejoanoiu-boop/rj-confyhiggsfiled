"""Pydantic v2 schemas for R17-F50 Cryptographic C2PA 2.1 + Tree-Ring Mark."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

FEATURE_CODE = "R17-F50"
ID_PREFIX = "c2patr"
EVENT_TYPE = "com.atelier.r17.cryptographic_c2pa_treering_mark.v1"
EVENT_SOURCE = "/api/v2/r17/c2pa-treering"
KPI_TARGET = "100% C2PA verify"

WatermarkMode = Literal["tree_ring_frequency", "latent_keyed", "dual_robust"]


class C2paTreeringCreateRequest(BaseModel):
    """Request payload for creating a cryptographic C2PA 2.1 + Tree-Ring mark record."""

    model_config = ConfigDict(extra="forbid")

    asset_sha256: str = Field(
        pattern=r"^[0-9A-Fa-f]{64}$", min_length=64, max_length=64
    )
    claim_generator: str = Field(
        default="atelier-r17-c2pa-2.1", min_length=1, max_length=128
    )
    watermark_mode: WatermarkMode = "tree_ring_frequency"
    eu_ai_act_disclosure: bool = True
    metadata: dict[str, Any] = Field(default_factory=dict, max_length=32)

    @field_validator("asset_sha256")
    @classmethod
    def normalize_asset_digest(cls, value: str) -> str:
        return value.lower()


class C2paTreeringUpdateRequest(BaseModel):
    """Request payload for optimistically updating a C2PA 2.1 + Tree-Ring mark record."""

    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["archived"]
