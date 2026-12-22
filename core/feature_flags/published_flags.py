"""Durable internal flag registry and consistent read-through evaluation."""

from __future__ import annotations

import hashlib
import hmac
import json
from typing import Callable

from sqlalchemy import Boolean, Column, Integer, MetaData, String, Table, Text, select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from core.auth.r17_auth_guard import AuthenticatedPrincipal
from core.feature_flags.r16_feature_flags_controlled_rollout_sdk_adapter import (
    BUCKET_VERSION,
    FeatureFlagRolloutAdapter,
)
from core.feature_flags.r16_feature_flags_controlled_rollout_sdk_schema import (
    FeatureFlagCreateRequest,
)
from core.r17_platform.db import ConflictError, R17Batch1Database
from core.r17_platform.resilience import canonical_json

metadata = MetaData()
heads = Table(
    "r17_f25_published_flags",
    metadata,
    Column("tenant_id", String(128), primary_key=True),
    Column("flag_key", String(128), primary_key=True),
    Column("version", Integer, nullable=False),
)
revisions = Table(
    "r17_f25_flag_revisions",
    metadata,
    Column("tenant_id", String(128), primary_key=True),
    Column("flag_key", String(128), primary_key=True),
    Column("version", Integer, primary_key=True),
    Column("publisher", String(128), nullable=False),
    Column("rollout_percent", Integer, nullable=False),
    Column("kill_switch", Boolean, nullable=False),
    Column("variants_json", Text, nullable=False),
    Column("bucket_version", String(64), nullable=False),
    Column("digest", String(64), nullable=False),
)


class PublishedFlagRegistry:
    """Internal worker/client boundary: authenticate before supplying principal.

    Authorization is a mandatory trusted per-action policy callback. Decisions
    select feature behavior only, and never authorize resource access.
    Each evaluation reads the current committed policy; no stale local cache.
    """

    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        authorize: Callable[[AuthenticatedPrincipal, str, str], bool],
    ):
        if not isinstance(signing_secret, bytes) or len(signing_secret) < 32:
            raise ValueError("Flag signing key must be configured")
        self.engine = db.engine
        self.key = signing_secret
        self.authorize = authorize
        self.adapter = FeatureFlagRolloutAdapter(signing_secret=signing_secret)
        metadata.create_all(self.engine)

    def _allowed(self, principal, flag_key, action):
        if (
            not all(
                isinstance(v, str)
                and 1 <= len(v) <= 128
                and all(c.isprintable() for c in v)
                and v.strip() == v
                for v in (principal.tenant_id, principal.actor_id, flag_key)
            )
            or len(flag_key) < 2
        ):
            raise ValueError("Invalid flag scope")
        if self.authorize(principal, flag_key, action) is not True:
            raise PermissionError("Flag access denied")

    def _digest(self, row):
        material = {
            k: row[k]
            for k in (
                "tenant_id",
                "flag_key",
                "version",
                "publisher",
                "rollout_percent",
                "kill_switch",
                "variants_json",
                "bucket_version",
            )
        }
        return hmac.new(
            self.key,
            canonical_json(["R17-F25-publication-v1", material]).encode(),
            hashlib.sha256,
        ).hexdigest()

    def publish(
        self,
        principal,
        flag_key,
        *,
        expected_version,
        rollout_percent,
        kill_switch,
        variants,
    ):
        self._allowed(principal, flag_key, "publish")
        if (
            type(expected_version) is not int
            or not 0 <= expected_version < 2**31 - 1
            or type(rollout_percent) is not int
            or type(kill_switch) is not bool
        ):
            raise ValueError("Invalid publication version or policy")
        request = FeatureFlagCreateRequest(
            flag_key=flag_key,
            subject_key=principal.actor_id,
            rollout_percent=rollout_percent,
            kill_switch=kill_switch,
            variants=variants,
        )
        scope = (heads.c.tenant_id == principal.tenant_id) & (
            heads.c.flag_key == flag_key
        )
        version = expected_version + 1
        row = dict(
            tenant_id=principal.tenant_id,
            flag_key=flag_key,
            version=version,
            publisher=principal.actor_id,
            rollout_percent=request.rollout_percent,
            kill_switch=request.kill_switch,
            variants_json=canonical_json(request.variants),
            bucket_version=BUCKET_VERSION,
        )
        row["digest"] = self._digest(row)
        self._allowed(principal, flag_key, "publish")
        try:
            with self.engine.begin() as connection:
                if expected_version == 0:
                    connection.execute(
                        heads.insert().values(
                            tenant_id=principal.tenant_id,
                            flag_key=flag_key,
                            version=version,
                        )
                    )
                else:
                    result = connection.execute(
                        heads.update()
                        .where(scope, heads.c.version == expected_version)
                        .values(version=version)
                    )
                    if result.rowcount != 1:
                        raise ConflictError(
                            "OWN12_VERSION_CONFLICT", "Flag publication changed."
                        )
                connection.execute(revisions.insert().values(**row))
        except IntegrityError as exc:
            raise ConflictError(
                "OWN12_VERSION_CONFLICT", "Flag publication changed."
            ) from exc
        return version

    def evaluate(self, principal, flag_key):
        self._allowed(principal, flag_key, "evaluate")
        safe = {
            "enabled": False,
            "assigned_variant": None,
            "policy_version": None,
            "reason": "unavailable_or_invalid",
            "entitlement_authority": False,
        }
        try:
            with self.engine.connect() as connection:
                row = (
                    connection.execute(
                        select(revisions)
                        .join(
                            heads,
                            (heads.c.tenant_id == revisions.c.tenant_id)
                            & (heads.c.flag_key == revisions.c.flag_key)
                            & (heads.c.version == revisions.c.version),
                        )
                        .where(
                            heads.c.tenant_id == principal.tenant_id,
                            heads.c.flag_key == flag_key,
                        )
                    )
                    .mappings()
                    .first()
                )
            if (
                row is None
                or row["bucket_version"] != BUCKET_VERSION
                or not hmac.compare_digest(row["digest"], self._digest(row))
            ):
                return safe
            request = FeatureFlagCreateRequest(
                flag_key=flag_key,
                subject_key=principal.actor_id,
                rollout_percent=row["rollout_percent"],
                kill_switch=row["kill_switch"],
                variants=json.loads(row["variants_json"]),
            )
            result, degraded, _ = self.adapter.evaluate_flag(
                tenant_id=principal.tenant_id, req=request
            )
            if degraded:
                return safe
        except (SQLAlchemyError, ValueError, TypeError, KeyError):
            return safe
        self._allowed(principal, flag_key, "evaluate")
        return dict(
            enabled=result["enabled"],
            assigned_variant=result["assigned_variant"],
            policy_version=row["version"],
            reason="killed" if request.kill_switch else "published_policy",
            entitlement_authority=False,
        )
