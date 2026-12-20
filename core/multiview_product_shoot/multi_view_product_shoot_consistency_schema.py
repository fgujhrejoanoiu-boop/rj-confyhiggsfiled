"""Pydantic v2 schemas for R17-F55 Multi-View Product-Shoot Consistency."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

IcLightPreset = Literal[
    "studio_softbox",
    "golden_hour",
    "clean_ecomm_white",
    "dramatic_rim",
]


class MultiviewProductShootCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    sku_id: str = Field(min_length=2, max_length=120)
    brand_vault_id: str = Field(min_length=2, max_length=120)
    camera_views: list[str] = Field(min_length=2, max_length=16)
    ic_light_preset: IcLightPreset = "clean_ecomm_white"
    inpaint_mask_lock: bool = True
    logo_ocr_target: float = Field(default=0.98, ge=0.5, le=1.0)
    metadata: dict[str, Any] = Field(default_factory=dict)

    @field_validator("camera_views")
    @classmethod
    def _validate_unique_non_empty_views(cls, value: list[str]) -> list[str]:
        normalized = sorted({v.strip().lower() for v in value if v and v.strip()})
        if len(normalized) < 2:
            raise ValueError(
                "camera_views must contain at least 2 unique non-empty views."
            )
        return normalized


class MultiviewProductShootPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: (
        Literal["locked", "rendering", "verified", "degraded", "archived"] | None
    ) = None
    ic_light_preset: IcLightPreset | None = None
    metadata: dict[str, Any] | None = None
