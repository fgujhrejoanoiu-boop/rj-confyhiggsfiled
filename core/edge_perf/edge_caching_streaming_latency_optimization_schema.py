"""Pydantic schemas for R17-F21 Edge Caching, Streaming & Latency Optimization."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class EdgePerfCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    cache_key: str = Field(min_length=2, max_length=256)
    baseline_p95_ms: float = Field(gt=0.0, le=60_000.0)
    cached_p95_ms: float = Field(gt=0.0, le=60_000.0)
    cache_tier: Literal["lru_local", "redis_edge", "lru_redis"] = "lru_redis"
    coalesce_requests: bool = True
    ttl_seconds: int = Field(default=300, ge=10, le=86_400)


class EdgePerfUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["active", "warmed", "degraded", "archived"]
    perf_note: str | None = Field(default=None, max_length=512)
