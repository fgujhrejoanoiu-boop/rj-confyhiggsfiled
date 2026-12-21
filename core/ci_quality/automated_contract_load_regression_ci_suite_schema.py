"""R17-F15 Pydantic v2 schemas for Automated Contract, Load & Regression CI Suite."""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, FiniteFloat


class IDORProbeCase(BaseModel):
    model_config = ConfigDict(extra="forbid")

    probe_id: str
    owner_tenant_id: str
    caller_tenant_id: str
    observed_status_code: int = Field(..., ge=100, le=599)


class CIQualityCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    pipeline_name: str = Field(..., min_length=1, max_length=128)
    commit_sha: str = Field(..., min_length=7, max_length=64)
    baseline_schema_fields: dict[str, str]
    candidate_schema_fields: dict[str, str]
    latency_samples_ms: list[Annotated[FiniteFloat, Field(ge=0.0)]] = Field(
        ..., min_length=1, max_length=5000
    )
    p95_budget_ms: FiniteFloat = Field(default=250.0, gt=0.0)
    idor_probes: list[IDORProbeCase] = Field(default_factory=list)
    coverage_percent: float = Field(..., ge=0.0, le=100.0)


class CIQualityUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: Literal["passed", "failed", "waived", "archived"]
    triage_note: str | None = Field(default=None, max_length=512)
