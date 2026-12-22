"""Pydantic v2 schemas for R17-F46 Sandboxed Custom-Node Security Gate."""

from __future__ import annotations

import re
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


def normalize_egress_hosts(values: list[str]) -> list[str]:
    if len(values) > 32:
        raise ValueError("Too many requested hosts.")
    hosts = []
    for value in values:
        host = value.strip().lower()
        labels = host.split(".")
        if (
            len(host) > 253
            or len(labels) < 2
            or not any(c.isalpha() for c in labels[-1])
            or any(
                not re.fullmatch(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?", label)
                for label in labels
            )
        ):
            raise ValueError(
                "Expected exact DNS host name (no URL, port, wildcard or IP)."
            )
        hosts.append(host)
    return sorted(set(hosts))


class CustomNodeGateCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    pack_name: str = Field(min_length=2, max_length=64)
    python_source: str = Field(min_length=1, max_length=65536)
    egress_allowlist: list[str] = Field(default_factory=list, max_length=32)
    sandbox_runtime: Literal["gvisor", "firecracker"] = "gvisor"
    metadata: dict[str, Any] = Field(default_factory=dict)

    @field_validator("egress_allowlist")
    @classmethod
    def normalize_hosts(cls, value: list[str]) -> list[str]:
        return normalize_egress_hosts(value)


class CustomNodeGateUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["quarantined", "blocked", "retired"] | None = None
    egress_allowlist: list[str] | None = Field(default=None, max_length=32)

    @field_validator("egress_allowlist")
    @classmethod
    def normalize_hosts(cls, value: list[str] | None) -> list[str] | None:
        return normalize_egress_hosts(value) if value is not None else None
