"""R17-F40 Final Platform Integration schemas."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class PlatformBindingCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    platform_id: Literal["P5", "P1", "P8"] = "P5"
    sdk_version: str = Field(default="1.0.0", min_length=3, max_length=32)
    pipeline_stages: list[str] = Field(
        default_factory=lambda: [
            "R17",
            "R31",
            "R23",
            "R02",
            "R09",
            "R30",
            "R05",
            "R12",
        ],
        min_length=1,
        max_length=20,
    )
    stage_edges: list[tuple[str, str]] = Field(default_factory=list)
    standalone_capable: bool = True
    fallback_latency_ms: float = Field(default=180.0, ge=1.0, le=5000.0)


class PlatformBindingUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    standalone_capable: bool | None = None
    status: Literal["bound", "standalone_fallback", "degraded", "unbound"] | None = None
