"""Pydantic v2 schemas for R17-F53 Unified R09 & R23 Asset-Slot Bridge."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

ALLOWED_ASSET_URI_SCHEMES = ("r2://", "s3://", "https://")


class AssetSlotBridgeCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    project_id: str = Field(min_length=2, max_length=120)
    target_app: Literal["r09_remotion", "r23_opencut", "both"] = "both"
    slot_key: str = Field(min_length=2, max_length=120)
    source_asset_uri: str = Field(min_length=6, max_length=512)
    source_format: Literal["png", "exr", "mp4", "mov", "webp"] = "png"
    r22_acl_scope: str = Field(default="project:editor", min_length=3, max_length=120)
    metadata: dict[str, Any] = Field(default_factory=dict)

    @field_validator("source_asset_uri")
    @classmethod
    def _validate_source_asset_uri(cls, value: str) -> str:
        if not value.startswith(ALLOWED_ASSET_URI_SCHEMES):
            allowed = ", ".join(ALLOWED_ASSET_URI_SCHEMES)
            raise ValueError(f"source_asset_uri must start with one of: {allowed}")
        return value


class AssetSlotBridgePatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: (
        Literal["bridged", "transcoding", "delivered", "degraded", "archived"] | None
    ) = None
    r22_acl_scope: str | None = Field(default=None, min_length=3, max_length=120)
    metadata: dict[str, Any] | None = None
