"""Pydantic schemas for R17-F59 Collaborative CRDT Node-Graph Canvas."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

EVENT_TYPE_F59 = "com.atelier.r17.collaborative_crdt_node_graph_canvas.v1"


class GraphNodeSpec(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str = Field(min_length=1, max_length=64)
    type: str = Field(min_length=2, max_length=128)


class CrdtNodeGraphCanvasCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    graph_id: str = Field(min_length=3, max_length=128)
    actor_graph_role: Literal["admin", "editor", "viewer"] = "editor"
    crdt_clock: dict[str, int] = Field(min_length=1)
    nodes: list[GraphNodeSpec] = Field(min_length=1, max_length=256)
    edges: list[tuple[str, str]] = Field(default_factory=list, max_length=512)
    metadata: dict[str, str] = Field(default_factory=dict)

    @field_validator("crdt_clock")
    @classmethod
    def _validate_clock(cls, value: dict[str, int]) -> dict[str, int]:
        for peer, tick in value.items():
            if not peer.strip():
                raise ValueError("CRDT peer ID cannot be empty.")
            if tick < 0:
                raise ValueError(f"CRDT clock tick for '{peer}' cannot be negative.")
        return value


class CrdtNodeGraphCanvasPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["synced", "merging", "degraded", "locked"] | None = None
    crdt_clock: dict[str, int] | None = None
    metadata: dict[str, str] | None = None
