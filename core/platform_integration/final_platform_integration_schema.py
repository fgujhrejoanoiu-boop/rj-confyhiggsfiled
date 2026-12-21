"""R17-F40 Final Platform Integration schemas."""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

StageName = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=64)
]


class PlatformBindingCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    platform_id: Literal["P5", "P1", "P8"] = "P5"
    sdk_version: str = Field(default="1.0.0", min_length=3, max_length=32)
    pipeline_stages: list[StageName] = Field(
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
    stage_edges: list[tuple[StageName, StageName]] = Field(
        default_factory=list, max_length=380
    )
    standalone_capable: bool = True
    fallback_latency_ms: float = Field(default=180.0, ge=1.0, le=5000.0)


class PlatformBindingUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["unbound"]
