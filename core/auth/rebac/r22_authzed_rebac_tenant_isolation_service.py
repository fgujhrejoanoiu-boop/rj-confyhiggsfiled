"""SQLAlchemy-backed service for R17-F09 (R22 Authzed ReBAC & Tenant Isolation)."""

from __future__ import annotations

import hmac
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
    hmac_sha256_hex,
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
        *,
        signing_secret: bytes | None = None,
    ) -> None:
        self.db = db
        self._signing_secret = signing_secret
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

    def _decision_signature(
        self, *, tenant: str, key: str, fingerprint: str, evaluation: dict[str, Any]
    ) -> str | None:
        if self._signing_secret is None:
            return None
        return hmac_sha256_hex(
            self._signing_secret,
            canonical_json(
                {
                    "format": "r17-f09-history-v2",
                    "tenant": tenant,
                    "idempotency_key": key,
                    "request_fingerprint": fingerprint,
                    "evaluation": evaluation,
                }
            ),
        )

    def _history_valid(self, record: StoredRecord) -> bool:
        try:
            payload = record.payload
            request = ReBACCheckCreateRequest.model_validate(
                {k: payload[k] for k in ReBACCheckCreateRequest.model_fields}
            ).model_dump(mode="json")
            evaluation = payload["evaluation"]
            expected = self._decision_signature(
                tenant=record.tenant_id,
                key=record.idempotency_key,
                fingerprint=record.request_fingerprint,
                evaluation=evaluation,
            )
            actual = payload.get("decision_signature")
            return bool(
                expected
                and isinstance(actual, str)
                and hmac.compare_digest(expected.encode(), actual.encode())
                and sha256_hex(canonical_json(request)) == record.request_fingerprint
                and payload["outbox_checksum"] == evaluation["outbox_checksum"]
            )
        except (ValueError, TypeError, KeyError, AttributeError):
            return False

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
        history_valid = self._history_valid(record)
        payload = dict(record.payload)
        # Old and invalid records are not trustworthy historical evidence.
        # Even valid history is not a current authorization check.
        if not history_valid:
            payload["evaluation"] = {
                "allowed": False,
                "decision": "denied",
                "reason": "historical_decision_not_verified",
            }
        response: dict[str, Any] = {
            "id": record.id,
            "feature_id": FEATURE_ID,
            "ownership_code": OWNERSHIP_CODE,
            "schema_version": CONTRACT_VERSION,
            "tenant_id": record.tenant_id,
            "idempotency_key": record.idempotency_key,
            "status": "denied"
            if record.status == "allowed" and not history_valid
            else record.status,
            "version": record.version,
            "payload": payload,
            "historical_decision_valid": history_valid,
            "authorization_current": False,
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

        evaluation = self.adapter._evaluate_fail_closed(
            tenant_id=tenant_id,
            request=request,
            execution_mode="provider_check_reserved"
            if self.adapter.pool_fn
            else "deterministic_provider_unconfigured",
        )
        degraded_fallback_used = False
        error_envelope = None
        stored_payload: dict[str, Any] = {
            **canonical_request,
            "evaluation": evaluation,
            "outbox_checksum": evaluation["outbox_checksum"],
            "decision_signature": self._decision_signature(
                tenant=tenant_id,
                key=idempotency_key,
                fingerprint=request_fingerprint,
                evaluation=evaluation,
            ),
            "degraded_fallback_used": False,
            "error_envelope": None,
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

        if not is_replay and self.adapter.pool_fn is not None:
            evaluation, degraded_fallback_used, error_envelope = self.adapter.evaluate(
                tenant_id=tenant_id, request=request
            )
            record = self.repo.update_optimistic(
                tenant_id=tenant_id,
                actor_id=actor_id,
                resource_id=record.id,
                expected_version=record.version,
                new_status=evaluation["decision"],
                payload_updates={
                    "evaluation": evaluation,
                    "outbox_checksum": evaluation["outbox_checksum"],
                    "decision_signature": self._decision_signature(
                        tenant=tenant_id,
                        key=idempotency_key,
                        fingerprint=request_fingerprint,
                        evaluation=evaluation,
                    ),
                    "degraded_fallback_used": degraded_fallback_used,
                    "error_envelope": error_envelope,
                },
                event_type=CLOUDEVENT_TYPE,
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
        record = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        historical_valid = record is not None and self._history_valid(record)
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
            "valid": bool(chain_result["valid"] and historical_valid),
            "historical_decision_valid": historical_valid,
            "authorization_current": False,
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
