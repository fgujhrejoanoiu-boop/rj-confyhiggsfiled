"""Pydantic schemas for R17-F24 R01 Deterministic PDF & Branded Report Export."""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class PDFExportCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    template_id: str = Field(min_length=1, max_length=128)
    title: str = Field(min_length=1, max_length=256)
    pdf_profile: Literal["PDF/A-1b", "PDF/A-2b", "PDF/A-3b"] = "PDF/A-2b"
    brand_color_hex: str = Field(default="#0f172a", pattern=r"^#[0-9a-fA-F]{6}$")
    sections: list[Annotated[str, Field(min_length=1, max_length=4096)]] = Field(
        min_length=1, max_length=64
    )
    observed_p95_render_ms: float = Field(default=410.0, gt=0.0, le=30000.0)

    @field_validator("sections")
    @classmethod
    def bound_total(cls, sections):
        if sum(len(s) for s in sections) > 32512:
            raise ValueError("Report text exceeds bound")
        return sections


class PDFExportUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["degraded", "archived"]
    export_note: str | None = Field(default=None, max_length=512)
