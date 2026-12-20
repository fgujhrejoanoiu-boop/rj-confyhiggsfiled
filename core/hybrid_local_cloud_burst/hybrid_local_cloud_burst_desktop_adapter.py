"""Domain adapter for R17-F72 Hybrid Local+Cloud Burst Desktop Mode."""

from __future__ import annotations

import hashlib
import hmac
from typing import Any, Callable

from core.hybrid_local_cloud_burst.hybrid_local_cloud_burst_desktop_schema import (
    HybridLocalCloudBurstCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

_SLA_HANDOFF_MS = 2000.0
_BASE_BURST_HANDOFF_MS = 420.0
_PER_NODE_SYNC_MS = 95.0


class HybridLocalCloudBurstAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self.breaker = TenantCircuitBreaker(failure_threshold=5, open_window_sec=30.0)

    def sign_handoff(self, payload: dict[str, Any]) -> str:
        """Compute HMAC-SHA256 signature over the canonical JSON handoff payload."""
        digest = hmac.new(
            self._signing_secret,
            canonical_json(payload).encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()
        return digest

    def verify_handoff_signature(self, payload: dict[str, Any], signature: str) -> bool:
        """Constant-time verification of an HMAC-SHA256 handoff signature."""
        expected = self.sign_handoff(payload)
        return hmac.compare_digest(expected, signature)

    def evaluate(
        self, *, tenant_id: str, req: HybridLocalCloudBurstCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        missing_nodes = sorted(
            set(req.required_workflow_nodes) - set(req.local_installed_nodes)
        )
        auto_sync_manifest = [
            {
                "node": node,
                "sync_digest": sha256_hex(f"node:{node}")[:16],
                "action": "pull_from_r13_mirror",
            }
            for node in missing_nodes
        ]

        is_local_only = req.execution_tier == "local_draft" or (
            req.keep_local_drafts_local
            and req.target_resolution in ("720p", "1080p")
            and req.estimated_vram_gb <= 20.0
        )

        if is_local_only:
            route = "local_only"
            local_draft_egress_blocked = True
            handoff_latency_ms = 0.0
            sla_under_2s = True
            status = "local_ready"
        else:
            route = "cloud_burst"
            local_draft_egress_blocked = False
            handoff_latency_ms = _BASE_BURST_HANDOFF_MS + _PER_NODE_SYNC_MS * len(
                missing_nodes
            )
            sla_under_2s = handoff_latency_ms < _SLA_HANDOFF_MS
            status = "manifest_synced" if missing_nodes else "burst_dispatched"

        signature_payload: dict[str, Any] = {
            "tenant_id": tenant_id,
            "workspace_id": req.workspace_id,
            "route": route,
            "local_gpu_model": req.local_gpu_model,
            "cloud_target_gpu": req.cloud_target_gpu,
            "target_resolution": req.target_resolution,
            "estimated_vram_gb": req.estimated_vram_gb,
            "missing_nodes": missing_nodes,
            "handoff_latency_ms": handoff_latency_ms,
        }
        handoff_signature = self.sign_handoff(signature_payload)

        base_result: dict[str, Any] = {
            "workspace_id": req.workspace_id,
            "local_gpu_model": req.local_gpu_model,
            "cloud_target_gpu": req.cloud_target_gpu,
            "execution_tier": req.execution_tier,
            "keep_local_drafts_local": req.keep_local_drafts_local,
            "local_installed_nodes": list(req.local_installed_nodes),
            "required_workflow_nodes": list(req.required_workflow_nodes),
            "target_resolution": req.target_resolution,
            "estimated_vram_gb": req.estimated_vram_gb,
            "route": route,
            "local_draft_egress_blocked": local_draft_egress_blocked,
            "missing_nodes": missing_nodes,
            "auto_sync_manifest": auto_sync_manifest,
            "handoff_latency_ms": handoff_latency_ms,
            "sla_under_2s": sla_under_2s,
            "handoff_signature": handoff_signature,
            "status": status,
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            if self._pool_fn is not None:
                extra = self._pool_fn(dict(base_result))
                if isinstance(extra, dict):
                    merged = dict(base_result)
                    merged.update(extra)
                    return merged
            return dict(base_result)

        def _fallback() -> dict[str, Any]:
            degraded_payload = dict(base_result)
            degraded_payload["status"] = "degraded"
            degraded_payload["fallback_mode"] = "local_only_safe_queue"
            return degraded_payload

        return self.breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
