"""Pydantic v2 request schemas for R17-F08 (C2PA Provenance & Alpha Layering)."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from core.r17_platform.resilience import validate_safe_external_url

_HEX_LOWER_CHARS = frozenset("0123456789abcdef")


def _validate_sha256_hex(value: str) -> str:
    if len(value) != 64 or any(ch not in _HEX_LOWER_CHARS for ch in value):
        raise ValueError(
            "Digest must be a 64-character lowercase hexadecimal SHA-256 string."
        )
    return value


class AlphaLayerSpec(BaseModel):
    """Specification for a single composited alpha mask layer."""

    model_config = ConfigDict(extra="forbid")

    layer_id: str = Field(..., min_length=1, max_length=128)
    blend_mode: Literal["normal", "multiply", "screen", "alpha_over"] = "alpha_over"
    opacity: float = Field(default=1.0, ge=0.0, le=1.0)
    mask_digest_sha256: str = Field(..., min_length=64, max_length=64)

    @field_validator("mask_digest_sha256")
    @classmethod
    def _check_mask_digest(cls, value: str) -> str:
        return _validate_sha256_hex(value)


class C2PAProvenanceCreateRequest(BaseModel):
    """Create payload for signing a C2PA 2.1 manifest with alpha layering."""

    model_config = ConfigDict(extra="forbid")

    schema_version: Literal[
        "contracts.video.timeline.json.v1",
        "contracts.diffusion.graph.v1",
    ] = "contracts.video.timeline.json.v1"
    asset_digest_sha256: str = Field(..., min_length=64, max_length=64)
    claim_generator: str = Field(
        default="rj-confyhiggsfiled/r17-f08",
        min_length=1,
        max_length=128,
    )
    isolate_memory_mb: int = Field(default=256, ge=16, le=2048)
    isolate_cpu_ms: int = Field(default=2000, ge=100, le=30000)
    abi_version: Literal["wasi-preview2", "v8-isolate-v1", "microvm-v1"] = "microvm-v1"
    alpha_layers: list[AlphaLayerSpec] = Field(default_factory=list, max_length=64)

    @field_validator("alpha_layers")
    @classmethod
    def _unique_layers(cls, value: list[AlphaLayerSpec]) -> list[AlphaLayerSpec]:
        if len({layer.layer_id for layer in value}) != len(value):
            raise ValueError("Layer IDs must be unique.")
        return value

    webhook_url: str | None = None

    @field_validator("asset_digest_sha256")
    @classmethod
    def _check_asset_digest(cls, value: str) -> str:
        return _validate_sha256_hex(value)

    @field_validator("webhook_url")
    @classmethod
    def _check_webhook_url(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return validate_safe_external_url(value)


class C2PAProvenanceUpdateRequest(BaseModel):
    """Optimistic-locked status and notes update for a C2PA provenance record."""

    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(..., ge=1)
    status: Literal["signed", "verified", "quarantined", "revoked"]
    notes: str | None = None
