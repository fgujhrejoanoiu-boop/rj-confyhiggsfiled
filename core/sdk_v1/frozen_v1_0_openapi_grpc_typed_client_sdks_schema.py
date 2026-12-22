"""Pydantic schemas for R17-F16 Frozen v1.0 OpenAPI/gRPC & Typed Client SDKs."""

from __future__ import annotations

import re
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class SDKEndpointSpec(BaseModel):
    model_config = ConfigDict(extra="forbid")

    path: str = Field(min_length=1, max_length=256)
    method: Literal["GET", "POST", "PUT", "PATCH", "DELETE"]
    request_schema: str = Field(
        min_length=1, max_length=128, pattern=r"^[A-Z][A-Za-z0-9_]*$"
    )
    response_schema: str = Field(
        min_length=1, max_length=128, pattern=r"^[A-Z][A-Za-z0-9_]*$"
    )

    @field_validator("path")
    @classmethod
    def safe_path(cls, path):
        if not re.fullmatch(
            r"/(?:[A-Za-z0-9_.~-]+|\{[A-Za-z][A-Za-z0-9_]*\})(?:/(?:[A-Za-z0-9_.~-]+|\{[A-Za-z][A-Za-z0-9_]*\}))*",
            path,
        ):
            raise ValueError(
                "Use a rooted HTTP path with safe literal or named segments."
            )
        if any(part in {".", ".."} for part in path.split("/")):
            raise ValueError("Relative path segments are forbidden.")
        fields = re.findall(r"\{([^{}]+)\}", path)
        if len(fields) != len(set(fields)):
            raise ValueError("Duplicate path parameter.")
        return path


class SDKMessageField(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(max_length=64, pattern=r"^[a-z][a-z0-9]*$")
    number: int = Field(ge=1, le=536870911, strict=True)
    type: Literal["string", "bool", "int32", "double", "bytes"]

    @model_validator(mode="after")
    def safe_proto_field(self):
        if 19000 <= self.number <= 19999 or self.name in {
            "syntax",
            "package",
            "message",
            "service",
            "rpc",
            "returns",
            "option",
            "reserved",
            "repeated",
            "optional",
            "required",
            "oneof",
            "map",
            "enum",
            "import",
            "public",
            "weak",
            "extend",
            "extensions",
            "group",
            "stream",
            "string",
            "bool",
            "int32",
            "double",
            "bytes",
            "true",
            "false",
            "float",
            "int64",
            "uint32",
            "uint64",
            "sint32",
            "sint64",
            "fixed32",
            "fixed64",
            "sfixed32",
            "sfixed64",
            "to",
            "max",
            "inf",
            "nan",
        }:
            raise ValueError("Reserved protobuf field name or number.")
        return self


class SDKv1CreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    api_version: str = Field(
        default="1.0.0", max_length=32, pattern=r"^1\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$"
    )
    target_languages: list[Literal["python", "typescript", "go", "rust"]] = Field(
        min_length=1, max_length=4
    )
    endpoints: list[SDKEndpointSpec] = Field(min_length=1, max_length=128)
    freeze_contract: bool = True
    message_fields: dict[str, list[SDKMessageField]] = Field(
        default_factory=dict, max_length=256
    )

    @model_validator(mode="after")
    def _validate_unique_operations(self) -> SDKv1CreateRequest:
        seen: set[tuple[str, str]] = set()
        names = {
            name
            for ep in self.endpoints
            for name in (ep.request_schema, ep.response_schema)
        }
        if "AtelierR17V1" in names or set(self.message_fields) - names:
            raise ValueError(
                "Message definitions must name referenced non-service types."
            )
        for fields in self.message_fields.values():
            if (
                len(fields) > 128
                or len({f.name for f in fields}) != len(fields)
                or len({f.number for f in fields}) != len(fields)
            ):
                raise ValueError(
                    "Message field names and numbers must be unique and bounded."
                )
        templates = {}
        for endpoint in self.endpoints:
            template = re.sub(r"\{[^{}]+\}", "{}", endpoint.path)
            if template in templates and templates[template] != endpoint.path:
                raise ValueError("Ambiguous templated HTTP paths.")
            templates[template] = endpoint.path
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
