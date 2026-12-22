"""R17-F07 Simplified Parameter Form-Mode Apps production service."""

from __future__ import annotations

from typing import Any, Callable

from core.r17_platform.db import (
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
from core.simplified.simplified_parameter_form_mode_apps_adapter import (
    SimplifiedFormAppAdapter,
)
from core.simplified.simplified_parameter_form_mode_apps_schema import (
    SimplifiedFormAppCreateRequest,
    SimplifiedFormAppUpdateRequest,
)

EVENT_TYPE_F07 = "com.atelier.r17.simplified_parameter_form_mode_apps.v1"


class SimplifiedParameterFormAppsService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, "R17-F07", "fapp")
        self.adapter = SimplifiedFormAppAdapter(
            pool_fn=pool_fn, circuit_breaker=TenantCircuitBreaker()
        )
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer(maxlen=1000)

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        return {
            "id": rec.id,
            "feature_id": "R17-F07",
            "tenant_id": rec.tenant_id,
            "idempotency_key": rec.idempotency_key,
            "status": rec.status,
            "version": rec.version,
            "audit_checksum": rec.audit_checksum,
            "payload": rec.payload,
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
        req = SimplifiedFormAppCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        # Reserve the canonical local form before invoking any delivery callback.
        compiled = self.adapter._build_schema_offline(req)
        compiled["delivery_state"] = (
            "reserved" if self.adapter._pool_fn is not None else "not_configured"
        )
        compiled["webhook_delivery_verified"] = False
        compiled["degraded_fallback_used"] = False

        rec, is_replay = self.repo.create_idempotent(
            tenant_id=tenant_id,
            actor_id=actor_id,
            idempotency_key=idempotency_key,
            request_fingerprint=fingerprint,
            status="published",
            payload=compiled,
            event_type=EVENT_TYPE_F07,
            usage_units=max(1, len(req.fields)),
            usage_unit_kind="form_app_fields",
        )
        if not is_replay:
            if self.adapter._pool_fn is not None:
                result, degraded, error = self.adapter.compile_form_app(
                    tenant_id=tenant_id, req=req
                )
                metadata = {k: v for k, v in result.items() if k not in compiled}
                rec = self.repo.update_optimistic(
                    tenant_id=tenant_id,
                    actor_id=actor_id,
                    resource_id=rec.id,
                    expected_version=rec.version,
                    new_status=rec.status,
                    payload_updates={
                        "delivery_state": "fallback"
                        if degraded
                        else "callback_returned",
                        "degraded_fallback_used": degraded,
                        "fallback_envelope": error,
                        "delivery_metadata": metadata,
                    },
                    event_type=EVENT_TYPE_F07,
                )
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F07,
                    source="/api/v2/rj_confyhiggsfiled/simplified-parameter-form-mode-apps",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "field_count": compiled["field_count"],
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Form app '{resource_id}' not found.")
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
        req = SimplifiedFormAppUpdateRequest.model_validate(raw_payload)
        updates: dict[str, Any] = {}
        if req.notes is not None:
            updates["notes"] = req.notes
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=req.status,
            payload_updates=updates,
            event_type=EVENT_TYPE_F07,
        )
        return self._serialize(rec)

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        rec = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=EVENT_TYPE_F07,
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
            raise NotFoundError(f"Form app '{resource_id}' not found.")
        chain = self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )
        schema = rec.payload.get("form_schema")
        schema_valid = isinstance(schema, dict) and (
            sha256_hex(canonical_json(schema)) == rec.payload.get("form_schema_digest")
        )
        return {
            **chain,
            "id": rec.id,
            "feature_id": "R17-F07",
            "status": rec.status,
            "form_schema_digest": rec.payload.get("form_schema_digest"),
            "schema_digest_valid": schema_valid,
            "valid": bool(chain.get("valid") and schema_valid),
            "webhook_delivery_verified": False,
        }

    def healthz(self, *, tenant_id: str = "system") -> dict[str, Any]:
        return {
            "feature_id": "R17-F07",
            "owner": "OWN-12",
            "circuit_state": self.adapter.circuit_breaker.state(tenant_id),
            "recent_events": len(self.observability.recent(1000)),
        }
