"""Service layer for R17-F58 Spot-GPU Checkpointed Batch Farm."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.r17_platform.db import (
    NotFoundError,
    ConflictError,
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
from core.spot_gpu_batch_farm.spot_gpu_checkpointed_batch_farm_adapter import (
    SpotGpuBatchFarmAdapter,
)
from core.spot_gpu_batch_farm.spot_gpu_checkpointed_batch_farm_schema import (
    EVENT_TYPE_F58,
    FEATURE_CODE,
    SpotGpuBatchFarmCreateRequest,
    SpotGpuBatchFarmPatchRequest,
)


class SpotGpuBatchFarmService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.db = db
        self.repo = R17FeatureRepository(db, feature_code=FEATURE_CODE, id_prefix="sgb")
        self.adapter = SpotGpuBatchFarmAdapter(
            signing_secret=signing_secret, pool_fn=pool_fn
        )
        self.limiter = limiter or TenantTokenBucketLimiter(
            capacity=60, refill_per_sec=10.0
        )
        self.observability = ObservabilityRingBuffer()

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        payload = dict(rec.payload)
        for field in ("estimated_completion_rate_pct", "pool_ack", "fallback_envelope"):
            payload.pop(field, None)
        payload.update(allocation_started=False, checkpoint_verified=False)
        status = rec.status
        if not self.adapter.verify_plan(payload, rec.tenant_id):
            payload.pop("reclaim_resume_hmac", None)
            payload["evidence_scope"] = "legacy_unverified"
            if status not in ("archived", "deleted"):
                status = "legacy_unverified"
                payload["status"] = status
        return {
            "id": rec.id,
            "feature_id": FEATURE_CODE,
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
        req = SpotGpuBatchFarmCreateRequest.model_validate(raw_payload)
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
            event_type=EVENT_TYPE_F58,
            usage_units=1,
            usage_unit_kind="spot_gpu_batch_plans",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F58,
                    source="/api/v2/r17/spot-gpu-batch-farm",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "sku_count": req.sku_count,
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Spot GPU batch job '{resource_id}' not found.")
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
        req = SpotGpuBatchFarmPatchRequest.model_validate(raw_payload)
        current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if current is None:
            raise NotFoundError(f"Spot GPU batch job '{resource_id}' not found.")
        if current.status != "planned" or not self.adapter.verify_plan(
            current.payload, tenant_id
        ):
            raise ConflictError(
                "OWN12_UNVERIFIED_PLAN", "Recreate unverified or archived plan."
            )
        old = current.payload
        request = SpotGpuBatchFarmCreateRequest(
            **{
                key: old[key]
                for key in (
                    "batch_name",
                    "sku_count",
                    "gpu_pool",
                    "checkpoint_every_steps",
                    "total_diffusion_steps",
                    "tenant_bucket_uri",
                    "max_reclaim_retries",
                )
            },
            resume_from_step=req.resume_from_step
            if req.resume_from_step is not None
            else old["resume_from_step"],
            metadata=req.metadata
            if req.metadata is not None
            else old.get("metadata", {}),
        )
        new_payload, _, _ = self.adapter.evaluate(tenant_id=tenant_id, req=request)
        new_status = req.status or "planned"
        new_payload["status"] = new_status
        updated = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=new_status,
            payload_updates=new_payload,
            event_type=f"{EVENT_TYPE_F58}.updated",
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
            event_type=f"{EVENT_TYPE_F58}.deleted",
        )
        return self._serialize(deleted)

    def verify_audit_chain(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        return self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )

    def get_usage_total(self, *, tenant_id: str) -> int:
        return self.repo.get_tenant_usage_total(tenant_id=tenant_id)

    patch = update
    soft_delete = delete
    update_optimistic = update
