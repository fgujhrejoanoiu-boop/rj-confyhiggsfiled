"""R17-F06 Pydantic v2 schemas for Sandboxed Custom-Node Security."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from core.r17_platform.resilience import validate_safe_external_url


class SandboxedNodeCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    schema_version: Literal[
        "contracts.video.timeline.json.v1", "contracts.diffusion.graph.v1"
    ] = "contracts.diffusion.graph.v1"
    node_pack_name: str = Field(..., min_length=1, max_length=128)
    source_code: str = Field(..., min_length=1, max_length=65536)
    sandbox_runtime: Literal["gvisor", "firecracker", "wasm_sandbox"] = "gvisor"
    memory_limit_mb: int = Field(default=512, ge=64, le=512)
    allow_network: bool = False
    rebac_bitmap_tags: list[str] = Field(default_factory=list, max_length=64)
    query_terms: list[str] = Field(default_factory=list, max_length=32)
    source_repo_url: str | None = None

    @field_validator("source_repo_url")
    @classmethod
    def _validate_url(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return validate_safe_external_url(value)


class SandboxedNodeUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: Literal["approved", "quarantined", "blocked", "retired"]
    reviewer_note: str | None = Field(default=None, max_length=500)
