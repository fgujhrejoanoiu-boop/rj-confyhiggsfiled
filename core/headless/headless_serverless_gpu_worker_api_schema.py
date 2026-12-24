"""R17-F02 Pydantic v2 schemas for Headless Serverless GPU Worker API."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from core.r17_platform.resilience import validate_safe_external_url


class HeadlessWorkerCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    schema_version: Literal[
        "contracts.video.timeline.json.v1", "contracts.diffusion.graph.v1"
    ] = "contracts.diffusion.graph.v1"
    lockfile_digest: str = Field(
        ..., min_length=64, max_length=64, pattern=r"^[0-9a-f]{64}$"
    )
    lockfile_record_id: str | None = Field(default=None, min_length=1, max_length=64)
    gpu_class: Literal["l4", "a10g", "a100_80gb", "h100_80gb"] = "a100_80gb"
    max_concurrency: int = Field(default=4, ge=1, le=64)
    backpressure_watermark: float = Field(default=0.8, ge=0.1, le=0.99)
    inputs: dict[str, Any] = Field(default_factory=dict)
    webhook_url: str | None = None

    @field_validator("webhook_url")
    @classmethod
    def _check_url(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return validate_safe_external_url(value)


class HeadlessWorkerUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: Literal["queued", "cancelled"]
    max_concurrency: int | None = Field(default=None, ge=1, le=64)
