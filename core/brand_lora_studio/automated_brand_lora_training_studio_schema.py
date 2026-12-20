"""Pydantic v2 schemas for R17-F47 Automated Brand-LoRA Training Studio."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class BrandLoraCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    brand_key: str = Field(min_length=2, max_length=64)
    base_model: Literal["flux-dev", "flux-schnell", "sdxl", "wan"] = "flux-dev"
    dataset_size: int = Field(ge=4, le=500)
    auto_caption_vlm: bool = True
    early_stop_metric: Literal["clip_dino", "clip", "dino"] = "clip_dino"
    max_steps: int = Field(default=1200, ge=100, le=10000)
    metadata: dict[str, Any] = Field(default_factory=dict)


class BrandLoraUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: str | None = Field(default=None, min_length=2, max_length=32)
    max_steps: int | None = Field(default=None, ge=100, le=10000)
