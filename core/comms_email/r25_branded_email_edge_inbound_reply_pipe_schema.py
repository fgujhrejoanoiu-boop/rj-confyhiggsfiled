"""R17-F26 R25 Branded Email Edge & Inbound Reply Pipe schemas."""

from __future__ import annotations

import re
from email.errors import HeaderParseError
from email.headerregistry import Address
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


def _domain(value: str) -> str:
    labels = value.lower().split(".")
    if len(labels) < 2 or any(
        not re.fullmatch(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?", label)
        for label in labels
    ):
        raise ValueError("expected a DNS mail domain")
    return ".".join(labels)


class EmailEdgeCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    from_domain: str = Field(min_length=3, max_length=128)
    recipient_email: str = Field(min_length=5, max_length=254)
    subject: str = Field(min_length=1, max_length=200, pattern=r"^[^\r\n]+$")
    body_text: str = Field(min_length=1, max_length=16000)
    dkim_selector: str = Field(
        default="r25k1",
        min_length=1,
        max_length=63,
        pattern=r"^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$",
    )
    mta_sts_mode: Literal["enforce", "testing", "none"] = "enforce"
    reply_thread_id: str | None = Field(default=None, min_length=1, max_length=128)
    enqueue_latency_ms: float = Field(default=38.0, ge=0.1, le=5000.0)

    @field_validator("from_domain")
    @classmethod
    def valid_domain(cls, value: str) -> str:
        return _domain(value)

    @field_validator("recipient_email")
    @classmethod
    def valid_recipient(cls, value: str) -> str:
        try:
            if "\r" in value or "\n" in value:
                raise ValueError
            address = Address(addr_spec=value)
            if not address.username:
                raise ValueError
            domain = _domain(address.domain)
            return Address(username=address.username, domain=domain).addr_spec
        except (ValueError, HeaderParseError):
            raise ValueError("expected a single bare email address") from None


class EmailEdgeUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    mta_sts_mode: Literal["enforce", "testing", "none"] | None = None
    subject: str | None = Field(
        default=None, min_length=1, max_length=200, pattern=r"^[^\r\n]+$"
    )
    status: Literal["archived"] | None = None
