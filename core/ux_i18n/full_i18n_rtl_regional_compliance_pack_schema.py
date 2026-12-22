"""R17-F33 Full i18n, RTL & Regional Compliance Pack schemas."""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints


CatalogKey = Annotated[str, StringConstraints(min_length=1, max_length=128)]
CatalogMessage = Annotated[str, StringConstraints(max_length=2048)]


class I18nBundleCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    locale_code: str = Field(
        max_length=35, pattern=r"^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8}){0,5}$"
    )
    region_profile: Literal["GDPR", "CCPA", "DPDP", "APPI"] = "GDPR"
    icu_messages: dict[CatalogKey, CatalogMessage] = Field(min_length=1, max_length=500)
    gzip_bytes: int = Field(default=8400, ge=64, le=1048576)


class I18nBundleUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["archived"]
