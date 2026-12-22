"""Pydantic schemas for R17-F66 E2EE Pre-Release Studio Vault (R08)."""

from __future__ import annotations

import base64
import binascii
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

EVENT_TYPE_F66 = "com.atelier.r17.e2ee_pre_release_studio_vault.v1"


def _decoded(value: str) -> bytes:
    try:
        raw = base64.b64decode(value, validate=True)
    except (ValueError, binascii.Error):
        raise ValueError("Envelope fields must use standard base64.") from None
    if base64.b64encode(raw).decode("ascii") != value:
        raise ValueError("Envelope fields must use canonical base64.")
    return raw


class E2eePrereleaseVaultCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    vault_id: str = Field(min_length=3, max_length=128)
    asset_name: str = Field(min_length=3, max_length=256)
    nonce_b64: str = Field(min_length=16, max_length=16)
    ciphertext_b64: str = Field(min_length=24, max_length=21868)

    @field_validator("nonce_b64")
    @classmethod
    def _check_nonce(cls, value: str) -> str:
        if len(_decoded(value)) != 12:
            raise ValueError("AES-GCM nonce must decode to 12 bytes.")
        return value

    @field_validator("ciphertext_b64")
    @classmethod
    def _check_ciphertext(cls, value: str) -> str:
        if not 17 <= len(_decoded(value)) <= 16400:
            raise ValueError(
                "Ciphertext must include a 16-byte tag and 1–16384 bytes of data."
            )
        return value


class E2eePrereleaseVaultPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["archived"] | None = None
