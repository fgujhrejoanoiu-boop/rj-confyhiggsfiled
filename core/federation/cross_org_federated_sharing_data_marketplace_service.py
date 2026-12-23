"""R17-F37 Cross-Org Federated Sharing & Data Marketplace production service."""

from __future__ import annotations

from typing import Any, Callable

from core.federation.cross_org_federated_sharing_data_marketplace_adapter import (
    CrossOrgFederationAdapter,
)
from core.federation.cross_org_federated_sharing_data_marketplace_schema import (
    FederationLinkCreateRequest,
    FederationLinkUpdateRequest,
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
    TenantCircuitBreaker,
    TenantTokenBucketLimiter,
    canonical_json,
    sha256_hex,
)

EVENT_TYPE_F37 = "com.atelier.r17.cross_org_federated_sharing_data_marketplace.v1"


class CrossOrgFederationService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, "R17-F37", "fed")
        self.adapter = CrossOrgFederationAdapter(
            signing_secret=signing_secret,
            pool_fn=pool_fn,
            circuit_breaker=TenantCircuitBreaker(),
        )
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer(maxlen=1000)

    def verify_handshake_token(
        self, *, tenant_id: str, partner_org_id: str, token: str
    ) -> bool:
        return self.adapter.verify_handshake_token(
            tenant_id=tenant_id, partner_org_id=partner_org_id, token=token
        )

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        payload = dict(rec.payload)
        payload.pop("federation_token", None)
        payload.pop("partner_ack", None)
        status = rec.status
        if payload.get("handshake_mode") != "local_preview":
            payload["sla_met"] = None
            payload["evidence_scope"] = "legacy_unverified"
            if status in {"active", "failover", "degraded"}:
                status = "legacy_unverified"
                payload["status"] = status
        return {
            "id": rec.id,
            "feature_id": "R17-F37",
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
        req = FederationLinkCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        evaluated, degraded, fallback_err = self.adapter.negotiate_link(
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
            event_type=EVENT_TYPE_F37,
            usage_units=len(evaluated["shared_capabilities"]),
            usage_unit_kind="federated_capabilities",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F37,
                    source="/api/v2/r17/federation",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "partner_org_id": req.partner_org_id,
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Federation link '{resource_id}' not found.")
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
        req = FederationLinkUpdateRequest.model_validate(raw_payload)
        existing = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if existing is None:
            raise NotFoundError(f"Federation link '{resource_id}' not found.")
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
            event_type=EVENT_TYPE_F37,
        )
        return self._serialize(rec)

    update_optimistic = update

    def healthz(self, *, tenant_id: str) -> dict[str, Any]:
        return {"status": "ok", "scope": "local_preview_only"}

    def verify(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        if self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id) is None:
            raise NotFoundError("Preview not found.")
        return {
            **self.repo.verify_audit_chain(
                tenant_id=tenant_id, resource_id=resource_id
            ),
            "scope": "local_audit_only",
        }

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        rec = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=EVENT_TYPE_F37,
        )
        return self._serialize(rec)
