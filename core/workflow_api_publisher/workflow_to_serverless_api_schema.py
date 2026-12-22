"""R17-F44 1-Click Workflow-to-Serverless API schemas."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class ScalarInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(pattern=r"^[A-Za-z][A-Za-z0-9_]{0,63}$")
    node_id: str = Field(min_length=1, max_length=128)
    field: str = Field(pattern=r"^[A-Za-z][A-Za-z0-9_]{0,63}$")
    type: Literal["string", "integer", "number", "boolean"]
    required: bool = True


class WorkflowApiEndpointCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    workflow_slug: str = Field(pattern=r"^[a-z0-9][a-z0-9-]{1,63}$")
    api_version: str = Field(default="v1", pattern=r"^v[1-9][0-9]{0,8}$")
    nodes: list[str] = Field(min_length=1, max_length=128)
    edges: list[tuple[str, str]] = Field(default_factory=list, max_length=1024)
    input_specs: list[ScalarInput] = Field(default_factory=list, max_length=64)
    min_replicas: int = Field(default=0, ge=0, le=50)
    max_replicas: int = Field(default=10, ge=1, le=200)
    required_scope: str = Field(
        default="workflow:invoke", pattern=r"^workflow:invoke(?::[a-z0-9_-]{1,64})?$"
    )
    metadata: dict[str, Any] = Field(default_factory=dict)


class WorkflowApiEndpointUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["planned", "cancelled"] | None = None
    min_replicas: int | None = Field(default=None, ge=0, le=50)
    max_replicas: int | None = Field(default=None, ge=1, le=200)
    required_scope: str | None = Field(
        default=None, pattern=r"^workflow:invoke(?::[a-z0-9_-]{1,64})?$"
    )
