"""Pydantic schemas for R17-F12 Typed MCP Server & Tool-Schema Contract (OWN-20)."""

from __future__ import annotations

from typing import Any, Literal
import math
import re

from pydantic import BaseModel, ConfigDict, Field, field_validator

AllowedParamType = Literal["str", "int", "float", "bool", "list", "dict"]


class MCPInvocationCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    tool_name: str = Field(min_length=1, max_length=128)
    capability_token: str = Field(min_length=16, max_length=1024)
    required_scopes: list[str] = Field(min_length=1, max_length=32)
    parameter_schema: dict[str, AllowedParamType] = Field(min_length=1, max_length=64)
    arguments: dict[str, Any] = Field(default_factory=dict, max_length=64)
    requires_human_approval: bool = True

    @field_validator("required_scopes")
    @classmethod
    def _scope_names(cls, values):
        if len(set(values)) != len(values) or any(
            not re.fullmatch(r"[A-Za-z0-9:._-]{1,64}", x) for x in values
        ):
            raise ValueError("Scopes must be unique bounded identifiers.")
        return values

    @field_validator("parameter_schema")
    @classmethod
    def _parameter_names(cls, values):
        if any(
            not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_.-]{0,63}", key) for key in values
        ):
            raise ValueError("Invalid parameter name.")
        return values

    @field_validator("arguments")
    @classmethod
    def _bounded_json(cls, value):
        stack = [(value, 0)]
        nodes = 0
        string_bytes = 0
        while stack:
            item, depth = stack.pop()
            nodes += 1
            if depth > 16 or nodes > 4096:
                raise ValueError("Argument JSON exceeds depth or node budget.")
            if isinstance(item, dict):
                if any(not isinstance(key, str) or len(key) > 128 for key in item):
                    raise ValueError("Invalid nested JSON key.")
                string_bytes += sum(len(key.encode("utf-8")) for key in item)
                stack.extend((v, depth + 1) for v in item.values())
            elif isinstance(item, list):
                stack.extend((v, depth + 1) for v in item)
            elif isinstance(item, str):
                string_bytes += len(item.encode("utf-8"))
                if len(item) > 16000:
                    raise ValueError("Argument string exceeds length budget.")
            elif type(item) is float:
                if not math.isfinite(item):
                    raise ValueError("Nonfinite JSON number.")
            elif type(item) is int:
                if abs(item) > 2**53 - 1:
                    raise ValueError("Integer exceeds interoperable JSON range.")
            elif item is not None and type(item) is not bool:
                raise ValueError("Non-JSON argument.")
            if string_bytes > 262144:
                raise ValueError("Argument text exceeds total byte budget.")
        return value


class MCPInvocationUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["pending_approval", "approved", "rejected", "executed", "denied"]
    approver_note: str | None = Field(default=None, max_length=512)
