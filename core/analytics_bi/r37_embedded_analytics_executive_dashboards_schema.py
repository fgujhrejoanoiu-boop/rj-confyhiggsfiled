"""Pydantic schemas for R17-F23 R37 Embedded Analytics & Executive Dashboards."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class AnalyticsEmbedCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    dashboard_id: str = Field(min_length=1, max_length=128)
    schedule_cron: str = Field(default="0 9 * * *", min_length=5, max_length=64)
    ttl_seconds: int = Field(default=900, ge=60, le=86400)
    widget_ids: list[str] = Field(min_length=1, max_length=32)
    observed_p95_render_ms: float = Field(default=120.0, gt=0.0, le=30000.0)


class AnalyticsEmbedUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["active", "paused", "degraded", "archived"]
    schedule_note: str | None = Field(default=None, max_length=512)
