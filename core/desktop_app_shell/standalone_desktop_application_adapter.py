"""Domain adapter for R17-F39 Standalone Desktop Application."""

from __future__ import annotations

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
    """Compute a local cursor preview without invoking IPC or signing an update."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        """Accept legacy arguments without calling an external runtime."""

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
        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F39,
            "owner": "R17",
            "device_hash": device_hash,
            "os_platform": req.os_platform,
            "gpu_backend": req.gpu_backend,
            "air_gapped_offline": req.air_gapped_offline,
            "last_seq": req.last_seq,
            "pending_ops_count": req.pending_ops_count,
            "ipc_contract_hint": IPC_ENDPOINT_F39,
            "delta_cursor": delta_cursor,
            "sync_performed": False,
            "updater_verified": False,
            "sla_met": None,
            "status": "preview",
            "sync_mode": "local_preview",
        }

        return base_payload, False, None
