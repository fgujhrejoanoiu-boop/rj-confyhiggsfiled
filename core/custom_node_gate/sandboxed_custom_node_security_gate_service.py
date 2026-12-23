"""R17-F46 Sandboxed Custom-Node Security Gate production service."""

from __future__ import annotations

from typing import Any, Callable

from core.custom_node_gate.sandboxed_custom_node_security_gate_adapter import (
    CustomNodeGateAdapter,
)
from core.custom_node_gate.sandboxed_custom_node_security_gate_schema import (
    CustomNodeGateCreateRequest,
    CustomNodeGateUpdateRequest,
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

EVENT_TYPE_F46 = "com.atelier.r17.sandboxed_custom_node_security_gate.v1"


class CustomNodeGateService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
        reviewed_source_digests: dict[str, dict[str, str]] | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, "R17-F46", "cngate")
        self.adapter = CustomNodeGateAdapter(
            signing_secret=signing_secret,
            pool_fn=pool_fn,
            circuit_breaker=TenantCircuitBreaker(),
            reviewed_source_digests=reviewed_source_digests,
        )
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer(maxlen=1000)

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        status = (
            rec.status
            if rec.status in ("quarantined", "blocked", "retired", "deleted")
            else "quarantined"
        )
        if self.adapter.verify_review(rec.payload, rec.tenant_id):
            payload = dict(rec.payload)
            payload["operator_source_digest_match"] = (
                self.adapter.operator_digest_match(
                    rec.tenant_id, payload["pack_name"], payload["source_sha256"]
                )
            )
        else:
            payload = {
                "review_unverified": True,
                "runtime_isolation_verified": False,
                "admission_verified": False,
                "effective_egress_allowlist": [],
                "operator_source_digest_match": False,
            }
        return {
            "id": rec.id,
            "feature_id": "R17-F46",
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
        req = CustomNodeGateCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        evaluated, degraded, fallback_err = self.adapter.evaluate_pack(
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
            event_type=EVENT_TYPE_F46,
            usage_units=1,
            usage_unit_kind="node_packs_scanned",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F46,
                    source="/api/v2/r17/custom-node-gate",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "pack_name": evaluated["pack_name"],
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Custom-node gate '{resource_id}' not found.")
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
        req = CustomNodeGateUpdateRequest.model_validate(raw_payload)
        existing = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if existing is None:
            raise NotFoundError(f"Custom-node gate '{resource_id}' not found.")
        if existing.version != req.expected_version:
            raise ConflictError("OWN12_VERSION_CONFLICT", "Optimistic lock conflict.")
        if not self.adapter.verify_review(existing.payload, tenant_id):
            raise ConflictError(
                "OWN12_UNVERIFIED_REVIEW", "Legacy review must be recreated."
            )
        if existing.status in ("retired", "blocked") and req.status == "quarantined":
            raise ConflictError(
                "OWN12_RETIRED_REVIEW", "Create a fresh review instead."
            )
        manifest = dict(existing.payload["signed_review"])
        if req.egress_allowlist is not None:
            if not set(req.egress_allowlist) <= set(manifest["egress_allowlist"]):
                raise ConflictError(
                    "OWN12_EGRESS_REVIEW_REQUIRED",
                    "Expanded requested egress needs a fresh review.",
                )
            manifest["egress_allowlist"] = req.egress_allowlist
        updated_payload = self.adapter.sign_review(
            manifest, existing.payload.get("metadata", {})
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
            event_type=EVENT_TYPE_F46,
        )
        return self._serialize(rec)

    def verify(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError("Static review not found.")
        signed = self.adapter.verify_review(rec.payload, tenant_id)
        chain = self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )
        return {
            "valid": bool(signed and chain.get("valid")),
            "review_signature_valid": signed,
            "admission_verified": False,
            "runtime_isolation_verified": False,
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
            event_type=EVENT_TYPE_F46,
        )
        return self._serialize(rec)
