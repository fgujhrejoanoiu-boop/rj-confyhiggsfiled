"""Pydantic v2 schemas for R17-F79 Open-Weight AI Model Research."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

EVENT_TYPE_F79 = "com.atelier.r17.open_weight_ai_model_research.v1"


class OpenWeightModelResearchCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    profile_name: str = Field(..., min_length=2, max_length=128)
    hardware_tier: Literal[
        "budget_l4_4090", "balanced_l40s_a40", "enterprise_a100_h100"
    ] = "balanced_l40s_a40"
    selected_models: list[str] = Field(..., min_length=1, max_length=8)
    monthly_job_volume: int = Field(default=10000, ge=100, le=10000000)
    lora_finetune_enabled: bool = True
    metadata: dict[str, Any] = Field(default_factory=dict)


class OpenWeightModelResearchPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: (
        Literal["license_verified", "benchmarked", "promoted", "degraded"] | None
    ) = None
    metadata: dict[str, Any] | None = None
