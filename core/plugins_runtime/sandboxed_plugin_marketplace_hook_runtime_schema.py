"""R17-F32 Sandboxed Plugin & Marketplace Hook Runtime schemas."""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints


Label = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=128)
]


class PluginHookCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    plugin_id: str = Field(min_length=2, max_length=128)
    plugin_version: str = Field(min_length=2, max_length=32)
    capabilities: list[Label] = Field(min_length=1, max_length=32)
    hook_events: list[Label] = Field(min_length=1, max_length=32)
    dependency_edges: list[tuple[Label, Label]] = Field(
        default_factory=list, max_length=256
    )
    cold_start_ms: float = Field(default=12.0, ge=0.1, le=5000.0)


class PluginHookUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["quarantined", "disabled"]
