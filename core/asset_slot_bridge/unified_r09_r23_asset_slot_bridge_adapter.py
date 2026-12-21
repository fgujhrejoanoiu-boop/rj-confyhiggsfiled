"""Domain adapter for R17-F53 Unified R09 & R23 Asset-Slot Bridge."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.asset_slot_bridge.unified_r09_r23_asset_slot_bridge_schema import (
    AssetSlotBridgeCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

_EXR_SOURCE_FORMATS = frozenset({"png", "exr"})


def _select_transcode_target(source_format: str) -> str:
    """Select automatic transcode target format based on source asset format."""
    return "exr" if source_format in _EXR_SOURCE_FORMATS else "mp4"


class AssetSlotBridgeAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        """Accept legacy runtime arguments without dispatching side effects."""

    def evaluate(
        self,
        *,
        tenant_id: str,
        req: AssetSlotBridgeCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        transcode_target = _select_transcode_target(req.source_format)
        manifest = {
            "tenant_id": tenant_id,
            "project_id": req.project_id,
            "target_app": req.target_app,
            "slot_key": req.slot_key,
            "source_asset_uri": req.source_asset_uri,
            "source_format": req.source_format,
            "transcode_target": transcode_target,
            "requested_r22_acl_scope": req.r22_acl_scope,
        }
        canonical_manifest = canonical_json(manifest)
        manifest_sha256 = sha256_hex(canonical_manifest)
        base_payload: dict[str, Any] = {
            "status": "preview",
            "evidence_scope": "local_preview",
            "asset_transferred": False,
            "delivery_attempted": False,
            "project_permission_verified": False,
            "project_id": req.project_id,
            "target_app": req.target_app,
            "slot_key": req.slot_key,
            "source_asset_uri": req.source_asset_uri,
            "source_format": req.source_format,
            "transcode_target": transcode_target,
            "requested_r22_acl_scope": req.r22_acl_scope,
            "proposal_digest": manifest_sha256,
            "kpi_target": "<2s slot-to-timeline",
            "metadata": dict(req.metadata),
        }

        return base_payload, False, None
