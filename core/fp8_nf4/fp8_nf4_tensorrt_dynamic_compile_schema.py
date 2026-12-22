"""Pydantic v2 request schemas for R17-F03 (FP8/NF4 & TensorRT Dynamic Compile)."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field, field_validator

from core.r17_platform.resilience import validate_safe_external_url


def _validate_non_negative_clock(clock: dict[str, int]) -> dict[str, int]:
    for node_id, tick in clock.items():
        if not node_id or not isinstance(node_id, str):
            raise ValueError("Vector clock node identifiers must be non-empty strings.")
        if tick < 0:
            raise ValueError(
                f"Vector clock tick for node '{node_id}' must be non-negative."
            )
    return clock


class FP8CompileCreateRequest(BaseModel):
    """Contract request payload for creating an FP8/NF4 TensorRT dynamic compile plan."""

    schema_version: Literal["contracts.diffusion.graph.v1"]
    model_id: str = Field(..., min_length=1, max_length=256)
    precision: Literal["fp8_e4m3fn", "fp8_e5m2", "nf4", "fp16"]
    engine_target: Literal["tensorrt", "torch_compile", "onnx_ort"]
    vector_clock: dict[str, int] = Field(default_factory=dict)
    delta_ops: list[dict[str, Any]] = Field(default_factory=list)
    max_batch_size: int = Field(default=4, ge=1, le=64)
    webhook_url: str | None = None

    @field_validator("vector_clock")
    @classmethod
    def _check_vector_clock(cls, value: dict[str, int]) -> dict[str, int]:
        return _validate_non_negative_clock(value)

    @field_validator("webhook_url")
    @classmethod
    def _check_webhook_url(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return validate_safe_external_url(value)


class FP8CompileUpdateRequest(BaseModel):
    """Optimistic-locked update request for an existing FP8/NF4 compile resource."""

    expected_version: int = Field(..., ge=1)
    status: Literal["compiled", "compacted", "active", "suspended"]
    vector_clock: dict[str, int] | None = None
    delta_ops: list[dict[str, Any]] | None = None

    @field_validator("vector_clock")
    @classmethod
    def _check_vector_clock(cls, value: dict[str, int] | None) -> dict[str, int] | None:
        if value is None:
            return None
        return _validate_non_negative_clock(value)
