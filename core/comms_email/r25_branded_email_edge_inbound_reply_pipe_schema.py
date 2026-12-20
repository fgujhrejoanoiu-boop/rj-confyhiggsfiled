"""R17-F26 R25 Branded Email Edge & Inbound Reply Pipe schemas."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class EmailEdgeCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    from_domain: str = Field(min_length=3, max_length=128)
    recipient_email: str = Field(min_length=5, max_length=254)
    subject: str = Field(min_length=1, max_length=200)
    body_text: str = Field(min_length=1, max_length=16000)
    dkim_selector: str = Field(default="r25k1", min_length=1, max_length=64)
    mta_sts_mode: Literal["enforce", "testing", "none"] = "enforce"
    reply_thread_id: str | None = Field(default=None, min_length=1, max_length=128)
    enqueue_latency_ms: float = Field(default=38.0, ge=0.1, le=5000.0)


class EmailEdgeUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    mta_sts_mode: Literal["enforce", "testing", "none"] | None = None
    subject: str | None = Field(default=None, min_length=1, max_length=200)
    status: Literal["enqueued", "delivered", "bounced", "degraded"] | None = None
