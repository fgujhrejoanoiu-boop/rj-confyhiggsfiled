"""R17-F31 Air-Gapped Sovereign Docker/Helm Bundle schemas."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class SovereignBundleCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    release_tag: str = Field(min_length=2, max_length=64)
    chart_version: str = Field(min_length=2, max_length=32)
    air_gapped_mode: bool = True
    image_digests: list[str] = Field(min_length=1, max_length=50)
    gitops_revision: str = Field(min_length=3, max_length=128)
    cold_boot_seconds: float = Field(default=45.0, ge=1.0, le=600.0)


class SovereignBundleUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    air_gapped_mode: bool | None = None
    status: Literal["reconciled", "staged", "degraded", "rolled_back"] | None = None
