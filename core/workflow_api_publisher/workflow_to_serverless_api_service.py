"""R17-F44 1-Click Workflow-to-Serverless API production service."""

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
from core.workflow_api_publisher.workflow_to_serverless_api_adapter import (
    WorkflowApiPublisherAdapter,
)
from core.workflow_api_publisher.workflow_to_serverless_api_schema import (
    WorkflowApiEndpointCreateRequest,
    WorkflowApiEndpointUpdateRequest,
)

EVENT_TYPE_F44 = "com.atelier.r17.one_click_workflow_to_serverless_api.v1"
SOURCE_F44 = "/api/v2/r17/workflow-api-publisher"


class WorkflowApiPublisherService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, "R17-F44", "wfapi")
        self.adapter = WorkflowApiPublisherAdapter(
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
                "deployment_verified": False,
                "scope_enforcement_verified": False,
            }
        return {
            "id": rec.id,
            "feature_id": "R17-F44",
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
        req = WorkflowApiEndpointCreateRequest.model_validate(raw_payload)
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
            event_type=EVENT_TYPE_F44,
            usage_units=1,
            usage_unit_kind="workflow_contract_records",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F44,
                    source=SOURCE_F44,
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "workflow_slug": evaluated["workflow_slug"],
                        "endpoint_path": evaluated["endpoint_path"],
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Workflow API endpoint '{resource_id}' not found.")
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
        req = WorkflowApiEndpointUpdateRequest.model_validate(raw_payload)
        existing = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if existing is None:
            raise NotFoundError(f"Workflow API endpoint '{resource_id}' not found.")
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
        request = WorkflowApiEndpointCreateRequest(
            workflow_slug=old["workflow_slug"],
            api_version=old["api_version"],
            nodes=old["nodes"],
            edges=old["edges"],
            input_specs=old["input_specs"],
            min_replicas=req.min_replicas
            if req.min_replicas is not None
            else old["min_replicas"],
            max_replicas=req.max_replicas
            if req.max_replicas is not None
            else old["max_replicas"],
            required_scope=req.required_scope or old["required_scope"],
            metadata=old.get("metadata", {}),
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
            event_type=EVENT_TYPE_F44,
        )
        return self._serialize(rec)

    def verify(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError("Workflow contract not found.")
        signed = self.adapter.verify_manifest(rec.payload, tenant_id)
        chain = self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )
        return {
            "valid": bool(
                signed and chain.get("valid") and rec.status in ("planned", "cancelled")
            ),
            "manifest_signature_valid": signed,
            "deployment_verified": False,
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
            event_type=EVENT_TYPE_F44,
        )
        return self._serialize(rec)
