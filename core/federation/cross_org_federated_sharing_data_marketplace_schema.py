"""R17-F37 Cross-Org Federated Sharing & Data Marketplace schemas."""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

Identifier = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=2, max_length=128)
]


class FederationLinkCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    partner_org_id: Identifier
    shared_capabilities: list[Identifier] = Field(min_length=1, max_length=32)
    dataset_scope: Identifier
    trust_edges: list[tuple[Identifier, Identifier]] = Field(
        default_factory=list, max_length=256
    )
    negotiation_ms: float = Field(default=24.0, ge=0.5, le=5000.0)


class FederationLinkUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["suspended"]
