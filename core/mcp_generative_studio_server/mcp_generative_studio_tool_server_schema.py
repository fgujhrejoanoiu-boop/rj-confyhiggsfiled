"""Pydantic schemas for R17-F69 MCP Generative-Studio Tool Server."""

from __future__ import annotations

from decimal import Decimal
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
    oauth_scope: Literal["r22:mcp:invoke"] = "r22:mcp:invoke"
    estimated_run_usd: Decimal = Field(ge=0, le=1000, decimal_places=6)
    spend_cap_usd: Decimal = Field(
        default=Decimal("25"), gt=0, le=1000, decimal_places=6
    )
    invocation_depth: int = Field(default=1, ge=1, le=20)
    max_loop_depth: int = Field(default=5, ge=1, le=10)
    metadata: dict[str, str] = Field(default_factory=dict)

    @model_validator(mode="after")
    def _validate_guards(self) -> McpGenerativeStudioServerCreateRequest:
        if self.estimated_run_usd > self.spend_cap_usd:
            raise ValueError(
                "Declared spend limit exceeded: estimated_run_usd exceeds spend_cap_usd"
            )
        if self.invocation_depth > self.max_loop_depth:
            raise ValueError(
                "Declared depth limit exceeded: invocation_depth exceeds max_loop_depth"
            )
        return self


class McpGenerativeStudioServerPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["halted"] | None = None
    metadata: dict[str, str] | None = None
