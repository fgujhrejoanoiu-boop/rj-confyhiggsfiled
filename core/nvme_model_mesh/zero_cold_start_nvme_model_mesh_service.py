"""R17-F42 Zero-Cold-Start NVMe Model Mesh production service."""

from __future__ import annotations

from typing import Any, Callable

from core.nvme_model_mesh.zero_cold_start_nvme_model_mesh_adapter import (
    NvmeModelMeshAdapter,
)
from core.nvme_model_mesh.zero_cold_start_nvme_model_mesh_schema import (
    NvmeModelMeshCreateRequest,
    NvmeModelMeshUpdateRequest,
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
    TenantCircuitBreaker,
    TenantTokenBucketLimiter,
    canonical_json,
    sha256_hex,
)

EVENT_TYPE_F42 = "com.atelier.r17.zero_cold_start_nvme_model_mesh.v1"


class NvmeModelMeshService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, "R17-F42", "nvme")
        self.adapter = NvmeModelMeshAdapter(
            signing_secret=signing_secret,
            pool_fn=pool_fn,
            circuit_breaker=TenantCircuitBreaker(),
        )
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer(maxlen=1000)

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        status = rec.status
        payload = rec.payload
        if not self.adapter.verify_manifest(payload, rec.tenant_id) or status not in (
            "planned",
            "cancelled",
            "deleted",
        ):
            status = "legacy_unverified"
            payload = {
                "status": status,
                "mount_verified": False,
                "encryption_verified": False,
                "shard_bytes_verified": False,
            }
        return {
            "id": rec.id,
            "feature_id": "R17-F42",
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
        req = NvmeModelMeshCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        evaluated, degraded, fallback_err = self.adapter.mount_model(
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
            event_type=EVENT_TYPE_F42,
            usage_units=1,
            usage_unit_kind="nvme_manifest_records",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F42,
                    source="/api/v2/r17/nvme-model-mesh",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "model_id": evaluated["model_id"],
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"NVMe model mesh entry '{resource_id}' not found.")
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
        req = NvmeModelMeshUpdateRequest.model_validate(raw_payload)
        existing = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if existing is None:
            raise NotFoundError(f"NVMe model mesh entry '{resource_id}' not found.")
        if existing.version != req.expected_version:
            raise ConflictError("OWN12_VERSION_CONFLICT", "Optimistic lock conflict.")
        if not self.adapter.verify_manifest(existing.payload, tenant_id):
            raise ConflictError(
                "OWN12_UNVERIFIED_MANIFEST", "Legacy manifest must be recreated."
            )
        if existing.status == "cancelled":
            raise ConflictError(
                "OWN12_CANCELLED_MANIFEST", "Cancelled manifest cannot be changed."
            )
        old = existing.payload
        request = NvmeModelMeshCreateRequest(
            model_id=old["model_id"],
            size_gb=old["size_gb"],
            storage_tier=old["storage_tier"],
            eviction_policy=req.eviction_policy or old["eviction_policy"],
            shards=old["shards"],
            metadata=old.get("metadata", {}),
        )
        updated_payload, _, _ = self.adapter.mount_model(
            tenant_id=tenant_id, req=request
        )
        new_status = req.status or existing.status
        updated_payload["status"] = new_status
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=new_status,
            payload_updates=updated_payload,
            event_type=EVENT_TYPE_F42,
        )
        return self._serialize(rec)

    def verify(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError("Manifest not found.")
        signed = self.adapter.verify_manifest(rec.payload, tenant_id)
        chain = self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )
        return {
            "valid": bool(
                signed and chain.get("valid") and rec.status in ("planned", "cancelled")
            ),
            "manifest_signature_valid": signed,
            "mount_verified": False,
            "encryption_verified": False,
            "audit_chain": chain,
        }

    update_optimistic = update

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        rec = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=EVENT_TYPE_F42,
        )
        return self._serialize(rec)
