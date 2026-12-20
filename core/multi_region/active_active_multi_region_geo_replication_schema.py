"""R17-F36 Active-Active Multi-Region Geo-Replication schemas."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class MultiRegionShardCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    home_region: str = Field(min_length=2, max_length=64)
    replica_regions: list[str] = Field(min_length=1, max_length=16)
    consistency_mode: Literal["bounded_staleness", "strong_home", "session"] = (
        "bounded_staleness"
    )
    geo_dns_weight: int = Field(default=100, ge=1, le=1000)
    edge_ttfb_ms: float = Field(default=42.0, ge=1.0, le=5000.0)


class MultiRegionShardUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    replica_regions: list[str] | None = Field(default=None, min_length=1, max_length=16)
    status: Literal["active", "draining", "degraded", "failover"] | None = None
