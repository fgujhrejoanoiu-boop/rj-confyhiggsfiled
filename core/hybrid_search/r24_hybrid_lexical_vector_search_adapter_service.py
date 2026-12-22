"""R17-F14 R24 Hybrid Lexical-Vector Search Adapter production service."""

from __future__ import annotations

from typing import Any, Callable

from core.hybrid_search.r24_hybrid_lexical_vector_search_adapter_adapter import (
    HybridSearchAdapter,
)
from core.hybrid_search.r24_hybrid_lexical_vector_search_adapter_schema import (
    HybridSearchCreateRequest,
    HybridSearchUpdateRequest,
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

EVENT_TYPE_F14 = "com.atelier.r17.r24_hybrid_lexical_vector_search_adapter.v1"


class HybridLexicalVectorSearchService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, "R17-F14", "hsr")
        self.adapter = HybridSearchAdapter(
            pool_fn=pool_fn, circuit_breaker=TenantCircuitBreaker()
        )
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer(maxlen=1000)

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        return {
            "id": rec.id,
            "feature_id": "R17-F14",
            "tenant_id": rec.tenant_id,
            "idempotency_key": rec.idempotency_key,
            "status": rec.status,
            "version": rec.version,
            "audit_checksum": rec.audit_checksum,
            "payload": {**rec.payload, "index_execution_verified": False},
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
        req = HybridSearchCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        evaluated, degraded, fallback_err = HybridSearchAdapter().execute_hybrid_search(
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
            event_type=EVENT_TYPE_F14,
            usage_units=1,
            usage_unit_kind="hybrid_queries",
        )
        if not is_replay:
            if self.adapter.has_pool:
                evaluated, degraded, fallback_err = self.adapter.execute_hybrid_search(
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
                    event_type=EVENT_TYPE_F14,
                )
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F14,
                    source="/api/v2/rj_confyhiggsfiled/hybrid-lexical-vector-search",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "search_mode": evaluated["search_mode"],
                        "result_count": len(evaluated["results"]),
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Hybrid search record '{resource_id}' not found.")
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
        req = HybridSearchUpdateRequest.model_validate(raw_payload)
        current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if current is None:
            raise NotFoundError("Hybrid search record not found.")
        if req.status == "synced" and current.status != "synced":
            raise ConflictError(
                "F14_REINDEX_REQUIRED",
                "Create a new search checkpoint rather than promoting an old one.",
            )
        updates: dict[str, Any] = {}
        if req.checkpoint_note is not None:
            updates["checkpoint_note"] = req.checkpoint_note
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=req.status,
            payload_updates=updates,
            event_type=EVENT_TYPE_F14,
        )
        return self._serialize(rec)

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        rec = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=EVENT_TYPE_F14,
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
            raise NotFoundError(f"Hybrid search record '{resource_id}' not found.")
        return {
            "id": rec.id,
            "feature_id": "R17-F14",
            "status": rec.status,
            "checkpoint_digest": rec.payload.get("checkpoint_digest"),
            **self.repo.verify_audit_chain(
                tenant_id=tenant_id, resource_id=resource_id
            ),
        }

    def healthz(self, *, tenant_id: str = "system") -> dict[str, Any]:
        return {
            "feature_id": "R17-F14",
            "owner": "OWN-07",
            "circuit_state": self.adapter.circuit_breaker.state(tenant_id),
            "recent_events": len(self.observability.recent(1000)),
        }
