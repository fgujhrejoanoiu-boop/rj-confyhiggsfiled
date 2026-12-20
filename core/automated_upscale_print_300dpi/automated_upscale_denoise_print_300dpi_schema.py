"""Pydantic schemas for R17-F73 Automated Upscale, Denoise & Print 300DPI."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

EVENT_TYPE_F73 = "com.atelier.r17.automated_upscale_denoise_print_300dpi.v1"


class AutomatedUpscalePrintCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    asset_id: str = Field(..., min_length=2, max_length=128)
    upscaler_engine: Literal["SUPIR_v0Q", "SUPIR_v0F", "RealESRGAN_x4plus"] = (
        "SUPIR_v0Q"
    )
    source_width_px: int = Field(..., ge=256, le=8192)
    source_height_px: int = Field(..., ge=256, le=8192)
    scale_factor: Literal[2, 4, 8] = 4
    tile_size_px: int = Field(default=1024, ge=256, le=2048)
    latent_overlap_px: int = Field(default=128, ge=32, le=512)
    denoise_strength: float = Field(default=0.35, ge=0.0, le=1.0)
    target_dpi: int = Field(default=300, ge=300, le=1200)
    cmyk_icc_profile: Literal[
        "ISOcoated_v2_300_eci.icc",
        "GRACoL2006_Coated1v2.icc",
        "USWebCoatedSWOP.icc",
    ] = "ISOcoated_v2_300_eci.icc"
    metadata: dict[str, Any] = Field(default_factory=dict)


class AutomatedUpscalePrintPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: (
        Literal["upscaled_print_ready", "queued", "completed", "degraded"] | None
    ) = None
    metadata: dict[str, Any] | None = None
