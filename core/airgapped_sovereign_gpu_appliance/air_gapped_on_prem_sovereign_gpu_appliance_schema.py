"""Pydantic v2 schemas for R17-F75 Air-Gapped On-Prem Sovereign GPU Appliance."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

EVENT_TYPE_F75 = "com.atelier.r17.air_gapped_on_prem_sovereign_gpu_appliance.v1"


class AirgappedSovereignGpuApplianceCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    appliance_cluster_id: str = Field(..., min_length=2, max_length=128)
    cuda_container_digest: str = Field(..., min_length=10, max_length=128)
    offline_model_hub_uri: str = Field(..., min_length=5, max_length=256)
    egress_policy: Literal["deny_all_external", "internal_mesh_only"] = (
        "deny_all_external"
    )
    allowed_internal_cidrs: list[str] = Field(
        default_factory=lambda: ["10.0.0.0/8", "172.16.0.0/12"], max_length=16
    )
    pinned_driver_version: str = Field(default="550.90.07", min_length=3, max_length=32)
    metadata: dict[str, Any] = Field(default_factory=dict)


class AirgappedSovereignGpuAppliancePatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: Literal["sovereign_verified", "sealed", "deployed", "degraded"] | None = (
        None
    )
    metadata: dict[str, Any] | None = None
