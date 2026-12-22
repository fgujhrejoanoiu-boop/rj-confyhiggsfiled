"""R17-F23 R37 Embedded Analytics & Executive Dashboards production service."""

from __future__ import annotations

import hashlib
import hmac
from typing import Any, Callable

from core.analytics_bi.embed_rs256 import RS256EmbedIssuer
from core.auth.r17_auth_guard import AuthenticatedPrincipal
from core.analytics_bi.r37_embedded_analytics_executive_dashboards_adapter import (
    EmbeddedAnalyticsAdapter,
)
from core.analytics_bi.r37_embedded_analytics_executive_dashboards_schema import (
    AnalyticsEmbedCreateRequest,
    AnalyticsEmbedUpdateRequest,
)
from core.r17_platform.db import (
    ConflictError,
    NotFoundError,
    R17Batch1Database,
    R17FeatureRepository,
    StoredRecord,
)
from core.r17_platform.resilience import (
    CloudEventEnvelope,
    ObservabilityRingBuffer,
    TenantCircuitBreaker,
    TenantTokenBucketLimiter,
    canonical_json,
    sha256_hex,
)

EVENT_TYPE_F23 = "com.atelier.r17.r37_embedded_analytics_executive_dashboards.v1"


class EmbeddedAnalyticsService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, "R17-F23", "biq")
        self.adapter = EmbeddedAnalyticsAdapter(
            signing_secret=signing_secret,
            pool_fn=pool_fn,
            circuit_breaker=TenantCircuitBreaker(),
        )
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer(maxlen=1000)

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        return {
            "id": rec.id,
            "feature_id": "R17-F23",
            "tenant_id": rec.tenant_id,
            "idempotency_key": rec.idempotency_key,
            "status": rec.status,
            "version": rec.version,
            "audit_checksum": rec.audit_checksum,
            "payload": {
                key: value
                for key, value in rec.payload.items()
                if key
                in {
                    "contract",
                    "owner",
                    "status",
                    "dashboard_id",
                    "schedule_cron",
                    "ttl_seconds",
                    "widget_ids",
                    "observed_p95_render_ms",
                    "render_sla_within_250ms",
                    "reported_render_within_250ms",
                    "embed_digest",
                    "embed_mode",
                    "degraded_fallback_used",
                    "schedule_note",
                }
            },
            "idempotent_replay": idempotent_replay,
            "created_at": rec.created_at,
            "updated_at": rec.updated_at,
        }

    def create_or_replay(
        self,
        *,
        tenant_id: str,
        actor_id: str,
        idempotency_key: str,
        raw_payload: dict[str, Any],
    ) -> tuple[dict[str, Any], bool]:
        self.limiter.consume(tenant_id)
        req = AnalyticsEmbedCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        evaluated, degraded, fallback_err = self.adapter.prepare_embed_dashboard(
            tenant_id=tenant_id, req=req
        )
        evaluated["degraded_fallback_used"] = degraded
        if degraded and fallback_err is not None:
            evaluated["fallback_envelope"] = fallback_err

        rec, is_replay = self.repo.create_idempotent(
            tenant_id=tenant_id,
            actor_id=actor_id,
            idempotency_key=idempotency_key,
            request_fingerprint=fingerprint,
            status=evaluated["status"],
            payload=evaluated,
            event_type=EVENT_TYPE_F23,
            usage_units=1,
            usage_unit_kind="embed_configuration_previews",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F23,
                    source="/api/v2/analytics-bi/embedded-dashboards",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "dashboard_id": req.dashboard_id,
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def issue_authorized_embed(
        self,
        *,
        principal: AuthenticatedPrincipal,
        resource_id: str,
        issuer: RS256EmbedIssuer,
        expected_version: int,
    ) -> str:
        """Internal-only issuance; never store or emit token in CRUD/SSE."""
        self.limiter.consume(principal.tenant_id)
        rec = self.repo.get_by_id(
            tenant_id=principal.tenant_id, resource_id=resource_id
        )
        if rec is None:
            raise NotFoundError("Dashboard not found.")
        if rec.status != "degraded" or rec.version != expected_version:
            raise PermissionError("Configuration is paused, archived, or stale")
        material = {
            "contract": "contracts.bi.embed.jwt.v1",
            "tenant_id": principal.tenant_id,
            "dashboard_id": rec.payload["dashboard_id"],
            "schedule_cron": rec.payload["schedule_cron"],
            "ttl_seconds": rec.payload["ttl_seconds"],
            "widget_ids": rec.payload["widget_ids"],
        }
        expected = hmac.new(
            self.adapter.signing_secret,
            canonical_json(material).encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()
        digest = rec.payload.get("embed_digest")
        if (
            not isinstance(digest, str)
            or not digest.isascii()
            or not hmac.compare_digest(digest, expected)
        ):
            raise PermissionError("Configuration integrity check failed")
        # Current authoritative external resource policy is enforced by issuer.
        return issuer.issue(
            principal,
            dashboard_id=rec.payload["dashboard_id"],
            widget_ids=tuple(rec.payload["widget_ids"]),
            ttl_seconds=min(300, rec.payload["ttl_seconds"]),
        )

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Embedded dashboard '{resource_id}' not found.")
        return self._serialize(rec)

    def list_items(
        self, *, tenant_id: str, limit: int = 50, offset: int = 0
    ) -> list[dict[str, Any]]:
        return [
            self._serialize(r)
            for r in self.repo.list_for_tenant(
                tenant_id=tenant_id, limit=limit, offset=offset
            )
        ]

    def update_optimistic(
        self,
        *,
        tenant_id: str,
        actor_id: str,
        resource_id: str,
        raw_payload: dict[str, Any],
    ) -> dict[str, Any]:
        self.limiter.consume(tenant_id)
        req = AnalyticsEmbedUpdateRequest.model_validate(raw_payload)
        current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if current is None:
            raise NotFoundError("Record not found.")
        if current.version != req.expected_version:
            raise ConflictError("OWN12_VERSION_CONFLICT", "Record changed.")
        if current.status == "archived" and req.status != "archived":
            raise ConflictError(
                "OWN12_TERMINAL_STATUS", "Archived record cannot be reopened."
            )
        updates: dict[str, Any] = {}
        if req.schedule_note is not None:
            updates["schedule_note"] = req.schedule_note
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=req.status,
            payload_updates=updates,
            event_type=EVENT_TYPE_F23,
        )
        return self._serialize(rec)

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        rec = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=EVENT_TYPE_F23,
        )
        return {
            "id": rec.id,
            "status": rec.status,
            "deleted_at": rec.deleted_at,
            "audit_checksum": rec.audit_checksum,
        }

    def verify(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Embedded dashboard '{resource_id}' not found.")
        return {
            "id": rec.id,
            "feature_id": "R17-F23",
            "status": rec.status,
            "embed_digest": rec.payload.get("embed_digest"),
            **self.repo.verify_audit_chain(
                tenant_id=tenant_id, resource_id=resource_id
            ),
        }

    def healthz(self, *, tenant_id: str = "system") -> dict[str, Any]:
        return {
            "feature_id": "R17-F23",
            "owner": "OWN-15",
            "circuit_state": self.adapter.circuit_breaker.state(tenant_id),
            "recent_events": len(self.observability.recent(1000)),
        }
