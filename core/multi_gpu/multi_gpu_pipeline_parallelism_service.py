"""Live SQLAlchemy service for R17-F04 Multi-GPU Pipeline Parallelism."""

from __future__ import annotations

from typing import Any, Callable

from core.multi_gpu.multi_gpu_pipeline_parallelism_adapter import (
    MultiGPUPipelineAdapter,
)
from core.multi_gpu.multi_gpu_pipeline_parallelism_schema import (
    MultiGPUPipelineCreateRequest,
    MultiGPUPipelineUpdateRequest,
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
    TenantTokenBucketLimiter,
    canonical_json,
    sha256_hex,
)

FEATURE_CODE = "R17-F04"
ID_PREFIX = "mgpu"
CLOUDEVENT_TYPE = "com.atelier.r17.multi_gpu_pipeline_parallelism.v1"
CLOUDEVENT_SOURCE = "/core/multi_gpu/multi_gpu_pipeline_parallelism"
USAGE_UNIT_KIND = "gpu_shard_units"


class MultiGPUPipelineService:
    """Tenant-scoped service for R17-F04 multi-GPU pipeline parallelism."""

    def __init__(
        self,
        db: R17Batch1Database,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.db = db
        self.repo = R17FeatureRepository(db, FEATURE_CODE, ID_PREFIX)
        self.adapter = MultiGPUPipelineAdapter(pool_fn=pool_fn)
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer()

    def _emit_event(
        self,
        *,
        tenant_id: str,
        actor_id: str,
        resource_id: str,
        action: str,
        status: str,
        extra: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        event_data: dict[str, Any] = {
            "feature_code": FEATURE_CODE,
            "tenant_id": tenant_id,
            "actor_id": actor_id,
            "resource_id": resource_id,
            "action": action,
            "status": status,
        }
        if extra:
            event_data.update(extra)
        envelope = CloudEventEnvelope.build(
            event_type=CLOUDEVENT_TYPE,
            source=CLOUDEVENT_SOURCE,
            subject=f"{tenant_id}/{resource_id}",
            data=event_data,
        )
        return self.observability.record(envelope)

    @staticmethod
    def _serialize_record(record: StoredRecord) -> dict[str, Any]:
        return {
            "id": record.id,
            "feature_code": FEATURE_CODE,
            "tenant_id": record.tenant_id,
            "idempotency_key": record.idempotency_key,
            "request_fingerprint": record.request_fingerprint,
            "status": record.status,
            "version": record.version,
            "payload": record.payload,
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
        """Validate, plan, and idempotently persist a multi-GPU pipeline specification."""
        self.limiter.consume(tenant_id)
        request = MultiGPUPipelineCreateRequest.model_validate(raw_payload)
        canonical_req = request.model_dump(mode="json")
        request_fingerprint = sha256_hex(canonical_json(canonical_req))

        plan, degraded_fallback_used, error_envelope = self.adapter.plan_pipeline(
            tenant_id=tenant_id,
            request=request,
        )

        stored_payload: dict[str, Any] = {
            **canonical_req,
            "plan": plan,
            "execution_order": plan["execution_order"],
            "dag_depth": plan["dag_depth"],
            "per_gpu_vram_mb": plan["per_gpu_vram_mb"],
            "vram_balance_score": plan["vram_balance_score"],
            "confidence_score": plan["confidence_score"],
            "source_span_grounding_hashes": plan["source_span_grounding_hashes"],
            "shard_plan_digest": plan["shard_plan_digest"],
            "shard_plan_digest_version": plan["shard_plan_digest_version"],
            "degraded_fallback_used": degraded_fallback_used,
            "error_envelope": error_envelope,
        }

        record, is_replay = self.repo.create_idempotent(
            tenant_id=tenant_id,
            actor_id=actor_id,
            idempotency_key=idempotency_key,
            request_fingerprint=request_fingerprint,
            status="planned",
            payload=stored_payload,
            event_type=CLOUDEVENT_TYPE,
            usage_units=request.world_size,
            usage_unit_kind=USAGE_UNIT_KIND,
        )

        self._emit_event(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=record.id,
            action="replay" if is_replay else "create",
            status=record.status,
            extra={
                "world_size": request.world_size,
                "usage_unit_kind": USAGE_UNIT_KIND,
                "shard_plan_digest": record.payload.get("shard_plan_digest"),
                "degraded_fallback_used": bool(
                    record.payload.get("degraded_fallback_used", False)
                ),
            },
        )
        return self._serialize_record(record), is_replay

    def get(self, tenant_id: str, resource_id: str) -> dict[str, Any]:
        """Fetch an active tenant-scoped multi-GPU pipeline resource."""
        self.limiter.consume(tenant_id)
        record = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if record is None:
            raise NotFoundError(f"{FEATURE_CODE} resource '{resource_id}' not found.")
        return self._serialize_record(record)

    def list_items(
        self, tenant_id: str, limit: int = 50, offset: int = 0
    ) -> list[dict[str, Any]]:
        """List active multi-GPU pipeline resources for a tenant."""
        self.limiter.consume(tenant_id)
        records = self.repo.list_for_tenant(
            tenant_id=tenant_id, limit=limit, offset=offset
        )
        return [self._serialize_record(rec) for rec in records]

    def update_optimistic(
        self,
        tenant_id: str,
        actor_id: str,
        resource_id: str,
        raw_payload: dict[str, Any],
    ) -> dict[str, Any]:
        """Update pipeline status and optional confidence threshold with optimistic locking."""
        self.limiter.consume(tenant_id)
        request = MultiGPUPipelineUpdateRequest.model_validate(raw_payload)
        payload_updates: dict[str, Any] = {}
        if request.confidence_threshold is not None:
            payload_updates["confidence_threshold"] = request.confidence_threshold

        record = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=request.expected_version,
            new_status=request.status,
            payload_updates=payload_updates,
            event_type=CLOUDEVENT_TYPE,
        )
        self._emit_event(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=record.id,
            action="update",
            status=record.status,
            extra={"version": record.version},
        )
        return self._serialize_record(record)

    def delete(self, tenant_id: str, actor_id: str, resource_id: str) -> dict[str, Any]:
        """Soft-delete a multi-GPU pipeline resource without altering immutable usage ledger."""
        self.limiter.consume(tenant_id)
        record = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=CLOUDEVENT_TYPE,
        )
        self._emit_event(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=record.id,
            action="delete",
            status=record.status,
            extra={"deleted_at": record.deleted_at},
        )
        return self._serialize_record(record)

    def verify(self, tenant_id: str, resource_id: str) -> dict[str, Any]:
        """Verify SHA-256 audit checkpoint chain and shard_plan_digest integrity."""
        self.limiter.consume(tenant_id)
        chain = self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )
        record = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        digest_valid = False
        if record is not None:
            digest_valid = self.adapter.verify_plan_digest(record.payload)

        audit_chain_valid = bool(chain.get("valid", False))
        return {
            "feature_code": FEATURE_CODE,
            "tenant_id": tenant_id,
            "resource_id": resource_id,
            "valid": audit_chain_valid and digest_valid,
            "audit_chain_valid": audit_chain_valid,
            "shard_plan_digest_valid": digest_valid,
            "checkpoints": chain.get("checkpoints", 0),
            "head_checksum": chain.get("head_checksum"),
            "reason": chain.get("reason"),
            "usage_total": self.repo.get_tenant_usage_total(tenant_id=tenant_id),
        }

    def healthz(self, tenant_id: str = "system") -> dict[str, Any]:
        """Report service readiness, circuit breaker state, and telemetry counts."""
        cb_state = self.adapter.circuit_state(tenant_id)
        return {
            "status": "degraded" if cb_state == "open" else "ok",
            "feature_code": FEATURE_CODE,
            "event_type": CLOUDEVENT_TYPE,
            "tenant_id": tenant_id,
            "circuit_breaker_state": cb_state,
            "recent_events_count": len(self.observability.recent(limit=1000)),
            "tenant_usage_total": self.repo.get_tenant_usage_total(tenant_id=tenant_id),
        }
