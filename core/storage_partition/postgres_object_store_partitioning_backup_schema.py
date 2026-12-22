"""Pydantic schemas for R17-F17 Postgres/Object-Store Partitioning & Backup."""

from __future__ import annotations

import re
import ipaddress
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

_IDENT_RE = re.compile(r"^[a-z][a-z0-9_]{1,62}$")
_MONTH_RE = re.compile(r"^[0-9]{4}-(0[1-9]|1[0-2])$")


class StoragePartitionCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    table_name: str = Field(min_length=2, max_length=63)
    partition_month: str = Field(min_length=7, max_length=7)
    shard_count: int = Field(default=16, ge=2, le=256)
    object_store_bucket: str = Field(min_length=3, max_length=63)
    retention_days: int = Field(default=90, ge=7, le=3650)
    observed_p95_read_ms: float = Field(default=40.0, gt=0.0, le=60_000.0)

    @field_validator("table_name")
    @classmethod
    def _validate_table_name(cls, v: str) -> str:
        if not _IDENT_RE.fullmatch(v):
            raise ValueError("table_name must be lowercase snake_case SQL identifier")
        return v

    @field_validator("partition_month")
    @classmethod
    def _validate_month(cls, v: str) -> str:
        if not _MONTH_RE.fullmatch(v) or not 1 <= int(v[:4]) <= 9998:
            raise ValueError("partition_month must match YYYY-MM")
        return v

    @field_validator("object_store_bucket")
    @classmethod
    def validate_bucket(cls, value):
        if (
            not re.fullmatch(r"[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]", value)
            or ".." in value
        ):
            raise ValueError("Use a plain S3 bucket name, not a URL or prefix.")
        try:
            ipaddress.ip_address(value)
        except ValueError:
            return value
        raise ValueError("IP addresses are not bucket names.")


class StoragePartitionUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["active", "backed_up", "degraded", "archived"]
    backup_note: str | None = Field(default=None, max_length=512)
