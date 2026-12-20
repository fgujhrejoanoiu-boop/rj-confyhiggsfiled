"""R17-F27 SSO (SAML/OIDC), SCIM & Immutable Audit Log schemas."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class SsoScimSyncCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    idp_protocol: Literal["saml2", "oidc"] = "oidc"
    idp_issuer: str = Field(min_length=3, max_length=256)
    scim_group_id: str = Field(min_length=2, max_length=128)
    member_principals: list[str] = Field(min_length=1, max_length=100)
    rebac_relation: Literal["viewer", "editor", "admin", "owner"] = "editor"
    group_edges: list[tuple[str, str]] = Field(default_factory=list)
    propagation_latency_ms: float = Field(default=18.0, ge=0.1, le=5000.0)


class SsoScimSyncUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    rebac_relation: Literal["viewer", "editor", "admin", "owner"] | None = None
    member_principals: list[str] | None = Field(
        default=None, min_length=1, max_length=100
    )
    status: Literal["synced", "pending", "degraded", "revoked"] | None = None
