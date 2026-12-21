"""Pydantic v2 schemas for R17-F54 Failed-Run Zero-Charge & Auto-Retry."""

from __future__ import annotations

from decimal import Decimal
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class ZeroChargeRetryCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    run_id: str = Field(min_length=2, max_length=120)
    vlm_qa_score: float = Field(ge=0.0, le=1.0)
    min_quality_threshold: float = Field(default=0.80, ge=0.1, le=0.99)
    billed_credits: Decimal = Field(
        gt=0, le=10000, decimal_places=4, allow_inf_nan=False
    )
    detected_defects: list[str] = Field(default_factory=list, max_length=32)
    attempt_number: int = Field(
        default=1, ge=1, le=6, description="One-based; includes the original run"
    )
    max_retries: int = Field(
        default=3, ge=0, le=5, description="Additional attempts after the original"
    )
    user_override_accept: bool = False
    metadata: dict[str, Any] = Field(default_factory=dict)


class ZeroChargeRetryPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["archived"]
