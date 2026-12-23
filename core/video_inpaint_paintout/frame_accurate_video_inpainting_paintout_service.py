"""Service layer for R17-F56 Frame-Accurate Video Inpainting & Paintout."""

from __future__ import annotations

from typing import Any, Callable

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
from core.video_inpaint_paintout.frame_accurate_video_inpainting_paintout_adapter import (
    VideoInpaintPaintoutAdapter,
)
from core.video_inpaint_paintout.frame_accurate_video_inpainting_paintout_schema import (
    EVENT_TYPE_F56,
    VideoInpaintPaintoutCreateRequest,
    VideoInpaintPaintoutPatchRequest,
)


class VideoInpaintPaintoutService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.db = db
        self.repo = R17FeatureRepository(db, feature_code="R17-F56", id_prefix="vip")
        self.adapter = VideoInpaintPaintoutAdapter(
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
        payload["production_verified"] = False
        payload.pop("mask_drift_px", None)
        payload.pop("meets_15s_kpi", None)
        payload.pop("frame_attestation_hmac", None)
        payload.pop("mask_track_sha256", None)
        payload.pop("bidirectional_tracking", None)
        payload["mask_tracking_verified"] = False
        payload.pop("fallback_mode", None)
        status = rec.status
        if not self.adapter.verify_plan(payload, rec.tenant_id):
            payload.pop("plan_signature", None)
            payload["evidence_scope"] = "legacy_unverified"
            if status != "deleted":
                status = "legacy_unverified"
                payload["status"] = status
        return {
            "id": rec.id,
            "feature_id": "R17-F56",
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
        req = VideoInpaintPaintoutCreateRequest.model_validate(raw_payload)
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
            event_type=EVENT_TYPE_F56,
            usage_units=1,
            usage_unit_kind="inpaint_video_plans",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F56,
                    source="/api/v2/r17/video-inpaint-paintout",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "total_frames": evaluated["total_frames"],
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Video inpaint job '{resource_id}' not found.")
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
        req = VideoInpaintPaintoutPatchRequest.model_validate(raw_payload)
        current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if current is None:
            raise NotFoundError(f"Video inpaint job '{resource_id}' not found.")
        if current.status != "planned" or not self.adapter.verify_plan(
            current.payload, tenant_id
        ):
            raise ConflictError(
                "OWN12_UNVERIFIED_PLAN", "Recreate the unverified video plan."
            )
        old = current.payload
        request = VideoInpaintPaintoutCreateRequest(
            clip_id=old["clip_id"],
            resolution=old["resolution"],
            duration_sec=old["duration_sec"],
            fps=old["fps"],
            keyframe_indices=old["keyframe_indices"],
            inpaint_target=old["inpaint_target"],
            mask_track_mode=req.mask_track_mode or old["mask_track_mode"],
            metadata=req.metadata
            if req.metadata is not None
            else old.get("metadata", {}),
        )
        new_payload, _, _ = self.adapter.evaluate(tenant_id=tenant_id, req=request)
        new_status = "planned"
        updated = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=new_status,
            payload_updates=new_payload,
            event_type=f"{EVENT_TYPE_F56}.updated",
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
            event_type=f"{EVENT_TYPE_F56}.deleted",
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
