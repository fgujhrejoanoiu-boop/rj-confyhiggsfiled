"""Domain adapter for R17-F38 Standalone Web Application."""

from __future__ import annotations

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
    """Build a local workspace preference preview without provisioning a session."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        """Accept legacy arguments without calling an external runtime."""

    def bootstrap_session(
        self, *, tenant_id: str, req: WebWorkspaceSessionCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        prefs_digest = sha256_hex(
            canonical_json(
                {
                    "tenant_id": tenant_id,
                    "workspace_route": req.workspace_route,
                    "theme_token_set": req.theme_token_set,
                    "requested_feature_flags": req.feature_flags,
                }
            )
        )
        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F38,
            "owner": "R17",
            "workspace_route": req.workspace_route,
            "theme_token_set": req.theme_token_set,
            "requested_feature_flags": req.feature_flags,
            "reported_lcp_ms": req.lcp_ms,
            "reported_inp_ms": req.inp_ms,
            "reported_cls_score": req.cls_score,
            "sla_met": None,
            "prefs_digest": prefs_digest,
            "session_provisioned": False,
            "status": "preview",
            "delivery_mode": "local_preview",
        }

        return base_payload, False, None
