"""R17-F39 Standalone Desktop Application schemas."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class DesktopSyncStateCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    device_id: str = Field(min_length=3, max_length=128)
    os_platform: Literal["windows", "macos", "linux"] = "macos"
    gpu_backend: Literal["cuda", "metal", "directml", "cpu"] = "metal"
    air_gapped_offline: bool = True
    last_seq: int = Field(default=1, ge=0)
    pending_ops_count: int = Field(default=0, ge=0, le=100000)


class DesktopSyncStateUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    last_seq: int | None = Field(default=None, ge=0)
    pending_ops_count: int | None = Field(default=None, ge=0, le=100000)
    status: Literal["synced", "offline_queued", "degraded", "conflict"] | None = None
