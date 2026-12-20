"""R17-F45 Deterministic Seed & DAG Hash Lock schemas."""

from __future__ import annotations

from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class DeterministicDagLockCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    lock_name: str = Field(min_length=2, max_length=64)
    seed: int = Field(ge=0, le=2**63 - 1)
    oci_image_digest: str = Field(min_length=12, max_length=128)
    cuda_algo_flags: list[str] = Field(
        default_factory=lambda: [
            "CUBLAS_WORKSPACE_CONFIG=:4096:8",
            "CUDNN_DETERMINISTIC=1",
        ]
    )
    graph_nodes: list[str] = Field(min_length=1, max_length=256)
    graph_edges: list[tuple[str, str]] = Field(default_factory=list)
    ssim_target: float = Field(default=0.999, ge=0.9, le=1.0)
    metadata: dict[str, Any] = Field(default_factory=dict)


class DeterministicDagLockUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: str | None = None
    ssim_target: float | None = Field(default=None, ge=0.9, le=1.0)
    cuda_algo_flags: list[str] | None = None
