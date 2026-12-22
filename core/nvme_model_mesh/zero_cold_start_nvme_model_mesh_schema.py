"""Pydantic v2 schemas for R17-F42 Zero-Cold-Start NVMe Model Mesh."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class ModelShard(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(pattern=r"^[A-Za-z0-9][A-Za-z0-9_.-]{0,127}$")
    size_bytes: int = Field(strict=True, gt=0, le=2048000000000)
    sha256: str = Field(pattern=r"^[0-9a-f]{64}$")


class NvmeModelMeshCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    model_id: str = Field(min_length=2, max_length=96)
    size_gb: float = Field(gt=0.0, le=2048.0, allow_inf_nan=False)
    storage_tier: Literal["nvme_of", "rdma_pinned", "safetensors_mmap"] = "nvme_of"
    eviction_policy: Literal["lru_pinned_ram", "lfu_vram", "sticky_warm"] = (
        "lru_pinned_ram"
    )
    lora_encrypted: Literal[True] = True
    shards: list[ModelShard] = Field(default_factory=list, max_length=128)
    metadata: dict[str, Any] = Field(default_factory=dict)


class NvmeModelMeshUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["planned", "cancelled"] | None = None
    eviction_policy: Literal["lru_pinned_ram", "lfu_vram", "sticky_warm"] | None = None
    lora_encrypted: Literal[True] | None = None
