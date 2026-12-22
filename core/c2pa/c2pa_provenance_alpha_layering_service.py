"""Service layer for R17-F08 (C2PA Provenance & Alpha Layering)."""

from __future__ import annotations

from typing import Any, Callable

from core.c2pa.c2pa_provenance_alpha_layering_adapter import C2PAProvenanceAdapter
from core.c2pa.c2pa_provenance_alpha_layering_schema import (
    C2PAProvenanceCreateRequest,
    C2PAProvenanceUpdateRequest,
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
    TenantTokenBucketLimiter,
    canonical_json,
    sha256_hex,
)

FEATURE_ID = "R17-F08"
CLOUD_EVENT_TYPE = "com.atelier.r17.c2pa_provenance_alpha_layering.v1"
CLOUD_EVENT_SOURCE = "/core/c2pa/r17-f08"


class C2PAProvenanceService:
    """Persistent multi-tenant service for R17-F08 C2PA Provenance & Alpha Layering."""

    def __init__(
        self,
        db: R17Batch1Database,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, FEATURE_ID, "c2pa")
        self.adapter = C2PAProvenanceAdapter(
            signing_secret=signing_secret,
            pool_fn=pool_fn,
        )
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer()

    def _emit_event(
        self,
        *,
        subject: str,
        tenant_id: str,
        actor_id: str,
        action: str,
        extra: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        data: dict[str, Any] = {
            "feature_id": FEATURE_ID,
            "tenant_id": tenant_id,
            "actor_id": actor_id,
            "action": action,
        }
        if extra:
            data.update(extra)
        event = CloudEventEnvelope.build(
            event_type=CLOUD_EVENT_TYPE,
            source=CLOUD_EVENT_SOURCE,
            subject=subject,
            data=data,
        )
        return self.observability.record(event)

    def _serialize(
        self,
        record: StoredRecord,
        *,
        is_replay: bool | None = None,
    ) -> dict[str, Any]:
        result: dict[str, Any] = {
            "feature_id": FEATURE_ID,
            "id": record.id,
            "tenant_id": record.tenant_id,
            "idempotency_key": record.idempotency_key,
            "request_fingerprint": record.request_fingerprint,
            "status": record.status,
            "version": record.version,
            "payload": record.payload,
            "audit_checksum": record.audit_checksum,
            "deleted_at": record.deleted_at,
            "created_at": record.created_at,
            "updated_at": record.updated_at,
        }
        if is_replay is not None:
            result["idempotent_replay"] = is_replay
        return result

    def create_or_replay(
        self,
        tenant_id: str,
        actor_id: str,
        idempotency_key: str,
        raw_payload: dict[str, Any],
    ) -> tuple[dict[str, Any], bool]:
        """Idempotently sign a C2PA 2.1 manifest and persist alpha layering provenance."""
        self.limiter.consume(tenant_id)
        validated = C2PAProvenanceCreateRequest.model_validate(raw_payload)
        request_data = validated.model_dump(mode="json")
        request_fingerprint = sha256_hex(canonical_json(request_data))

        quota = self.adapter.check_isolate_quota(
            isolate_memory_mb=validated.isolate_memory_mb,
            isolate_cpu_ms=validated.isolate_cpu_ms,
            abi_version=validated.abi_version,
        )
        manifest_result = self.adapter._build_signed_manifest(
            tenant_id=tenant_id,
            request_data=request_data,
            isolate_quota=quota,
            execution_mode="local_manifest",
            idempotency_key=idempotency_key,
        )
        stored_payload: dict[str, Any] = {
            **request_data,
            "manifest": manifest_result,
            "degraded_fallback_used": False,
            "error_envelope": None,
            "isolate_callback_state": "reserved"
            if self.adapter.pool_fn is not None
            else "not_configured",
            "isolate_execution_verified": False,
            "notes": None,
        }
        record, is_replay = self.repo.create_idempotent(
            tenant_id=tenant_id,
            actor_id=actor_id,
            idempotency_key=idempotency_key,
            request_fingerprint=request_fingerprint,
            status="signed",
            payload=stored_payload,
            event_type=CLOUD_EVENT_TYPE,
            usage_units=1 + len(validated.alpha_layers),
            usage_unit_kind="c2pa_manifest_sign",
        )
        if not is_replay and self.adapter.pool_fn is not None:
            result, degraded, error = self.adapter.sign_and_layer(
                tenant_id=tenant_id,
                request_data=request_data,
                idempotency_key=idempotency_key,
            )
            record = self.repo.update_optimistic(
                tenant_id=tenant_id,
                actor_id=actor_id,
                resource_id=record.id,
                expected_version=record.version,
                new_status=record.status,
                payload_updates={
                    "manifest": result,
                    "degraded_fallback_used": degraded,
                    "error_envelope": error,
                    "isolate_callback_state": "fallback"
                    if degraded
                    else "callback_returned",
                },
                event_type=CLOUD_EVENT_TYPE,
            )
        self._emit_event(
            subject=record.id,
            tenant_id=tenant_id,
            actor_id=actor_id,
            action="create_replay" if is_replay else "create",
            extra={
                "status": record.status,
                "version": record.version,
                "idempotent_replay": is_replay,
                "degraded_fallback_used": record.payload.get(
                    "degraded_fallback_used", False
                ),
            },
        )
        return self._serialize(record, is_replay=is_replay), is_replay

    def get(self, tenant_id: str, resource_id: str) -> dict[str, Any]:
        """Fetch an active tenant-scoped C2PA provenance record."""
        self.limiter.consume(tenant_id)
        record = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if record is None:
            raise NotFoundError(f"{FEATURE_ID} resource '{resource_id}' not found.")
        return self._serialize(record)

    def list_items(
        self,
        tenant_id: str,
        limit: int = 50,
        offset: int = 0,
    ) -> list[dict[str, Any]]:
        """List active tenant-scoped C2PA provenance records."""
        self.limiter.consume(tenant_id)
        records = self.repo.list_for_tenant(
            tenant_id=tenant_id,
            limit=limit,
            offset=offset,
        )
        return [self._serialize(record) for record in records]

    def update_optimistic(
        self,
        tenant_id: str,
        actor_id: str,
        resource_id: str,
        raw_payload: dict[str, Any],
    ) -> dict[str, Any]:
        """Update status and optional notes using optimistic version locking."""
        self.limiter.consume(tenant_id)
        validated = C2PAProvenanceUpdateRequest.model_validate(raw_payload)
        payload_updates: dict[str, Any] = {}
        if validated.notes is not None:
            payload_updates["notes"] = validated.notes
        current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if current is None:
            raise NotFoundError(f"{FEATURE_ID} resource '{resource_id}' not found.")
        if current.status in {"quarantined", "revoked"} and validated.status in {
            "signed",
            "verified",
        }:
            raise ConflictError(
                "F08_INTEGRITY_CONFLICT",
                "Quarantined or revoked manifests cannot be restored by status update.",
            )
        if (
            validated.status == "verified"
            and not self._verify_record_manifest(current)["valid"]
        ):
            raise ConflictError(
                "F08_INTEGRITY_CONFLICT", "Local manifest integrity is not established."
            )
        record = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=validated.expected_version,
            new_status=validated.status,
            payload_updates=payload_updates,
            event_type=CLOUD_EVENT_TYPE,
        )
        self._emit_event(
            subject=record.id,
            tenant_id=tenant_id,
            actor_id=actor_id,
            action="update",
            extra={
                "status": record.status,
                "version": record.version,
            },
        )
        return self._serialize(record)

    def delete(self, tenant_id: str, actor_id: str, resource_id: str) -> dict[str, Any]:
        """Soft-delete a C2PA provenance record without decrementing usage ledger."""
        self.limiter.consume(tenant_id)
        record = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=CLOUD_EVENT_TYPE,
        )
        self._emit_event(
            subject=record.id,
            tenant_id=tenant_id,
            actor_id=actor_id,
            action="delete",
            extra={
                "status": record.status,
                "version": record.version,
            },
        )
        return self._serialize(record)

    def _verify_record_manifest(self, record: StoredRecord) -> dict[str, Any]:
        try:
            payload = record.payload
            manifest = payload["manifest"]
            request = C2PAProvenanceCreateRequest.model_validate(
                {k: payload[k] for k in C2PAProvenanceCreateRequest.model_fields}
            ).model_dump(mode="json")
            quota = self.adapter.check_isolate_quota(
                isolate_memory_mb=request["isolate_memory_mb"],
                isolate_cpu_ms=request["isolate_cpu_ms"],
                abi_version=request["abi_version"],
            )
            expected = self.adapter._build_signed_manifest(
                tenant_id=record.tenant_id,
                request_data=request,
                isolate_quota=quota,
                execution_mode="local_manifest",
                idempotency_key=record.idempotency_key,
            )
            signature = self.adapter.verify_manifest_signature(manifest)
            binding = sha256_hex(
                canonical_json(request)
            ) == record.request_fingerprint and all(
                manifest.get(k) == expected[k]
                for k in (
                    "manifest_core",
                    "alpha_composite_digest_sha256",
                    "isolate_quota",
                    "c2pa_version",
                    "c2pa_interoperability_verified",
                )
            )
            return {
                **signature,
                "record_binding_valid": binding,
                "valid": bool(signature["valid"] and binding),
            }
        except (ValueError, KeyError, TypeError, AttributeError):
            return {"valid": False, "record_binding_valid": False}

    def verify(self, tenant_id: str, resource_id: str) -> dict[str, Any]:
        """Verify the stored audit chain and local manifest integrity."""
        self.limiter.consume(tenant_id)
        record = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if record is None:
            raise NotFoundError(f"{FEATURE_ID} resource '{resource_id}' not found.")
        audit_chain = self.repo.verify_audit_chain(
            tenant_id=tenant_id,
            resource_id=resource_id,
        )
        manifest = record.payload.get("manifest", {})
        if not isinstance(manifest, dict):
            manifest = {}
        manifest_verification = self._verify_record_manifest(record)

        valid = bool(
            audit_chain.get("valid", False)
            and manifest_verification.get("valid", False)
            and record.status in {"signed", "verified"}
        )
        self._emit_event(
            subject=record.id,
            tenant_id=tenant_id,
            actor_id="system",
            action="verify",
            extra={
                "valid": valid,
                "status": record.status,
            },
        )
        return {
            "feature_id": FEATURE_ID,
            "id": record.id,
            "tenant_id": record.tenant_id,
            "status": record.status,
            "version": record.version,
            "valid": valid,
            "audit_chain": audit_chain,
            "manifest_verification": manifest_verification,
            "verification_scope": "local_manifest_integrity",
            "c2pa_interoperability_verified": False,
            "alpha_composite_digest_sha256": manifest.get(
                "alpha_composite_digest_sha256"
            ),
            "usage_total": self.repo.get_tenant_usage_total(tenant_id=tenant_id),
        }

    def healthz(self, tenant_id: str = "system") -> dict[str, Any]:
        """Report database connectivity, per-tenant circuit state, and observability count."""
        usage_total = self.repo.get_tenant_usage_total(tenant_id=tenant_id)
        circuit_state = self.adapter.circuit_state(tenant_id)
        return {
            "feature_id": FEATURE_ID,
            "status": "degraded" if circuit_state == "open" else "ok",
            "tenant_id": tenant_id,
            "circuit_breaker_state": circuit_state,
            "db_connected": True,
            "tenant_usage_total": usage_total,
            "recent_events_count": len(self.observability.recent(limit=1000)),
        }
