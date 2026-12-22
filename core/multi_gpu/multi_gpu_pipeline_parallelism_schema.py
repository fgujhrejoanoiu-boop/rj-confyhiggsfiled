"""Pydantic v2 contracts for R17-F04 Multi-GPU Pipeline Parallelism."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from core.r17_platform.resilience import validate_safe_external_url


class PipelineStageSpec(BaseModel):
    """Single stage placement and VRAM budget within a multi-GPU pipeline."""

    model_config = ConfigDict(extra="forbid")

    stage_id: str = Field(..., min_length=1, max_length=128)
    gpu_index: int = Field(..., ge=0, le=63)
    vram_budget_mb: int = Field(..., ge=256, le=196608)
    layer_range: tuple[int, int]

    @field_validator("stage_id")
    @classmethod
    def _validate_stage_id(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("stage_id must not be blank.")
        return stripped

    @field_validator("layer_range")
    @classmethod
    def _validate_layer_range(cls, value: tuple[int, int]) -> tuple[int, int]:
        start_layer, end_layer = value
        if start_layer < 0 or end_layer < start_layer:
            raise ValueError(
                f"Invalid layer_range {value!r}: start must be >= 0 and end >= start."
            )
        return value


class MultiGPUPipelineCreateRequest(BaseModel):
    """Create request for planning and persisting a multi-GPU pipeline graph."""

    model_config = ConfigDict(extra="forbid")

    schema_version: Literal["contracts.diffusion.graph.v1"]
    pipeline_name: str = Field(..., min_length=1, max_length=256)
    world_size: int = Field(..., ge=1, le=64)
    strategy: Literal[
        "pipeline_parallel", "tensor_parallel", "ring_attention", "hybrid"
    ]
    stages: list[PipelineStageSpec] = Field(..., min_length=1, max_length=256)
    edges: list[tuple[str, str]] = Field(default_factory=list)
    callback_url: str | None = None

    @field_validator("pipeline_name")
    @classmethod
    def _validate_pipeline_name(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("pipeline_name must not be blank.")
        return stripped

    @field_validator("callback_url")
    @classmethod
    def _validate_callback_url(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return validate_safe_external_url(value)

    @model_validator(mode="after")
    def _validate_stage_uniqueness_and_bounds(self) -> "MultiGPUPipelineCreateRequest":
        seen_ids: set[str] = set()
        for stage in self.stages:
            if stage.stage_id in seen_ids:
                raise ValueError(f"Duplicate stage_id detected: {stage.stage_id!r}")
            seen_ids.add(stage.stage_id)
            if stage.gpu_index >= self.world_size:
                raise ValueError(
                    f"Stage {stage.stage_id!r} references gpu_index={stage.gpu_index}, "
                    f"which exceeds world_size={self.world_size}."
                )
        return self


class MultiGPUPipelineUpdateRequest(BaseModel):
    """Optimistic-locked update request for a multi-GPU pipeline resource."""

    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: Literal["planned", "scheduled", "running", "completed", "paused"]
    confidence_threshold: float | None = Field(default=None, ge=0.0, le=1.0)
