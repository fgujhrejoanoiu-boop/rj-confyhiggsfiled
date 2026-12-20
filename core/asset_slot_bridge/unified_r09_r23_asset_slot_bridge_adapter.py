"""Domain adapter for R17-F53 Unified R09 & R23 Asset-Slot Bridge."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.asset_slot_bridge.unified_r09_r23_asset_slot_bridge_schema import (
    ALLOWED_ASSET_URI_SCHEMES,
    AssetSlotBridgeCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)

_EXR_SOURCE_FORMATS = frozenset({"png", "exr"})


def _select_transcode_target(source_format: str) -> str:
    """Select automatic transcode target format based on source asset format."""
    return "exr" if source_format in _EXR_SOURCE_FORMATS else "mp4"


def _validate_asset_uri_scheme(uri: str) -> None:
    if not uri.startswith(ALLOWED_ASSET_URI_SCHEMES):
        allowed = ", ".join(ALLOWED_ASSET_URI_SCHEMES)
        raise ValueError(f"source_asset_uri must start with one of: {allowed}")


class AssetSlotBridgeAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self._cb = circuit_breaker or TenantCircuitBreaker()

    def evaluate(
        self,
        *,
        tenant_id: str,
        req: AssetSlotBridgeCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        _validate_asset_uri_scheme(req.source_asset_uri)
        transcode_target = _select_transcode_target(req.source_format)
        manifest = {
            "tenant_id": tenant_id,
            "project_id": req.project_id,
            "target_app": req.target_app,
            "slot_key": req.slot_key,
            "source_asset_uri": req.source_asset_uri,
            "source_format": req.source_format,
            "transcode_target": transcode_target,
            "r22_acl_scope": req.r22_acl_scope,
        }
        canonical_manifest = canonical_json(manifest)
        manifest_sha256 = sha256_hex(canonical_manifest)
        webhook_signature_hmac = hmac_sha256_hex(
            self._signing_secret, canonical_manifest
        )

        base_payload: dict[str, Any] = {
            "status": "bridged",
            "project_id": req.project_id,
            "target_app": req.target_app,
            "slot_key": req.slot_key,
            "source_asset_uri": req.source_asset_uri,
            "source_format": req.source_format,
            "transcode_target": transcode_target,
            "r22_acl_scope": req.r22_acl_scope,
            "manifest_sha256": manifest_sha256,
            "webhook_signature_hmac": webhook_signature_hmac,
            "kpi_target": "<2s slot-to-timeline",
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            if self._pool_fn is not None:
                result["bridge_ack"] = self._pool_fn(manifest)
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            return result

        return self._cb.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
