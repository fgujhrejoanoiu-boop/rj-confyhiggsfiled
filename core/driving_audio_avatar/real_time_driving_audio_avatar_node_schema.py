"""Pydantic schemas for R17-F57 Real-Time Driving-Audio Avatar Node."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

FEATURE_CODE = "R17-F57"
EVENT_TYPE_F57 = "com.atelier.r17.real_time_driving_audio_avatar_node.v1"
KPI_TARGET = "<35ms lip-sync offset"


class DrivingAudioAvatarCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    engine: Literal["liveportrait", "musetalk"] = "liveportrait"
    target_fps: int = Field(default=30, ge=15, le=60)
    audio_sample_rate_hz: int = Field(default=24000, ge=16000, le=48000)
    teeth_restoration_pass: Literal["gfpgan", "codeformer", "none"] = "gfpgan"
    duration_sec: float = Field(default=5.0, gt=0.0, le=300.0)
    metadata: dict[str, str] = Field(default_factory=dict)


class DrivingAudioAvatarPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["archived"] | None = None
    teeth_restoration_pass: Literal["gfpgan", "codeformer", "none"] | None = None
    metadata: dict[str, str] | None = None
