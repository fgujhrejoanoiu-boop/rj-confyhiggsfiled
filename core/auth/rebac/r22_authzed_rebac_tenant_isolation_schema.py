"""Pydantic v2 contract schemas for R17-F09 (R22 Authzed ReBAC & Tenant Isolation)."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class ReBACTuple(BaseModel):
    """Single Authzed-style relationship tuple connecting a subject to an object."""

    model_config = ConfigDict(extra="forbid")

    object_type: str = Field(..., min_length=1, max_length=128)
    object_id: str = Field(..., min_length=1, max_length=256)
    relation: Literal["owner", "editor", "viewer", "operator", "admin"]
    subject_type: str = Field(..., min_length=1, max_length=128)
    subject_id: str = Field(..., min_length=1, max_length=256)


class ReBACCheckCreateRequest(BaseModel):
    """Contract request for creating/evaluating a tenant-isolated ReBAC check."""

    model_config = ConfigDict(extra="forbid")

    schema_version: Literal["contracts.auth.rebac.grpc.v1"] = (
        "contracts.auth.rebac.grpc.v1"
    )
    subject_id: str = Field(..., min_length=1, max_length=256)
    permission: Literal["read", "write", "execute", "admin"]
    resource_type: str = Field(..., min_length=1, max_length=128)
    resource_id: str = Field(..., min_length=1, max_length=256)
    consistency_zed_token: str | None = Field(default=None, max_length=256)
    tuples: list[ReBACTuple] = Field(default_factory=list, max_length=256)


class ReBACCheckUpdateRequest(BaseModel):
    """Optimistic-locked update request for a persisted ReBAC check decision."""

    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: Literal["allowed", "denied", "escalated", "resolved"]
    resolution_note: str | None = Field(default=None, max_length=1024)
