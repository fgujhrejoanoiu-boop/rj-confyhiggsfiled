"""R17-F48 3D Gaussian-Splat & PBR Mesh Pipeline schemas."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class GaussianPbrCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    asset_name: str = Field(min_length=2, max_length=64)
    backbone: Literal["hunyuan3d", "trellis", "open3d"] = "hunyuan3d"
    output_format: Literal["gltf", "usdz", "ply_3dgs"] = "gltf"
    quad_remesh: bool = True
    target_polycount: int = Field(default=50000, ge=1000, le=500000)
    metadata: dict[str, Any] = Field(default_factory=dict)


class GaussianPbrUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: str | None = None
    output_format: Literal["gltf", "usdz", "ply_3dgs"] | None = None
    quad_remesh: bool | None = None
