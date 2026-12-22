"""Pydantic v2 contracts for R17-F10 (R38 Unified AI Router & DLP Guardrails)."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

FEATURE_ID = "R17-F10"
OWNERSHIP_DOMAIN = "OWN-04"
SCHEMA_VERSION = "contracts.ai.router.openai.v1"
CLOUD_EVENT_TYPE = "com.atelier.r17.r38_unified_ai_router_dlp_guardrails.v1"


class RouterCandidateModel(BaseModel):
    """Candidate model specification for Pareto cost-latency-quality routing."""

    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)

    model_id: str = Field(..., min_length=1, max_length=128)
    provider: str = Field(..., min_length=1, max_length=128)
    cost_per_1k_tokens_usd: float = Field(..., ge=0.0)
    latency_p95_ms: int = Field(..., ge=1)
    quality_score: float = Field(..., ge=0.0, le=1.0)


class AIRouterCreateRequest(BaseModel):
    """Request contract for unified AI routing and DLP guardrail evaluation."""

    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)

    schema_version: Literal["contracts.ai.router.openai.v1"] = (
        "contracts.ai.router.openai.v1"
    )
    prompt_text: str = Field(..., min_length=1, max_length=16000)
    dlp_mode: Literal["block", "redact", "audit_only"] = "redact"
    priority: Literal["cost", "latency", "quality", "balanced"] = "balanced"
    candidates: list[RouterCandidateModel] = Field(..., min_length=1, max_length=64)

    @field_validator("candidates")
    @classmethod
    def unique_candidate_identity(cls, value):
        if len({(c.provider, c.model_id) for c in value}) != len(value):
            raise ValueError("Duplicate provider/model candidate.")
        return value

    max_cost_per_1k_usd: float | None = Field(default=None, ge=0.0)


class AIRouterUpdateRequest(BaseModel):
    """Optimistic-locked update request for an AI routing trace resource."""

    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)

    expected_version: int = Field(..., ge=1)
    status: Literal["routed", "redacted", "blocked", "completed"]
    override_reason: str | None = Field(default=None, max_length=512)
