"""R17-F54 Failed-Run Zero-Charge & Auto-Retry production service."""

from __future__ import annotations

from typing import Any, Callable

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
from core.zero_charge_retry.failed_run_zero_charge_auto_retry_adapter import (
    ZeroChargeRetryAdapter,
)
from core.zero_charge_retry.failed_run_zero_charge_auto_retry_schema import (
    ZeroChargeRetryCreateRequest,
    ZeroChargeRetryPatchRequest,
)

EVENT_TYPE_F54 = "com.atelier.r17.failed_run_zero_charge_auto_retry.v1"


class ZeroChargeRetryService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(
            db, feature_code="R17-F54", id_prefix="zcretry"
        )
        self.adapter = ZeroChargeRetryAdapter(
            signing_secret=signing_secret,
            pool_fn=pool_fn,
            circuit_breaker=TenantCircuitBreaker(),
        )
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer(maxlen=1000)

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        payload = dict(rec.payload)
        for key in ("refund_receipt_sha256", "refund_ledger_hmac", "retry_pool_ack"):
            payload.pop(key, None)
        status = rec.status
        if payload.get("evidence_scope") != "local_preview":
            payload.pop("refund_credits", None)
            payload["retry_scheduled"] = False
            payload["evidence_scope"] = "legacy_unverified"
            if status not in {"archived", "deleted"}:
                status = "legacy_unverified"
                payload["status"] = status
        return {
            "id": rec.id,
            "feature_id": "R17-F54",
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
        req = ZeroChargeRetryCreateRequest.model_validate(raw_payload)
        request_data = req.model_dump(mode="json")
        request_data["billed_credits"] = format(req.billed_credits, ".4f")
        fingerprint = sha256_hex(canonical_json(request_data))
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
            event_type=EVENT_TYPE_F54,
            usage_units=1,
            usage_unit_kind="qa_refund_evaluations",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F54,
                    source="/api/v2/r17/zero-charge-retry",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "run_id": evaluated["run_id"],
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Zero-charge retry record '{resource_id}' not found.")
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
        req = ZeroChargeRetryPatchRequest.model_validate(raw_payload)
        existing = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if existing is None:
            raise NotFoundError(f"Zero-charge retry record '{resource_id}' not found.")
        updated_payload = dict(existing.payload)
        new_status = req.status
        updated_payload["status"] = new_status
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=new_status,
            payload_updates=updated_payload,
            event_type=EVENT_TYPE_F54,
        )
        return self._serialize(rec)

    update_optimistic = update

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        rec = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=EVENT_TYPE_F54,
        )
        return self._serialize(rec)

    patch = update
    soft_delete = delete

    def healthz(self, *, tenant_id: str) -> dict[str, Any]:
        return {"status": "ok", "scope": "local_preview_only"}

    def verify(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        if self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id) is None:
            raise NotFoundError("Preview not found.")
        return {
            **self.verify_audit_chain(tenant_id=tenant_id, resource_id=resource_id),
            "scope": "local_audit_only",
        }

    def verify_audit_chain(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        return self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )

    def get_usage_total(self, *, tenant_id: str) -> int:
        return self.repo.get_tenant_usage_total(tenant_id=tenant_id)
