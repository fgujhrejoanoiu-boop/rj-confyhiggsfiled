"""Pydantic schemas for R17-F62 OpenEXR 16-Bit ACEScg Cinema Output."""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

EVENT_TYPE_F62 = "com.atelier.r17.openexr_16bit_acescg_cinema_output.v1"


class OpenexrAcescgOutputCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    shot_id: str = Field(min_length=3, max_length=128)
    width: int = Field(default=3840, ge=640, le=8192)
    height: int = Field(default=2160, ge=360, le=4320)
    bit_depth: int = Field(default=16)
    color_space: str = Field(default="ACEScg")
    compression: Literal["DWAA", "PIZ", "ZIP"] = "DWAA"
    frame_count: int = Field(default=24, ge=1, le=2400)
    channels: list[
        Annotated[
            str, Field(min_length=1, max_length=64, pattern=r"^[A-Za-z][A-Za-z0-9_.]*$")
        ]
    ] = Field(
        default_factory=lambda: ["R", "G", "B", "A"],
        min_length=3,
        max_length=16,
    )
    metadata: dict[str, str] = Field(default_factory=dict)

    @field_validator("channels")
    @classmethod
    def _validate_channels(cls, value: list[str]) -> list[str]:
        names = set(value)
        if len(names) != len(value) or not {"R", "G", "B"} <= names:
            raise ValueError("Channels must be unique and include R, G and B.")
        return value

    @field_validator("bit_depth")
    @classmethod
    def _validate_bit_depth(cls, value: int) -> int:
        if value != 16:
            raise ValueError(
                "OpenEXR cinema output requires 16-bit half-float precision"
            )
        return value

    @field_validator("color_space")
    @classmethod
    def _validate_color_space(cls, value: str) -> str:
        if value != "ACEScg":
            raise ValueError(
                "Only linear ACEScg color space is permitted for cinema EXR output"
            )
        return value


class OpenexrAcescgOutputPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["archived"] | None = None
    compression: Literal["DWAA", "PIZ", "ZIP"] | None = None
    metadata: dict[str, str] | None = None
