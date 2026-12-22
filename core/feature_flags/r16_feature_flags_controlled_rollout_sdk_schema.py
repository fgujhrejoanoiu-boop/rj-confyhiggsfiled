"""Pydantic schemas for R17-F25 R16 Feature Flags & Controlled Rollout SDK."""

from __future__ import annotations

from typing import Literal, Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator


VariantName = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=128)
]


class FeatureFlagCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    flag_key: str = Field(min_length=2, max_length=128)
    subject_key: str = Field(min_length=1, max_length=128)
    rollout_percent: int = Field(ge=0, le=100)
    variants: list[VariantName] = Field(
        default_factory=lambda: ["control", "treatment"],
        min_length=2,
        max_length=8,
    )
    kill_switch: bool = False

    @field_validator("variants")
    @classmethod
    def reject_duplicate_variants(cls, variants: list[str]) -> list[str]:
        if len(set(variants)) != len(variants):
            raise ValueError("variants must be unique")
        return variants


class FeatureFlagUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["archived"]
    rollout_note: str | None = Field(default=None, max_length=512)
