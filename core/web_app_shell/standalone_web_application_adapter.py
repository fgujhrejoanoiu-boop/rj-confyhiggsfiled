"""Domain adapter for R17-F38 Standalone Web Application."""

from __future__ import annotations

import hashlib
import hmac
from typing import Any, Callable

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)
from core.web_app_shell.standalone_web_application_schema import (
    WebWorkspaceSessionCreateRequest,
)

CONTRACT_REF_F38 = "COL-21:contracts.ui.webshell.npm.v1"
SLA_MAX_LCP_MS = 1200.0
SLA_MAX_CLS_SCORE = 0.05
SLA_MAX_INP_MS = 100.0


class StandaloneWebAppAdapter:
    """Core Web Vitals SLA evaluation, preference digesting, and bootstrap signing."""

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

    def bootstrap_session(
        self, *, tenant_id: str, req: WebWorkspaceSessionCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        sla_met = (
            req.lcp_ms < SLA_MAX_LCP_MS
            and req.cls_score < SLA_MAX_CLS_SCORE
            and req.inp_ms < SLA_MAX_INP_MS
        )
        prefs_digest = sha256_hex(
            canonical_json(
                {
                    "workspace_route": req.workspace_route,
                    "theme_token_set": req.theme_token_set,
                    "feature_flags": req.feature_flags,
                }
            )
        )
        signature_canonical = canonical_json(
            {
                "tenant_id": tenant_id,
                "workspace_route": req.workspace_route,
                "theme_token_set": req.theme_token_set,
                "prefs_digest": prefs_digest,
                "lcp_ms": req.lcp_ms,
                "inp_ms": req.inp_ms,
                "cls_score": req.cls_score,
                "contract_ref": CONTRACT_REF_F38,
            }
        )
        bootstrap_signature = hmac.new(
            self.signing_secret,
            signature_canonical.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F38,
            "owner": "R17",
            "workspace_route": req.workspace_route,
            "theme_token_set": req.theme_token_set,
            "feature_flags": req.feature_flags,
            "lcp_ms": req.lcp_ms,
            "inp_ms": req.inp_ms,
            "cls_score": req.cls_score,
            "sla_met": sla_met,
            "prefs_digest": prefs_digest,
            "bootstrap_signature": bootstrap_signature,
            "status": "bootstrapped",
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["delivery_mode"] = "signed_webshell_bootstrap"
            if self.pool_fn is not None:
                result["pool_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "workspace_route": req.workspace_route,
                        "theme_token_set": req.theme_token_set,
                        "prefs_digest": prefs_digest,
                        "bootstrap_signature": bootstrap_signature,
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["delivery_mode"] = "cached_webshell_fallback"
            result["status"] = "degraded"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
