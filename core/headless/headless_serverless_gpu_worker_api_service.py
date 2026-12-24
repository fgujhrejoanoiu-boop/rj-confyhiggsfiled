"""R17-F02 Headless Serverless GPU Worker API production service."""

from __future__ import annotations

import hmac
from typing import Any, Callable

from core.headless.headless_serverless_gpu_worker_api_adapter import (
    HeadlessWorkerAdapter,
    effective_window,
    cache_key,
)
from core.headless.headless_serverless_gpu_worker_api_schema import (
    HeadlessWorkerCreateRequest,
    HeadlessWorkerUpdateRequest,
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
    hmac_sha256_hex,
    sha256_hex,
)

EVENT_TYPE_F02 = "com.atelier.r17.headless_serverless_gpu_worker_api.v1"


class HeadlessServerlessGPUWorkerService:
    def __init__(
        self,
        db: R17Batch1Database,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        limiter: TenantTokenBucketLimiter | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self.db = db
        self.repo = R17FeatureRepository(db, "R17-F02", "wrk")
        self.adapter = HeadlessWorkerAdapter(
            pool_fn=pool_fn, circuit_breaker=TenantCircuitBreaker()
        )
        self.limiter = limiter or TenantTokenBucketLimiter()
        self.observability = ObservabilityRingBuffer(maxlen=1000)

    def _sign_plan(
        self, tenant_id: str, idempotency_key: str, payload: dict[str, Any]
    ) -> str:
        fields = (
            "plan_version",
            "tenant_id",
            "schema_version",
            "lockfile_digest",
            "gpu_class",
            "inputs_sha256",
            "max_concurrency",
            "backpressure_watermark",
            "effective_batch_window",
            "cache_key_sha256",
            "zero_copy_stream_ready",
            "execution_verified",
        )
        version = payload["plan_version"]
        if version == 3:
            fields += ("lockfile_record_id", "lockfile_record_version")
        body = {
            "domain": f"r17-f02-plan-v{version}",
            "tenant": tenant_id,
            "idempotency_key": idempotency_key,
            **{key: payload[key] for key in fields},
        }
        return hmac_sha256_hex(self._signing_secret, canonical_json(body))

    def _verify_plan(self, rec: StoredRecord) -> bool:
        p = rec.payload
        try:
            sig = p["plan_signature"]
            return bool(
                p["plan_version"] in (2, 3)
                and p["tenant_id"] == rec.tenant_id
                and isinstance(sig, str)
                and sig.isascii()
                and hmac.compare_digest(
                    sig, self._sign_plan(rec.tenant_id, rec.idempotency_key, p)
                )
                and p["effective_batch_window"]
                == effective_window(p["max_concurrency"], p["backpressure_watermark"])
                and p["cache_key_sha256"] == cache_key(p)
            )
        except (KeyError, ValueError, TypeError, AttributeError):
            return False

    def _linked_lockfile_version(
        self, tenant_id: str, record_id: str, digest: str, schema_version: str
    ) -> int:
        # F01 is optional on an isolated F02 branch; never accept a claimed
        # link when the actual manifest verifier is absent.
        try:
            from core.deterministic.deterministic_workflow_lockfiles_service import (
                DeterministicWorkflowLockfilesService,
            )
        except ModuleNotFoundError as exc:
            if exc.name not in {
                "core.deterministic",
                "core.deterministic.deterministic_workflow_lockfiles_service",
            }:
                raise
            raise ValueError("Linked lockfile verification is unavailable.") from exc
        service = DeterministicWorkflowLockfilesService(
            self.db, signing_secret=self._signing_secret
        )
        try:
            record = service.get(tenant_id=tenant_id, resource_id=record_id)
        except NotFoundError as exc:
            raise ValueError("Linked lockfile is unavailable or invalid.") from exc
        payload = record["payload"]
        if (
            record["status"] not in {"compiled", "locked", "verified"}
            or not payload.get("manifest_signature_valid")
            or payload.get("lockfile_digest") != digest
            or payload.get("schema_version") != schema_version
        ):
            raise ValueError("Linked lockfile is unavailable or invalid.")
        return record["version"]

    def _link_current(self, record: StoredRecord) -> bool:
        payload = record.payload
        if payload.get("plan_version") != 3:
            return False
        try:
            return (
                self._linked_lockfile_version(
                    record.tenant_id,
                    payload["lockfile_record_id"],
                    payload["lockfile_digest"],
                    payload["schema_version"],
                )
                == payload["lockfile_record_version"]
            )
        except (ValueError, KeyError, TypeError):
            return False

    def _serialize(
        self, rec: StoredRecord, *, idempotent_replay: bool = False
    ) -> dict[str, Any]:
        valid = self._verify_plan(rec)
        payload = dict(rec.payload)
        payload.update(
            plan_signature_valid=valid,
            zero_copy_stream_ready=False,
            execution_verified=False,
        )
        linked = valid and self._link_current(rec)
        payload["lockfile_link_current"] = linked
        status = rec.status
        if (
            valid
            and rec.payload.get("plan_version") == 3
            and not linked
            and status != "cancelled"
        ):
            status = "lockfile_link_stale"
        if not valid and status in ("queued", "streaming", "completed", "drained"):
            status = "legacy_unverified"
        return {
            "id": rec.id,
            "feature_id": "R17-F02",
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
        req = HeadlessWorkerCreateRequest.model_validate(raw_payload)
        request_body = req.model_dump()
        if req.lockfile_record_id is None:
            # Preserve exact legacy idempotency fingerprints.
            request_body.pop("lockfile_record_id")
        fingerprint = sha256_hex(canonical_json(request_body))
        plan = self.adapter.plan_local(tenant_id=tenant_id, req=req)
        plan.update(
            plan_version=2,
            degraded_fallback_used=False,
            worker_callback_state="reserved"
            if self.adapter.has_pool
            else "not_requested",
        )
        if req.lockfile_record_id is not None:
            plan.update(
                plan_version=3,
                lockfile_record_id=req.lockfile_record_id,
                lockfile_record_version=self._linked_lockfile_version(
                    tenant_id,
                    req.lockfile_record_id,
                    req.lockfile_digest,
                    req.schema_version,
                ),
                worker_callback_state="not_requested",
            )
        plan["plan_signature"] = self._sign_plan(tenant_id, idempotency_key, plan)

        rec, is_replay = self.repo.create_idempotent(
            tenant_id=tenant_id,
            actor_id=actor_id,
            idempotency_key=idempotency_key,
            request_fingerprint=fingerprint,
            status="queued",
            payload=plan,
            event_type=EVENT_TYPE_F02,
            usage_units=1,
            usage_unit_kind="worker_plan_records",
        )
        if not is_replay and self.adapter.has_pool and req.lockfile_record_id is None:
            evaluated, degraded, fallback_err = self.adapter.dispatch_worker_job(
                tenant_id=tenant_id, req=req
            )
            metadata = {k: v for k, v in evaluated.items() if k not in plan}
            updates = {
                "worker_callback_state": "degraded" if degraded else "returned",
                "degraded_fallback_used": degraded,
                "execution_mode": evaluated["execution_mode"],
            }
            try:
                if len(canonical_json(metadata)) <= 4096:
                    updates["worker_metadata"] = metadata
            except (TypeError, ValueError):
                pass
            if degraded and fallback_err is not None:
                updates["fallback_envelope"] = fallback_err
            rec = self.repo.update_optimistic(
                tenant_id=tenant_id,
                actor_id=actor_id,
                resource_id=rec.id,
                expected_version=rec.version,
                new_status=rec.status,
                payload_updates=updates,
                event_type=EVENT_TYPE_F02,
            )
        if not is_replay:
            self.observability.record(
                CloudEventEnvelope.build(
                    event_type=EVENT_TYPE_F02,
                    source="/api/v2/rj_confyhiggsfiled/headless-serverless-gpu-worker-api",
                    subject=rec.id,
                    data={
                        "tenant_id": tenant_id,
                        "status": rec.status,
                        "cache_key_sha256": plan["cache_key_sha256"],
                    },
                )
            )
        return self._serialize(rec, idempotent_replay=is_replay), is_replay

    def get(self, *, tenant_id: str, resource_id: str) -> dict[str, Any]:
        rec = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if rec is None:
            raise NotFoundError(f"Worker job '{resource_id}' not found.")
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
        req = HeadlessWorkerUpdateRequest.model_validate(raw_payload)
        current = self.repo.get_by_id(tenant_id=tenant_id, resource_id=resource_id)
        if current is None:
            raise NotFoundError("Worker plan not found.")
        if current.version != req.expected_version:
            raise ConflictError("OWN12_VERSION_CONFLICT", "Optimistic lock conflict.")
        if not self._verify_plan(current) or current.status == "cancelled":
            raise ConflictError(
                "OWN12_PLAN_NOT_MUTABLE", "Recreate invalid or cancelled plan."
            )
        if (
            current.payload.get("plan_version") == 3
            and req.status != "cancelled"
            and not self._link_current(current)
        ):
            raise ConflictError("OWN12_LOCKFILE_STALE", "Create a fresh linked plan.")
        updates: dict[str, Any] = {}
        if req.max_concurrency is not None:
            if current.payload.get("worker_callback_state") != "not_requested":
                raise ConflictError(
                    "OWN12_WORKER_REPLAN_REQUIRED",
                    "Changing a submitted plan requires fresh reservation.",
                )
            updates["max_concurrency"] = req.max_concurrency
            updates["effective_batch_window"] = effective_window(
                req.max_concurrency, current.payload["backpressure_watermark"]
            )
            updates["plan_signature"] = self._sign_plan(
                tenant_id,
                idempotency_key=current.idempotency_key,
                payload={**current.payload, **updates},
            )
        rec = self.repo.update_optimistic(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            expected_version=req.expected_version,
            new_status=req.status,
            payload_updates=updates,
            event_type=EVENT_TYPE_F02,
        )
        self.observability.record(
            CloudEventEnvelope.build(
                event_type=EVENT_TYPE_F02,
                source="/api/v2/rj_confyhiggsfiled/headless-serverless-gpu-worker-api",
                subject=rec.id,
                data={
                    "tenant_id": tenant_id,
                    "status": rec.status,
                    "version": rec.version,
                },
            )
        )
        return self._serialize(rec)

    def delete(
        self, *, tenant_id: str, actor_id: str, resource_id: str
    ) -> dict[str, Any]:
        rec = self.repo.soft_delete(
            tenant_id=tenant_id,
            actor_id=actor_id,
            resource_id=resource_id,
            event_type=EVENT_TYPE_F02,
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
            raise NotFoundError(f"Worker job '{resource_id}' not found.")
        chain = self.repo.verify_audit_chain(
            tenant_id=tenant_id, resource_id=resource_id
        )
        return {
            "id": rec.id,
            "feature_id": "R17-F02",
            "status": self._serialize(rec)["status"],
            "cache_key_sha256": rec.payload.get("cache_key_sha256"),
            **chain,
            "valid": bool(chain.get("valid") and self._verify_plan(rec)),
            "plan_signature_valid": self._verify_plan(rec),
            "execution_verified": False,
            "lockfile_link_current": self._verify_plan(rec) and self._link_current(rec),
        }

    def healthz(self, *, tenant_id: str = "system") -> dict[str, Any]:
        return {
            "feature_id": "R17-F02",
            "owner": "OWN-12",
            "circuit_state": self.adapter.circuit_breaker.state(tenant_id),
            "recent_events": len(self.observability.recent(1000)),
        }
