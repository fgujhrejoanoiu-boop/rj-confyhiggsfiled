"""R17-F39 Standalone Desktop Application schemas."""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints


class DesktopSyncStateCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    device_id: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=3, max_length=128)
    ]
    os_platform: Literal["windows", "macos", "linux"] = "macos"
    gpu_backend: Literal["cuda", "metal", "directml", "cpu"] = "metal"
    air_gapped_offline: bool = True
    last_seq: int = Field(default=1, ge=0)
    pending_ops_count: int = Field(default=0, ge=0, le=100000)


class DesktopSyncStateUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["archived"]
