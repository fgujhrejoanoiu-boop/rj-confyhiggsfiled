"""Pydantic schemas for R17-F68 Dynamic Regional Model-License Router."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

EVENT_TYPE_F68 = "com.atelier.r17.dynamic_regional_model_license_router.v1"


class RegionalModelLicenseRouterCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    region_code: Literal["EU", "UK", "KR", "US", "APAC"]
    requested_model: str = Field(min_length=2, max_length=128)
    allow_approved_fallback: bool = True
    metadata: dict[str, str] = Field(default_factory=dict)


class RegionalModelLicenseRouterPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["routed", "verified", "degraded", "blocked"] | None = None
    metadata: dict[str, str] | None = None
