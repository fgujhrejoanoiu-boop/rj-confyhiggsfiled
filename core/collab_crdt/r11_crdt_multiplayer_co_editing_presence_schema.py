"""Pydantic schemas for R17-F22 R11 CRDT Multiplayer Co-Editing & Presence."""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field


class CollabCRDTCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    room_id: str = Field(min_length=1, max_length=128)
    document_id: str = Field(min_length=1, max_length=128)
    concurrent_editors: int = Field(default=1, strict=True, ge=1, le=500)
    state_vector: dict[
        Annotated[str, Field(min_length=1, max_length=128)],
        Annotated[int, Field(strict=True, ge=0, le=2**53 - 1)],
    ] = Field(min_length=1, max_length=500)
    remote_vector: dict[
        Annotated[str, Field(min_length=1, max_length=128)],
        Annotated[int, Field(strict=True, ge=0, le=2**53 - 1)],
    ] = Field(default_factory=dict, max_length=500)
    observed_p95_prop_ms: float = Field(default=18.0, gt=0.0, le=10_000.0)


class CollabCRDTUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["degraded", "archived"]
    collab_note: str | None = Field(default=None, max_length=512)
