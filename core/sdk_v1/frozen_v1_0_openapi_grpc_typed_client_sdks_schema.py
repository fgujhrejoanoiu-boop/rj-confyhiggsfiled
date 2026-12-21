"""Pydantic schemas for R17-F16 Frozen v1.0 OpenAPI/gRPC & Typed Client SDKs."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


class SDKEndpointSpec(BaseModel):
    model_config = ConfigDict(extra="forbid")

    path: str = Field(min_length=1, max_length=256)
    method: Literal["GET", "POST", "PUT", "PATCH", "DELETE"]
    request_schema: str = Field(min_length=1, max_length=128)
    response_schema: str = Field(min_length=1, max_length=128)


class SDKv1CreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    api_version: str = Field(default="1.0.0", min_length=3, max_length=32)
    target_languages: list[Literal["python", "typescript", "go", "rust"]] = Field(
        min_length=1, max_length=4
    )
    endpoints: list[SDKEndpointSpec] = Field(min_length=1, max_length=128)
    freeze_contract: bool = True

    @model_validator(mode="after")
    def _validate_unique_operations(self) -> SDKv1CreateRequest:
        seen: set[tuple[str, str]] = set()
        for endpoint in self.endpoints:
            operation = (endpoint.path, endpoint.method)
            if operation in seen:
                raise ValueError(
                    f"Duplicate HTTP operation: {endpoint.method} {endpoint.path}"
                )
            seen.add(operation)
        return self


class SDKv1UpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["frozen", "draft", "deprecated", "archived"]
    release_note: str | None = Field(default=None, max_length=512)
