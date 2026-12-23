"""Service layer for R17-F77 Sovereign Creator Workflow Marketplace."""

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
    TenantTokenBucketLimiter,
    canonical_json,
    sha256_hex,
)
from core.sovereign_workflow_marketplace.sovereign_creator_workflow_marketplace_adapter import (
    SovereignWorkflowMarketplaceAdapter,
)
from core.sovereign_workflow_marketplace.sovereign_creator_workflow_marketplace_schema import (
    EVENT_TYPE_F77,
    SovereignWorkflowMarketplaceCreateRequest,
    SovereignWorkflowMarketplacePatchRequest,
)


class SovereignWorkflowMarketplaceService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.db = db
        self.repo = R17FeatureRepository(db, feature_code="R17-F77", id_prefix="mkt")
        self.adapter = SovereignWorkflowMarketplaceAdapter(
            signing_secret=signing_secret, pool_fn=pool_fn
        )
        self.limiter = limiter or TenantTokenBucketLimiter(
            capacity=60, refill_per_sec=10.0
        )
        self.observability = ObservabilityRingBuffer()

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        current = rec.payload
        is_v2 = current.get("envelope_version") == 2
        status = "encrypted_draft" if is_v2 else "legacy_unverified"
        # Explicit safe projection: no ciphertext, salts, graph hash or arbitrary metadata.
        payload = {
            key: current[key]
            for key in (
                "listing_slug",
                "creator_id",
                "royalty_per_run_usd",
                "run_count_estimate",
                "projected_royalty_usd",
            )
            if key in current
        }
        payload.update(
            status=status,
            hidden_graph_enforced=is_v2,
            publication_authorized=False,
            royalty_projection_only=True,
            r20_royalty_settlement_id=None,
            creator_bound_to_actor=is_v2,
        )
        return {
            "id": rec.id,
            "feature_id": "R17-F77",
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
        req = SovereignWorkflowMarketplaceCreateRequest.model_validate(raw_payload)
        if req.creator_id != actor_id:
            raise ValueError("Creator must match the authenticated actor.")
        fp_data = req.model_dump()
        fp_data["workflow_dag_json"] = sha256_hex(req.workflow_dag_json)
        fingerprint = sha256_hex(canonical_json(fp_data))
        evaluated, degraded, fallback_err = self.adapter.evaluate(
            tenant_id=tenant_id, req=req
        )
        evaluated["creator_bound_to_actor"] = True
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
            event_type=EVENT_TYPE_F77,
            usage_units=1,
            usage_unit_kind="marketplace_encrypted_dags",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F77,
                    source="/api/v2/r17/sovereign-workflow-marketplace",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "listing_slug": req.listing_slug,
                        "creator_id": req.creator_id,
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Marketplace listing '{resource_id}' not found.")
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
        req = SovereignWorkflowMarketplacePatchRequest.model_validate(raw_payload)
        current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if current is None:
            raise NotFoundError(f"Marketplace listing '{resource_id}' not found.")
        if (
            current.payload.get("envelope_version") != 2
            or current.payload.get("creator_id") != actor_id
        ):
            raise NotFoundError("Editable creator draft not found.")
        new_payload = dict(current.payload)
        if req.metadata is not None:
            new_payload["encrypted_metadata"] = self.adapter.seal_metadata(
                tenant_id=tenant_id,
                slug=current.payload["listing_slug"],
                creator=actor_id,
                metadata=req.metadata,
            )
        new_status = req.status or current.status
        new_payload["status"] = new_status
        updated = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=new_status,
            payload_updates=new_payload,
            event_type=f"{EVENT_TYPE_F77}.updated",
        )
        return self._serialize(updated)

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        self.limiter.consume(tenant_id)
        current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if (
            current is None
            or current.payload.get("envelope_version") != 2
            or current.payload.get("creator_id") != actor_id
        ):
            raise NotFoundError("Deletable creator draft not found.")
        deleted = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=f"{EVENT_TYPE_F77}.deleted",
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
