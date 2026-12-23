"""R17-F38 Standalone Web Application schemas."""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

PreferenceName = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=2, max_length=64)
]


class WebWorkspaceSessionCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    workspace_route: Literal["/canvas", "/workflows", "/models", "/queue", "/api"] = (
        "/canvas"
    )
    theme_token_set: PreferenceName = "dtcg-dark-v1"
    feature_flags: list[PreferenceName] = Field(
        default_factory=lambda: ["cmd_palette", "crdt_presence"],
        max_length=32,
    )
    lcp_ms: float = Field(default=780.0, ge=10.0, le=10000.0)
    inp_ms: float = Field(default=55.0, ge=1.0, le=5000.0)
    cls_score: float = Field(default=0.02, ge=0.0, le=1.0)


class WebWorkspaceSessionUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["archived"]
