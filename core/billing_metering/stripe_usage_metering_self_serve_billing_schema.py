"""Pydantic schemas for R17-F20 Stripe/Usage Metering & Self-Serve Billing (OWN-14)."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class UsageMeterEvent(BaseModel):
    model_config = ConfigDict(extra="forbid")

    dimension: Literal["gpu_seconds", "api_calls", "storage_gb"]
    units: int = Field(ge=0, le=10_000_000)


class BillingMeteringCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    plan_tier: Literal["free", "pro", "team", "enterprise"]
    billing_period: str = Field(min_length=7, max_length=32)
    usage_events: list[UsageMeterEvent] = Field(min_length=1, max_length=500)
    stripe_customer_ref: str = Field(min_length=3, max_length=128)


class BillingMeteringUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal[
        "active", "overage_warning", "quota_exceeded", "invoiced", "archived"
    ]
    billing_note: str | None = Field(default=None, max_length=512)
