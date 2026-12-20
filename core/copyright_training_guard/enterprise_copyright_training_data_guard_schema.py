"""Pydantic schemas for R17-F63 Enterprise Copyright & Training-Data Guard."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

EVENT_TYPE_F63 = "com.atelier.r17.enterprise_copyright_training_data_guard.v1"


class CopyrightTrainingGuardCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    workflow_id: str = Field(min_length=3, max_length=128)
    model_id: str = Field(min_length=2, max_length=128)
    model_source_url: str = Field(min_length=8, max_length=512)
    require_indemnity_audit: bool = True
    metadata: dict[str, str] = Field(default_factory=dict)


class CopyrightTrainingGuardPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["attested", "review", "degraded", "revoked"] | None = None
    metadata: dict[str, str] | None = None
