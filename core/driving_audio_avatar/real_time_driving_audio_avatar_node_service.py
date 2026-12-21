"""Service layer for R17-F57 Real-Time Driving-Audio Avatar Node."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.driving_audio_avatar.real_time_driving_audio_avatar_node_adapter import (
    DrivingAudioAvatarAdapter,
)
from core.driving_audio_avatar.real_time_driving_audio_avatar_node_schema import (
    EVENT_TYPE_F57,
    FEATURE_CODE,
    DrivingAudioAvatarCreateRequest,
    DrivingAudioAvatarPatchRequest,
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

_CLOUDEVENT_SOURCE = "/api/v2/r17/driving-audio-avatar"


class DrivingAudioAvatarService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.db = db
        self.repo = R17FeatureRepository(db, feature_code=FEATURE_CODE, id_prefix="dav")
        self.adapter = DrivingAudioAvatarAdapter(
            signing_secret=signing_secret, pool_fn=pool_fn
        )
        self.limiter = limiter or TenantTokenBucketLimiter(
            capacity=60, refill_per_sec=10.0
        )
        self.observability = ObservabilityRingBuffer()

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        status = (
            rec.status
            if rec.status in {"archived", "deleted"}
            else "blocked_pending_consent"
        )
        settings = (
            "engine",
            "target_fps",
            "audio_sample_rate_hz",
            "teeth_restoration_pass",
            "duration_sec",
        )
        payload = {key: rec.payload[key] for key in settings if key in rec.payload}
        payload.update(status=status, consent_verified=False, worker_dispatched=False)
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
        req = DrivingAudioAvatarCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        evaluated, degraded, fallback_err = self.adapter.evaluate(
            tenant_id=tenant_id, req=req
        )
        evaluated["degraded_fallback_used"] = degraded
        if degraded and fallback_err is not None:
            evaluated["fallback_envelope"] = fallback_err

        usage_units = 1
        rec, is_replay = self.repo.create_idempotent(
            tenant_id=tenant_id,
            actor_id=actor_id,
            idempotency_key=idempotency_key,
            request_fingerprint=fingerprint,
            status=evaluated["status"],
            payload=evaluated,
            event_type=EVENT_TYPE_F57,
            usage_units=usage_units,
            usage_unit_kind="avatar_configuration_previews",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F57,
                    source=_CLOUDEVENT_SOURCE,
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "engine": req.engine,
                        "usage_units": usage_units,
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Driving-audio avatar node '{resource_id}' not found.")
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
        req = DrivingAudioAvatarPatchRequest.model_validate(raw_payload)
        current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if current is None:
            raise NotFoundError(f"Driving-audio avatar node '{resource_id}' not found.")
        new_payload = dict(current.payload)
        if req.teeth_restoration_pass is not None:
            new_payload["teeth_restoration_pass"] = req.teeth_restoration_pass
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
            event_type=f"{EVENT_TYPE_F57}.updated",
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
            event_type=f"{EVENT_TYPE_F57}.deleted",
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
