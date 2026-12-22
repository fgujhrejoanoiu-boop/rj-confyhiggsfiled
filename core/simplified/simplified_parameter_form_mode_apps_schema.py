"""R17-F07 Pydantic v2 schemas for Simplified Parameter Form-Mode Apps."""

from __future__ import annotations

from math import isfinite
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from core.r17_platform.resilience import validate_safe_external_url


class FormFieldSpec(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(..., min_length=1, max_length=64)
    field_type: Literal["string", "integer", "float", "boolean", "enum", "image_ref"]
    required: bool = True
    default_value: Any = None
    choices: list[str] = Field(default_factory=list, max_length=64)

    @field_validator("name")
    @classmethod
    def _normalize_name(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Field name must not be blank.")
        return value

    @model_validator(mode="after")
    def _validate_choices_and_default(self) -> FormFieldSpec:
        if self.field_type == "enum":
            if not self.choices or len(set(self.choices)) != len(self.choices):
                raise ValueError("Enum fields require non-empty, unique choices.")
        elif self.choices:
            raise ValueError("Choices are only supported for enum fields.")

        value = self.default_value
        if value is None:
            return self
        valid = {
            "string": isinstance(value, str),
            "integer": type(value) is int,
            "float": type(value) is int or (type(value) is float and isfinite(value)),
            "boolean": type(value) is bool,
            "enum": isinstance(value, str) and value in self.choices,
            "image_ref": isinstance(value, str) and bool(value.strip()),
        }
        if not valid[self.field_type]:
            raise ValueError(
                "Default does not match the declared field type or choices."
            )
        return self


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

    @field_validator("fields")
    @classmethod
    def _unique_fields(cls, value: list[FormFieldSpec]) -> list[FormFieldSpec]:
        if len({field.name for field in value}) != len(value):
            raise ValueError("Form field names must be unique.")
        return value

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
