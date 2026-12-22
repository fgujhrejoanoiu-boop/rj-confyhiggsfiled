"""Pydantic schemas for R17-F20 Stripe/Usage Metering & Self-Serve Billing (OWN-14)."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class UsageMeterEvent(BaseModel):
    model_config = ConfigDict(extra="forbid")

    dimension: Literal["gpu_seconds", "api_calls", "storage_gb"]
    units: int = Field(ge=0, le=10_000_000, strict=True)


class BillingMeteringCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    plan_tier: Literal["free", "pro", "team", "enterprise"]
    billing_period: str = Field(pattern=r"^[0-9]{4}-(0[1-9]|1[0-2])$")
    usage_events: list[UsageMeterEvent] = Field(min_length=1, max_length=500)
    stripe_customer_ref: str = Field(max_length=128, pattern=r"^cus_[A-Za-z0-9_]+$")

    @field_validator("billing_period")
    @classmethod
    def valid_year(cls, value):
        if not 1 <= int(value[:4]) <= 9999:
            raise ValueError("Invalid billing year.")
        return value

    @model_validator(mode="after")
    def cap_total(self):
        if sum(event.units for event in self.usage_events) > 2_000_000_000:
            raise ValueError("Usage estimate exceeds supported aggregate bounds.")
        return self


class BillingMeteringUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal[
        "active", "overage_warning", "quota_exceeded", "invoiced", "archived"
    ]
    billing_note: str | None = Field(default=None, max_length=512)
