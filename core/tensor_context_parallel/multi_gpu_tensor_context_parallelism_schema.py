"""Pydantic schemas for R17-F51 Multi-GPU Tensor/Context Parallelism."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

FEATURE_CODE = "R17-F51"
EVENT_TYPE_F51 = "com.atelier.r17.multi_gpu_tensor_context_parallelism.v1"
KPI_TARGET = "3.2x speed on 4xGPU"


class TensorContextParallelCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    model_family: Literal["wan2.2", "ltx_video", "cogvideox", "flux_video"] = "wan2.2"
    gpu_count: int = Field(default=4, ge=1, le=8)
    resolution: Literal["720p", "1080p", "4k"] = "1080p"
    duration_sec: int = Field(default=10, ge=1, le=30)
    ring_attention_chunks: int = Field(default=4, ge=1, le=16)
    async_all_gather: bool = True
    nvlink_isolated_pod: bool = True
    metadata: dict[str, Any] = Field(default_factory=dict)


class TensorContextParallelPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: (
        Literal["planned", "running", "completed", "degraded", "archived"] | None
    ) = None
    async_all_gather: bool | None = None
    metadata: dict[str, Any] | None = None
