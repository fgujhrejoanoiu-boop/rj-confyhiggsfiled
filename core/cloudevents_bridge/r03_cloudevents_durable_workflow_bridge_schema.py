"""R17-F13 Pydantic v2 schemas for R03 CloudEvents & Durable Workflow Bridge."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from core.r17_platform.resilience import validate_safe_external_url


class WorkflowStepSpec(BaseModel):
    model_config = ConfigDict(extra="forbid")

    step_id: str = Field(..., min_length=1, max_length=128)
    depends_on: list[str] = Field(default_factory=list)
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

    @field_validator("target_webhook_url")
    @classmethod
    def _validate_target_webhook_url(cls, value: str) -> str:
        return validate_safe_external_url(value)


class CloudEventsBridgeUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: Literal["enqueued", "dispatched", "acked", "dlq"]
    delivery_note: str | None = Field(default=None, max_length=512)
