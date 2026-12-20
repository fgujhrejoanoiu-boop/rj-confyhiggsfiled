"""R17-F37 Cross-Org Federated Sharing & Data Marketplace schemas."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class FederationLinkCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    partner_org_id: str = Field(min_length=2, max_length=128)
    shared_capabilities: list[str] = Field(min_length=1, max_length=32)
    dataset_scope: str = Field(min_length=2, max_length=128)
    trust_edges: list[tuple[str, str]] = Field(default_factory=list)
    negotiation_ms: float = Field(default=24.0, ge=0.5, le=5000.0)


class FederationLinkUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    shared_capabilities: list[str] | None = Field(
        default=None, min_length=1, max_length=32
    )
    status: Literal["active", "suspended", "degraded", "revoked"] | None = None
