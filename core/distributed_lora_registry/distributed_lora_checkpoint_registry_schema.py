"""Pydantic v2 schemas for R17-F71 Distributed LoRA & Checkpoint Registry."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

EVENT_TYPE_F71 = "com.atelier.r17.distributed_lora_checkpoint_registry.v1"


class DistributedLoraRegistryCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    artifact_name: str = Field(..., min_length=2, max_length=128)
    artifact_kind: Literal["lora", "checkpoint", "controlnet", "vae"] = "lora"
    r22_role: Literal["ml_publisher", "studio_admin", "ci_release_bot"] = "ml_publisher"
    chunk_payloads_hex: list[str] = Field(..., min_length=1, max_length=64)
    expected_chunk_blake2b: list[str] = Field(default_factory=list, max_length=64)
    target_pull_gbps: float = Field(default=10.0, gt=0.0, le=100.0)
    metadata: dict[str, Any] = Field(default_factory=dict)


class DistributedLoraRegistryPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: (
        Literal["published", "verified", "replicated", "deprecated", "degraded"] | None
    ) = None
    metadata: dict[str, Any] | None = None
