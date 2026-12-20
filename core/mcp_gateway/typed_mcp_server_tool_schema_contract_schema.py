"""Pydantic schemas for R17-F12 Typed MCP Server & Tool-Schema Contract (OWN-20)."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

AllowedParamType = Literal["str", "int", "float", "bool", "list", "dict"]


class MCPInvocationCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    tool_name: str = Field(min_length=1, max_length=128)
    capability_token: str = Field(min_length=16, max_length=1024)
    required_scopes: list[str] = Field(min_length=1, max_length=32)
    parameter_schema: dict[str, AllowedParamType] = Field(min_length=1)
    arguments: dict[str, Any] = Field(default_factory=dict)
    requires_human_approval: bool = True


class MCPInvocationUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["pending_approval", "approved", "rejected", "executed", "denied"]
    approver_note: str | None = Field(default=None, max_length=512)
