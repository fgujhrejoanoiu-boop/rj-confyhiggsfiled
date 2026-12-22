"""R17-F45 Deterministic Seed & DAG Hash Lock schemas."""

from __future__ import annotations

import re
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class DeterministicDagLockCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    lock_name: str = Field(min_length=2, max_length=64)
    seed: int = Field(ge=0, le=2**64 - 1, strict=True)
    oci_image_digest: str = Field(min_length=12, max_length=128)
    cuda_algo_flags: list[str] = Field(
        default_factory=lambda: [
            "CUBLAS_WORKSPACE_CONFIG=:4096:8",
            "CUDNN_DETERMINISTIC=1",
        ]
    )
    graph_nodes: list[str] = Field(min_length=1, max_length=256)
    graph_edges: list[tuple[str, str]] = Field(default_factory=list, max_length=1024)
    graph_content_sha256: str | None = Field(default=None, pattern=r"^[0-9a-f]{64}$")
    model_digests: dict[str, str] = Field(default_factory=dict, max_length=128)
    input_digests: dict[str, str] = Field(default_factory=dict, max_length=128)
    expected_artifacts: dict[str, str] = Field(default_factory=dict, max_length=128)
    ssim_target: float = Field(default=0.999, ge=0.9, le=1.0)
    metadata: dict[str, Any] = Field(default_factory=dict)

    @field_validator("seed", mode="before")
    @classmethod
    def parse_seed(cls, value: Any) -> int:
        if type(value) is int:
            return value
        if isinstance(value, str) and re.fullmatch(r"0|[1-9][0-9]{0,19}", value):
            return int(value)
        raise ValueError("Seed must be an integer or canonical decimal string.")

    @field_validator("model_digests", "input_digests", "expected_artifacts")
    @classmethod
    def validate_digest_map(cls, value: dict[str, str]) -> dict[str, str]:
        if any(
            not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_.-]{0,127}", name)
            or not re.fullmatch(r"[0-9a-f]{64}", digest)
            for name, digest in value.items()
        ):
            raise ValueError("Digest map requires opaque names and lowercase SHA-256.")
        return value


class DeterministicDagLockUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["planned", "cancelled"] | None = None
    ssim_target: float | None = Field(default=None, ge=0.9, le=1.0)
    cuda_algo_flags: list[str] | None = Field(default=None, max_length=8)
