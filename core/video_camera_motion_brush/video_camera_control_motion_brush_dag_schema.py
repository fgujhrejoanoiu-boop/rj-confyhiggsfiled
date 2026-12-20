"""Pydantic v2 schemas for R17-F74 Video Camera-Control & Motion-Brush DAG."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

EVENT_TYPE_F74 = "com.atelier.r17.video_camera_control_motion_brush_dag.v1"


class CameraKeyframe(BaseModel):
    model_config = ConfigDict(extra="forbid")

    frame_index: int = Field(..., ge=0, le=1200)
    pan_deg: float = Field(default=0.0, ge=-180.0, le=180.0)
    tilt_deg: float = Field(default=0.0, ge=-90.0, le=90.0)
    dolly_m: float = Field(default=0.0, ge=-50.0, le=50.0)
    orbit_deg: float = Field(default=0.0, ge=-360.0, le=360.0)


class MotionBrushEdge(BaseModel):
    model_config = ConfigDict(extra="forbid")

    source_node: str = Field(..., min_length=1, max_length=64)
    target_node: str = Field(..., min_length=1, max_length=64)


class VideoCameraMotionBrushCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    shot_id: str = Field(..., min_length=2, max_length=128)
    controller_engine: Literal["CameraCtrl", "MotionCtrl", "CameraCtrl+MotionBrush"] = (
        "CameraCtrl+MotionBrush"
    )
    fps: Literal[24, 30, 60] = 24
    keyframes: list[CameraKeyframe] = Field(..., min_length=2, max_length=64)
    motion_brush_edges: list[MotionBrushEdge] = Field(
        default_factory=list, max_length=64
    )
    optical_flow_smooth_pass: bool = True
    metadata: dict[str, Any] = Field(default_factory=dict)


class VideoCameraMotionBrushPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: (
        Literal["trajectory_compiled", "rendering", "completed", "degraded"] | None
    ) = None
    metadata: dict[str, Any] | None = None
