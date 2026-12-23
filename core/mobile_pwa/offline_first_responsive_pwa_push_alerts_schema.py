"""R17-F34 Offline-First Responsive PWA & Push Alerts schemas."""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints


class PwaSyncCursorCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    device_id: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=3, max_length=128)
    ]
    storage_engine: Literal["indexeddb", "opfs"] = "opfs"
    pending_mutations: int = Field(default=0, ge=0, le=10000)
    push_enabled: bool = True
    lighthouse_pwa_score: int = Field(default=98, ge=0, le=100)


class PwaSyncCursorUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["paused"]
