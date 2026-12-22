"""R17-F12 Typed MCP Server & Tool-Schema Contract production service."""

from __future__ import annotations

from typing import Any, Callable

from core.mcp_gateway.typed_mcp_server_tool_schema_contract_adapter import (
    TypedMCPGatewayAdapter,
)
from core.mcp_gateway.typed_mcp_server_tool_schema_contract_schema import (
    MCPInvocationCreateRequest,
    MCPInvocationUpdateRequest,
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

EVENT_TYPE_F12 = "com.atelier.r17.typed_mcp_server_tool_schema_contract.v1"


class TypedMCPGatewayService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, "R17-F12", "mcp")
        self.adapter = TypedMCPGatewayAdapter(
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
        payload["authorization_current"] = False
        payload["execution_verified"] = False
        payload["authoritative_schema_verified"] = False
        signed = self._verify_validation(rec)
        if not signed:
            payload["capability_verified"] = False
            payload["approval_state"] = "legacy_or_unverified"
        return {
            "id": rec.id,
            "feature_id": "R17-F12",
            "validation_record_valid": signed,
            "tenant_id": rec.tenant_id,
            "idempotency_key": rec.idempotency_key,
            "status": rec.status,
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
        req = MCPInvocationCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        evaluated, degraded, fallback_err = self.adapter.evaluate_invocation(
            tenant_id=tenant_id, req=req, idempotency_key=idempotency_key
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
            event_type=EVENT_TYPE_F12,
            usage_units=1,
            usage_unit_kind="mcp_invocations",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F12,
                    source="/api/v2/rj_confyhiggsfiled/typed-mcp-server-tool-schema-contract",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "tool_name": req.tool_name,
                        "status": rec.status,
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"MCP invocation '{resource_id}' not found.")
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
        req = MCPInvocationUpdateRequest.model_validate(raw_payload)
        if req.status in ("approved", "executed"):
            current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
            if current is None:
                raise NotFoundError()
            raise ConflictError(
                "OWN20_POLICY_DECISION_REQUIRED",
                "An authoritative tool policy decision is required.",
            )
        current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if current is None:
            raise NotFoundError()
        if current.version != req.expected_version:
            raise ConflictError(
                "OWN12_VERSION_CONFLICT",
                "Expected version does not match current record.",
            )

        if req.status == "pending_approval" and (
            current.status != "pending_approval" or not self._verify_validation(current)
        ):
            raise ConflictError(
                "OWN20_POLICY_DECISION_REQUIRED",
                "Rejected or invalid capability records require a new request.",
            )
        updates: dict[str, Any] = {"approval_state": req.status}
        if req.approver_note is not None:
            updates["approver_note"] = req.approver_note
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=req.status,
            payload_updates=updates,
            event_type=EVENT_TYPE_F12,
        )
        return self._serialize(rec)

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        rec = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=EVENT_TYPE_F12,
        )
        return {
            "id": rec.id,
            "status": rec.status,
            "deleted_at": rec.deleted_at,
            "audit_checksum": rec.audit_checksum,
        }

    def _verify_validation(self, rec: StoredRecord) -> bool:
        return self.adapter.verify_validation_record(
            tenant_id=rec.tenant_id,
            idempotency_key=rec.idempotency_key,
            fingerprint=rec.request_fingerprint,
            payload=rec.payload,
        )

    def verify(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"MCP invocation '{resource_id}' not found.")
        chain = self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )
        signed = self._verify_validation(rec)
        return {
            **chain,
            "id": rec.id,
            "feature_id": "R17-F12",
            "status": rec.status,
            "invocation_digest": rec.payload.get("invocation_digest"),
            "validation_record_valid": signed,
            "valid": bool(chain.get("valid") and signed),
            "authorization_current": False,
            "execution_verified": False,
        }

    def healthz(self, *, tenant_id: str = "system") -> dict[str, Any]:
        return {
            "feature_id": "R17-F12",
            "owner": "OWN-20",
            "circuit_state": self.adapter.circuit_breaker.state(tenant_id),
            "recent_events": len(self.observability.recent(1000)),
        }
