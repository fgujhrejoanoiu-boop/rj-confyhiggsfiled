"""Pydantic schemas for R17-F11 R07 Telemetry, Error & Usage Metering Hook (OWN-14)."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class TelemetrySpanInput(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)

    trace_id: str = Field(min_length=1, max_length=128)
    latency_ms: float = Field(ge=0.0, le=3_600_000.0)
    is_error: bool = False
    cost_usd: float = Field(default=0.0, ge=0.0, le=1_000_000.0)


class TelemetryMeteringCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)

    service_name: str = Field(min_length=1, max_length=128)
    window_seconds: int = Field(default=300, ge=10, le=86_400)
    slo_target_availability: float = Field(default=0.999, gt=0.5, lt=1.0)
    latency_threshold_ms: float = Field(default=250.0, gt=0.0)
    cost_anomaly_threshold_usd: float = Field(default=20.0, gt=0.0)
    head_sample_rate: float = Field(default=0.1, ge=0.0, le=1.0)
    cpu_overhead_pct: float = Field(default=0.5, ge=0.0, le=100.0)
    spans: list[TelemetrySpanInput] = Field(min_length=1, max_length=2000)


class TelemetryMeteringUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)

    expected_version: int = Field(ge=1)
    status: Literal["healthy", "slo_breach", "acknowledged", "archived"]
    operator_note: str | None = Field(default=None, max_length=512)
