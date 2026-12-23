"""R17-F43 Character-Consistent Multi-Shot Lock production service."""

from __future__ import annotations

from typing import Any, Callable

from core.multishot_char_lock.character_consistent_multi_shot_lock_adapter import (
    MultiShotCharLockAdapter,
)
from core.multishot_char_lock.character_consistent_multi_shot_lock_schema import (
    MultiShotCharLockCreateRequest,
    MultiShotCharLockUpdateRequest,
)
from core.multishot_char_lock.consent_revocation import ConsentRevocations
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

EVENT_TYPE_F43 = "com.atelier.r17.character_consistent_multi_shot_lock.v1"
SOURCE_F43 = "/api/v2/r17/multishot-char-lock"


class MultiShotCharLockService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
        consent_public_keys: dict[str, bytes] | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, "R17-F43", "charlock")
        self.consent_revocations = ConsentRevocations(db.engine)
        self.adapter = MultiShotCharLockAdapter(
            signing_secret=signing_secret,
            pool_fn=pool_fn,
            circuit_breaker=TenantCircuitBreaker(),
            consent_public_keys=consent_public_keys,
        )
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer(maxlen=1000)

    def _consent_revoked(self, proposal: dict[str, Any]) -> bool:
        return self.consent_revocations.is_revoked(
            proposal["tenant_id"], proposal["consent_token_sha256"]
        )

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        status = rec.status
        payload = dict(rec.payload)
        if not self.adapter.verify_proposal(payload, rec.tenant_id) or status not in (
            "awaiting_review",
            "awaiting_consent",
            "cancelled",
            "deleted",
        ):
            status = "legacy_unverified"
            payload = {
                "status": status,
                "consent_signature_verified": False,
                "render_verified": False,
            }
        else:
            payload["consent_signature_verified"] = self.adapter.verify_consent(
                payload["signed_proposal"]
            )
            payload["consent_revoked"] = self._consent_revoked(
                payload["signed_proposal"]
            )
            payload["consent_eligible_for_review"] = bool(
                status == "awaiting_review"
                and payload["consent_signature_verified"]
                and not payload["consent_revoked"]
            )
            if (
                status == "awaiting_review"
                and not payload["consent_eligible_for_review"]
            ):
                status = "awaiting_consent"
                payload["status"] = status
        return {
            "id": rec.id,
            "feature_id": "R17-F43",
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
        req = MultiShotCharLockCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        evaluated, degraded, fallback_err = self.adapter.evaluate_lock(
            tenant_id=tenant_id, req=req
        )
        if req.consent_proof and self._consent_revoked(evaluated["signed_proposal"]):
            raise ValueError("Consent has been revoked.")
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
            event_type=EVENT_TYPE_F43,
            usage_units=1,
            usage_unit_kind="character_proposal_records",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F43,
                    source=SOURCE_F43,
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "character_key": evaluated["character_key"],
                        "shot_count": evaluated["shot_count"],
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Character multi-shot lock '{resource_id}' not found.")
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
        req = MultiShotCharLockUpdateRequest.model_validate(raw_payload)
        existing = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if existing is None:
            raise NotFoundError(f"Character multi-shot lock '{resource_id}' not found.")
        if existing.version != req.expected_version:
            raise ConflictError("OWN12_VERSION_CONFLICT", "Optimistic lock conflict.")
        if not self.adapter.verify_proposal(existing.payload, tenant_id):
            raise ConflictError(
                "OWN12_UNVERIFIED_PROPOSAL", "Legacy proposal must be recreated."
            )
        if existing.status == "cancelled":
            raise ConflictError(
                "OWN12_CANCELLED_PROPOSAL", "Cancelled proposal cannot be changed."
            )
        old = existing.payload
        if req.arcface_threshold is not None or req.shot_ids is not None:
            # Scope changes invalidate the old authorization. Fresh proof requires a new proposal.
            request = MultiShotCharLockCreateRequest(
                character_key=old["character_key"],
                model_family=old["model_family"],
                arcface_threshold=req.arcface_threshold
                if req.arcface_threshold is not None
                else old["arcface_threshold"],
                shot_ids=req.shot_ids if req.shot_ids is not None else old["shot_ids"],
                pose_control_mode=old["pose_control_mode"],
                consent_token_sha256=old["consent_token_sha256"],
                metadata=old.get("metadata", {}),
            )
            updated_payload, _, _ = self.adapter.evaluate_lock(
                tenant_id=tenant_id, req=request
            )
            new_status = req.status or updated_payload["status"]
        else:
            updated_payload = dict(old)
            new_status = req.status or existing.status
        updated_payload["status"] = new_status
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=new_status,
            payload_updates=updated_payload,
            event_type=EVENT_TYPE_F43,
        )
        return self._serialize(rec)

    def verify(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError("Proposal not found.")
        signed = self.adapter.verify_proposal(rec.payload, tenant_id)
        chain = self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )
        proof_valid = bool(
            signed and self.adapter.verify_consent(rec.payload["signed_proposal"])
        )
        revoked = bool(signed and self._consent_revoked(rec.payload["signed_proposal"]))
        return {
            "valid": bool(
                signed
                and chain.get("valid")
                and rec.status in ("awaiting_consent", "awaiting_review", "cancelled")
            ),
            "proposal_signature_valid": signed,
            "consent_signature_verified": proof_valid,
            "consent_revoked": revoked,
            "consent_eligible_for_review": bool(
                proof_valid and not revoked and rec.status == "awaiting_review"
            ),
            "render_verified": False,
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
            event_type=EVENT_TYPE_F43,
        )
        return self._serialize(rec)
