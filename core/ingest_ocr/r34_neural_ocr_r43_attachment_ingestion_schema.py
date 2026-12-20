"""Pydantic schemas for R17-F30 R34 Neural OCR & R43 Attachment Ingestion."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class OcrExtractionCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    document_name: str = Field(min_length=1, max_length=200)
    mime_type: Literal["application/pdf", "image/png", "image/jpeg", "image/webp"] = (
        "application/pdf"
    )
    page_count: int = Field(default=1, ge=1, le=500)
    confidence_score: float = Field(default=0.94, ge=0.0, le=1.0)
    sample_text: str = Field(
        default="Invoice Total 100.00", min_length=1, max_length=8000
    )
    ms_per_page: float = Field(default=110.0, ge=1.0, le=10000.0)


class OcrExtractionUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    confidence_score: float | None = Field(default=None, ge=0.0, le=1.0)
    status: Literal["extracted", "escalated_vlm", "degraded", "archived"] | None = None
