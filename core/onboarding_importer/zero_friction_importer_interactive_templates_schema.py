"""Pydantic v2 request schemas for R17-F19 Zero-Friction Importer & Interactive Templates."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class ImportedNodeSpec(BaseModel):
    """Node specification within an imported workflow or template DAG."""

    model_config = ConfigDict(extra="forbid")

    node_id: str = Field(min_length=1, max_length=128)
    node_type: str = Field(min_length=1, max_length=128)
    depends_on: list[str] = Field(default_factory=list)


class OnboardingImporterCreateRequest(BaseModel):
    """Request payload for importing a workflow or interactive template."""

    model_config = ConfigDict(extra="forbid")

    source_format: Literal["comfyui_json", "a1111_prompt", "atelier_template"]
    template_name: str = Field(min_length=1, max_length=128)
    nodes: list[ImportedNodeSpec] = Field(min_length=1, max_length=128)
    disclosure_stage: Literal[
        "discovered", "imported", "template_configured", "completed"
    ] = "imported"
    estimated_lcp_ms: float = Field(default=650.0, gt=0.0, le=30_000.0)


class OnboardingImporterUpdateRequest(BaseModel):
    """Optimistic-concurrency update payload for an imported onboarding template."""

    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal[
        "discovered", "imported", "template_configured", "completed", "archived"
    ]
    onboarding_note: str | None = Field(default=None, max_length=512)
