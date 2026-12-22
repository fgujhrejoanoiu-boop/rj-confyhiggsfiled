"""R17-F19 Zero-Friction Importer & Interactive Templates production service."""

from __future__ import annotations

from typing import Any, Callable

from core.onboarding_importer.zero_friction_importer_interactive_templates_adapter import (
    DISCLOSURE_TRANSITIONS,
    OnboardingImporterAdapter,
)
from core.onboarding_importer.zero_friction_importer_interactive_templates_schema import (
    OnboardingImporterCreateRequest,
    OnboardingImporterUpdateRequest,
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

EVENT_TYPE_F19 = "com.atelier.r17.zero_friction_importer_interactive_templates.v1"


class ZeroFrictionOnboardingImporterService:
    """Service layer for R17-F19 Zero-Friction Importer & Interactive Templates."""

    def __init__(
        self,
        db: R17Batch1Database,
        *,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, "R17-F19", "onb")
        self.adapter = OnboardingImporterAdapter(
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
            "feature_id": "R17-F19",
            "tenant_id": rec.tenant_id,
            "idempotency_key": rec.idempotency_key,
            "status": rec.status,
            "version": rec.version,
            "audit_checksum": rec.audit_checksum,
            "payload": {
                **rec.payload,
                "workflow_execution_verified": False,
                "lcp_measured": False,
                "disclosure_stage": rec.status,
                "next_stage": DISCLOSURE_TRANSITIONS.get(rec.status),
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
        req = OnboardingImporterCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        evaluated, degraded, fallback_err = OnboardingImporterAdapter().import_template(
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
            event_type=EVENT_TYPE_F19,
            usage_units=1,
            usage_unit_kind="template_imports",
        )
        if not is_replay:
            if self.adapter.pool_fn is not None:
                evaluated, degraded, fallback_err = self.adapter.import_template(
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
                    event_type=EVENT_TYPE_F19,
                )
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F19,
                    source="/api/v2/core/onboarding-importer",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "source_format": evaluated["source_format"],
                        "next_stage": evaluated["next_stage"],
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Onboarding import '{resource_id}' not found.")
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
        req = OnboardingImporterUpdateRequest.model_validate(raw_payload)
        current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if current is None:
            raise NotFoundError("Import not found.")
        if req.status not in {
            current.status,
            DISCLOSURE_TRANSITIONS.get(current.status),
            "archived",
        }:
            raise ConflictError(
                "F19_INVALID_STAGE",
                "Advance one stage at a time; archived imports cannot reopen.",
            )
        updates: dict[str, Any] = {}
        if req.onboarding_note is not None:
            updates["onboarding_note"] = req.onboarding_note
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=req.status,
            payload_updates=updates,
            event_type=EVENT_TYPE_F19,
        )
        return self._serialize(rec)

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        rec = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=EVENT_TYPE_F19,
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
            raise NotFoundError(f"Onboarding import '{resource_id}' not found.")
        return {
            "id": rec.id,
            "feature_id": "R17-F19",
            "status": rec.status,
            "import_digest": rec.payload.get("import_digest"),
            **self.repo.verify_audit_chain(
                tenant_id=tenant_id, resource_id=resource_id
            ),
        }

    def healthz(self, *, tenant_id: str = "system") -> dict[str, Any]:
        return {
            "feature_id": "R17-F19",
            "owner": "R17",
            "circuit_state": self.adapter.circuit_breaker.state(tenant_id),
            "recent_events": len(self.observability.recent(1000)),
        }
