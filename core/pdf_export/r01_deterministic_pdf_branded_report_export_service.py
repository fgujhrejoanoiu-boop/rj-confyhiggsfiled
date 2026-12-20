"""R17-F24 R01 Deterministic PDF & Branded Report Export production service."""

from __future__ import annotations

from typing import Any, Callable

from core.pdf_export.r01_deterministic_pdf_branded_report_export_adapter import (
    DeterministicPDFExportAdapter,
)
from core.pdf_export.r01_deterministic_pdf_branded_report_export_schema import (
    PDFExportCreateRequest,
    PDFExportUpdateRequest,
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

EVENT_TYPE_F24 = "com.atelier.r17.r01_deterministic_pdf_branded_report_export.v1"


class DeterministicPDFExportService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, "R17-F24", "pdf")
        self.adapter = DeterministicPDFExportAdapter(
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
            "feature_id": "R17-F24",
            "tenant_id": rec.tenant_id,
            "idempotency_key": rec.idempotency_key,
            "status": rec.status,
            "version": rec.version,
            "audit_checksum": rec.audit_checksum,
            "payload": rec.payload,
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
        req = PDFExportCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        evaluated, degraded, fallback_err = self.adapter.render_branded_pdf(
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
            event_type=EVENT_TYPE_F24,
            usage_units=1,
            usage_unit_kind="pdf_exports",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F24,
                    source="/api/v2/own-01/r01-deterministic-pdf-branded-report-export",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "pdf_profile": req.pdf_profile,
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"PDF export '{resource_id}' not found.")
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
        req = PDFExportUpdateRequest.model_validate(raw_payload)
        updates: dict[str, Any] = {}
        if req.export_note is not None:
            updates["export_note"] = req.export_note
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=req.status,
            payload_updates=updates,
            event_type=EVENT_TYPE_F24,
        )
        return self._serialize(rec)

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        rec = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=EVENT_TYPE_F24,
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
            raise NotFoundError(f"PDF export '{resource_id}' not found.")
        return {
            "id": rec.id,
            "feature_id": "R17-F24",
            "status": rec.status,
            "export_digest": rec.payload.get("export_digest"),
            **self.repo.verify_audit_chain(
                tenant_id=tenant_id, resource_id=resource_id
            ),
        }

    def healthz(self, *, tenant_id: str = "system") -> dict[str, Any]:
        return {
            "feature_id": "R17-F24",
            "owner": "OWN-01",
            "circuit_state": self.adapter.circuit_breaker.state(tenant_id),
            "recent_events": len(self.observability.recent(1000)),
        }
