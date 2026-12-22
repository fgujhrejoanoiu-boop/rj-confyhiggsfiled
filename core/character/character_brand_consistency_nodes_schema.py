"""Pydantic v2 schemas for R17-F05 Character & Brand Consistency Nodes."""

from __future__ import annotations

import re
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from core.r17_platform.resilience import validate_safe_external_url

_SHA256_HEX_RE = re.compile(r"^[0-9a-f]{64}$")

RuleKind = Literal[
    "face_id_lock",
    "brand_palette_lock",
    "consent_gate",
    "watermark_enforce",
]
ConsistencyStatus = Literal["locked", "verified", "revoked", "quarantined"]


class ConsistencyRuleNode(BaseModel):
    """Single deterministic consistency rule node in a character/brand DAG."""

    model_config = ConfigDict(extra="forbid")

    node_id: str = Field(..., min_length=1, max_length=128)
    rule_kind: RuleKind
    reference_digest_sha256: str
    min_similarity: float = Field(default=0.85, ge=0.0, le=1.0)

    @field_validator("node_id")
    @classmethod
    def _validate_node_id(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("node_id must not be empty or whitespace.")
        return stripped

    @field_validator("reference_digest_sha256")
    @classmethod
    def _validate_sha256(cls, value: str) -> str:
        if not _SHA256_HEX_RE.fullmatch(value):
            raise ValueError(
                "reference_digest_sha256 must be exactly 64 lowercase hexadecimal characters."
            )
        return value


class CharacterConsistencyCreateRequest(BaseModel):
    """Create request payload for R17-F05 character & brand consistency node graph."""

    model_config = ConfigDict(extra="forbid")

    schema_version: Literal["contracts.video.timeline.json.v1"]
    character_handle: str = Field(..., min_length=1, max_length=128)
    consent_grant_id: str = Field(..., min_length=1, max_length=128)
    consent_signer: str = Field(..., min_length=1, max_length=128)
    rules: list[ConsistencyRuleNode] = Field(..., min_length=1, max_length=256)
    edges: list[tuple[str, str]] = Field(default_factory=list, max_length=1024)
    asset_url: str | None = None

    @field_validator("character_handle", "consent_grant_id", "consent_signer")
    @classmethod
    def _validate_non_empty(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("Field must not be empty or whitespace.")
        return stripped

    @field_validator("asset_url")
    @classmethod
    def _validate_asset_url(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return validate_safe_external_url(value)

    @model_validator(mode="after")
    def _validate_unique_node_ids(self) -> CharacterConsistencyCreateRequest:
        seen: set[str] = set()
        for rule in self.rules:
            if rule.node_id in seen:
                raise ValueError(
                    f"Duplicate consistency rule node_id: '{rule.node_id}'."
                )
            seen.add(rule.node_id)
        return self


class CharacterConsistencyUpdateRequest(BaseModel):
    """Optimistic-locked status transition request for a consistency record."""

    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: ConsistencyStatus
    revocation_reason: str | None = Field(default=None, max_length=512)

    @field_validator("revocation_reason")
    @classmethod
    def _normalize_revocation_reason(cls, value: str | None) -> str | None:
        if value is None:
            return None
        stripped = value.strip()
        return stripped or None
