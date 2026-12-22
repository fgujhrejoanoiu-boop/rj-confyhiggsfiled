"""Validate a local fabric routing proposal; never dispatch or claim provenance."""

from __future__ import annotations

import hashlib
import hmac
import re
from typing import Any, Callable

from core.p5_atelier_unified_fabric.p5_atelier_unified_genai_fabric_blueprint_schema import (
    P5AtelierUnifiedFabricCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
)

_SHA256_LOWER_HEX_RE = re.compile(r"^[0-9a-f]{64}$")


class P5AtelierUnifiedFabricAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self.breaker = TenantCircuitBreaker(failure_threshold=5, open_window_sec=30.0)

    def sign_fabric_payload(self, body: dict[str, Any]) -> str:
        return hmac.new(
            self._signing_secret,
            canonical_json(body).encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

    def verify_fabric_signature(self, body: dict[str, Any], signature: str) -> bool:
        expected = self.sign_fabric_payload(body)
        return hmac.compare_digest(expected, signature)

    def evaluate(
        self, *, tenant_id: str, req: P5AtelierUnifiedFabricCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        if not re.fullmatch(r"r17(?:\.[a-z0-9_-]+)+", req.cloudevent_type):
            raise ValueError("Invalid r17 CloudEvent type.")
        if not _SHA256_LOWER_HEX_RE.fullmatch(req.c2pa_manifest_sha256):
            raise ValueError(
                "Invalid c2pa_manifest_sha256: must be 64 lowercase hex characters."
            )

        if req.cloud_connectivity == "offline":
            if not req.local_gpu_fallback_enabled:
                raise ValueError(
                    "Cloud offline and local_gpu_fallback_enabled is False."
                )
            execution_mode = "local_gpu_candidate"
            status = "local_fallback_plan"
            local_fallback_activated = False
        else:
            execution_mode = "cloud_fabric_candidate"
            status = "fabric_plan"
            local_fallback_activated = False

        unique_targets = sorted(set(req.downstream_targets))
        if len(unique_targets) != len(req.downstream_targets):
            raise ValueError("Duplicate downstream target.")
        fabric_descriptor = {
            "scope": "fabric_plan_v1",
            "tenant_id": tenant_id,
            "pipeline_id": req.pipeline_id,
            "cloudevent_type": req.cloudevent_type,
            "unique_targets": unique_targets,
            "r22_sso_subject": req.r22_sso_subject,
            "c2pa_manifest_sha256": req.c2pa_manifest_sha256,
            "cloud_connectivity": req.cloud_connectivity,
            "execution_mode": execution_mode,
            "local_gpu_fallback_enabled": req.local_gpu_fallback_enabled,
            "dispatch_authorized": False,
        }
        fabric_signature = self.sign_fabric_payload(fabric_descriptor)

        result: dict[str, Any] = {
            "status": status,
            "pipeline_id": req.pipeline_id,
            "cloudevent_type": req.cloudevent_type,
            "downstream_targets": list(req.downstream_targets),
            "unique_targets": unique_targets,
            "r22_sso_subject": req.r22_sso_subject,
            "c2pa_manifest_sha256": req.c2pa_manifest_sha256,
            "cloud_connectivity": req.cloud_connectivity,
            "local_gpu_fallback_enabled": req.local_gpu_fallback_enabled,
            "execution_mode": execution_mode,
            "local_fallback_activated": local_fallback_activated,
            "p5_pipeline_parity_pct": None,
            "verification_scope": "fabric_plan_v1",
            "dispatch_authorized": False,
            "r22_sso_verified": False,
            "c2pa_rebac_verified": False,
            "fabric_signature": fabric_signature,
            "fabric_signature_material": fabric_descriptor,
            "metadata": dict(req.metadata),
        }

        return result, False, None
