"""Pydantic schemas for R17-F65 Per-GPU-Second & Token Metering Bridge."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

FEATURE_CODE = "R17-F65"
EVENT_TYPE_F65 = "com.atelier.r17.per_gpu_second_token_metering_bridge.v1"


class GpuTokenMeteringBridgeCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    job_id: str = Field(min_length=3, max_length=128)
    gpu_sku: Literal["l4", "a40", "l40s", "a100_80g", "h100_pcie"] = "l40s"
    start_monotonic_ns: int = Field(ge=0, le=2**63 - 1)
    end_monotonic_ns: int = Field(gt=0, le=2**63 - 1)
    prompt_tokens: int = Field(default=0, ge=0, le=2000000)
    output_tokens: int = Field(default=0, ge=0, le=2000000)
    nvml_utilization_pct: float = Field(default=88.0, ge=0.0, le=100.0)
    metadata: dict[str, str] = Field(default_factory=dict)

    @model_validator(mode="after")
    def validate_monotonic_timer(self) -> GpuTokenMeteringBridgeCreateRequest:
        if self.end_monotonic_ns <= self.start_monotonic_ns:
            raise ValueError(
                "Invalid supplied timer interval: "
                "end_monotonic_ns must exceed start_monotonic_ns"
            )
        return self


class GpuTokenMeteringBridgePatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["disputed", "archived"] | None = None
    metadata: dict[str, str] | None = None
