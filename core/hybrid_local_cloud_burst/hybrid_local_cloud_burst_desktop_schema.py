"""Pydantic schemas for R17-F72 Hybrid Local+Cloud Burst Desktop Mode."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

EVENT_TYPE_F72 = "com.atelier.r17.hybrid_local_cloud_burst_desktop.v1"


class HybridLocalCloudBurstCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    workspace_id: str = Field(..., min_length=2, max_length=128)
    local_gpu_model: str = Field(default="RTX-4090", min_length=2, max_length=64)
    cloud_target_gpu: Literal["H100", "H200", "L40S", "A100-80GB"] = "H100"
    execution_tier: Literal["local_draft", "cloud_burst_4k", "hybrid_auto"] = (
        "hybrid_auto"
    )
    keep_local_drafts_local: bool = True
    local_installed_nodes: list[str] = Field(default_factory=list, max_length=64)
    required_workflow_nodes: list[str] = Field(..., min_length=1, max_length=64)
    target_resolution: Literal["720p", "1080p", "4K", "8K"] = "4K"
    estimated_vram_gb: float = Field(default=32.0, gt=0.0, le=256.0)
    metadata: dict[str, Any] = Field(default_factory=dict)


class HybridLocalCloudBurstPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: (
        Literal[
            "local_ready",
            "burst_dispatched",
            "manifest_synced",
            "completed",
            "degraded",
        ]
        | None
    ) = None
    metadata: dict[str, Any] | None = None
