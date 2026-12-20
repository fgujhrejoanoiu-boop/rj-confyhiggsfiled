"""Pydantic schemas for R17-F52 R38 Natural-Language-to-DAG Builder."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

FEATURE_CODE = "R17-F52"
EVENT_TYPE_F52 = "com.atelier.r17.r38_natural_language_to_dag_builder.v1"
KPI_TARGET = ">90% valid 1-shot DAG"


class DagNodeSpec(BaseModel):
    model_config = ConfigDict(extra="forbid")

    id: str = Field(min_length=1, max_length=64)
    type: str = Field(min_length=2, max_length=120)
    params: dict[str, Any] = Field(default_factory=dict)


class NlDagBuilderCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    prompt: str = Field(min_length=3, max_length=4000)
    nodes: list[DagNodeSpec] = Field(min_length=1, max_length=128)
    edges: list[tuple[str, str]] = Field(default_factory=list, max_length=512)
    auto_wire: bool = True
    metadata: dict[str, Any] = Field(default_factory=dict)


class NlDagBuilderPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: (
        Literal["compiled", "validated", "deployed", "degraded", "archived"] | None
    ) = None
    metadata: dict[str, Any] | None = None
