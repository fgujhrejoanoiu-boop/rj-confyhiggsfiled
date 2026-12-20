"""Live SQLAlchemy-backed service for R17-F10 (R38 Unified AI Router & DLP Guardrails)."""

from __future__ import annotations

from typing import Any, Callable

from core.ai_router.r38_unified_ai_router_dlp_guardrails_adapter import (
    AIRouterDLPAdapter,
)
from core.ai_router.r38_unified_ai_router_dlp_guardrails_schema import (
    CLOUD_EVENT_TYPE,
    FEATURE_ID,
    OWNERSHIP_DOMAIN,
    SCHEMA_VERSION,
    AIRouterCreateRequest,
    AIRouterUpdateRequest,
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

_EVENT_SOURCE = "/atelier/r17/ai_router/r38_unified_ai_router_dlp_guardrails"


class AIRouterDLPService:
    """Tenant-isolated service for R17-F10 with idempotency, locking, audit chain & CloudEvents."""

    def __init__(
        self,
        db: R17Batch1Database,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.db = db
        self.repo = R17FeatureRepository(db, FEATURE_ID, "airt")
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.breaker = TenantCircuitBreaker()
        self.adapter = AIRouterDLPAdapter(breaker=self.breaker, pool_fn=pool_fn)
        self.observability = ObservabilityRingBuffer()

    def _serialize(
        self,
        record: StoredRecord,
        *,
        idempotent_replay: bool | None = None,
    ) -> dict[str, Any]:
        result: dict[str, Any] = {
            "id": record.id,
            "feature_id": FEATURE_ID,
            "ownership_domain": OWNERSHIP_DOMAIN,
            "tenant_id": record.tenant_id,
            "idempotency_key": record.idempotency_key,
            "status": record.status,
            "version": record.version,
            "payload": record.payload,
            "audit_checksum": record.audit_checksum,
            "deleted_at": record.deleted_at,
            "created_at": record.created_at,
            "updated_at": record.updated_at,
        }
        if idempotent_replay is not None:
            result["idempotent_replay"] = idempotent_replay
        return result

    def _emit_event(
        self,
        *,
        tenant_id: str,
        resource_id: str,
        action: str,
        status: str,
        actor_id: str,
        extra: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        data: dict[str, Any] = {
            "feature_id": FEATURE_ID,
            "ownership_domain": OWNERSHIP_DOMAIN,
            "tenant_id": tenant_id,
            "resource_id": resource_id,
            "action": action,
            "status": status,
            "actor_id": actor_id,
        }
        if extra:
            data.update(extra)
        envelope = CloudEventEnvelope.build(
            event_type=CLOUD_EVENT_TYPE,
            source=_EVENT_SOURCE,
            subject=f"{tenant_id}/{resource_id}",
            data=data,
        )
        return self.observability.record(envelope)

    def create_or_replay(
        self,
        tenant_id: str,
        actor_id: str,
        idempotency_key: str,
        raw_payload: dict[str, Any],
    ) -> tuple[dict[str, Any], bool]:
        """Validate, DLP-scan, Pareto-route, and idempotently persist an AI routing trace."""
        self.limiter.consume(tenant_id)
        request = AIRouterCreateRequest.model_validate(raw_payload)
        request_fingerprint = sha256_hex(canonical_json(request.model_dump()))

        status, payload = self.adapter.route_and_scan(
            tenant_id=tenant_id,
            request=request,
        )
        record, is_replay = self.repo.create_idempotent(
            tenant_id=tenant_id,
            actor_id=actor_id,
            idempotency_key=idempotency_key,
            request_fingerprint=request_fingerprint,
            status=status,
            payload=payload,
            event_type=CLOUD_EVENT_TYPE,
            usage_units=1,
            usage_unit_kind="ai_route_decision",
        )
        self._emit_event(
            tenant_id=tenant_id,
            resource_id=record.id,
            action="replay" if is_replay else "create",
            status=record.status,
            actor_id=actor_id,
            extra={
                "idempotent_replay": is_replay,
                "dlp_finding_count": record.payload.get("dlp_finding_count", 0),
                "degraded_fallback_used": record.payload.get(
                    "degraded_fallback_used", False
                ),
            },
        )
        return self._serialize(record, idempotent_replay=is_replay), is_replay

    def get(self, tenant_id: str, resource_id: str) -> dict[str, Any]:
        """Fetch a single tenant-scoped AI routing trace by ID."""
        self.limiter.consume(tenant_id)
        record = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if record is None:
            raise NotFoundError(f"{FEATURE_ID} resource '{resource_id}' not found.")
        return self._serialize(record)

    def list_items(
        self, tenant_id: str, limit: int = 50, offset: int = 0
    ) -> list[dict[str, Any]]:
        """List active AI routing traces for a tenant."""
        self.limiter.consume(tenant_id)
        records = self.repo.list_for_tenant(
            tenant_id=tenant_id, limit=limit, offset=offset
        )
        return [self._serialize(record) for record in records]

    def update_optimistic(
        self,
        tenant_id: str,
        actor_id: str,
        resource_id: str,
        raw_payload: dict[str, Any],
    ) -> dict[str, Any]:
        """Update an AI routing trace with optimistic version locking."""
        self.limiter.consume(tenant_id)
        request = AIRouterUpdateRequest.model_validate(raw_payload)
        payload_updates: dict[str, Any] = {"updated_by": actor_id}
        if request.override_reason is not None:
            payload_updates["override_reason"] = request.override_reason

        record = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=request.expected_version,
            new_status=request.status,
            payload_updates=payload_updates,
            event_type=CLOUD_EVENT_TYPE,
        )
        self._emit_event(
            tenant_id=tenant_id,
            resource_id=record.id,
            action="update",
            status=record.status,
            actor_id=actor_id,
            extra={"version": record.version},
        )
        return self._serialize(record)

    def delete(self, tenant_id: str, actor_id: str, resource_id: str) -> dict[str, Any]:
        """Soft-delete an AI routing trace without refunding the usage ledger."""
        self.limiter.consume(tenant_id)
        record = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=CLOUD_EVENT_TYPE,
        )
        self._emit_event(
            tenant_id=tenant_id,
            resource_id=record.id,
            action="soft_delete",
            status=record.status,
            actor_id=actor_id,
        )
        return self._serialize(record)

    def verify(self, tenant_id: str, resource_id: str) -> dict[str, Any]:
        """Verify SHA-256 chained audit checkpoints and usage ledger totals."""
        self.limiter.consume(tenant_id)
        chain = self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )
        usage_total = self.repo.get_tenant_usage_total(tenant_id=tenant_id)
        return {
            "feature_id": FEATURE_ID,
            "ownership_domain": OWNERSHIP_DOMAIN,
            "tenant_id": tenant_id,
            "resource_id": resource_id,
            "valid": chain["valid"],
            "checkpoints": chain["checkpoints"],
            "audit_chain": chain,
            "tenant_usage_total": usage_total,
        }

    def healthz(self, tenant_id: str = "system") -> dict[str, Any]:
        """Report per-tenant circuit breaker state and observability buffer health."""
        circuit_state = self.breaker.state(tenant_id)
        return {
            "status": "ok" if circuit_state == "closed" else "degraded",
            "feature_id": FEATURE_ID,
            "ownership_domain": OWNERSHIP_DOMAIN,
            "schema_version": SCHEMA_VERSION,
            "tenant_id": tenant_id,
            "circuit_state": circuit_state,
            "recent_events": len(self.observability.recent(limit=1000)),
        }
