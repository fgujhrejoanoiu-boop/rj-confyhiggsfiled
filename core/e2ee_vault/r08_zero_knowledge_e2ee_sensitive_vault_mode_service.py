"""R17-F18 R08 Zero-Knowledge E2EE Sensitive Vault Mode production service."""

from __future__ import annotations

from typing import Any, Callable

from core.e2ee_vault.r08_zero_knowledge_e2ee_sensitive_vault_mode_adapter import (
    ZeroKnowledgeE2EEVaultAdapter,
)
from core.e2ee_vault.r08_zero_knowledge_e2ee_sensitive_vault_mode_schema import (
    E2EEVaultCreateRequest,
    E2EEVaultUpdateRequest,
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

EVENT_TYPE_F18 = "com.atelier.r17.r08_zero_knowledge_e2ee_sensitive_vault_mode.v1"


class ZeroKnowledgeE2EEVaultService:
    """Service layer managing zero-knowledge E2EE vault envelopes and audit chains."""

    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, "R17-F18", "e2e")
        self.adapter = ZeroKnowledgeE2EEVaultAdapter(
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
            "feature_id": "R17-F18",
            "tenant_id": rec.tenant_id,
            "idempotency_key": rec.idempotency_key,
            "status": rec.status,
            "version": rec.version,
            "audit_checksum": rec.audit_checksum,
            "payload": {
                **{
                    key: value
                    for key, value in rec.payload.items()
                    if key != "audit_note"
                },
                "metadata_signature_verified": self.adapter.verify_metadata(
                    rec.tenant_id, rec.payload
                ),
                "authorization_current": False,
                "encryption_verified": False,
                "ciphertext_stored": False,
                "key_commitment": None,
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
        req = E2EEVaultCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        evaluated, degraded, fallback_err = self.adapter.seal_vault_envelope(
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
            event_type=EVENT_TYPE_F18,
            usage_units=1,
            usage_unit_kind="vault_operations",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F18,
                    source="/api/v2/rj_confyhiggsfiled/r08-zero-knowledge-e2ee-sensitive-vault-mode",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "vault_id": req.vault_id,
                        "rebac_allowed": evaluated["rebac_allowed"],
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"E2EE vault '{resource_id}' not found.")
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
        req = E2EEVaultUpdateRequest.model_validate(raw_payload)
        if req.status in ("sealed", "rotated"):
            if (
                self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
                is None
            ):
                raise NotFoundError()
            raise ConflictError(
                "OWN19_VAULT_OPERATION_UNVERIFIED",
                "A verified vault provider must confirm this operation.",
            )
        current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if current is None:
            raise NotFoundError("Vault record not found.")
        if current.status == "revoked" and req.status != "revoked":
            raise ConflictError(
                "F18_VAULT_REVOKED", "A revoked record cannot be reopened."
            )
        updates: dict[str, Any] = {}
        if req.audit_note is not None:
            updates["audit_note_recorded"] = (
                True  # Do not persist free-text secrets in vault metadata.
            )
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=req.status,
            payload_updates=updates,
            event_type=EVENT_TYPE_F18,
        )
        return self._serialize(rec)

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        rec = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=EVENT_TYPE_F18,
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
            raise NotFoundError(f"E2EE vault '{resource_id}' not found.")
        return {
            "id": rec.id,
            "feature_id": "R17-F18",
            "status": rec.status,
            "vault_digest": rec.payload.get("vault_digest"),
            "metadata_signature_verified": self.adapter.verify_metadata(
                rec.tenant_id, rec.payload
            ),
            "authorization_current": False,
            "encryption_verified": False,
            **self.repo.verify_audit_chain(
                tenant_id=tenant_id, resource_id=resource_id
            ),
        }

    def healthz(self, *, tenant_id: str = "system") -> dict[str, Any]:
        return {
            "feature_id": "R17-F18",
            "owner": "OWN-19",
            "circuit_state": self.adapter.circuit_breaker.state(tenant_id),
            "recent_events": len(self.observability.recent(1000)),
        }
