"""Pydantic v2 schemas for R17-F49 Real-Time WebGPU Interactive Canvas."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class WebGpuCanvasCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    session_label: str = Field(min_length=2, max_length=64)
    model_mode: Literal["lcm_4step", "sdxl_turbo", "flux_schnell"] = "lcm_4step"
    resolution: Literal["512x512", "768x768", "1024x1024"] = "768x768"
    target_latency_ms: float = Field(default=160.0, gt=0.0, le=2000.0)
    draft_downscale_enabled: bool = True
    metadata: dict[str, Any] = Field(default_factory=dict)


class WebGpuCanvasUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: str | None = Field(default=None, min_length=2, max_length=32)
    resolution: Literal["512x512", "768x768", "1024x1024"] | None = None
    draft_downscale_enabled: bool | None = None
