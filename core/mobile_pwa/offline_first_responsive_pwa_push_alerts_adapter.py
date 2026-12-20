"""Domain adapter for R17-F34 Offline-First Responsive PWA & Push Alerts."""

from __future__ import annotations

import hashlib
import hmac
from typing import Any, Callable

from core.mobile_pwa.offline_first_responsive_pwa_push_alerts_schema import (
    PwaSyncCursorCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

SLA_LIGHTHOUSE_PWA_SCORE = 95
CONTRACT_REF_F34 = "Core-Unique:internal.core.v1"


class MobilePwaSyncAdapter:
    """Offline-first PWA sync cursor computation and signed push alert dispatch."""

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

    def sync_cursor(
        self, *, tenant_id: str, req: PwaSyncCursorCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        device_hash = sha256_hex(req.device_id.strip())
        cursor_canonical = canonical_json(
            {
                "tenant_id": tenant_id,
                "device_hash": device_hash,
                "storage_engine": req.storage_engine,
                "pending_mutations": req.pending_mutations,
                "push_enabled": req.push_enabled,
            }
        )
        sync_cursor = sha256_hex(cursor_canonical)
        push_canonical = canonical_json(
            {
                "tenant_id": tenant_id,
                "device_hash": device_hash,
                "sync_cursor": sync_cursor,
                "push_enabled": req.push_enabled,
            }
        )
        push_signature = hmac.new(
            self.signing_secret,
            push_canonical.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()
        sla_met = req.lighthouse_pwa_score >= SLA_LIGHTHOUSE_PWA_SCORE

        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F34,
            "owner": "R17",
            "device_hash": device_hash,
            "storage_engine": req.storage_engine,
            "pending_mutations": req.pending_mutations,
            "push_enabled": req.push_enabled,
            "lighthouse_pwa_score": req.lighthouse_pwa_score,
            "sync_cursor": sync_cursor,
            "push_signature": push_signature,
            "sla_met": sla_met,
            "status": "synced",
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["sync_mode"] = "online_push_edge"
            if self.pool_fn is not None:
                result["sync_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "device_hash": device_hash,
                        "sync_cursor": sync_cursor,
                        "push_signature": push_signature,
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["sync_mode"] = "offline_queue_fallback"
            result["status"] = "degraded"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
