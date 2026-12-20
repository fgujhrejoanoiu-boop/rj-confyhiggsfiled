"""Pydantic v2 schemas for R17-F78 P5 Atelier Unified GenAI Fabric Blueprint."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

EVENT_TYPE_F78 = "com.atelier.r17.p5_atelier_unified_genai_fabric_blueprint.v1"

DownstreamTarget = Literal[
    "R09_Remotion",
    "R23_OpenCut",
    "R02_VoiceStudio",
    "R12_Postiz",
]


class P5AtelierUnifiedFabricCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    pipeline_id: str = Field(..., min_length=2, max_length=128)
    cloudevent_type: str = Field(
        default="r17.asset.published.v1", min_length=5, max_length=128
    )
    downstream_targets: list[DownstreamTarget] = Field(..., min_length=1, max_length=4)
    r22_sso_subject: str = Field(..., min_length=2, max_length=128)
    c2pa_manifest_sha256: str = Field(..., min_length=64, max_length=64)
    cloud_connectivity: Literal["online", "offline"] = "online"
    local_gpu_fallback_enabled: bool = True
    metadata: dict[str, Any] = Field(default_factory=dict)


class P5AtelierUnifiedFabricPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: (
        Literal["fabric_synced", "local_gpu_fallback", "completed", "degraded"] | None
    ) = None
    metadata: dict[str, Any] | None = None
