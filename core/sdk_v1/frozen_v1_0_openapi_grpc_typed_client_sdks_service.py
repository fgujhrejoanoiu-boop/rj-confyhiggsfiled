"""R17-F16 Frozen v1.0 OpenAPI/gRPC & Typed Client SDKs production service."""

from __future__ import annotations

from typing import Any, Callable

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
    TenantCircuitBreaker,
    TenantTokenBucketLimiter,
    canonical_json,
    sha256_hex,
)
from core.sdk_v1.frozen_v1_0_openapi_grpc_typed_client_sdks_adapter import (
    FrozenSDKv1Adapter,
)
from core.sdk_v1.frozen_v1_0_openapi_grpc_typed_client_sdks_schema import (
    SDKv1CreateRequest,
    SDKv1UpdateRequest,
)

EVENT_TYPE_F16 = "com.atelier.r17.frozen_v1_0_openapi_grpc_typed_client_sdks.v1"


class FrozenSDKv1Service:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, "R17-F16", "sdk")
        self.adapter = FrozenSDKv1Adapter(
            signing_secret=signing_secret,
            pool_fn=pool_fn,
            circuit_breaker=TenantCircuitBreaker(),
        )
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer(maxlen=1000)

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        return {
            "id": rec.id,
            "feature_id": "R17-F16",
            "tenant_id": rec.tenant_id,
            "idempotency_key": rec.idempotency_key,
            "status": rec.status,
            "version": rec.version,
            "audit_checksum": rec.audit_checksum,
            "payload": {
                **rec.payload,
                "live_contract_verified": False,
                "sdk_packages_published": False,
                "signature_verified": self.adapter.verify_manifest(
                    rec.tenant_id, rec.payload
                ),
            },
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
        req = SDKv1CreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        evaluated, degraded, fallback_err = FrozenSDKv1Adapter(
            signing_secret=self.adapter.signing_secret
        ).build_sdk_contract(tenant_id=tenant_id, req=req)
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
            event_type=EVENT_TYPE_F16,
            usage_units=1,
            usage_unit_kind="sdk_contracts",
        )
        if not is_replay:
            if self.adapter.pool_fn is not None:
                evaluated, degraded, fallback_err = self.adapter.build_sdk_contract(
                    tenant_id=tenant_id, req=req
                )
                evaluated["degraded_fallback_used"] = degraded
                if degraded and fallback_err is not None:
                    evaluated["fallback_envelope"] = fallback_err
                rec = self.repo.update_optimistic(
                    tenant_id=tenant_id,
                    actor_id=actor_id,
                    resource_id=rec.id,
                    expected_version=rec.version,
                    new_status=evaluated["status"],
                    payload_updates=evaluated,
                    event_type=EVENT_TYPE_F16,
                )
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F16,
                    source="/api/v2/rj_confyhiggsfiled/frozen-v1-0-openapi-grpc-typed-client-sdks",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "api_version": req.api_version,
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"SDK contract '{resource_id}' not found.")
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

    def update_optimistic(
        self,
        *,
        tenant_id: str,
        actor_id: str,
        resource_id: str,
        raw_payload: dict[str, Any],
    ) -> dict[str, Any]:
        self.limiter.consume(tenant_id)
        req = SDKv1UpdateRequest.model_validate(raw_payload)
        current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if current is None:
            raise NotFoundError("SDK contract not found.")
        if req.status in {"frozen", "draft"} and req.status != current.status:
            raise ConflictError(
                "F16_IMMUTABLE_CONTRACT",
                "Create a new contract instead of changing the freeze state.",
            )
        updates: dict[str, Any] = {}
        if req.release_note is not None:
            updates["release_note"] = req.release_note
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=req.status,
            payload_updates=updates,
            event_type=EVENT_TYPE_F16,
        )
        return self._serialize(rec)

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        rec = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=EVENT_TYPE_F16,
        )
        return {
            "id": rec.id,
            "status": rec.status,
            "deleted_at": rec.deleted_at,
            "audit_checksum": rec.audit_checksum,
        }

    def verify(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"SDK contract '{resource_id}' not found.")
        return {
            "id": rec.id,
            "feature_id": "R17-F16",
            "status": rec.status,
            "sdk_digest": rec.payload.get("sdk_digest"),
            "signature_verified": self.adapter.verify_manifest(
                rec.tenant_id, rec.payload
            ),
            "live_contract_verified": False,
            **self.repo.verify_audit_chain(
                tenant_id=tenant_id, resource_id=resource_id
            ),
        }

    def healthz(self, *, tenant_id: str = "system") -> dict[str, Any]:
        return {
            "feature_id": "R17-F16",
            "owner": "R17",
            "circuit_state": self.adapter.circuit_breaker.state(tenant_id),
            "recent_events": len(self.observability.recent(1000)),
        }
