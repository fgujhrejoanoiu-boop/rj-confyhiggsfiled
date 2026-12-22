"""R17-F15 Pydantic v2 schemas for Automated Contract, Load & Regression CI Suite."""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, FiniteFloat, model_validator


class IDORProbeCase(BaseModel):
    model_config = ConfigDict(extra="forbid")

    probe_id: str = Field(min_length=1, max_length=128)
    owner_tenant_id: str = Field(min_length=1, max_length=128)
    caller_tenant_id: str = Field(min_length=1, max_length=128)
    observed_status_code: int = Field(..., ge=100, le=599)


class CIQualityCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    pipeline_name: str = Field(..., min_length=1, max_length=128)
    commit_sha: str = Field(..., min_length=7, max_length=64, pattern=r"^[a-fA-F0-9]+$")
    baseline_schema_fields: dict[str, str] = Field(min_length=1, max_length=1000)
    candidate_schema_fields: dict[str, str] = Field(max_length=1000)
    latency_samples_ms: list[Annotated[FiniteFloat, Field(ge=0.0)]] = Field(
        ..., min_length=1, max_length=5000
    )
    p95_budget_ms: FiniteFloat = Field(default=250.0, gt=0.0)
    idor_probes: list[IDORProbeCase] = Field(default_factory=list, max_length=1000)
    coverage_percent: float = Field(..., ge=0.0, le=100.0)

    @model_validator(mode="after")
    def validate_measurements(self):
        if len({p.probe_id for p in self.idor_probes}) != len(self.idor_probes):
            raise ValueError("Probe IDs must be unique.")
        if any(
            not k.strip() or not v.strip() or len(k) > 256 or len(v) > 256
            for fields in (self.baseline_schema_fields, self.candidate_schema_fields)
            for k, v in fields.items()
        ):
            raise ValueError("Invalid schema field evidence.")
        return self


class CIQualityUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: Literal["passed", "failed", "waived", "archived"]
    triage_note: str | None = Field(default=None, max_length=512)
