"""R17-F06 Sandboxed Custom-Node Security production service."""

from __future__ import annotations

import hmac
from typing import Any, Callable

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
    hmac_sha256_hex,
    sha256_hex,
)
from core.sandboxed.sandboxed_custom_node_security_adapter import (
    SandboxedCustomNodeAdapter,
)
from core.sandboxed.sandboxed_custom_node_security_schema import (
    SandboxedNodeCreateRequest,
    SandboxedNodeUpdateRequest,
)

EVENT_TYPE_F06 = "com.atelier.r17.sandboxed_custom_node_security.v1"


class SandboxedCustomNodeSecurityService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self.repo = R17FeatureRepository(db, "R17-F06", "sbx")
        self.adapter = SandboxedCustomNodeAdapter(
            pool_fn=pool_fn, circuit_breaker=TenantCircuitBreaker()
        )
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer(maxlen=1000)

    def _sign_review(
        self, tenant_id: str, idempotency_key: str, body: dict[str, Any]
    ) -> str:
        return hmac_sha256_hex(
            self._signing_secret,
            canonical_json(
                {
                    "domain": "r17-f06-static-review-v2",
                    "tenant_id": tenant_id,
                    "idempotency_key": idempotency_key,
                    "review": body,
                }
            ),
        )

    def _verify_review(self, record: StoredRecord) -> bool:
        payload = record.payload
        body = payload.get("signed_review")
        sig = payload.get("review_signature")
        if (
            not isinstance(body, dict)
            or not isinstance(sig, str)
            or not sig.isascii()
            or body.get("review_version") != 2
        ):
            return False
        return all(
            payload.get(k) == v for k, v in body.items()
        ) and hmac.compare_digest(
            sig, self._sign_review(record.tenant_id, record.idempotency_key, body)
        )

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        status = (
            rec.status
            if rec.status in ("quarantined", "blocked", "retired", "deleted")
            else "quarantined"
        )
        payload = (
            dict(rec.payload)
            if self._verify_review(rec)
            else {"review_unverified": True}
        )
        payload.update(
            policy_decision="quarantined",
            current_policy_status=status,
            runtime_isolation_verified=False,
            rebac_authorization_verified=False,
        )
        return {
            "id": rec.id,
            "feature_id": "R17-F06",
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
        req = SandboxedNodeCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        evaluated, degraded, fallback_err = self.adapter.evaluate_node_pack(
            tenant_id=tenant_id, req=req
        )
        evaluated["degraded_fallback_used"] = degraded
        if degraded and fallback_err is not None:
            evaluated["fallback_envelope"] = fallback_err

        evaluated["review_version"] = 2
        signed = dict(evaluated)
        evaluated["signed_review"] = signed
        evaluated["review_signature"] = self._sign_review(
            tenant_id, idempotency_key, signed
        )
        rec, is_replay = self.repo.create_idempotent(
            tenant_id=tenant_id,
            actor_id=actor_id,
            idempotency_key=idempotency_key,
            request_fingerprint=fingerprint,
            status=evaluated["policy_decision"],
            payload=evaluated,
            event_type=EVENT_TYPE_F06,
            usage_units=1,
            usage_unit_kind="sandbox_scans",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F06,
                    source="/api/v2/rj_confyhiggsfiled/sandboxed-custom-node-security",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "ast_safe": evaluated["ast_safe"],
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Sandbox record '{resource_id}' not found.")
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
        req = SandboxedNodeUpdateRequest.model_validate(raw_payload)
        if req.status == "approved":
            current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
            if current is None:
                raise NotFoundError()
            raise ConflictError(
                "OWN12_SANDBOX_ADMISSION_UNVERIFIED",
                "Static review does not establish runtime isolation.",
            )
        updates: dict[str, Any] = {}
        if req.reviewer_note is not None:
            updates["reviewer_note"] = req.reviewer_note
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=req.status,
            payload_updates=updates,
            event_type=EVENT_TYPE_F06,
        )
        return self._serialize(rec)

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        rec = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=EVENT_TYPE_F06,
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
            raise NotFoundError(f"Sandbox record '{resource_id}' not found.")
        return {
            "id": rec.id,
            "feature_id": "R17-F06",
            "status": self._serialize(rec)["status"],
            "manifest_digest": rec.payload.get("manifest_digest")
            if self._verify_review(rec)
            else None,
            "manifest_signature_valid": self._verify_review(rec),
            "admission_verified": False,
            **self.repo.verify_audit_chain(
                tenant_id=tenant_id, resource_id=resource_id
            ),
        }

    def healthz(self, *, tenant_id: str = "system") -> dict[str, Any]:
        return {
            "feature_id": "R17-F06",
            "owner": "OWN-12",
            "circuit_state": self.adapter.circuit_breaker.state(tenant_id),
            "recent_events": len(self.observability.recent(1000)),
        }
