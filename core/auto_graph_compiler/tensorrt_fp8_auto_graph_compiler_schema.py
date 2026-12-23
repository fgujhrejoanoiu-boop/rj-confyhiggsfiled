"""Pydantic v2 schemas for R17-F41 TensorRT/FP8 Auto-Graph Compiler."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class AutoGraphCompileCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    model_key: str = Field(min_length=2, max_length=64)
    precision_mode: Literal["fp8", "fp16", "int8", "bf16"] = "fp8"
    profile_bucket: str = Field(default="1024x1024", min_length=3, max_length=32)
    min_profile_bucket: str | None = Field(default=None, min_length=3, max_length=32)
    max_profile_bucket: str | None = Field(default=None, min_length=3, max_length=32)
    target_gpu: Literal["H100", "H200", "B200", "L40S", "RTX_PRO_6000"] = "H100"
    enable_cuda_graphs: bool = True
    metadata: dict[str, Any] = Field(default_factory=dict)


class AutoGraphCompileUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["planned", "cancelled"] | None = None
    precision_mode: Literal["fp8", "fp16", "int8", "bf16"] | None = None
    enable_cuda_graphs: bool | None = None
