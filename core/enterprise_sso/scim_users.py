"""Internal SCIM user projection with durable tenant-scoped lifecycle."""

from __future__ import annotations

import secrets
from typing import Callable

from sqlalchemy import (
    Boolean,
    Column,
    Integer,
    MetaData,
    String,
    Table,
    UniqueConstraint,
    select,
)
from sqlalchemy.exc import IntegrityError
from pydantic import BaseModel, ConfigDict, Field, field_validator

from core.auth.r17_auth_guard import AuthenticatedPrincipal
from core.r17_platform.db import ConflictError, NotFoundError, R17Batch1Database

USER_SCHEMA = "urn:ietf:params:scim:schemas:core:2.0:User"
PATCH_SCHEMA = "urn:ietf:params:scim:api:messages:2.0:PatchOp"
metadata = MetaData()
users = Table(
    "r17_f27_scim_users",
    metadata,
    Column("tenant_id", String(128), primary_key=True),
    Column("id", String(64), primary_key=True),
    Column("external_id", String(128), nullable=False),
    Column("user_name", String(256), nullable=False),
    Column("user_name_fold", String(512), nullable=False),
    Column("active", Boolean, nullable=False),
    Column("version", Integer, nullable=False),
    UniqueConstraint("tenant_id", "external_id", name="uq_f27_scim_external"),
    UniqueConstraint("tenant_id", "user_name_fold", name="uq_f27_scim_user_name"),
)
events = Table(
    "r17_f27_scim_user_events",
    metadata,
    Column("tenant_id", String(128), primary_key=True),
    Column("user_id", String(64), primary_key=True),
    Column("version", Integer, primary_key=True),
    Column("actor_id", String(128), nullable=False),
    Column("active", Boolean, nullable=False),
)


class ScimUserCreate(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    schemas: list[str] = Field(min_length=1, max_length=1)
    externalId: str = Field(min_length=1, max_length=128)
    userName: str = Field(min_length=1, max_length=256)
    active: bool = True

    @field_validator("schemas")
    @classmethod
    def schema(cls, value):
        if value != [USER_SCHEMA]:
            raise ValueError("Unsupported SCIM schema")
        return value

    @field_validator("externalId", "userName")
    @classmethod
    def text(cls, value):
        if (
            not all(c.isprintable() for c in value)
            or value.strip() != value
            or len(value.casefold()) > 512
        ):
            raise ValueError("Invalid SCIM identifier")
        return value


class ScimUserDirectory:
    """Provision local projection only; no R22 roles, session or IdP mutation."""

    def __init__(
        self,
        db: R17Batch1Database,
        *,
        authorize: Callable[[AuthenticatedPrincipal, str, str], bool],
    ):
        self.engine = db.engine
        self.authorize = authorize
        metadata.create_all(self.engine)

    def _allowed(self, p, action, resource):
        if self.authorize(p, action, resource) is not True:
            raise PermissionError("SCIM lifecycle denied")

    def _scope(self, p, user_id):
        return (users.c.tenant_id == p.tenant_id) & (users.c.id == user_id)

    @staticmethod
    def _project(row):
        return {
            "schemas": [USER_SCHEMA],
            "id": row["id"],
            "externalId": row["external_id"],
            "userName": row["user_name"],
            "active": row["active"],
            "meta": {"resourceType": "User", "version": f'W/"{row["version"]}"'},
        }

    def create(self, p, raw):
        req = ScimUserCreate.model_validate(raw)
        self._allowed(p, "create", req.externalId)
        row = dict(
            tenant_id=p.tenant_id,
            id=secrets.token_hex(16),
            external_id=req.externalId,
            user_name=req.userName,
            user_name_fold=req.userName.casefold(),
            active=req.active,
            version=1,
        )
        try:
            with self.engine.begin() as conn:
                conn.execute(users.insert().values(**row))
                conn.execute(
                    events.insert().values(
                        tenant_id=p.tenant_id,
                        user_id=row["id"],
                        version=1,
                        actor_id=p.actor_id,
                        active=req.active,
                    )
                )
        except IntegrityError as exc:
            raise ConflictError(
                "uniqueness", "SCIM externalId or userName already exists"
            ) from exc
        return self._project(row)

    def read(self, p, user_id):
        self._allowed(p, "read", user_id)
        with self.engine.connect() as conn:
            row = (
                conn.execute(select(users).where(self._scope(p, user_id)))
                .mappings()
                .first()
            )
        if row is None:
            raise NotFoundError("SCIM user not found")
        return self._project(row)

    def set_active(self, p, user_id, *, expected_version, active):
        self._allowed(p, "set_active", user_id)
        if (
            type(expected_version) is not int
            or not 1 <= expected_version < 2**31 - 1
            or type(active) is not bool
        ):
            raise ValueError("Invalid SCIM version or active flag")
        scope = self._scope(p, user_id)
        with self.engine.begin() as conn:
            row = conn.execute(select(users).where(scope)).mappings().first()
            if row is None:
                raise NotFoundError("SCIM user not found")
            if row["version"] != expected_version:
                raise ConflictError("version", "SCIM user changed")
            if row["active"] == active:
                return self._project(row)
            version = expected_version + 1
            result = conn.execute(
                users.update()
                .where(scope, users.c.version == expected_version)
                .values(active=active, version=version)
            )
            if result.rowcount != 1:
                raise ConflictError("version", "SCIM user changed")
            conn.execute(
                events.insert().values(
                    tenant_id=p.tenant_id,
                    user_id=user_id,
                    version=version,
                    actor_id=p.actor_id,
                    active=active,
                )
            )
        return self._project(dict(row, active=active, version=version))
