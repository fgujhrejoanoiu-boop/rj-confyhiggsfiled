"""R17-F01 Pydantic v2 versioned schemas aligned to OWN-12 contracts."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from core.r17_platform.resilience import validate_safe_external_url


class LockfileNodeSpec(BaseModel):
    model_config = ConfigDict(extra="forbid")

    node_id: str = Field(..., min_length=1, max_length=128)
    class_type: str = Field(..., min_length=1, max_length=128)
    seed: int = Field(default=0, ge=0, le=2**63 - 1)
    model_digest_sha256: str = Field(
        ..., min_length=64, max_length=64, pattern=r"^[0-9a-f]{64}$"
    )
    inputs: dict[str, Any] = Field(default_factory=dict)


class LockfileCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    schema_version: Literal[
        "contracts.video.timeline.json.v1", "contracts.diffusion.graph.v1"
    ] = "contracts.diffusion.graph.v1"
    workflow_name: str = Field(..., min_length=1, max_length=160)
    nodes: list[LockfileNodeSpec] = Field(..., min_length=1, max_length=256)
    edges: list[tuple[str, str]] = Field(default_factory=list, max_length=1024)
    global_seed: int = Field(default=42, ge=0, le=2**63 - 1)
    artifact_callback_url: str | None = None

    @field_validator("artifact_callback_url")
    @classmethod
    def _validate_url(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return validate_safe_external_url(value)


class LockfileUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: Literal["compiled", "verified", "locked", "archived"]
    notes: str | None = Field(default=None, max_length=500)
