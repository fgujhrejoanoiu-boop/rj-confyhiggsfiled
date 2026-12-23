"""Domain adapter for R17-F61 Parametric UI Form Auto-Generator."""

from __future__ import annotations

from typing import Any, Callable

from core.parametric_form_generator.parametric_ui_form_auto_generator_schema import (
    ParametricFormGeneratorCreateRequest,
)


class ParametricFormGeneratorAdapter:
    """Build a data-only form draft without publishing or running a workflow."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        pass

    def evaluate(
        self, *, tenant_id: str, req: ParametricFormGeneratorCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        properties: dict[str, Any] = {}
        required: list[str] = []
        for field in req.fields:
            kind = {"enum": "string", "float": "number"}.get(
                field.field_type, field.field_type
            )
            spec: dict[str, Any] = {"type": kind}
            if field.field_type == "enum":
                spec["enum"] = field.enum_values
            if field.default_value is not None:
                spec["default"] = field.default_value
            properties[field.name] = spec
            if field.required:
                required.append(field.name)
        return (
            {
                "status": "draft",
                "workflow_id": req.workflow_id,
                "form_title": req.form_title,
                "field_count": len(req.fields),
                "form_schema": {
                    "type": "object",
                    "properties": properties,
                    "required": required,
                    "additionalProperties": False,
                },
            },
            False,
            None,
        )
