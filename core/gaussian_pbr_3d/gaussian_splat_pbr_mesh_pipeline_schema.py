"""R17-F48 3D Gaussian-Splat & PBR Mesh Pipeline schemas."""

from __future__ import annotations

import json
from typing import Annotated, Any, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator


class GaussianPbrCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    asset_name: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=2, max_length=64)
    ]
    backbone: Literal["hunyuan3d", "trellis", "open3d"] = "hunyuan3d"
    output_format: Literal["gltf", "usdz", "ply_3dgs"] = "gltf"
    quad_remesh: bool = True
    target_polycount: int = Field(default=50000, ge=1000, le=500000)
    metadata: dict[str, Any] = Field(default_factory=dict, max_length=32)

    @field_validator("metadata")
    @classmethod
    def bound_metadata(cls, value: dict[str, Any]) -> dict[str, Any]:
        try:
            raw = json.dumps(value, allow_nan=False, separators=(",", ":")).encode()
        except (ValueError, TypeError, RecursionError) as exc:
            raise ValueError("Metadata must be finite JSON.") from exc
        if len(raw) > 8192:
            raise ValueError("Metadata exceeds the 8192-byte encoded limit.")
        return value


class GaussianPbrUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["archived"]
