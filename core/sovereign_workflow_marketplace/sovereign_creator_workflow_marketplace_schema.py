"""Pydantic v2 schemas for R17-F77 Sovereign Creator Workflow Marketplace."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

EVENT_TYPE_F77 = "com.atelier.r17.sovereign_creator_workflow_marketplace.v1"


class SovereignWorkflowMarketplaceCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    listing_slug: str = Field(..., min_length=2, max_length=128)
    creator_id: str = Field(..., min_length=2, max_length=128)
    workflow_dag_json: str = Field(..., min_length=2, max_length=65536)
    royalty_per_run_usd: float = Field(..., ge=0.001, le=50.0)
    run_count_estimate: int = Field(default=100, ge=1, le=1000000)
    hidden_graph_mode: bool = True
    metadata: dict[str, Any] = Field(default_factory=dict)


class SovereignWorkflowMarketplacePatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: Literal["encrypted_listed", "published", "suspended", "degraded"] | None = (
        None
    )
    metadata: dict[str, Any] | None = None
