"""R17-F43 Character-Consistent Multi-Shot Lock schemas."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class ConsentProof(BaseModel):
    model_config = ConfigDict(extra="forbid")
    project_id: str = Field(min_length=1, max_length=128)
    reference_sha256: str = Field(pattern=r"^[0-9a-f]{64}$")
    expires_at: int = Field(strict=True, gt=0)
    signature: str = Field(pattern=r"^[0-9a-f]{128}$")


class MultiShotCharLockCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    character_key: str = Field(min_length=2, max_length=64)
    model_family: Literal["flux", "wan", "r38", "sdxl"] = "flux"
    arcface_threshold: float = Field(default=0.90, ge=0.5, le=0.99)
    shot_ids: list[str] = Field(min_length=1, max_length=64)
    pose_control_mode: Literal["depth_openpose_fuse", "openpose", "depth"] = (
        "depth_openpose_fuse"
    )
    consent_token_sha256: str = Field(pattern=r"^[0-9a-f]{64}$")
    consent_proof: ConsentProof | None = None
    metadata: dict[str, Any] = Field(default_factory=dict)


class MultiShotCharLockUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["cancelled"] | None = None
    arcface_threshold: float | None = Field(default=None, ge=0.5, le=0.99)
    shot_ids: list[str] | None = Field(default=None, min_length=1, max_length=64)
