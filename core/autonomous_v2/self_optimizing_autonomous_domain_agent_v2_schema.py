"""R17-F35 Self-Optimizing Autonomous Domain Agent v2 schemas."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class AutonomousAgentRunCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    goal_id: str = Field(min_length=2, max_length=128)
    plan_steps: list[str] = Field(min_length=1, max_length=50)
    step_edges: list[tuple[str, str]] = Field(default_factory=list)
    max_iterations: int = Field(default=6, ge=1, le=20)
    spin_up_ms: float = Field(default=650.0, ge=1.0, le=10000.0)


class AutonomousAgentRunUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    max_iterations: int | None = Field(default=None, ge=1, le=20)
    status: Literal["running", "completed", "degraded", "halted"] | None = None
