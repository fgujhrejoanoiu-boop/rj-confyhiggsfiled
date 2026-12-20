"""Pydantic v2 schemas for R17-F76 Automated NSFW/Brand-Safety Visual Gate."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

EVENT_TYPE_F76 = "com.atelier.r17.automated_nsfw_brand_safety_visual_gate.v1"


class NsfwBrandSafetyGateCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    asset_sha256: str = Field(..., min_length=64, max_length=64)
    classifier_backend: Literal[
        "SigLIP_Local", "R38_Vision_Guard", "Hybrid_Dual_Pass"
    ] = "Hybrid_Dual_Pass"
    nsfw_score: float = Field(..., ge=0.0, le=1.0)
    brand_risk_score: float = Field(default=0.05, ge=0.0, le=1.0)
    safety_threshold: float = Field(default=0.25, ge=0.05, le=0.95)
    detected_category: Literal[
        "safe",
        "artistic_anatomy",
        "violence",
        "brand_trademark",
        "csam",
        "ncii",
    ] = "safe"
    studio_art_allowlist: list[str] = Field(default_factory=list, max_length=32)
    metadata: dict[str, Any] = Field(default_factory=dict)


class NsfwBrandSafetyGatePatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: Literal["approved", "blocked", "allowlist_override", "degraded"] | None = (
        None
    )
    metadata: dict[str, Any] | None = None
