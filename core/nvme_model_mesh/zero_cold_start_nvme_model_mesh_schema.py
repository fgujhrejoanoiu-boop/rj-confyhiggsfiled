"""Pydantic v2 schemas for R17-F42 Zero-Cold-Start NVMe Model Mesh."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class NvmeModelMeshCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    model_id: str = Field(min_length=2, max_length=96)
    size_gb: float = Field(gt=0.0, le=2048.0)
    storage_tier: Literal["nvme_of", "rdma_pinned", "safetensors_mmap"] = "nvme_of"
    eviction_policy: Literal["lru_pinned_ram", "lfu_vram", "sticky_warm"] = (
        "lru_pinned_ram"
    )
    lora_encrypted: bool = True
    metadata: dict[str, Any] = Field(default_factory=dict)


class NvmeModelMeshUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: str | None = Field(default=None, min_length=2, max_length=32)
    eviction_policy: Literal["lru_pinned_ram", "lfu_vram", "sticky_warm"] | None = None
    lora_encrypted: bool | None = None
