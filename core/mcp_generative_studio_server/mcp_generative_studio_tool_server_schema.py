"""Pydantic schemas for R17-F69 MCP Generative-Studio Tool Server."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

EVENT_TYPE_F69 = "com.atelier.r17.mcp_generative_studio_tool_server.v1"


class McpGenerativeStudioServerCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    tool_name: Literal[
        "compile_node_graph",
        "bind_lora_and_controlnet",
        "dispatch_gpu_batch",
        "score_visual_consistency",
        "export_asset_pack",
    ]
    published_dag_id: str = Field(min_length=3, max_length=128)
    oauth_scope: str = Field(default="r22:mcp:invoke", min_length=3, max_length=128)
    estimated_run_usd: float = Field(ge=0.0, le=1000.0)
    spend_cap_usd: float = Field(default=25.0, gt=0.0, le=1000.0)
    invocation_depth: int = Field(default=1, ge=1, le=20)
    max_loop_depth: int = Field(default=5, ge=1, le=10)
    metadata: dict[str, str] = Field(default_factory=dict)

    @model_validator(mode="after")
    def _validate_guards(self) -> McpGenerativeStudioServerCreateRequest:
        if self.estimated_run_usd > self.spend_cap_usd:
            raise ValueError(
                "R20 hard spend stop triggered: estimated_run_usd exceeds spend_cap_usd"
            )
        if self.invocation_depth > self.max_loop_depth:
            raise ValueError(
                "Runaway agent loop blocked: invocation_depth exceeds max_loop_depth"
            )
        return self


class McpGenerativeStudioServerPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["invoked", "completed", "degraded", "halted"] | None = None
    metadata: dict[str, str] | None = None
