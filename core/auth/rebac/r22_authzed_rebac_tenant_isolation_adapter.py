"""Fail-closed Authzed ReBAC & Tenant Isolation adapter with per-tenant circuit breaker."""

from __future__ import annotations

import time
from typing import Any, Callable

from core.auth.rebac.r22_authzed_rebac_tenant_isolation_schema import (
    ReBACCheckCreateRequest,
)
from core.r17_platform.resilience import (
    DEFAULT_CIRCUIT_FAILURE_THRESHOLD,
    DEFAULT_CIRCUIT_OPEN_SECONDS,
    DEFAULT_HEALTHZ_PROBE_SECONDS,
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

RELATION_PERMISSIONS: dict[str, frozenset[str]] = {
    "owner": frozenset({"read", "write", "execute", "admin"}),
    "admin": frozenset({"read", "write", "execute", "admin"}),
    "operator": frozenset({"read", "execute"}),
    "editor": frozenset({"read", "write"}),
    "viewer": frozenset({"read"}),
}


def compute_outbox_checksum(
    *,
    tenant_id: str,
    request: ReBACCheckCreateRequest,
    decision: str,
    matched_relations: list[str],
) -> str:
    """Compute a deterministic SHA-256 transactional outbox digest."""
    outbox_record = {
        "tenant_id": tenant_id,
        "schema_version": request.schema_version,
        "subject_id": request.subject_id,
        "permission": request.permission,
        "resource_type": request.resource_type,
        "resource_id": request.resource_id,
        "consistency_zed_token": request.consistency_zed_token,
        "decision": decision,
        "matched_relations": sorted(set(matched_relations)),
        "tuple_count": len(request.tuples),
    }
    return sha256_hex(canonical_json(outbox_record))


class ReBACTenantIsolationAdapter:
    """Per-tenant circuit-broken ReBAC evaluator with fail-closed semantics."""

    def __init__(
        self,
        pool_fn: Callable[[str, ReBACCheckCreateRequest], dict[str, Any]] | None = None,
        breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self.pool_fn = pool_fn
        self.breaker = breaker or TenantCircuitBreaker(
            failure_threshold=DEFAULT_CIRCUIT_FAILURE_THRESHOLD,
            open_window_sec=DEFAULT_CIRCUIT_OPEN_SECONDS,
            probe_interval_sec=DEFAULT_HEALTHZ_PROBE_SECONDS,
        )

    def _evaluate_fail_closed(
        self,
        *,
        tenant_id: str,
        request: ReBACCheckCreateRequest,
        execution_mode: str,
    ) -> dict[str, Any]:
        started = time.perf_counter()
        if not request.tuples:
            decision = "denied"
            matched_relations: list[str] = []
            reason = "fail_closed_empty_tuples"
        else:
            matched_relations = []
            for item in request.tuples:
                object_matches = (
                    item.object_type == request.resource_type
                    and item.object_id == request.resource_id
                )
                subject_matches = (
                    item.subject_id == request.subject_id
                    or f"{item.subject_type}:{item.subject_id}" == request.subject_id
                )
                if not (object_matches and subject_matches):
                    continue
                granted = RELATION_PERMISSIONS.get(item.relation, frozenset())
                if request.permission in granted:
                    matched_relations.append(item.relation)

            matched_relations = sorted(set(matched_relations))
            if matched_relations:
                decision = "allowed"
                reason = "relation_tuple_matched"
            else:
                decision = "denied"
                reason = "fail_closed_no_matching_tuple"

        outbox_checksum = compute_outbox_checksum(
            tenant_id=tenant_id,
            request=request,
            decision=decision,
            matched_relations=matched_relations,
        )
        latency_ms = round((time.perf_counter() - started) * 1000.0, 3)
        return {
            "allowed": decision == "allowed",
            "decision": decision,
            "fail_closed": True,
            "reason": reason,
            "matched_relations": matched_relations,
            "evaluated_tuples": len(request.tuples),
            "consistency_zed_token": request.consistency_zed_token,
            "outbox_checksum": outbox_checksum,
            "execution_mode": execution_mode,
            "latency_ms": latency_ms,
        }

    def _normalize_pool_result(
        self,
        *,
        tenant_id: str,
        request: ReBACCheckCreateRequest,
        raw_result: dict[str, Any],
    ) -> dict[str, Any]:
        allowed = bool(raw_result.get("allowed", False))
        decision = "allowed" if allowed else "denied"
        matched_relations = sorted(
            {str(rel) for rel in raw_result.get("matched_relations", [])}
        )
        outbox_checksum = str(
            raw_result.get("outbox_checksum")
            or compute_outbox_checksum(
                tenant_id=tenant_id,
                request=request,
                decision=decision,
                matched_relations=matched_relations,
            )
        )
        return {
            "allowed": allowed,
            "decision": decision,
            "fail_closed": True,
            "reason": str(
                raw_result.get(
                    "reason",
                    "pool_allowed" if allowed else "fail_closed_pool_denied",
                )
            ),
            "matched_relations": matched_relations,
            "evaluated_tuples": int(
                raw_result.get("evaluated_tuples", len(request.tuples))
            ),
            "consistency_zed_token": raw_result.get(
                "consistency_zed_token", request.consistency_zed_token
            ),
            "outbox_checksum": outbox_checksum,
            "execution_mode": str(raw_result.get("execution_mode", "pool_primary")),
            "latency_ms": float(raw_result.get("latency_ms", 0.0)),
        }

    def evaluate(
        self,
        *,
        tenant_id: str,
        request: ReBACCheckCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        """Evaluate a ReBAC check through the per-tenant circuit breaker."""

        def _primary() -> dict[str, Any]:
            if self.pool_fn is not None:
                raw_result = self.pool_fn(tenant_id, request)
                return self._normalize_pool_result(
                    tenant_id=tenant_id,
                    request=request,
                    raw_result=raw_result,
                )
            return self._evaluate_fail_closed(
                tenant_id=tenant_id,
                request=request,
                execution_mode="deterministic_primary",
            )

        def _fallback() -> dict[str, Any]:
            return self._evaluate_fail_closed(
                tenant_id=tenant_id,
                request=request,
                execution_mode="deterministic_offline_fallback",
            )

        return self.breaker.execute_with_fallback(
            tenant_id=tenant_id,
            primary_fn=_primary,
            fallback_fn=_fallback,
        )

    def circuit_state(self, tenant_id: str) -> str:
        """Return the current circuit breaker state for the given tenant."""
        return self.breaker.state(tenant_id)
