"""R17-F13 R03 CloudEvents & Durable Workflow Bridge production service."""

from __future__ import annotations

from typing import Any, Callable
from copy import deepcopy
import time
import secrets

from core.cloudevents_bridge.r03_cloudevents_durable_workflow_bridge_adapter import (
    CloudEventsWorkflowBridgeAdapter,
)
from core.cloudevents_bridge.r03_cloudevents_durable_workflow_bridge_schema import (
    CloudEventsBridgeCreateRequest,
    CloudEventsBridgeUpdateRequest,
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

EVENT_TYPE_F13 = "com.atelier.r17.r03_cloudevents_durable_workflow_bridge.v1"


class CloudEventsDurableWorkflowBridgeService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
        allowed_targets: dict[str, frozenset[str]] | None = None,
        clock: Callable[[], float] = time.time,
    ) -> None:
        self._allowed_targets = dict(allowed_targets or {})
        self._clock = clock
        self.repo = R17FeatureRepository(db, "R17-F13", "ceb")
        self.adapter = CloudEventsWorkflowBridgeAdapter(
            signing_secret=signing_secret,
            pool_fn=pool_fn,
            circuit_breaker=TenantCircuitBreaker(),
        )
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer(maxlen=1000)

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        payload = dict(rec.payload)
        payload.pop("lease_token", None)
        payload["delivery_verified"] = False
        return {
            "id": rec.id,
            "feature_id": "R17-F13",
            "signed_plan_valid": self._valid_plan(rec),
            "tenant_id": rec.tenant_id,
            "idempotency_key": rec.idempotency_key,
            "status": rec.status,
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
        req = CloudEventsBridgeCreateRequest.model_validate(raw_payload)
        fingerprint = sha256_hex(canonical_json(req.model_dump()))
        enqueued, degraded, fallback_err = self.adapter.enqueue_workflow_event(
            tenant_id=tenant_id, req=req, idempotency_key=idempotency_key
        )
        enqueued["delivery_attempts"] = 0
        enqueued["next_attempt_at"] = 0
        enqueued["delivery_verified"] = False
        enqueued["degraded_fallback_used"] = degraded
        if degraded and fallback_err is not None:
            enqueued["fallback_envelope"] = fallback_err

        rec, is_replay = self.repo.create_idempotent(
            tenant_id=tenant_id,
            actor_id=actor_id,
            idempotency_key=idempotency_key,
            request_fingerprint=fingerprint,
            status=enqueued["status"],
            payload=enqueued,
            event_type=EVENT_TYPE_F13,
            usage_units=1,
            usage_unit_kind="outbox_events",
        )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F13,
                    source="/api/v2/cloudevents-bridge/workflows",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "outbox_digest": enqueued["outbox_digest"],
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def _valid_plan(self, rec: StoredRecord) -> bool:
        return self.adapter.verify_outbox(
            tenant_id=rec.tenant_id,
            idempotency_key=rec.idempotency_key,
            fingerprint=rec.request_fingerprint,
            payload=rec.payload,
        )

    def claim_delivery(
        self,
        *,
        tenant_id: str,
        resource_id: str,
        worker_id: str,
        lease_seconds: int = 30,
    ) -> StoredRecord | None:
        """Internal worker API; never mounted on the client CRUD routes."""
        if (
            not worker_id
            or len(worker_id) > 128
            or type(lease_seconds) is not int
            or not 1 <= lease_seconds <= 300
        ):
            raise ValueError("Invalid worker or lease.")
        if self.adapter._pool_fn is None:
            return None
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None or rec.status not in {"enqueued", "delivering"}:
            return None
        if (
            not self._valid_plan(rec)
            or not self.repo.verify_audit_chain(
                tenant_id=tenant_id, resource_id=resource_id
            )["valid"]
        ):
            return None
        if rec.payload["target_webhook_url"] not in self._allowed_targets.get(
            tenant_id, frozenset()
        ):
            return None
        now = self._clock()
        if rec.status == "delivering" and rec.payload.get("lease_expires_at", 0) > now:
            return None
        if rec.payload.get("next_attempt_at", 0) > now:
            return None
        attempts = rec.payload.get("delivery_attempts", 0)
        exhausted = attempts >= 1 + rec.payload["max_retries"]
        try:
            claim = self.repo.update_optimistic(
                tenant_id=tenant_id,
                actor_id=worker_id,
                resource_id=rec.id,
                expected_version=rec.version,
                new_status="dlq" if exhausted else "delivering",
                payload_updates={
                    "delivery_mode": "retry_exhausted"
                    if exhausted
                    else "worker_claimed",
                    "delivery_attempts": attempts if exhausted else attempts + 1,
                    "lease_token": None if exhausted else secrets.token_hex(16),
                    "lease_expires_at": None if exhausted else now + lease_seconds,
                    "delivery_verified": False,
                },
                event_type=EVENT_TYPE_F13,
            )
            return None if exhausted else claim
        except (ConflictError, NotFoundError):
            return None

    def deliver_once(
        self,
        *,
        tenant_id: str,
        resource_id: str,
        worker_id: str,
        lease_seconds: int = 30,
    ) -> dict[str, Any] | None:
        """Claim a committed event and attempt once via the trusted injected transport.
        Transport must enforce destination/DNS/redirect policy and deduplicate event IDs.
        A lost ack may be retried with the same event ID after lease expiry.
        """
        rec = self.claim_delivery(
            tenant_id=tenant_id,
            resource_id=resource_id,
            worker_id=worker_id,
            lease_seconds=lease_seconds,
        )
        if rec is None:
            return None
        plan = rec.payload["signed_plan"]
        event = plan["cloudevent"]
        digest = rec.payload["outbox_digest"]
        token = rec.payload["lease_token"]
        try:
            receipt = self.adapter._pool_fn(
                deepcopy(
                    {
                        "tenant_id": tenant_id,
                        "target_webhook_url": plan["target_webhook_url"],
                        "cloudevent": event,
                        "idempotency_key": event["id"],
                        "outbox_digest": digest,
                        "lease_token": token,
                        "attempt": rec.payload["delivery_attempts"],
                    }
                )
            )
            accepted = (
                isinstance(receipt, dict)
                and receipt.get("accepted") is True
                and (
                    receipt.get("event_id"),
                    receipt.get("outbox_digest"),
                    receipt.get("lease_token"),
                )
                == (event["id"], digest, token)
            )
        except (
            Exception
        ):  # transport failure/unconfirmed delivery; no secret error body
            accepted = False
        now = self._clock()
        if now >= rec.payload["lease_expires_at"]:
            return None  # a later worker may recover the expired claim
        exhausted = rec.payload["delivery_attempts"] >= 1 + plan["max_retries"]
        status = "acked" if accepted else ("dlq" if exhausted else "enqueued")
        delay = min(300, 2 ** (rec.payload["delivery_attempts"] - 1))
        try:
            result = self.repo.update_optimistic(
                tenant_id=tenant_id,
                actor_id=worker_id,
                resource_id=rec.id,
                expected_version=rec.version,
                new_status=status,
                payload_updates={
                    "delivery_mode": "callback_acknowledged"
                    if accepted
                    else ("retry_exhausted" if exhausted else "retry_pending"),
                    "delivery_receipt": {
                        "event_id": event["id"],
                        "outbox_digest": digest,
                        "attempt": rec.payload["delivery_attempts"],
                    }
                    if accepted
                    else None,
                    "lease_token": None,
                    "lease_expires_at": None,
                    "next_attempt_at": now + delay if status == "enqueued" else 0,
                    "delivery_verified": False,
                },
                event_type=EVENT_TYPE_F13,
            )
        except (ConflictError, NotFoundError):
            return None
        return self._serialize(result)

    def poll_ready(
        self, *, tenant_id: str, worker_id: str, limit: int = 50
    ) -> list[dict[str, Any]]:
        """Poll a bounded batch of active records; never invoked by HTTP create."""
        # Keyset-scan active rows, releasing the read transaction before delivery.
        # Delayed/leased/disallowed records cannot permanently starve later rows.
        from sqlalchemy import select, and_, or_

        results = []
        page_size = 100
        cursor = None
        limit = max(1, min(limit, 200))
        model = self.repo.model
        while len(results) < limit:
            query = select(model.id, model.created_at).where(
                model.tenant_id == tenant_id,
                model.deleted_at.is_(None),
                model.status.in_(("enqueued", "delivering")),
            )
            if cursor:
                stamp, rid = cursor
                query = query.where(
                    or_(
                        model.created_at > stamp,
                        and_(model.created_at == stamp, model.id > rid),
                    )
                )
            with self.repo.db.session_factory() as session:
                page = session.execute(
                    query.order_by(model.created_at, model.id).limit(page_size)
                ).all()
            if not page:
                break
            for rid, stamp in page:
                cursor = (stamp, rid)
                result = self.deliver_once(
                    tenant_id=tenant_id, resource_id=rid, worker_id=worker_id
                )
                if result is not None:
                    results.append(result)
                    if len(results) == limit:
                        break
        return results

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"CloudEvents bridge record '{resource_id}' not found.")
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
        req = CloudEventsBridgeUpdateRequest.model_validate(raw_payload)
        if req.status in ("dispatched", "acked"):
            current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
            if current is None:
                raise NotFoundError()
            raise ConflictError(
                "OWN05_DELIVERY_RECEIPT_REQUIRED",
                "Delivery state requires an acknowledgment from a trusted worker.",
            )
        current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if current is None:
            raise NotFoundError()
        if current.version != req.expected_version:
            raise ConflictError(
                "OWN12_VERSION_CONFLICT",
                "Expected version does not match current record.",
            )

        if current.status != "enqueued":
            raise ConflictError(
                "OWN05_DELIVERY_STATE_CONFLICT",
                "Only unclaimed enqueued events may be edited.",
            )
        updates: dict[str, Any] = {}
        if req.delivery_note is not None:
            updates["delivery_note"] = req.delivery_note
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=req.status,
            payload_updates=updates,
            event_type=EVENT_TYPE_F13,
        )
        return self._serialize(rec)

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if current is None:
            raise NotFoundError()
        if current.status not in {"acked", "dlq"}:
            raise ConflictError(
                "OWN05_DELIVERY_STATE_CONFLICT",
                "Hold or finish the event before deletion.",
            )
        rec = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=EVENT_TYPE_F13,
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
            raise NotFoundError(f"CloudEvents bridge record '{resource_id}' not found.")
        chain = self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )
        signed = self._valid_plan(rec)
        return {
            **chain,
            "id": rec.id,
            "feature_id": "R17-F13",
            "status": rec.status,
            "outbox_digest": rec.payload.get("outbox_digest"),
            "signed_plan_valid": signed,
            "valid": bool(chain.get("valid") and signed),
            "delivery_verified": False,
        }

    def healthz(self, *, tenant_id: str = "system") -> dict[str, Any]:
        return {
            "feature_id": "R17-F13",
            "owner": "OWN-05",
            "circuit_state": self.adapter.circuit_breaker.state(tenant_id),
            "recent_events": len(self.observability.recent(1000)),
        }
