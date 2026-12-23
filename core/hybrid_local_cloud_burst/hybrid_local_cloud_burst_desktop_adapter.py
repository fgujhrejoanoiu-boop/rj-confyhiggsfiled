"""Domain adapter for R17-F72 Hybrid Local+Cloud Burst Desktop Mode."""

from __future__ import annotations

from typing import Any, Callable

from core.hybrid_local_cloud_burst.hybrid_local_cloud_burst_desktop_schema import (
    HybridLocalCloudBurstCreateRequest,
)


class HybridLocalCloudBurstAdapter:
    """Preview requirements without transferring drafts or installing nodes."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        pass

    def evaluate(
        self, *, tenant_id: str, req: HybridLocalCloudBurstCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        missing = sorted(
            set(req.required_workflow_nodes) - set(req.local_installed_nodes)
        )
        local_only = (
            req.keep_local_drafts_local or req.execution_tier != "cloud_burst_4k"
        )
        return (
            {
                "status": "plan",
                "workspace_id": req.workspace_id,
                "target_resolution": req.target_resolution,
                "route": "local_only" if local_only else "cloud_candidate",
                "missing_nodes": missing,
                "local_inventory_verified": False,
                "egress_authorized": False,
            },
            False,
            None,
        )
