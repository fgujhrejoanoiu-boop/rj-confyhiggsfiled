"""Pydantic v2 schemas for R17-F46 Sandboxed Custom-Node Security Gate."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class CustomNodeGateCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    pack_name: str = Field(min_length=2, max_length=64)
    python_source: str = Field(min_length=1, max_length=65536)
    egress_allowlist: list[str] = Field(default_factory=list, max_length=32)
    sandbox_runtime: Literal["gvisor", "firecracker"] = "gvisor"
    metadata: dict[str, Any] = Field(default_factory=dict)


class CustomNodeGateUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: str | None = Field(default=None, min_length=2, max_length=32)
    egress_allowlist: list[str] | None = None
