"""Domain adapter for R17-F34 Offline-First Responsive PWA & Push Alerts."""

from __future__ import annotations

from typing import Any, Callable

from core.mobile_pwa.offline_first_responsive_pwa_push_alerts_schema import (
    PwaSyncCursorCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

CONTRACT_REF_F34 = "Core-Unique:internal.core.v1"


class MobilePwaSyncAdapter:
    """Compute local cursor previews without performing sync or dispatch."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        """Accept legacy constructor arguments without granting dispatch authority."""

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
        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F34,
            "owner": "R17",
            "device_hash": device_hash,
            "storage_engine": req.storage_engine,
            "pending_mutations": req.pending_mutations,
            "push_enabled": req.push_enabled,
            "reported_lighthouse_pwa_score": req.lighthouse_pwa_score,
            "sync_cursor": sync_cursor,
            "sync_mode": "local_preview",
            "sync_performed": False,
            "push_dispatched": False,
            "sla_met": None,
            "status": "preview",
        }

        return base_payload, False, None
