"""R17-F26 R25 Branded Email Edge & Inbound Reply Pipe production service."""

from __future__ import annotations

from typing import Any, Callable

from core.comms_email.signed_spool import DKIMPreparedSpool
from core.comms_email.r25_branded_email_edge_inbound_reply_pipe_adapter import (
    BrandedEmailEdgeAdapter,
)
from core.comms_email.r25_branded_email_edge_inbound_reply_pipe_schema import (
    EmailEdgeCreateRequest,
    EmailEdgeUpdateRequest,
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

EVENT_TYPE_F26 = "com.atelier.r17.r25_branded_email_edge_inbound_reply_pipe.v1"


class BrandedEmailEdgeService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self.repo = R17FeatureRepository(db, "R17-F26", "eml")
        self.adapter = BrandedEmailEdgeAdapter(
            signing_secret=signing_secret,
            pool_fn=pool_fn,
            circuit_breaker=TenantCircuitBreaker(),
        )
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer(maxlen=1000)

    def verify_reply_token(self, *, tenant_id: str, thread_id: str, token: str) -> bool:
        return self.adapter.verify_reply_token(
            tenant_id=tenant_id, thread_id=thread_id, token=token
        )

    def open_prepared_spool(self, **configured_policy) -> DKIMPreparedSpool:
        """Trusted worker opt-in; no transport is started."""
        return DKIMPreparedSpool(self.repo, **configured_policy)

    @staticmethod
    def _public_status(status: str) -> str:
        if status in {"draft", "archived", "deleted"}:
            return status
        return "unverified"

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        return {
            "id": rec.id,
            "feature_id": "R17-F26",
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
                    not in {
                        "reply_token",
                        "dkim_signature",
                        "dkim_body_hash",
                        "relay_ack",
                        "sla_met",
                        "relay_mode",
                    }
                },
                "status": self._public_status(rec.status),
                "relay_mode": "metadata_preview",
                "delivery_verified": False,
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
        req = EmailEdgeCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        evaluated, degraded, fallback_err = self.adapter.dispatch_email(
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
            event_type=EVENT_TYPE_F26,
            usage_units=1,
            usage_unit_kind="email_metadata_previews",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F26,
                    source="/api/v2/r17/comms-email",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "from_domain": evaluated["from_domain"],
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Email edge delivery '{resource_id}' not found.")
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
        req = EmailEdgeUpdateRequest.model_validate(raw_payload)
        existing = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if existing is None:
            raise NotFoundError(f"Email edge delivery '{resource_id}' not found.")
        updated_payload = dict(existing.payload)
        if req.mta_sts_mode is not None:
            updated_payload["mta_sts_mode"] = req.mta_sts_mode
        if req.subject is not None:
            updated_payload["subject"] = req.subject
        new_status = req.status or existing.status
        updated_payload["status"] = new_status
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=new_status,
            payload_updates=updated_payload,
            event_type=EVENT_TYPE_F26,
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
            event_type=EVENT_TYPE_F26,
        )
        return self._serialize(rec)

    def healthz(self, *, tenant_id: str) -> dict[str, Any]:
        return {
            "feature_id": "R17-F26",
            "status": "degraded",
            "relay_mode": "metadata_preview",
            "delivery_verified": False,
        }

    def verify(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        record = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if record is None:
            raise NotFoundError(f"Email edge record '{resource_id}' not found.")
        evidence = self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )
        return {
            "id": record.id,
            "feature_id": "R17-F26",
            "status": self._public_status(record.status),
            "delivery_verified": False,
            **evidence,
            "verification_scope": "local_audit_chain",
            "audit_verification_scope": evidence.get(
                "verification_scope", "legacy_local_chain"
            ),
        }
