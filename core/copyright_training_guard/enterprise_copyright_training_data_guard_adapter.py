"""Domain adapter for R17-F63 Enterprise Copyright & Training-Data Guard."""

from __future__ import annotations

from typing import Any, Callable
from urllib.parse import urlparse

from core.copyright_training_guard.enterprise_copyright_training_data_guard_schema import (
    CopyrightTrainingGuardCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)

COMMERCIAL_SAFE_MODEL_ALLOWLIST: dict[str, str] = {
    "flux1_schnell": "Apache-2.0",
    "flux2_klein_4b": "Apache-2.0",
    "qwen_image_v1": "Apache-2.0",
    "wan2_2": "Apache-2.0",
    "trellis_2": "MIT",
    "triposr": "MIT",
    "ace_step_1_5": "MIT",
}

BLOCKED_MODEL_DOMAINS: frozenset[str] = frozenset(
    {
        "civitai.com",
        "www.civitai.com",
        "mega.nz",
        "anonfiles.com",
    }
)


class CopyrightTrainingGuardAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self.breaker = TenantCircuitBreaker(failure_threshold=5, open_window_sec=30.0)

    def evaluate(
        self, *, tenant_id: str, req: CopyrightTrainingGuardCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        parsed = urlparse(req.model_source_url)
        host = (parsed.hostname or "").lower()
        if parsed.scheme not in {"https", "r2", "s3"} or not host:
            raise ValueError(
                f"Invalid or insecure model source URL scheme/host: '{req.model_source_url}'."
            )
        if host in BLOCKED_MODEL_DOMAINS or any(
            host.endswith(f".{blocked}") for blocked in BLOCKED_MODEL_DOMAINS
        ):
            raise ValueError(
                f"Model source domain '{host}' is blocked by enterprise copyright guard."
            )

        normalized_model = req.model_id.strip().lower()
        if normalized_model not in COMMERCIAL_SAFE_MODEL_ALLOWLIST:
            raise ValueError(
                f"Model '{req.model_id}' is not in the commercial-safe Apache-2.0/MIT allowlist."
            )

        license_spdx = COMMERCIAL_SAFE_MODEL_ALLOWLIST[normalized_model]
        indemnity_audit_sha256 = sha256_hex(
            canonical_json(
                {
                    "tenant_id": tenant_id,
                    "workflow_id": req.workflow_id,
                    "model_id": normalized_model,
                    "license_spdx": license_spdx,
                    "source_host": host,
                }
            )
        )
        policy_attestation_hmac = hmac_sha256_hex(
            self._signing_secret,
            canonical_json(
                {
                    "tenant_id": tenant_id,
                    "workflow_id": req.workflow_id,
                    "indemnity_audit_sha256": indemnity_audit_sha256,
                }
            ),
        )

        base_result: dict[str, Any] = {
            "workflow_id": req.workflow_id,
            "model_id": normalized_model,
            "model_source_host": host,
            "license_spdx": license_spdx,
            "commercial_safe": True,
            "policy_enforced": True,
            "require_indemnity_audit": req.require_indemnity_audit,
            "indemnity_audit_sha256": indemnity_audit_sha256,
            "policy_attestation_hmac": policy_attestation_hmac,
            "status": "attested",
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
            degraded_payload["fallback_mode"] = "offline_spdx_allowlist_gate"
            return degraded_payload

        return self.breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
