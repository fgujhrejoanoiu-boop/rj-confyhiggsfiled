"""R17-F13 Pydantic v2 schemas for R03 CloudEvents & Durable Workflow Bridge."""

from __future__ import annotations

from typing import Any, Literal
import json
import math
from urllib.parse import urlsplit

from pydantic import BaseModel, ConfigDict, Field, field_validator

from core.r17_platform.resilience import validate_safe_external_url


class WorkflowStepSpec(BaseModel):
    model_config = ConfigDict(extra="forbid")

    step_id: str = Field(..., min_length=1, max_length=128)
    depends_on: list[str] = Field(default_factory=list, max_length=64)
    action: str = Field(..., min_length=1, max_length=256)


class CloudEventsBridgeCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    workflow_name: str = Field(..., min_length=1, max_length=128)
    event_type: str = Field(
        default="com.atelier.r17.r03_cloudevents_durable_workflow_bridge.v1",
        min_length=3,
        max_length=128,
    )
    target_webhook_url: str
    steps: list[WorkflowStepSpec] = Field(..., min_length=1, max_length=64)
    event_data: dict[str, Any] = Field(default_factory=dict)
    max_retries: int = Field(default=3, ge=0, le=10)

    @field_validator("event_data")
    @classmethod
    def _bounded_event_data(cls, value):
        stack = [(value, 0)]
        count = 0
        while stack:
            item, depth = stack.pop()
            count += 1
            if depth > 16 or count > 4096:
                raise ValueError("Event data exceeds JSON depth or node budget.")
            if isinstance(item, dict):
                if any(not isinstance(k, str) or len(k) > 128 for k in item):
                    raise ValueError("Invalid event key.")
                stack.extend((v, depth + 1) for v in item.values())
            elif isinstance(item, list):
                stack.extend((v, depth + 1) for v in item)
            elif isinstance(item, str):
                if len(item) > 16000:
                    raise ValueError("Event string exceeds length budget.")
            elif type(item) is int:
                if abs(item) > 2**53 - 1:
                    raise ValueError("Integer exceeds interoperable JSON range.")
            elif type(item) is float:
                if not math.isfinite(item):
                    raise ValueError("Nonfinite event number.")
            elif item is not None and type(item) is not bool:
                raise ValueError("Non-JSON event value.")
        if (
            len(json.dumps(value, allow_nan=False, ensure_ascii=False).encode("utf-8"))
            > 262144
        ):
            raise ValueError("Event data exceeds byte budget.")
        return value

    @field_validator("target_webhook_url")
    @classmethod
    def _validate_target_webhook_url(cls, value: str) -> str:
        target = validate_safe_external_url(value)
        parsed = urlsplit(target)
        if (
            parsed.scheme != "https"
            or parsed.username is not None
            or parsed.password is not None
            or parsed.fragment
        ):
            raise ValueError(
                "Webhook target must be HTTPS without embedded credentials or fragment."
            )
        return target


class CloudEventsBridgeUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: Literal["enqueued", "dispatched", "acked", "dlq"]
    delivery_note: str | None = Field(default=None, max_length=512)
