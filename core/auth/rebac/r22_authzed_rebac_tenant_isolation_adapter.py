"""Fail-closed Authzed ReBAC & Tenant Isolation adapter with per-tenant circuit breaker."""

from __future__ import annotations

import math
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
        "submitted_tuples": [item.model_dump(mode="json") for item in request.tuples],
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
        decision = "denied"
        matched_relations: list[str] = []
        reason = "fail_closed_authorization_provider_unavailable"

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
            "evaluated_tuples": 0,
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
        if (
            not isinstance(raw_result, dict)
            or type(raw_result.get("allowed")) is not bool
        ):
            raise RuntimeError("Authorization provider returned an invalid decision.")
        allowed = raw_result["allowed"]
        decision = "allowed" if allowed else "denied"
        expected_scope = {
            "tenant_id": tenant_id,
            "subject_id": request.subject_id,
            "permission": request.permission,
            "resource_type": request.resource_type,
            "resource_id": request.resource_id,
            "requested_consistency_token": request.consistency_zed_token,
        }
        # Explicit provider contract: a positive response must identify the
        # exact check it answers. Client tuples are never authorization evidence.
        if allowed and raw_result.get("checked_scope") != expected_scope:
            raise RuntimeError(
                "Authorization provider response did not bind the requested scope."
            )
        token = raw_result.get("consistency_zed_token")
        if token is not None and (
            not isinstance(token, str) or not token or len(token) > 4096
        ):
            raise RuntimeError(
                "Authorization provider returned an invalid consistency token."
            )
        if allowed and request.consistency_zed_token is not None and token is None:
            raise RuntimeError(
                "Authorization provider omitted the requested consistency evidence."
            )
        relations = raw_result.get("matched_relations", [])
        if (
            not isinstance(relations, list)
            or len(relations) > 32
            or any(
                not isinstance(rel, str) or rel not in RELATION_PERMISSIONS
                for rel in relations
            )
        ):
            raise RuntimeError("Authorization provider returned invalid relations.")
        matched_relations = sorted(set(relations))
        latency = raw_result.get("latency_ms", 0.0)
        if (
            type(latency) not in (int, float)
            or not math.isfinite(latency)
            or latency < 0
        ):
            raise RuntimeError("Authorization provider returned invalid latency.")
        outbox_checksum = compute_outbox_checksum(
            tenant_id=tenant_id,
            request=request,
            decision=decision,
            matched_relations=matched_relations,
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
            "evaluated_tuples": 0,
            "consistency_zed_token": token,
            "checked_scope": expected_scope,
            "consistency_verified": False,
            "outbox_checksum": outbox_checksum,
            "execution_mode": "pool_primary",
            "decision_source": "configured_provider",
            "latency_ms": float(latency),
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
                # Client-supplied tuples are context for the record, not authorization evidence.
                check = request.model_copy(update={"tuples": []}, deep=True)
                raw_result = self.pool_fn(tenant_id, check)
                return self._normalize_pool_result(
                    tenant_id=tenant_id,
                    request=request,
                    raw_result=raw_result,
                )
            return self._evaluate_fail_closed(
                tenant_id=tenant_id,
                request=request,
                execution_mode="deterministic_provider_unconfigured",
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
