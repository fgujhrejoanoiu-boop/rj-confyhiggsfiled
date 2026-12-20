"""Pydantic schemas for R17-F61 Parametric UI Form Auto-Generator."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

EVENT_TYPE_F61 = "com.atelier.r17.parametric_ui_form_auto_generator.v1"


class FormFieldSpec(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=1, max_length=64)
    field_type: Literal["string", "integer", "float", "boolean", "enum"]
    required: bool = True
    default_value: str | int | float | bool | None = None
    enum_values: list[str] = Field(default_factory=list, max_length=32)


class ParametricFormGeneratorCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    workflow_id: str = Field(min_length=3, max_length=128)
    form_title: str = Field(min_length=3, max_length=128)
    hide_graph_mode: bool = True
    raw_graph_json: str | None = Field(default=None, max_length=16384)
    fields: list[FormFieldSpec] = Field(min_length=1, max_length=64)
    metadata: dict[str, str] = Field(default_factory=dict)

    @model_validator(mode="after")
    def _validate_unique_fields(self) -> "ParametricFormGeneratorCreateRequest":
        names = [f.name for f in self.fields]
        if len(set(names)) != len(names):
            raise ValueError(
                "Duplicate field names are not permitted in parametric form."
            )
        return self


class ParametricFormGeneratorPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["draft", "published", "degraded", "archived"] | None = None
    hide_graph_mode: bool | None = None
    metadata: dict[str, str] | None = None
