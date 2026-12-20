"""R17-F44 1-Click Workflow-to-Serverless API schemas."""

from __future__ import annotations

from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class WorkflowApiEndpointCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    workflow_slug: str = Field(min_length=2, max_length=64)
    api_version: str = "v1"
    nodes: list[str] = Field(min_length=1, max_length=128)
    edges: list[tuple[str, str]] = Field(default_factory=list)
    min_replicas: int = Field(default=0, ge=0, le=50)
    max_replicas: int = Field(default=10, ge=1, le=200)
    required_scope: str = "workflow:invoke"
    metadata: dict[str, Any] = Field(default_factory=dict)


class WorkflowApiEndpointUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: str | None = None
    min_replicas: int | None = Field(default=None, ge=0, le=50)
    max_replicas: int | None = Field(default=None, ge=1, le=200)
    required_scope: str | None = None
