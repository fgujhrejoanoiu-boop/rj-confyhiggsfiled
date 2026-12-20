"""Pydantic schemas for R17-F29 R02 Multilingual TTS & R10 Voice Command Mode."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class VoiceSessionCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    locale: str = Field(default="en-US", min_length=2, max_length=16)
    voice_profile: str = Field(default="atelier_neutral", min_length=2, max_length=64)
    transcript_text: str = Field(min_length=1, max_length=4000)
    codec: Literal["opus", "pcm16"] = "opus"
    vad_threshold: float = Field(default=0.5, ge=0.1, le=0.95)
    command_mode: bool = False
    ttfa_ms: float = Field(default=135.0, ge=1.0, le=5000.0)


class VoiceSessionUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    vad_threshold: float | None = Field(default=None, ge=0.1, le=0.95)
    command_mode: bool | None = None
    status: Literal["streaming", "completed", "degraded", "terminated"] | None = None
