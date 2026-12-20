"""Pydantic schemas for R17-F56 Frame-Accurate Video Inpainting & Paintout."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

EVENT_TYPE_F56 = "com.atelier.r17.frame_accurate_video_inpainting_paintout.v1"


class VideoInpaintPaintoutCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    clip_id: str = Field(min_length=3, max_length=128)
    resolution: Literal["720p", "1080p", "4k"] = "1080p"
    duration_sec: float = Field(default=5.0, gt=0.0, le=120.0)
    fps: int = Field(default=24, ge=12, le=60)
    mask_track_mode: Literal["bidirectional_sam2", "forward_sam2"] = (
        "bidirectional_sam2"
    )
    inpaint_target: str = Field(min_length=2, max_length=128)
    keyframe_indices: list[int] = Field(min_length=1, max_length=128)
    metadata: dict[str, str] = Field(default_factory=dict)

    @model_validator(mode="after")
    def _validate_keyframes(self) -> "VideoInpaintPaintoutCreateRequest":
        total_frames = max(1, int(round(self.duration_sec * self.fps)))
        for idx in self.keyframe_indices:
            if idx < 0 or idx >= total_frames:
                raise ValueError(
                    f"Keyframe index {idx} out of range for clip with {total_frames} frames."
                )
        return self


class VideoInpaintPaintoutPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: (
        Literal["planned", "tracking", "inpainting", "degraded", "completed"] | None
    ) = None
    mask_track_mode: Literal["bidirectional_sam2", "forward_sam2"] | None = None
    metadata: dict[str, str] | None = None
