"""Pydantic v2 schemas for R17-F18 R08 Zero-Knowledge E2EE Sensitive Vault Mode."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

VaultRelation = Literal["owner", "editor", "auditor", "viewer"]
VaultCipherSuite = Literal["AES-256-GCM", "XChaCha20-Poly1305"]
VaultStatus = Literal["sealed", "rotated", "locked", "revoked"]


class VaultReBACTuple(BaseModel):
    """Zanzibar-style ReBAC relation tuple scoping access to a vault."""

    model_config = ConfigDict(extra="forbid")

    subject_id: str = Field(min_length=1, max_length=128)
    relation: VaultRelation
    vault_id: str = Field(min_length=1, max_length=128)


class E2EEVaultCreateRequest(BaseModel):
    """Request payload for sealing a zero-knowledge E2EE vault envelope."""

    model_config = ConfigDict(extra="forbid")

    vault_id: str = Field(min_length=1, max_length=128)
    subject_id: str = Field(min_length=1, max_length=128)
    required_relation: VaultRelation = "owner"
    cipher_suite: VaultCipherSuite = "AES-256-GCM"
    ciphertext_b64: str = Field(min_length=16, max_length=65536)
    nonce_hex: str = Field(min_length=24, max_length=48)
    auth_tag_hex: str = Field(min_length=32, max_length=64)
    key_id: str = Field(min_length=1, max_length=128)
    kdf_salt_hex: str = Field(min_length=32, max_length=128)
    rebac_tuples: list[VaultReBACTuple] = Field(min_length=1, max_length=64)


class E2EEVaultUpdateRequest(BaseModel):
    """Optimistic-concurrency state transition request for an E2EE vault."""

    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: VaultStatus
    audit_note: str | None = Field(default=None, max_length=512)
