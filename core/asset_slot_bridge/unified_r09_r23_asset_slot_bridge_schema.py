"""Pydantic v2 schemas for R17-F53 Unified R09 & R23 Asset-Slot Bridge."""

from __future__ import annotations

from typing import Any, Literal
from urllib.parse import urlsplit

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
        if any(ch.isspace() or ord(ch) < 32 for ch in value):
            raise ValueError(
                "Asset URI must not contain whitespace or control characters."
            )
        parts = urlsplit(value)
        if (
            not value.startswith(ALLOWED_ASSET_URI_SCHEMES)
            or not parts.hostname
            or not parts.path.strip("/")
            or parts.username is not None
            or parts.password is not None
            or "?" in value
            or "#" in value
        ):
            raise ValueError(
                "Use a credential-free HTTPS, R2, or S3 asset URI with an object path."
            )
        return value


class AssetSlotBridgePatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["archived"]
