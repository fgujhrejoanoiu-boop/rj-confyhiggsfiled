"""Domain adapter for R17-F39 Standalone Desktop Application."""

from __future__ import annotations

import hashlib
import hmac
from typing import Any, Callable

from core.desktop_app_shell.standalone_desktop_application_schema import (
    DesktopSyncStateCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

CONTRACT_REF_F39 = "COL-22:contracts.desktop.shell.v1"
IPC_ENDPOINT_F39 = (
    "invoke://local/standalone_desktop_app_comfyui_local_gpu_desktop/sync"
)
SLA_PENDING_OPS_THRESHOLD = 1000


class StandaloneDesktopAppAdapter:
    """Local desktop shell sync cursor computation and signed updater verification."""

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

    def sync_state(
        self, *, tenant_id: str, req: DesktopSyncStateCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        device_hash = sha256_hex(req.device_id.strip())
        cursor_canonical = canonical_json(
            {
                "tenant_id": tenant_id,
                "device_hash": device_hash,
                "os_platform": req.os_platform,
                "gpu_backend": req.gpu_backend,
                "air_gapped_offline": req.air_gapped_offline,
                "last_seq": req.last_seq,
                "pending_ops_count": req.pending_ops_count,
            }
        )
        delta_cursor = sha256_hex(cursor_canonical)
        updater_canonical = canonical_json(
            {
                "tenant_id": tenant_id,
                "device_hash": device_hash,
                "os_platform": req.os_platform,
                "delta_cursor": delta_cursor,
                "contract_ref": CONTRACT_REF_F39,
            }
        )
        updater_signature = hmac.new(
            self.signing_secret,
            updater_canonical.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()
        sla_met = (
            True
            if req.air_gapped_offline
            or req.pending_ops_count < SLA_PENDING_OPS_THRESHOLD
            else False
        )

        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F39,
            "owner": "R17",
            "device_hash": device_hash,
            "os_platform": req.os_platform,
            "gpu_backend": req.gpu_backend,
            "air_gapped_offline": req.air_gapped_offline,
            "last_seq": req.last_seq,
            "pending_ops_count": req.pending_ops_count,
            "ipc_endpoint": IPC_ENDPOINT_F39,
            "delta_cursor": delta_cursor,
            "updater_signature": updater_signature,
            "sla_met": sla_met,
            "status": "synced",
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["sync_mode"] = "desktop_ipc_local"
            if self.pool_fn is not None:
                result["sync_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "device_hash": device_hash,
                        "delta_cursor": delta_cursor,
                        "updater_signature": updater_signature,
                        "ipc_endpoint": IPC_ENDPOINT_F39,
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
