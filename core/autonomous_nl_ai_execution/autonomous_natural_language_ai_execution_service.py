"""Service layer for R17-F80 Autonomous Natural-Language AI Execution."""

from __future__ import annotations

from typing import Any, Callable

from core.autonomous_nl_ai_execution.autonomous_natural_language_ai_execution_adapter import (
    AutonomousNlAiExecutionAdapter,
)
from core.autonomous_nl_ai_execution.autonomous_natural_language_ai_execution_schema import (
    EVENT_TYPE_F80,
    AutonomousNlAiExecutionCreateRequest,
    AutonomousNlAiExecutionPatchRequest,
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


class AutonomousNlAiExecutionService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.db = db
        self.repo = R17FeatureRepository(db, feature_code="R17-F80", id_prefix="anl")
        self.adapter = AutonomousNlAiExecutionAdapter(
            signing_secret=signing_secret, pool_fn=pool_fn
        )
        self.limiter = limiter or TenantTokenBucketLimiter(
            capacity=60, refill_per_sec=10.0
        )
        self.observability = ObservabilityRingBuffer()

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        valid = self.adapter.verify_stored_plan(rec.payload, rec.tenant_id)
        status = rec.status
        payload = dict(rec.payload)
        if not valid or status not in (
            "awaiting_hitl_approval",
            "cancelled",
            "deleted",
        ):
            status = "legacy_unverified"
            payload = {
                "status": status,
                "execution_verified": False,
                "hitl_approved": False,
                "safety_screened": False,
                "cost_estimate_verified": False,
            }
        return {
            "id": rec.id,
            "feature_id": "R17-F80",
            "tenant_id": rec.tenant_id,
            "idempotency_key": rec.idempotency_key,
            "status": status,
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
        req = AutonomousNlAiExecutionCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        evaluated, degraded, fallback_err = self.adapter.evaluate(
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
            event_type=EVENT_TYPE_F80,
            usage_units=1,
            usage_unit_kind="autonomous_nl_plan_record",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F80,
                    source="/api/v2/r17/autonomous-nl-ai-execution",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "shot_count": req.shot_count,
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Autonomous execution plan '{resource_id}' not found.")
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

    def update(
        self,
        *,
        tenant_id: str,
        actor_id: str,
        resource_id: str,
        raw_payload: dict[str, Any],
    ) -> dict[str, Any]:
        self.limiter.consume(tenant_id)
        req = AutonomousNlAiExecutionPatchRequest.model_validate(raw_payload)
        current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if current is None:
            raise NotFoundError(f"Autonomous execution plan '{resource_id}' not found.")
        if not self.adapter.verify_stored_plan(current.payload, tenant_id):
            raise ConflictError(
                "OWN12_UNVERIFIED_PLAN", "Legacy or invalid plans cannot be promoted."
            )
        if current.status == "cancelled" and req.status == "awaiting_hitl_approval":
            raise ConflictError(
                "OWN12_CANCELLED_PLAN", "Cancelled plans cannot be reopened."
            )
        new_payload = dict(current.payload)
        if req.metadata is not None:
            new_payload["metadata"] = dict(req.metadata)
        new_status = req.status or current.status
        new_payload["status"] = new_status
        updated = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=new_status,
            payload_updates=new_payload,
            event_type=f"{EVENT_TYPE_F80}.updated",
        )
        return self._serialize(updated)

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        self.limiter.consume(tenant_id)
        deleted = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=f"{EVENT_TYPE_F80}.deleted",
        )
        return self._serialize(deleted)

    def verify(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        record = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if record is None:
            raise NotFoundError("Autonomous execution plan not found.")
        chain = self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )
        plan_valid = self.adapter.verify_stored_plan(record.payload, tenant_id)
        return {
            "valid": bool(
                chain.get("valid")
                and plan_valid
                and record.status in ("awaiting_hitl_approval", "cancelled")
            ),
            "audit_chain": chain,
            "plan_signature_valid": plan_valid,
            "execution_verified": False,
        }

    def verify_audit_chain(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        return self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )

    def get_usage_total(self, *, tenant_id: str) -> int:
        return self.repo.get_tenant_usage_total(tenant_id=tenant_id)

    patch = update
    soft_delete = delete
    update_optimistic = update
