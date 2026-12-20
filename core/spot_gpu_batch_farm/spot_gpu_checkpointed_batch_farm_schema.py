"""Pydantic schemas for R17-F58 Spot-GPU Checkpointed Batch Farm."""

from __future__ import annotations

from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)

FEATURE_CODE = "R17-F58"
EVENT_TYPE_F58 = "com.atelier.r17.spot_gpu_checkpointed_batch_farm.v1"
KPI_TARGET = "52% COGS reduction; >=99.9% completion rate"


class SpotGpuBatchFarmCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    batch_name: str = Field(min_length=3, max_length=128)
    sku_count: int = Field(ge=1, le=100000)
    gpu_pool: Literal["l40s_spot", "a100_spot", "h100_spot"] = "l40s_spot"
    checkpoint_every_steps: int = Field(default=5, ge=1, le=50)
    total_diffusion_steps: int = Field(default=20, ge=4, le=100)
    tenant_bucket_uri: str = Field(min_length=8, max_length=256)
    resume_from_step: int = Field(default=0, ge=0, le=99)
    max_reclaim_retries: int = Field(default=3, ge=1, le=10)
    metadata: dict[str, str] = Field(default_factory=dict)

    @field_validator("tenant_bucket_uri")
    @classmethod
    def validate_tenant_bucket_uri(cls, value: str) -> str:
        if not (value.startswith("s3://") or value.startswith("r2://")):
            raise ValueError("tenant_bucket_uri must start with 's3://' or 'r2://'")
        if ".." in value:
            raise ValueError("tenant_bucket_uri must not contain '..' path traversal")
        return value

    @model_validator(mode="after")
    def validate_resume_step(self) -> SpotGpuBatchFarmCreateRequest:
        if self.resume_from_step >= self.total_diffusion_steps:
            raise ValueError(
                "resume_from_step must be strictly less than total_diffusion_steps"
            )
        return self


class SpotGpuBatchFarmPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: (
        Literal["scheduled", "checkpointed", "resumed", "degraded", "completed"] | None
    ) = None
    resume_from_step: int | None = Field(default=None, ge=0, le=99)
    metadata: dict[str, str] | None = None
