"""Pydantic v2 schemas for R17-F71 Distributed LoRA & Checkpoint Registry."""

from __future__ import annotations

from typing import Annotated, Any, Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

EVENT_TYPE_F71 = "com.atelier.r17.distributed_lora_checkpoint_registry.v1"


class DistributedLoraRegistryCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    artifact_name: str = Field(..., min_length=2, max_length=128)
    artifact_kind: Literal["lora", "checkpoint", "controlnet", "vae"] = "lora"
    r22_role: Literal["ml_publisher", "studio_admin", "ci_release_bot"] = "ml_publisher"
    chunk_payloads_hex: list[
        Annotated[str, Field(min_length=2, max_length=16384, pattern=r"^[0-9A-Fa-f]+$")]
    ] = Field(..., min_length=1, max_length=64)
    expected_chunk_blake2b: list[
        Annotated[str, Field(min_length=64, max_length=64, pattern=r"^[0-9A-Fa-f]+$")]
    ] = Field(default_factory=list, max_length=64)
    target_pull_gbps: float = Field(default=10.0, gt=0.0, le=100.0)
    metadata: dict[str, Any] = Field(default_factory=dict)

    @model_validator(mode="after")
    def _validate_chunks(self) -> "DistributedLoraRegistryCreateRequest":
        if any(len(chunk) % 2 for chunk in self.chunk_payloads_hex):
            raise ValueError("Chunk hex must contain whole bytes.")
        if sum(map(len, self.chunk_payloads_hex)) > 524288:
            raise ValueError("Local review is limited to 256 KiB of chunk bytes.")
        if self.expected_chunk_blake2b and len(self.expected_chunk_blake2b) != len(
            self.chunk_payloads_hex
        ):
            raise ValueError("Supplied digests must cover every chunk.")
        self.chunk_payloads_hex = [chunk.lower() for chunk in self.chunk_payloads_hex]
        self.expected_chunk_blake2b = [
            digest.lower() for digest in self.expected_chunk_blake2b
        ]
        return self


class DistributedLoraRegistryPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: Literal["deprecated"] | None = None
    metadata: dict[str, Any] | None = None
