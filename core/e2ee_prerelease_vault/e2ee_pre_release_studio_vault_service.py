"""Service layer for R17-F66 E2EE Pre-Release Studio Vault (R08)."""

from __future__ import annotations

from typing import Any, Callable

from core.e2ee_prerelease_vault.e2ee_pre_release_studio_vault_adapter import (
    E2eePrereleaseVaultAdapter,
)
from core.e2ee_prerelease_vault.e2ee_pre_release_studio_vault_schema import (
    EVENT_TYPE_F66,
    E2eePrereleaseVaultCreateRequest,
    E2eePrereleaseVaultPatchRequest,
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
    TenantTokenBucketLimiter,
    canonical_json,
    sha256_hex,
)


class E2eePrereleaseVaultService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.db = db
        self.repo = R17FeatureRepository(db, feature_code="R17-F66", id_prefix="e2e")
        self.adapter = E2eePrereleaseVaultAdapter(
            signing_secret=signing_secret, pool_fn=pool_fn
        )
        self.limiter = limiter or TenantTokenBucketLimiter(
            capacity=60, refill_per_sec=10.0
        )
        self.observability = ObservabilityRingBuffer()

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        keys = (
            "vault_id",
            "asset_name",
            "ciphertext_b64",
            "nonce_b64",
            "salt_b64",
            "envelope_format",
            "aad_tenant_id",
        )
        payload = {key: rec.payload[key] for key in keys if key in rec.payload}
        legacy = "envelope_format" not in payload
        status = (
            rec.status
            if rec.status in {"archived", "deleted"}
            else ("legacy_envelope" if legacy else "envelope_stored")
        )
        payload.update(status=status, envelope_verified=False)
        return {
            "id": rec.id,
            "feature_id": "R17-F66",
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
        req = E2eePrereleaseVaultCreateRequest.model_validate(raw_payload)
        if req.envelope_format is not None and (
            req.aad_tenant_id != tenant_id
            or idempotency_key != "vault-v2-" + req.asset_name
        ):
            raise ValueError("V2 envelope tenant or asset identity mismatch.")
        # Preserve v1 fingerprints; new v2 format is bound in the request.
        fp_data = req.model_dump(exclude_none=True)
        fingerprint = sha256_hex(canonical_json(fp_data))
        evaluated, degraded, fallback_err = self.adapter.evaluate(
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
            event_type=EVENT_TYPE_F66,
            usage_units=1,
            usage_unit_kind="local_vault_envelopes",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F66,
                    source="/api/v2/r17/e2ee-prerelease-vault",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "vault_id": req.vault_id,
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"E2EE vault object '{resource_id}' not found.")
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
        req = E2eePrereleaseVaultPatchRequest.model_validate(raw_payload)
        current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if current is None:
            raise NotFoundError(f"E2EE vault object '{resource_id}' not found.")
        new_payload = dict(current.payload)
        new_status = req.status or current.status
        new_payload["status"] = new_status
        updated = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=new_status,
            payload_updates=new_payload,
            event_type=f"{EVENT_TYPE_F66}.updated",
        )
        return self._serialize(updated)

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        self.limiter.consume(tenant_id)
        deleted = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=f"{EVENT_TYPE_F66}.deleted",
        )
        return self._serialize(deleted)

    def verify_audit_chain(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        return self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )

    def get_usage_total(self, *, tenant_id: str) -> int:
        return self.repo.get_tenant_usage_total(tenant_id=tenant_id)

    patch = update
    soft_delete = delete
    update_optimistic = update
