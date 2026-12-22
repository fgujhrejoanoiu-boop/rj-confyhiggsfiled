"""R17-F05 Character & Brand Consistency Nodes service backed by SQLAlchemy repository."""

from __future__ import annotations

from typing import Any

from core.character.character_brand_consistency_nodes_adapter import (
    CharacterConsistencyAdapter,
    PoolEvaluatorFn,
)
from core.character.character_brand_consistency_nodes_schema import (
    CharacterConsistencyCreateRequest,
    CharacterConsistencyUpdateRequest,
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

FEATURE_CODE = "R17-F05"
RESOURCE_ID_PREFIX = "chr"
CLOUD_EVENT_TYPE = "com.atelier.r17.character_brand_consistency_nodes.v1"
CLOUD_EVENT_SOURCE = "/atelier/r17/character-brand-consistency-nodes"


class CharacterConsistencyService:
    """Live service for R17-F05 Character & Brand Consistency Nodes."""

    def __init__(
        self,
        db: R17Batch1Database,
        signing_secret: bytes,
        pool_fn: PoolEvaluatorFn | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.db = db
        self.repo = R17FeatureRepository(db, FEATURE_CODE, RESOURCE_ID_PREFIX)
        self.adapter = CharacterConsistencyAdapter(
            signing_secret=signing_secret,
            pool_fn=pool_fn,
        )
        self.limiter = limiter if limiter is not None else TenantTokenBucketLimiter()
        self.ring_buffer = ObservabilityRingBuffer()

    def _emit_event(
        self,
        *,
        subject: str,
        tenant_id: str,
        action: str,
        data: dict[str, Any],
    ) -> dict[str, Any]:
        envelope = CloudEventEnvelope.build(
            event_type=CLOUD_EVENT_TYPE,
            source=CLOUD_EVENT_SOURCE,
            subject=subject,
            data={"tenant_id": tenant_id, "action": action, **data},
        )
        return self.ring_buffer.record(envelope)

    def _serialize(self, record: StoredRecord) -> dict[str, Any]:
        status = record.status
        payload = dict(record.payload)
        payload["consent_authority_verified"] = False
        if status in ("locked", "verified") and not self._has_boundary_evidence(record):
            status = "quarantined"
            payload["boundary_passed"] = False
        return {
            "id": record.id,
            "tenant_id": record.tenant_id,
            "idempotency_key": record.idempotency_key,
            "request_fingerprint": record.request_fingerprint,
            "status": status,
            "version": record.version,
            "payload": payload,
            "audit_checksum": record.audit_checksum,
            "deleted_at": record.deleted_at,
            "created_at": record.created_at,
            "updated_at": record.updated_at,
        }

    def create_or_replay(
        self,
        tenant_id: str,
        actor_id: str,
        idempotency_key: str,
        raw_payload: dict[str, Any],
    ) -> tuple[dict[str, Any], bool]:
        """Validate, compile DAG, seal consent, and persist idempotently."""
        self.limiter.consume(tenant_id)
        request = CharacterConsistencyCreateRequest.model_validate(raw_payload)
        normalized = request.model_dump(mode="json")
        request_fingerprint = sha256_hex(canonical_json(normalized))

        evaluation = self.adapter.evaluate(tenant_id=tenant_id, request=request)
        initial_status = "locked" if evaluation["boundary_passed"] else "quarantined"

        stored_payload = {
            **normalized,
            "execution_order": evaluation["execution_order"],
            "dag_depth": evaluation["dag_depth"],
            "dag_digest_sha256": evaluation["dag_digest_sha256"],
            "consent_seal": evaluation["consent_seal"],
            "boundary_evidence_version": 2,
            "consent_authority_verified": False,
            "boundary_passed": evaluation["boundary_passed"],
            "evaluation_mode": evaluation["evaluation_mode"],
            "node_evaluations": evaluation["node_evaluations"],
            "degraded_fallback_used": evaluation["degraded_fallback_used"],
            "error_envelope": evaluation["error_envelope"],
            "latency_ms": evaluation["latency_ms"],
        }

        stored_payload["evaluation_signature"] = self.adapter.seal_evaluation(
            tenant_id=tenant_id, idempotency_key=idempotency_key, payload=stored_payload
        )
        record, is_replay = self.repo.create_idempotent(
            tenant_id=tenant_id,
            actor_id=actor_id,
            idempotency_key=idempotency_key,
            request_fingerprint=request_fingerprint,
            status=initial_status,
            payload=stored_payload,
            event_type=CLOUD_EVENT_TYPE,
            usage_units=len(request.rules),
            usage_unit_kind="consistency_rule_node",
        )
        self._emit_event(
            subject=record.id,
            tenant_id=tenant_id,
            action="replay" if is_replay else "create",
            data={
                "actor_id": actor_id,
                "status": record.status,
                "version": record.version,
                "dag_digest_sha256": record.payload.get("dag_digest_sha256"),
                "degraded_fallback_used": record.payload.get(
                    "degraded_fallback_used", False
                ),
            },
        )
        return self._serialize(record), is_replay

    def get(self, tenant_id: str, resource_id: str) -> dict[str, Any]:
        """Fetch a single active tenant-scoped consistency record."""
        self.limiter.consume(tenant_id)
        record = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if record is None:
            raise NotFoundError(f"{FEATURE_CODE} resource '{resource_id}' not found.")
        return self._serialize(record)

    def list_items(
        self,
        tenant_id: str,
        limit: int = 50,
        offset: int = 0,
    ) -> list[dict[str, Any]]:
        """List active consistency records for a tenant."""
        self.limiter.consume(tenant_id)
        records = self.repo.list_for_tenant(
            tenant_id=tenant_id, limit=limit, offset=offset
        )
        return [self._serialize(rec) for rec in records]

    def update_optimistic(
        self,
        tenant_id: str,
        actor_id: str,
        resource_id: str,
        raw_payload: dict[str, Any],
    ) -> dict[str, Any]:
        """Transition status with strict optimistic version locking."""
        self.limiter.consume(tenant_id)
        request = CharacterConsistencyUpdateRequest.model_validate(raw_payload)
        if request.status in ("locked", "verified"):
            current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
            if current is None:
                raise NotFoundError()
            if current.version == request.expected_version and not (
                current.status in ("locked", "verified")
                and self._has_boundary_evidence(current)
            ):
                raise ConflictError(
                    "OWN12_BOUNDARY_EVIDENCE_REQUIRED",
                    "A current, passing evaluation is required for approval.",
                )
        payload_updates: dict[str, Any] = {"last_updated_by": actor_id}
        if request.revocation_reason is not None or request.status == "revoked":
            payload_updates["revocation_reason"] = request.revocation_reason

        record = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=request.expected_version,
            new_status=request.status,
            payload_updates=payload_updates,
            event_type=CLOUD_EVENT_TYPE,
        )
        self._emit_event(
            subject=record.id,
            tenant_id=tenant_id,
            action="update",
            data={
                "actor_id": actor_id,
                "status": record.status,
                "version": record.version,
                "revocation_reason": request.revocation_reason,
            },
        )
        return self._serialize(record)

    def delete(self, tenant_id: str, actor_id: str, resource_id: str) -> dict[str, Any]:
        """Soft-delete a consistency record while preserving immutable audit and usage ledger."""
        self.limiter.consume(tenant_id)
        record = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=CLOUD_EVENT_TYPE,
        )
        self._emit_event(
            subject=record.id,
            tenant_id=tenant_id,
            action="delete",
            data={
                "actor_id": actor_id,
                "status": record.status,
                "version": record.version,
                "deleted_at": record.deleted_at,
            },
        )
        return self._serialize(record)

    def _has_boundary_evidence(self, record: StoredRecord) -> bool:
        return (
            record.payload.get("evaluation_mode") == "pool_primary"
            and record.payload.get("boundary_passed") is True
            and self.adapter.verify_evaluation(
                tenant_id=record.tenant_id,
                idempotency_key=record.idempotency_key,
                payload=record.payload,
            )
        )

    def verify(self, tenant_id: str, resource_id: str) -> dict[str, Any]:
        """Verify cryptographic audit chain, DAG digest, and HMAC-SHA256 consent seal."""
        self.limiter.consume(tenant_id)
        record = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if record is None:
            raise NotFoundError(f"{FEATURE_CODE} resource '{resource_id}' not found.")

        audit_chain = self.repo.verify_audit_chain(
            tenant_id=tenant_id,
            resource_id=resource_id,
        )
        try:
            seal_check = self.adapter.verify_stored_payload(
                tenant_id=tenant_id, payload=record.payload
            )
        except (KeyError, TypeError, ValueError, AttributeError):
            seal_check = {
                "valid": False,
                "dag_digest_valid": False,
                "consent_seal_valid": False,
            }
        status_active = record.status in ("locked", "verified")
        overall_valid = bool(
            audit_chain["valid"]
            and seal_check["valid"]
            and status_active
            and self._has_boundary_evidence(record)
        )
        usage_total = self.repo.get_tenant_usage_total(tenant_id=tenant_id)

        result = {
            "resource_id": record.id,
            "tenant_id": tenant_id,
            "status": self._serialize(record)["status"],
            "version": record.version,
            "valid": overall_valid,
            "consent_authority_verified": False,
            "evaluation_signature_valid": self.adapter.verify_evaluation(
                tenant_id=tenant_id,
                idempotency_key=record.idempotency_key,
                payload=record.payload,
            ),
            "audit_chain": audit_chain,
            "dag_digest_valid": seal_check["dag_digest_valid"],
            "consent_seal_valid": seal_check["consent_seal_valid"],
            "usage_total": usage_total,
        }
        self._emit_event(
            subject=record.id,
            tenant_id=tenant_id,
            action="verify",
            data={
                "valid": overall_valid,
                "status": record.status,
                "audit_checkpoints": audit_chain.get("checkpoints", 0),
            },
        )
        return result

    def healthz(self, tenant_id: str = "system") -> dict[str, Any]:
        """Return live service, repository, and per-tenant circuit breaker health status."""
        adapter_health = self.adapter.healthz(tenant_id=tenant_id)
        usage_total = self.repo.get_tenant_usage_total(tenant_id=tenant_id)
        circuit_state = adapter_health["circuit_state"]
        service_status = "ok" if circuit_state == "closed" else "degraded"
        return {
            "status": service_status,
            "feature_code": FEATURE_CODE,
            "tenant_id": tenant_id,
            "circuit_state": circuit_state,
            "adapter": adapter_health,
            "recent_events_count": len(self.ring_buffer.recent(limit=1000)),
            "usage_total": usage_total,
        }
