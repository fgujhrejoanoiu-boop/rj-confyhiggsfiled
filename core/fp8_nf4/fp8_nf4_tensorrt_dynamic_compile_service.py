"""Service layer for R17-F03 (FP8/NF4 & TensorRT Dynamic Compile)."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.fp8_nf4.fp8_nf4_tensorrt_dynamic_compile_adapter import (
    FP8DynamicCompileAdapter,
    compact_snapshot,
)
from core.fp8_nf4.fp8_nf4_tensorrt_dynamic_compile_schema import (
    FP8CompileCreateRequest,
    FP8CompileUpdateRequest,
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

FEATURE_CODE = "R17-F03"
ID_PREFIX = "fp8"
CLOUD_EVENT_TYPE = "com.atelier.r17.fp8_nf4_tensorrt_dynamic_compile.v1"
CLOUD_EVENT_SOURCE = "/atelier/r17/fp8_nf4_tensorrt_dynamic_compile"


class FP8DynamicCompileService:
    """SQLAlchemy-backed service for R17-F03 with idempotency, locking, rate limiting & CloudEvents."""

    def __init__(
        self,
        db: R17Batch1Database,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.db = db
        self.repo = R17FeatureRepository(db, FEATURE_CODE, ID_PREFIX)
        self.adapter = FP8DynamicCompileAdapter(pool_fn=pool_fn)
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer()

    def _serialize_record(self, rec: StoredRecord) -> dict[str, Any]:
        return {
            "id": rec.id,
            "feature_code": FEATURE_CODE,
            "tenant_id": rec.tenant_id,
            "idempotency_key": rec.idempotency_key,
            "status": rec.status,
            "version": rec.version,
            "payload": rec.payload,
            "audit_checksum": rec.audit_checksum,
            "deleted_at": rec.deleted_at,
            "created_at": rec.created_at,
            "updated_at": rec.updated_at,
        }

    def _emit_event(
        self,
        *,
        action: str,
        tenant_id: str,
        actor_id: str,
        resource_id: str,
        status: str,
        extra: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        data: dict[str, Any] = {
            "feature_code": FEATURE_CODE,
            "action": action,
            "tenant_id": tenant_id,
            "actor_id": actor_id,
            "resource_id": resource_id,
            "status": status,
        }
        if extra:
            data.update(extra)
        event = CloudEventEnvelope.build(
            event_type=CLOUD_EVENT_TYPE,
            source=CLOUD_EVENT_SOURCE,
            subject=f"{tenant_id}/{resource_id}",
            data=data,
        )
        return self.observability.record(event)

    def create_or_replay(
        self,
        tenant_id: str,
        actor_id: str,
        idempotency_key: str,
        raw_payload: dict[str, Any],
    ) -> tuple[dict[str, Any], bool]:
        """Validate, compile/reconcile, and idempotently persist an FP8/NF4 compile plan."""
        self.limiter.consume(tenant_id)
        req = FP8CompileCreateRequest.model_validate(raw_payload)
        request_fingerprint = sha256_hex(canonical_json(req.model_dump(mode="json")))

        compile_result, degraded, error_envelope = self.adapter.compile_and_reconcile(
            tenant_id=tenant_id,
            model_id=req.model_id,
            precision=req.precision,
            engine_target=req.engine_target,
            max_batch_size=req.max_batch_size,
            base_clock={},
            incoming_clock=req.vector_clock,
            existing_ops=[],
            incoming_ops=req.delta_ops,
        )

        stored_payload: dict[str, Any] = {
            "schema_version": req.schema_version,
            "model_id": req.model_id,
            "precision": req.precision,
            "engine_target": req.engine_target,
            "max_batch_size": req.max_batch_size,
            "webhook_url": req.webhook_url,
            "vector_clock": compile_result["vector_clock"],
            "lamport_watermark": compile_result["lamport_watermark"],
            "delta_ops": compile_result["reconciled_ops"],
            "compacted_state": compile_result["compacted_state"],
            "tombstones": compile_result["tombstones"],
            "compacted_op_count": compile_result["compacted_op_count"],
            "kernel_profile": compile_result["kernel_profile"],
            "plan_digest": compile_result["plan_digest"],
            "compacted_snapshot_digest": compile_result["compacted_snapshot_digest"],
            "execution_mode": compile_result["execution_mode"],
            "degraded_fallback_used": degraded,
            "error_envelope": error_envelope,
        }

        record, is_replay = self.repo.create_idempotent(
            tenant_id=tenant_id,
            actor_id=actor_id,
            idempotency_key=idempotency_key,
            request_fingerprint=request_fingerprint,
            status="compiled",
            payload=stored_payload,
            event_type=CLOUD_EVENT_TYPE,
            usage_units=max(1, len(req.delta_ops) + 1),
            usage_unit_kind="fp8_compile_op",
        )

        self._emit_event(
            action="replay" if is_replay else "create",
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=record.id,
            status=record.status,
            extra={
                "is_replay": is_replay,
                "plan_digest": record.payload.get("plan_digest"),
                "compacted_snapshot_digest": record.payload.get(
                    "compacted_snapshot_digest"
                ),
                "degraded_fallback_used": record.payload.get(
                    "degraded_fallback_used", False
                ),
            },
        )
        return self._serialize_record(record), is_replay

    def get(self, tenant_id: str, resource_id: str) -> dict[str, Any]:
        """Fetch a single tenant-scoped FP8/NF4 compile resource."""
        self.limiter.consume(tenant_id)
        record = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if record is None:
            raise NotFoundError(f"{FEATURE_CODE} resource '{resource_id}' not found.")
        return self._serialize_record(record)

    def list_items(
        self, tenant_id: str, limit: int = 50, offset: int = 0
    ) -> list[dict[str, Any]]:
        """List active tenant-scoped FP8/NF4 compile resources."""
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
        """Optimistically update status, reconcile vector-clock deltas, and re-compact snapshot."""
        self.limiter.consume(tenant_id)
        req = FP8CompileUpdateRequest.model_validate(raw_payload)
        current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if current is None:
            raise NotFoundError(f"{FEATURE_CODE} resource '{resource_id}' not found.")

        if current.version != req.expected_version:
            raise ConflictError(
                "OWN12_VERSION_CONFLICT",
                f"Optimistic lock conflict: expected version {req.expected_version}, actual version {current.version}.",
            )

        compile_result, degraded, error_envelope = self.adapter.compile_and_reconcile(
            tenant_id=tenant_id,
            model_id=str(current.payload["model_id"]),
            precision=str(current.payload["precision"]),
            engine_target=str(current.payload["engine_target"]),
            max_batch_size=int(current.payload.get("max_batch_size", 4)),
            base_clock=dict(current.payload.get("vector_clock", {})),
            incoming_clock=req.vector_clock or {},
            existing_ops=list(current.payload.get("delta_ops", [])),
            incoming_ops=req.delta_ops or [],
        )

        payload_updates: dict[str, Any] = {
            "vector_clock": compile_result["vector_clock"],
            "lamport_watermark": compile_result["lamport_watermark"],
            "delta_ops": compile_result["reconciled_ops"],
            "compacted_state": compile_result["compacted_state"],
            "tombstones": compile_result["tombstones"],
            "compacted_op_count": compile_result["compacted_op_count"],
            "kernel_profile": compile_result["kernel_profile"],
            "plan_digest": compile_result["plan_digest"],
            "compacted_snapshot_digest": compile_result["compacted_snapshot_digest"],
            "execution_mode": compile_result["execution_mode"],
            "degraded_fallback_used": degraded,
            "error_envelope": error_envelope,
        }

        updated = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=req.status,
            payload_updates=payload_updates,
            event_type=CLOUD_EVENT_TYPE,
        )

        self._emit_event(
            action="update",
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=updated.id,
            status=updated.status,
            extra={
                "version": updated.version,
                "plan_digest": updated.payload.get("plan_digest"),
                "compacted_snapshot_digest": updated.payload.get(
                    "compacted_snapshot_digest"
                ),
                "degraded_fallback_used": degraded,
            },
        )
        return self._serialize_record(updated)

    def delete(self, tenant_id: str, actor_id: str, resource_id: str) -> dict[str, Any]:
        """Soft-delete a resource while preserving the immutable usage ledger and audit chain."""
        self.limiter.consume(tenant_id)
        deleted = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=CLOUD_EVENT_TYPE,
        )
        self._emit_event(
            action="soft_delete",
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=deleted.id,
            status=deleted.status,
            extra={"version": deleted.version, "deleted_at": deleted.deleted_at},
        )
        return self._serialize_record(deleted)

    def verify(self, tenant_id: str, resource_id: str) -> dict[str, Any]:
        """Verify SHA-256 audit checkpoint chain and deterministic snapshot/plan digests."""
        self.limiter.consume(tenant_id)
        audit_chain = self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )
        record = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)

        digest_valid = False
        if record is not None:
            try:
                recomputed = compact_snapshot(
                    model_id=str(record.payload["model_id"]),
                    precision=str(record.payload["precision"]),
                    engine_target=str(record.payload["engine_target"]),
                    max_batch_size=int(record.payload.get("max_batch_size", 4)),
                    vector_clock=dict(record.payload["vector_clock"]),
                    reconciled_ops=list(record.payload["delta_ops"]),
                )
                digest_valid = all(
                    recomputed[key] == record.payload.get(key)
                    for key in (
                        "plan_digest",
                        "compacted_snapshot_digest",
                        "compacted_state",
                        "tombstones",
                        "kernel_profile",
                        "lamport_watermark",
                        "compacted_op_count",
                    )
                )
            except (KeyError, TypeError, ValueError, AttributeError):
                digest_valid = False

        return {
            "feature_code": FEATURE_CODE,
            "tenant_id": tenant_id,
            "resource_id": resource_id,
            "valid": bool(audit_chain.get("valid", False) and digest_valid),
            "audit_chain": audit_chain,
            "digest_valid": digest_valid,
            "plan_digest": record.payload.get("plan_digest")
            if record is not None
            else None,
            "compacted_snapshot_digest": (
                record.payload.get("compacted_snapshot_digest")
                if record is not None
                else None
            ),
            "usage_total": self.repo.get_tenant_usage_total(tenant_id=tenant_id),
        }

    def healthz(self, tenant_id: str = "system") -> dict[str, Any]:
        """Report per-tenant circuit breaker, database, and observability ring buffer health."""
        cb_state = self.adapter.breaker_state(tenant_id)
        usage_total = self.repo.get_tenant_usage_total(tenant_id=tenant_id)
        return {
            "status": "degraded" if cb_state == "open" else "ok",
            "feature_code": FEATURE_CODE,
            "tenant_id": tenant_id,
            "circuit_breaker_state": cb_state,
            "database_ready": True,
            "tenant_usage_total": usage_total,
            "recent_events_count": len(self.observability.recent(limit=50)),
        }
