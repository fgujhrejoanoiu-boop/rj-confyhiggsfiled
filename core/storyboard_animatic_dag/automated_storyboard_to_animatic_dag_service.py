"""R17-F64 Automated Storyboard-to-Animatic DAG production service."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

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
from core.storyboard_animatic_dag.automated_storyboard_to_animatic_dag_adapter import (
    StoryboardAnimaticDagAdapter,
)
from core.storyboard_animatic_dag.automated_storyboard_to_animatic_dag_schema import (
    StoryboardAnimaticDagCreateRequest,
    StoryboardAnimaticDagPatchRequest,
)

EVENT_TYPE_F64 = "com.atelier.r17.automated_storyboard_to_animatic_dag.v1"


class StoryboardAnimaticDagService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, feature_code="R17-F64", id_prefix="sad")
        self.adapter = StoryboardAnimaticDagAdapter(
            signing_secret=signing_secret,
            pool_fn=pool_fn,
            circuit_breaker=TenantCircuitBreaker(
                failure_threshold=5, open_window_sec=30.0
            ),
        )
        self.limiter = limiter or TenantTokenBucketLimiter(
            capacity=60, refill_per_sec=10.0
        )
        self.observability = ObservabilityRingBuffer()

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        return {
            "id": rec.id,
            "feature_id": "R17-F64",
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
        req = StoryboardAnimaticDagCreateRequest.model_validate(raw_payload)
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
            event_type=EVENT_TYPE_F64,
            usage_units=len(req.shots),
            usage_unit_kind="animatic_shots",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F64,
                    source="/api/v2/r17/storyboard-animatic-dag",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "project_id": evaluated["project_id"],
                        "shot_count": len(req.shots),
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Storyboard animatic DAG '{resource_id}' not found.")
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
        req = StoryboardAnimaticDagPatchRequest.model_validate(raw_payload)
        existing = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if existing is None:
            raise NotFoundError(f"Storyboard animatic DAG '{resource_id}' not found.")
        updated_payload = dict(existing.payload)
        if req.shots is not None:
            updated_payload["shots"] = [shot.model_dump() for shot in req.shots]
            updated_payload["total_animatic_sec"] = round(
                sum(s.duration_sec for s in req.shots), 2
            )
            i2v_model = updated_payload.get("i2v_model", "wan2_2_5b")
            sec_per_shot = 14.5 if i2v_model == "wan2_2_5b" else 22.0
            estimated_build_sec = round(len(req.shots) * sec_per_shot, 2)
            updated_payload["estimated_build_sec"] = estimated_build_sec
            updated_payload["meets_4m_kpi"] = estimated_build_sec < 240.0
        if req.metadata is not None:
            updated_payload["metadata"] = dict(req.metadata)
        new_status = req.status or existing.status
        updated_payload["status"] = new_status
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=new_status,
            payload_updates=updated_payload,
            event_type=EVENT_TYPE_F64,
        )
        return self._serialize(rec)

    patch = update
    update_optimistic = update

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        rec = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=EVENT_TYPE_F64,
        )
        return self._serialize(rec)

    soft_delete = delete

    def verify_audit_chain(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        return self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )

    def get_usage_total(self, *, tenant_id: str) -> int:
        return self.repo.get_tenant_usage_total(tenant_id=tenant_id)
