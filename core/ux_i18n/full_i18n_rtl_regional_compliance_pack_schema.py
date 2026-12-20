"""R17-F33 Full i18n, RTL & Regional Compliance Pack schemas."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class I18nBundleCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    locale_code: str = Field(min_length=2, max_length=16)
    region_profile: Literal["GDPR", "CCPA", "DPDP", "APPI"] = "GDPR"
    icu_messages: dict[str, str] = Field(min_length=1)
    gzip_bytes: int = Field(default=8400, ge=64, le=1048576)


class I18nBundleUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    region_profile: Literal["GDPR", "CCPA", "DPDP", "APPI"] | None = None
    status: Literal["published", "draft", "degraded", "archived"] | None = None
