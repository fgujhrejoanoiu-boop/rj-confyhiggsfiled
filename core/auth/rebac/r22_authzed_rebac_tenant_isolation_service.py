"""SQLAlchemy-backed service for R17-F09 (R22 Authzed ReBAC & Tenant Isolation)."""

from __future__ import annotations

from typing import Any, Callable

from core.auth.rebac.r22_authzed_rebac_tenant_isolation_adapter import (
    ReBACTenantIsolationAdapter,
)
from core.auth.rebac.r22_authzed_rebac_tenant_isolation_schema import (
    ReBACCheckCreateRequest,
    ReBACCheckUpdateRequest,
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
    TenantTokenBucketLimiter,
    canonical_json,
    sha256_hex,
)

FEATURE_ID = "R17-F09"
OWNERSHIP_CODE = "OWN-19"
CONTRACT_VERSION = "contracts.auth.rebac.grpc.v1"
CLOUDEVENT_TYPE = "com.atelier.r17.r22_authzed_rebac_tenant_isolation.v1"
CLOUDEVENT_SOURCE = "/core/auth/rebac/r22_authzed_rebac_tenant_isolation"


class ReBACTenantIsolationService:
    """Persistent ReBAC & Tenant Isolation service with idempotency, locking, and CloudEvents."""

    def __init__(
        self,
        db: R17Batch1Database,
        pool_fn: Callable[[str, ReBACCheckCreateRequest], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.db = db
        self.repo = R17FeatureRepository(db, FEATURE_ID, "rebac")
        self.adapter = ReBACTenantIsolationAdapter(pool_fn=pool_fn)
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer()

    def _emit_event(
        self,
        *,
        subject: str,
        data: dict[str, Any],
    ) -> dict[str, Any]:
        envelope = CloudEventEnvelope.build(
            event_type=CLOUDEVENT_TYPE,
            source=CLOUDEVENT_SOURCE,
            subject=subject,
            data=data,
        )
        return self.observability.record(envelope)

    def _serialize_record(
        self,
        record: StoredRecord,
        *,
        idempotent_replay: bool | None = None,
        degraded_fallback_used: bool | None = None,
        error_envelope: dict[str, Any] | None = None,
        cloudevent: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        resolved_degraded = (
            bool(record.payload.get("degraded_fallback_used", False))
            if degraded_fallback_used is None
            else degraded_fallback_used
        )
        resolved_error = (
            record.payload.get("error_envelope")
            if error_envelope is None
            else error_envelope
        )
        response: dict[str, Any] = {
            "id": record.id,
            "feature_id": FEATURE_ID,
            "ownership_code": OWNERSHIP_CODE,
            "schema_version": CONTRACT_VERSION,
            "tenant_id": record.tenant_id,
            "idempotency_key": record.idempotency_key,
            "status": record.status,
            "version": record.version,
            "payload": record.payload,
            "audit_checksum": record.audit_checksum,
            "deleted_at": record.deleted_at,
            "created_at": record.created_at,
            "updated_at": record.updated_at,
            "degraded_fallback_used": resolved_degraded,
        }
        if idempotent_replay is not None:
            response["idempotent_replay"] = idempotent_replay
        if resolved_error is not None:
            response["error_envelope"] = resolved_error
        if cloudevent is not None:
            response["cloudevent"] = cloudevent
        return response

    def create_or_replay(
        self,
        tenant_id: str,
        actor_id: str,
        idempotency_key: str,
        raw_payload: dict[str, Any],
    ) -> tuple[dict[str, Any], bool]:
        """Validate, evaluate fail-closed ReBAC tuples, and persist idempotently."""
        self.limiter.consume(tenant_id)
        request = ReBACCheckCreateRequest.model_validate(raw_payload)
        canonical_request = request.model_dump(mode="json")
        request_fingerprint = sha256_hex(canonical_json(canonical_request))

        evaluation, degraded_fallback_used, error_envelope = self.adapter.evaluate(
            tenant_id=tenant_id,
            request=request,
        )
        stored_payload: dict[str, Any] = {
            **canonical_request,
            "evaluation": evaluation,
            "outbox_checksum": evaluation["outbox_checksum"],
            "degraded_fallback_used": degraded_fallback_used,
            "error_envelope": error_envelope,
        }

        record, is_replay = self.repo.create_idempotent(
            tenant_id=tenant_id,
            actor_id=actor_id,
            idempotency_key=idempotency_key,
            request_fingerprint=request_fingerprint,
            status=evaluation["decision"],
            payload=stored_payload,
            event_type=CLOUDEVENT_TYPE,
            usage_units=1,
            usage_unit_kind="rebac_check",
        )

        effective_degraded = (
            bool(record.payload.get("degraded_fallback_used", False))
            if is_replay
            else degraded_fallback_used
        )
        effective_error = (
            record.payload.get("error_envelope") if is_replay else error_envelope
        )

        event = self._emit_event(
            subject=record.id,
            data={
                "feature_id": FEATURE_ID,
                "ownership_code": OWNERSHIP_CODE,
                "tenant_id": tenant_id,
                "actor_id": actor_id,
                "action": "replay" if is_replay else "create",
                "status": record.status,
                "version": record.version,
                "audit_checksum": record.audit_checksum,
                "outbox_checksum": record.payload.get("outbox_checksum"),
                "idempotent_replay": is_replay,
                "degraded_fallback_used": effective_degraded,
            },
        )
        return (
            self._serialize_record(
                record,
                idempotent_replay=is_replay,
                degraded_fallback_used=effective_degraded,
                error_envelope=effective_error,
                cloudevent=event,
            ),
            is_replay,
        )

    def get(self, tenant_id: str, resource_id: str) -> dict[str, Any]:
        """Fetch a single tenant-scoped ReBAC check record."""
        self.limiter.consume(tenant_id)
        record = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if record is None:
            raise NotFoundError(f"{FEATURE_ID} resource '{resource_id}' not found.")
        return self._serialize_record(record)

    def list_items(
        self,
        tenant_id: str,
        limit: int = 50,
        offset: int = 0,
    ) -> list[dict[str, Any]]:
        """List active ReBAC check records for a tenant."""
        self.limiter.consume(tenant_id)
        records = self.repo.list_for_tenant(
            tenant_id=tenant_id,
            limit=limit,
            offset=offset,
        )
        return [self._serialize_record(record) for record in records]

    def update_optimistic(
        self,
        tenant_id: str,
        actor_id: str,
        resource_id: str,
        raw_payload: dict[str, Any],
    ) -> dict[str, Any]:
        """Apply an optimistic-locked status/resolution update to a ReBAC record."""
        self.limiter.consume(tenant_id)
        request = ReBACCheckUpdateRequest.model_validate(raw_payload)
        if request.status == "allowed":
            current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
            if current is None:
                raise NotFoundError()
            raise ConflictError(
                "OWN12_PROVIDER_DECISION_REQUIRED",
                "An authorization provider check is required; status edits cannot grant access.",
            )
        payload_updates: dict[str, Any] = {
            "status_override": request.status,
        }
        if request.resolution_note is not None:
            payload_updates["resolution_note"] = request.resolution_note

        record = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=request.expected_version,
            new_status=request.status,
            payload_updates=payload_updates,
            event_type=CLOUDEVENT_TYPE,
        )
        event = self._emit_event(
            subject=record.id,
            data={
                "feature_id": FEATURE_ID,
                "ownership_code": OWNERSHIP_CODE,
                "tenant_id": tenant_id,
                "actor_id": actor_id,
                "action": "update",
                "status": record.status,
                "version": record.version,
                "audit_checksum": record.audit_checksum,
            },
        )
        return self._serialize_record(record, cloudevent=event)

    def delete(
        self,
        tenant_id: str,
        actor_id: str,
        resource_id: str,
    ) -> dict[str, Any]:
        """Soft-delete a ReBAC record while preserving its immutable usage ledger."""
        self.limiter.consume(tenant_id)
        record = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=CLOUDEVENT_TYPE,
        )
        event = self._emit_event(
            subject=record.id,
            data={
                "feature_id": FEATURE_ID,
                "ownership_code": OWNERSHIP_CODE,
                "tenant_id": tenant_id,
                "actor_id": actor_id,
                "action": "delete",
                "status": record.status,
                "version": record.version,
                "audit_checksum": record.audit_checksum,
            },
        )
        return self._serialize_record(record, cloudevent=event)

    def verify(self, tenant_id: str, resource_id: str) -> dict[str, Any]:
        """Verify the chained SHA-256 audit log and return usage totals for a record."""
        self.limiter.consume(tenant_id)
        chain_result = self.repo.verify_audit_chain(
            tenant_id=tenant_id,
            resource_id=resource_id,
        )
        checkpoints = self.repo.list_checkpoints(
            tenant_id=tenant_id,
            resource_id=resource_id,
        )
        usage_total = self.repo.get_tenant_usage_total(tenant_id=tenant_id)
        return {
            "feature_id": FEATURE_ID,
            "ownership_code": OWNERSHIP_CODE,
            "tenant_id": tenant_id,
            "resource_id": resource_id,
            "valid": chain_result["valid"],
            "checkpoints": chain_result["checkpoints"],
            "head_checksum": chain_result.get("head_checksum"),
            "reason": chain_result.get("reason"),
            "checkpoint_history": checkpoints,
            "tenant_usage_total": usage_total,
        }

    def healthz(self, tenant_id: str = "system") -> dict[str, Any]:
        """Report per-tenant circuit breaker state, observability count, and usage total."""
        circuit_state = self.adapter.circuit_state(tenant_id)
        usage_total = self.repo.get_tenant_usage_total(tenant_id=tenant_id)
        return {
            "status": "ok" if circuit_state != "open" else "degraded",
            "feature_id": FEATURE_ID,
            "ownership_code": OWNERSHIP_CODE,
            "schema_version": CONTRACT_VERSION,
            "tenant_id": tenant_id,
            "circuit_state": circuit_state,
            "recent_events": len(self.observability.recent(limit=50)),
            "tenant_usage_total": usage_total,
        }
