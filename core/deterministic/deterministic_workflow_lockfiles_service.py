"""R17-F01 Deterministic Workflow Lockfiles production service backed by SQLAlchemy/SQLite."""

from __future__ import annotations

from typing import Any, Callable

from core.deterministic.deterministic_workflow_lockfiles_adapter import (
    DeterministicLockfileAdapter,
)
from core.deterministic.deterministic_workflow_lockfiles_schema import (
    LockfileCreateRequest,
    LockfileUpdateRequest,
)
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

EVENT_TYPE_F01 = "com.atelier.r17.deterministic_workflow_lockfiles.v1"


class DeterministicWorkflowLockfilesService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, "R17-F01", "lck")
        self.adapter = DeterministicLockfileAdapter(
            pool_fn=pool_fn, circuit_breaker=TenantCircuitBreaker()
        )
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer(maxlen=1000)

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        return {
            "id": rec.id,
            "feature_id": "R17-F01",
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
        req = LockfileCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        compiled, degraded, fallback_err = self.adapter.compile_lockfile(
            tenant_id=tenant_id, req=req
        )
        if degraded and fallback_err is not None:
            compiled["degraded_fallback_used"] = True
            compiled["fallback_envelope"] = fallback_err
        else:
            compiled["degraded_fallback_used"] = False

        rec, is_replay = self.repo.create_idempotent(
            tenant_id=tenant_id,
            actor_id=actor_id,
            idempotency_key=idempotency_key,
            request_fingerprint=fingerprint,
            status="compiled",
            payload=compiled,
            event_type=EVENT_TYPE_F01,
            usage_units=max(1, len(req.nodes)),
            usage_unit_kind="lockfile_nodes",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F01,
                    source="/api/v2/rj_confyhiggsfiled/deterministic-workflow-lockfiles",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "audit_checksum": rec.audit_checksum,
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Lockfile '{resource_id}' not found.")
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
        req = LockfileUpdateRequest.model_validate(raw_payload)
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
            event_type=EVENT_TYPE_F01,
        )
        self.observability.record(
            CloudEventEnvelope.build(
                event_type=EVENT_TYPE_F01,
                source="/api/v2/rj_confyhiggsfiled/deterministic-workflow-lockfiles",
                subject=rec.id,
                data={
                    "tenant_id": tenant_id,
                    "status": rec.status,
                    "version": rec.version,
                },
            )
        )
        return self._serialize(rec)

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        rec = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=EVENT_TYPE_F01,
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
            raise NotFoundError(f"Lockfile '{resource_id}' not found.")
        chain = self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )
        return {
            "id": rec.id,
            "feature_id": "R17-F01",
            "status": rec.status,
            "lockfile_digest": rec.payload.get("lockfile_digest"),
            **chain,
        }

    def healthz(self, *, tenant_id: str = "system") -> dict[str, Any]:
        return {
            "feature_id": "R17-F01",
            "owner": "OWN-12",
            "circuit_state": self.adapter.circuit_breaker.state(tenant_id),
            "recent_events": len(self.observability.recent(1000)),
        }
