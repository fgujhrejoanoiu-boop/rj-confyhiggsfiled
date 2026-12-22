"""R17-F30 R34 Neural OCR & R43 Attachment Ingestion production service."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.ingest_ocr.r34_neural_ocr_r43_attachment_ingestion_adapter import (
    NeuralOcrIngestAdapter,
)
from core.ingest_ocr.r34_neural_ocr_r43_attachment_ingestion_schema import (
    OcrExtractionCreateRequest,
    OcrExtractionUpdateRequest,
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

EVENT_TYPE_F30 = "com.atelier.r17.r34_neural_ocr_r43_attachment_ingestion.v1"


class NeuralOcrIngestService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, "R17-F30", "ocr")
        self.adapter = NeuralOcrIngestAdapter(
            signing_secret=signing_secret,
            pool_fn=pool_fn,
            circuit_breaker=TenantCircuitBreaker(),
        )
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer(maxlen=1000)

    @staticmethod
    def _public_status(status: str) -> str:
        return status if status in {"pending", "archived", "deleted"} else "unverified"

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        return {
            "id": rec.id,
            "feature_id": "R17-F30",
            "tenant_id": rec.tenant_id,
            "idempotency_key": rec.idempotency_key,
            "status": self._public_status(rec.status),
            "version": rec.version,
            "audit_checksum": rec.audit_checksum,
            "payload": {
                **{
                    key: value
                    for key, value in rec.payload.items()
                    if key
                    not in [
                        "extraction_signature",
                        "fallback_envelope",
                        "markdown_table",
                        "pool_ack",
                        "sla_met",
                        "word_boxes",
                    ]
                },
                **(
                    {"markdown_table": rec.payload["markdown_table"]}
                    if rec.payload.get("source") == "caller_supplied_text"
                    and "markdown_table" in rec.payload
                    else {}
                ),
                "status": self._public_status(rec.status),
                "eval_mode": "text_preview",
                "extraction_verified": False,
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
        req = OcrExtractionCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        evaluated, degraded, fallback_err = self.adapter.extract(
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
            event_type=EVENT_TYPE_F30,
            usage_units=1,
            usage_unit_kind="ocr_text_previews",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F30,
                    source="/api/v2/rj_confyhiggsfiled/r34-neural-ocr-r43-attachment-ingestion",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "document_name": req.document_name,
                        "routed_engine": evaluated["routed_engine"],
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"OCR extraction '{resource_id}' not found.")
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
        req = OcrExtractionUpdateRequest.model_validate(raw_payload)
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=req.status,
            payload_updates={"status": req.status},
            event_type=EVENT_TYPE_F30,
        )
        return self._serialize(rec)

    update_optimistic = update

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        rec = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=EVENT_TYPE_F30,
        )
        return {
            "id": rec.id,
            "status": rec.status,
            "deleted_at": rec.deleted_at,
            "audit_checksum": rec.audit_checksum,
        }

    def healthz(self, *, tenant_id: str) -> dict[str, Any]:
        return {
            "feature_id": "R17-F30",
            "status": "degraded",
            "eval_mode": "text_preview",
            "extraction_verified": False,
        }

    def verify(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        record = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if record is None:
            raise NotFoundError("Preview record not found.")
        evidence = self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )
        return {
            "id": record.id,
            "feature_id": "R17-F30",
            "status": self._public_status(record.status),
            "extraction_verified": False,
            **evidence,
            "verification_scope": "local_audit_chain",
            "audit_verification_scope": evidence.get(
                "verification_scope", "legacy_local_chain"
            ),
        }
