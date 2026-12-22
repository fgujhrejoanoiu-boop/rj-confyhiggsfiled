"""R17-F31 Air-Gapped Sovereign Docker/Helm Bundle production service."""

from __future__ import annotations

from typing import Any, Callable

from core.deploy_sovereign.air_gapped_sovereign_docker_helm_bundle_adapter import (
    SovereignBundleAdapter,
)
from core.deploy_sovereign.air_gapped_sovereign_docker_helm_bundle_schema import (
    SovereignBundleCreateRequest,
    SovereignBundleUpdateRequest,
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

EVENT_TYPE_F31 = "com.atelier.r17.air_gapped_sovereign_docker_helm_bundle.v1"


class SovereignBundleService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, "R17-F31", "sov")
        self.adapter = SovereignBundleAdapter(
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
            "feature_id": "R17-F31",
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
                        "cluster_ack",
                        "fallback_envelope",
                        "provenance_signature",
                        "sla_met",
                    ]
                },
                "status": self._public_status(rec.status),
                "reconcile_mode": "manifest_preview",
                "cluster_verified": False,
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
        req = SovereignBundleCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        evaluated, degraded, fallback_err = self.adapter.reconcile_bundle(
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
            event_type=EVENT_TYPE_F31,
            usage_units=len(evaluated["image_digests"]),
            usage_unit_kind="sovereign_manifest_digests",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F31,
                    source="/api/v2/r17/deploy-sovereign",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "release_tag": req.release_tag,
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Sovereign release '{resource_id}' not found.")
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
        req = SovereignBundleUpdateRequest.model_validate(raw_payload)
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=req.status,
            payload_updates={"status": req.status},
            event_type=EVENT_TYPE_F31,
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
            event_type=EVENT_TYPE_F31,
        )
        return self._serialize(rec)

    def healthz(self, *, tenant_id: str) -> dict[str, Any]:
        return {
            "feature_id": "R17-F31",
            "status": "degraded",
            "reconcile_mode": "manifest_preview",
            "cluster_verified": False,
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
            "feature_id": "R17-F31",
            "status": self._public_status(record.status),
            "cluster_verified": False,
            **evidence,
            "verification_scope": "local_audit_chain",
            "audit_verification_scope": evidence.get(
                "verification_scope", "legacy_local_chain"
            ),
        }
