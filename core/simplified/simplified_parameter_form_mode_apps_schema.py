"""R17-F07 Pydantic v2 schemas for Simplified Parameter Form-Mode Apps."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from core.r17_platform.resilience import validate_safe_external_url


class FormFieldSpec(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(..., min_length=1, max_length=64)
    field_type: Literal["string", "integer", "float", "boolean", "enum", "image_ref"]
    required: bool = True
    default_value: Any = None
    choices: list[str] = Field(default_factory=list, max_length=64)


class SimplifiedFormAppCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    schema_version: Literal[
        "contracts.video.timeline.json.v1", "contracts.diffusion.graph.v1"
    ] = "contracts.diffusion.graph.v1"
    app_name: str = Field(..., min_length=1, max_length=128)
    workflow_lockfile_digest: str = Field(
        ..., min_length=64, max_length=64, pattern=r"^[0-9a-f]{64}$"
    )
    fields: list[FormFieldSpec] = Field(..., min_length=1, max_length=64)
    max_retry_attempts: int = Field(default=3, ge=1, le=10)
    webhook_url: str | None = None

    @field_validator("webhook_url")
    @classmethod
    def _validate_url(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return validate_safe_external_url(value)


class SimplifiedFormAppUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: Literal["published", "paused", "deprecated"]
    notes: str | None = Field(default=None, max_length=500)
