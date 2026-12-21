"""Pydantic schemas for R17-F61 Parametric UI Form Auto-Generator."""

from __future__ import annotations

import math
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

EVENT_TYPE_F61 = "com.atelier.r17.parametric_ui_form_auto_generator.v1"


class FormFieldSpec(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=1, max_length=64, pattern=r"^[A-Za-z_][A-Za-z0-9_]*$")
    field_type: Literal["string", "integer", "float", "boolean", "enum"]
    required: bool = True
    default_value: str | int | float | bool | None = None
    enum_values: list[str] = Field(default_factory=list, max_length=32)

    @model_validator(mode="after")
    def _validate_choices_and_default(self) -> "FormFieldSpec":
        if self.field_type == "enum":
            if not self.enum_values or any(
                not v.strip() or len(v) > 128 for v in self.enum_values
            ):
                raise ValueError(
                    "Enum fields require non-empty choices of at most 128 characters."
                )
            if len(set(self.enum_values)) != len(self.enum_values):
                raise ValueError("Enum choices must be unique.")
        elif self.enum_values:
            raise ValueError("Only enum fields accept choices.")
        if self.name in {"__proto__", "prototype", "constructor"}:
            raise ValueError("Reserved field name.")
        value = self.default_value
        if value is None:
            return self
        kinds = {
            "string": (str,),
            "integer": (int,),
            "float": (int, float),
            "boolean": (bool,),
            "enum": (str,),
        }
        if type(value) not in kinds[self.field_type]:
            raise ValueError("Default must match the field type.")
        if isinstance(value, float) and not math.isfinite(value):
            raise ValueError("Numeric defaults must be finite.")
        if self.field_type == "enum" and value not in self.enum_values:
            raise ValueError("Default must be one of the enum choices.")
        return self


class ParametricFormGeneratorCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    workflow_id: str = Field(min_length=3, max_length=128)
    form_title: str = Field(min_length=3, max_length=128)
    hide_graph_mode: Literal[True] = True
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
    status: Literal["archived"] | None = None
    metadata: dict[str, str] | None = None
