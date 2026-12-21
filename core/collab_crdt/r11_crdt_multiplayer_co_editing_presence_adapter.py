"""Domain adapter for R17-F22 R11 CRDT Multiplayer Co-Editing & Presence."""

from __future__ import annotations

import hashlib
import hmac
from typing import Any, Callable

from core.collab_crdt.r11_crdt_multiplayer_co_editing_presence_schema import (
    CollabCRDTCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
)

P95_PROPAGATION_SLA_MS = 40.0


def merge_state_vectors(
    local_vec: dict[str, int], remote_vec: dict[str, int]
) -> dict[str, int]:
    """Commutative, associative, idempotent CRDT state-vector join (pointwise max)."""
    merged: dict[str, int] = {}
    for peer in sorted(set(local_vec.keys()) | set(remote_vec.keys())):
        lv = max(0, int(local_vec.get(peer, 0)))
        rv = max(0, int(remote_vec.get(peer, 0)))
        merged[peer] = max(lv, rv)
    return merged


class CollabCRDTMultiplayerAdapter:
    """Join supplied state vectors without claiming Yjs document synchronization."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self.signing_secret = signing_secret
        self.pool_fn = pool_fn
        self.circuit_breaker = circuit_breaker or TenantCircuitBreaker()

    def sync_crdt_snapshot(
        self, *, tenant_id: str, req: CollabCRDTCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        merged = merge_state_vectors(req.state_vector, req.remote_vector)
        delta_peers = [
            peer
            for peer, val in merged.items()
            if val > int(req.state_vector.get(peer, 0))
        ]
        sla_ok = req.observed_p95_prop_ms < P95_PROPAGATION_SLA_MS

        base_payload: dict[str, Any] = {
            "contract": "contracts.collab.yjs.ws.v1",
            "owner": "OWN-06",
            "room_id": req.room_id,
            "document_id": req.document_id,
            "concurrent_editors": req.concurrent_editors,
            "merged_state_vector": merged,
            "delta_peers": delta_peers,
            "observed_p95_prop_ms": req.observed_p95_prop_ms,
            "prop_sla_within_40ms": False,
            "reported_prop_within_40ms": sla_ok,
            "status": "degraded",
        }
        base_payload["crdt_digest"] = hmac.new(
            self.signing_secret,
            canonical_json(base_payload).encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["sync_mode"] = "local_preview"
            # An availability probe is not evidence of workload execution.
            if self.pool_fn is not None:
                result["ws_ack"] = self.pool_fn(
                    {"tenant_id": tenant_id, "room_id": req.room_id}
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["sync_mode"] = "local_vector_fallback"
            result["status"] = "degraded"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
