"""R17-F55 Multi-View Product-Shoot Consistency production service."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.multiview_product_shoot.multi_view_product_shoot_consistency_adapter import (
    MultiviewProductShootAdapter,
)
from core.multiview_product_shoot.multi_view_product_shoot_consistency_schema import (
    MultiviewProductShootCreateRequest,
    MultiviewProductShootPatchRequest,
)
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
    TenantCircuitBreaker,
    TenantTokenBucketLimiter,
    canonical_json,
    sha256_hex,
)

EVENT_TYPE_F55 = "com.atelier.r17.multi_view_product_shoot_consistency.v1"


class MultiviewProductShootService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, feature_code="R17-F55", id_prefix="mvps")
        self.adapter = MultiviewProductShootAdapter(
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
        status = rec.status
        payload["production_verified"] = False
        payload.pop("render_pool_ack", None)
        if not self.adapter.verify_plan(payload, rec.tenant_id):
            payload.pop("shoot_signature_hmac", None)
            payload["evidence_scope"] = "legacy_unverified"
            if status not in ("archived", "deleted"):
                status = "legacy_unverified"
                payload["status"] = status
        return {
            "id": rec.id,
            "feature_id": "R17-F55",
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
        req = MultiviewProductShootCreateRequest.model_validate(raw_payload)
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
            event_type=EVENT_TYPE_F55,
            usage_units=1,
            usage_unit_kind="sku_multiview_plans",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F55,
                    source="/api/v2/r17/multiview-product-shoot",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "sku_id": evaluated["sku_id"],
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Multi-view product-shoot '{resource_id}' not found.")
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
        req = MultiviewProductShootPatchRequest.model_validate(raw_payload)
        existing = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if existing is None:
            raise NotFoundError(f"Multi-view product-shoot '{resource_id}' not found.")
        if (
            existing.status != "archived"
            and not self.adapter.verify_plan(existing.payload, tenant_id)
            and req.status == "archived"
            and req.ic_light_preset is None
            and req.metadata is None
        ):
            rec = self.repo.update_optimistic(
                tenant_id=tenant_id,
                actor_id=actor_id,
                resource_id=resource_id,
                expected_version=req.expected_version,
                new_status="archived",
                payload_updates={"status": "archived"},
                event_type=EVENT_TYPE_F55,
            )
            return self._serialize(rec)
        if existing.status == "archived" or not self.adapter.verify_plan(
            existing.payload, tenant_id
        ):
            raise ConflictError(
                "OWN12_UNVERIFIED_PLAN", "Archive or recreate the unverified plan."
            )
        old = existing.payload
        request = MultiviewProductShootCreateRequest(
            sku_id=old["sku_id"],
            brand_vault_id=old["brand_vault_id"],
            camera_views=old["camera_views"],
            inpaint_mask_lock=old["inpaint_mask_lock"],
            logo_ocr_target=old["logo_ocr_target"],
            ic_light_preset=req.ic_light_preset or old["ic_light_preset"],
            metadata=req.metadata
            if req.metadata is not None
            else old.get("metadata", {}),
        )
        updated_payload, _, _ = self.adapter.evaluate(tenant_id=tenant_id, req=request)
        new_status = req.status or existing.status
        updated_payload["status"] = new_status
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=new_status,
            payload_updates=updated_payload,
            event_type=EVENT_TYPE_F55,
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
            event_type=EVENT_TYPE_F55,
        )
        return self._serialize(rec)

    patch = update
    soft_delete = delete

    def verify_audit_chain(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        return self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )

    def get_usage_total(self, *, tenant_id: str) -> int:
        return self.repo.get_tenant_usage_total(tenant_id=tenant_id)
