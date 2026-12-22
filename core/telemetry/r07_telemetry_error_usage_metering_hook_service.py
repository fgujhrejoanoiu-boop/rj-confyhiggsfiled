"""R17-F11 R07 Telemetry, Error & Usage Metering Hook production service."""

from __future__ import annotations

from typing import Any, Callable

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
from core.telemetry.r07_telemetry_error_usage_metering_hook_adapter import (
    TelemetryMeteringHookAdapter,
)
from core.telemetry.r07_telemetry_error_usage_metering_hook_schema import (
    TelemetryMeteringCreateRequest,
    TelemetryMeteringUpdateRequest,
)

EVENT_TYPE_F11 = "com.atelier.r17.r07_telemetry_error_usage_metering_hook.v1"


class TelemetryMeteringHookService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, "R17-F11", "tel")
        self.adapter = TelemetryMeteringHookAdapter(
            signing_secret=signing_secret,
            pool_fn=pool_fn,
            circuit_breaker=TenantCircuitBreaker(),
        )
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer(maxlen=1000)

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        payload = dict(rec.payload)
        payload["measurements_verified"] = False
        payload["collector_delivery_verified"] = False
        signed_window = self._verify_window(rec)
        if not signed_window:
            payload["collector_ack"] = None
            payload["collector_state"] = "legacy_or_unverified"
        return {
            "id": rec.id,
            "feature_id": "R17-F11",
            "signed_window_valid": signed_window,
            "tenant_id": rec.tenant_id,
            "idempotency_key": rec.idempotency_key,
            "status": rec.status,
            "version": rec.version,
            "audit_checksum": rec.audit_checksum,
            "payload": payload,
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
        req = TelemetryMeteringCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        evaluated, degraded, fallback_err = self.adapter.evaluate_window(
            tenant_id=tenant_id,
            req=req,
            idempotency_key=idempotency_key,
            invoke_pool=False,
        )
        evaluated["collector_state"] = (
            "reserved" if self.adapter.pool_fn else "not_configured"
        )
        evaluated["collector_delivery_verified"] = False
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
            event_type=EVENT_TYPE_F11,
            usage_units=max(1, len(req.spans)),
            usage_unit_kind="telemetry_spans",
        )
        if not is_replay:
            if self.adapter.pool_fn is not None:
                result, degraded, error = self.adapter.evaluate_window(
                    tenant_id=tenant_id, req=req, idempotency_key=idempotency_key
                )
                if error is not None:
                    error = {
                        **error,
                        "message": "Collector unavailable; local window retained.",
                    }
                rec = self.repo.update_optimistic(
                    tenant_id=tenant_id,
                    actor_id=actor_id,
                    resource_id=rec.id,
                    expected_version=rec.version,
                    new_status=rec.status,
                    payload_updates={
                        "export_mode": result["export_mode"],
                        "collector_ack": result.get("collector_ack"),
                        "collector_state": "unconfirmed"
                        if degraded
                        else "callback_acknowledged",
                        "degraded_fallback_used": degraded,
                        "fallback_envelope": error,
                    },
                    event_type=EVENT_TYPE_F11,
                )
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F11,
                    source="/api/v2/rj_confyhiggsfiled/r07-telemetry-error-usage-metering-hook",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "slo_burn_rate": evaluated["slo_burn_rate"],
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Telemetry window '{resource_id}' not found.")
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
        req = TelemetryMeteringUpdateRequest.model_validate(raw_payload)
        current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if current is None:
            raise NotFoundError()
        if req.status in {"healthy", "slo_breach"} and (
            not self._verify_window(current)
            or req.status != current.payload.get("status")
        ):
            raise ConflictError(
                "F11_METERING_STATUS_CONFLICT",
                "Status cannot override the signed window calculation.",
            )
        updates: dict[str, Any] = {}
        if req.operator_note is not None:
            updates["operator_note"] = req.operator_note
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=req.status,
            payload_updates=updates,
            event_type=EVENT_TYPE_F11,
        )
        return self._serialize(rec)

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        rec = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=EVENT_TYPE_F11,
        )
        return {
            "id": rec.id,
            "status": rec.status,
            "deleted_at": rec.deleted_at,
            "audit_checksum": rec.audit_checksum,
        }

    def _verify_window(self, rec: StoredRecord) -> bool:
        return self.adapter.verify_window(
            tenant_id=rec.tenant_id,
            idempotency_key=rec.idempotency_key,
            fingerprint=rec.request_fingerprint,
            payload=rec.payload,
        )

    def verify(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Telemetry window '{resource_id}' not found.")
        chain = self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )
        signed = self._verify_window(rec)
        return {
            **chain,
            "id": rec.id,
            "feature_id": "R17-F11",
            "status": rec.status,
            "telemetry_digest": rec.payload.get("telemetry_digest"),
            "signed_window_valid": signed,
            "valid": bool(chain.get("valid") and signed),
            "measurements_verified": False,
            "collector_delivery_verified": False,
        }

    def healthz(self, *, tenant_id: str = "system") -> dict[str, Any]:
        return {
            "feature_id": "R17-F11",
            "owner": "OWN-14",
            "circuit_state": self.adapter.circuit_breaker.state(tenant_id),
            "recent_events": len(self.observability.recent(1000)),
        }
