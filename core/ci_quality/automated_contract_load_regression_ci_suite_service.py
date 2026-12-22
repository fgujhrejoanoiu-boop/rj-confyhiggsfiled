"""R17-F15 Automated Contract, Load & Regression CI Suite production service."""

from __future__ import annotations

from typing import Any, Callable

from core.ci_quality.automated_contract_load_regression_ci_suite_adapter import (
    CIQualitySuiteAdapter,
)
from core.ci_quality.automated_contract_load_regression_ci_suite_schema import (
    CIQualityCreateRequest,
    CIQualityUpdateRequest,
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

EVENT_TYPE_F15 = "com.atelier.r17.automated_contract_load_regression_ci_suite.v1"


class AutomatedCIQualitySuiteService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, "R17-F15", "ciq")
        self.adapter = CIQualitySuiteAdapter(
            pool_fn=pool_fn, circuit_breaker=TenantCircuitBreaker()
        )
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer(maxlen=1000)

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        return {
            "id": rec.id,
            "feature_id": "R17-F15",
            "tenant_id": rec.tenant_id,
            "idempotency_key": rec.idempotency_key,
            "status": rec.status,
            "version": rec.version,
            "audit_checksum": rec.audit_checksum,
            "payload": {
                **rec.payload,
                "ci_execution_verified": False,
                "measurement_source": "submitted_unverified",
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
        req = CIQualityCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        evaluated, degraded, fallback_err = (
            CIQualitySuiteAdapter().evaluate_quality_snapshot(
                tenant_id=tenant_id, req=req
            )
        )
        evaluated["degraded_fallback_used"] = degraded
        if degraded and fallback_err is not None:
            evaluated["fallback_envelope"] = fallback_err

        rec, is_replay = self.repo.create_idempotent(
            tenant_id=tenant_id,
            actor_id=actor_id,
            idempotency_key=idempotency_key,
            request_fingerprint=fingerprint,
            status=evaluated["gate_decision"],
            payload=evaluated,
            event_type=EVENT_TYPE_F15,
            usage_units=1,
            usage_unit_kind="ci_snapshots",
        )
        if not is_replay:
            if self.adapter.has_pool:
                evaluated, degraded, fallback_err = (
                    self.adapter.evaluate_quality_snapshot(tenant_id=tenant_id, req=req)
                )
                evaluated["degraded_fallback_used"] = degraded
                if degraded and fallback_err is not None:
                    evaluated["fallback_envelope"] = fallback_err
                rec = self.repo.update_optimistic(
                    tenant_id=tenant_id,
                    actor_id=actor_id,
                    resource_id=rec.id,
                    expected_version=rec.version,
                    new_status=evaluated["gate_decision"],
                    payload_updates=evaluated,
                    event_type=EVENT_TYPE_F15,
                )
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F15,
                    source="/api/v2/internal/core/v1/automated-contract-load-regression-ci-suite",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "gate_decision": evaluated["gate_decision"],
                        "snapshot_digest": evaluated["snapshot_digest"],
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"CI quality snapshot '{resource_id}' not found.")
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
        req = CIQualityUpdateRequest.model_validate(raw_payload)
        current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if current is None:
            raise NotFoundError("CI quality snapshot not found.")
        if req.status == "passed" and (
            current.status != "passed"
            or current.payload.get("gate_decision") != "passed"
        ):
            raise ConflictError(
                "F15_NEW_EVIDENCE_REQUIRED",
                "Create a new snapshot with new measurements.",
            )
        updates: dict[str, Any] = {}
        if req.triage_note is not None:
            updates["triage_note"] = req.triage_note
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=req.status,
            payload_updates=updates,
            event_type=EVENT_TYPE_F15,
        )
        return self._serialize(rec)

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        rec = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=EVENT_TYPE_F15,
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
            raise NotFoundError(f"CI quality snapshot '{resource_id}' not found.")
        return {
            "id": rec.id,
            "feature_id": "R17-F15",
            "status": rec.status,
            "snapshot_digest": rec.payload.get("snapshot_digest"),
            **self.repo.verify_audit_chain(
                tenant_id=tenant_id, resource_id=resource_id
            ),
        }

    def healthz(self, *, tenant_id: str = "system") -> dict[str, Any]:
        return {
            "feature_id": "R17-F15",
            "owner": "R17",
            "circuit_state": self.adapter.circuit_breaker.state(tenant_id),
            "recent_events": len(self.observability.recent(1000)),
        }
