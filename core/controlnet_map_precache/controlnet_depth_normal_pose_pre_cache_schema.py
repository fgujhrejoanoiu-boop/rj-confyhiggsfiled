"""Pydantic schemas for R17-F70 ControlNet Depth/Normal/Pose Pre-Cache."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

EVENT_TYPE_F70 = "com.atelier.r17.controlnet_depth_normal_pose_pre_cache.v1"

_HEX_CHARS = frozenset("0123456789abcdefABCDEF")


class ControlnetMapPrecacheCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    map_kind: Literal["depth_anything_v2", "normal_bae", "dwpose", "canny"] = (
        "depth_anything_v2"
    )
    source_frame_sha256: str = Field(min_length=64, max_length=64)
    preprocessor_version: str = Field(
        default="v2.1.0",
        min_length=2,
        max_length=32,
        pattern=r"^[A-Za-z0-9][A-Za-z0-9._-]*$",
    )
    resolution: Literal["720p", "1080p", "4k"] = "1080p"
    ttl_days: int = Field(default=30, ge=1, le=30)
    metadata: dict[str, str] = Field(default_factory=dict)

    @field_validator("source_frame_sha256")
    @classmethod
    def _validate_sha256_hex(cls, value: str) -> str:
        if len(value) != 64 or not all(ch in _HEX_CHARS for ch in value):
            raise ValueError("source_frame_sha256 must be a valid 64-char hex string.")
        return value.lower()


class ControlnetMapPrecachePatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["archived"] | None = None
    ttl_days: int | None = Field(default=None, ge=1, le=30)
    metadata: dict[str, str] | None = None
