"""Pydantic schemas for R17-F66 E2EE Pre-Release Studio Vault (R08)."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

EVENT_TYPE_F66 = "com.atelier.r17.e2ee_pre_release_studio_vault.v1"


class E2eePrereleaseVaultCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    vault_id: str = Field(min_length=3, max_length=128)
    asset_name: str = Field(min_length=3, max_length=256)
    asset_plaintext: str = Field(min_length=1, max_length=16384)
    zeroize_tensor_on_exit: bool = True
    storage_bucket: str = Field(
        default="r2://r08-e2ee-vault", min_length=6, max_length=256
    )
    metadata: dict[str, str] = Field(default_factory=dict)

    @field_validator("storage_bucket")
    @classmethod
    def _validate_bucket(cls, value: str) -> str:
        if (
            not (value.startswith("r2://") or value.startswith("s3://"))
            or ".." in value
        ):
            raise ValueError(
                "storage_bucket must be a valid r2:// or s3:// URI without traversal."
            )
        return value

    @model_validator(mode="after")
    def _validate_zeroize(self) -> "E2eePrereleaseVaultCreateRequest":
        if not self.zeroize_tensor_on_exit:
            raise ValueError(
                "VRAM tensor zeroization on exit is mandatory for E2EE studio vaults."
            )
        return self


class E2eePrereleaseVaultPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["encrypted", "sealed", "degraded", "shredded"] | None = None
    metadata: dict[str, str] | None = None
