"""Pydantic v2 schemas for R17-F80 Autonomous Natural-Language AI Execution."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

EVENT_TYPE_F80 = "com.atelier.r17.autonomous_natural_language_ai_execution.v1"

ALLOWED_MCP_TOOLS = Literal[
    "compile_node_graph",
    "bind_lora_and_controlnet",
    "dispatch_gpu_batch",
    "score_visual_consistency",
    "export_asset_pack",
]


class AutonomousDagEdge(BaseModel):
    model_config = ConfigDict(extra="forbid")

    source_node: str = Field(..., min_length=1, max_length=64)
    target_node: str = Field(..., min_length=1, max_length=64)


class AutonomousNlAiExecutionCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    objective_prompt: str = Field(..., min_length=5, max_length=2000)
    mcp_tools: list[ALLOWED_MCP_TOOLS] = Field(..., min_length=1, max_length=16)
    dag_edges: list[AutonomousDagEdge] = Field(default_factory=list, max_length=64)
    shot_count: int = Field(default=4, ge=1, le=200)
    estimated_gpu_usd: float = Field(..., ge=0.0, le=5000.0)
    max_gpu_usd: float = Field(default=25.0, gt=0.0, le=5000.0)
    max_retries_per_shot: int = Field(default=3, ge=0, le=3)
    nsfw_safety_filter: bool = True
    hitl_approved: bool = False
    metadata: dict[str, Any] = Field(default_factory=dict)


class AutonomousNlAiExecutionPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: (
        Literal[
            "dispatched",
            "awaiting_hitl_approval",
            "completed",
            "rolled_back",
            "degraded",
        ]
        | None
    ) = None
    metadata: dict[str, Any] | None = None
