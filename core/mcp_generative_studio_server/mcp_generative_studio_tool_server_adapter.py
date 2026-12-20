"""Domain adapter for R17-F69 MCP Generative-Studio Tool Server."""

from __future__ import annotations

from typing import Any, Callable

from core.mcp_generative_studio_server.mcp_generative_studio_tool_server_schema import (
    McpGenerativeStudioServerCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)


class McpGenerativeStudioServerAdapter:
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
        self, *, tenant_id: str, req: McpGenerativeStudioServerCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        estimated_dispatch_ms = round(42.0 + req.invocation_depth * 8.5, 2)
        meets_150ms_kpi = estimated_dispatch_ms < 150.0
        spend_headroom_usd = round(req.spend_cap_usd - req.estimated_run_usd, 4)

        tool_invocation_sha256 = sha256_hex(
            canonical_json(
                {
                    "tenant_id": tenant_id,
                    "tool_name": req.tool_name,
                    "published_dag_id": req.published_dag_id,
                    "oauth_scope": req.oauth_scope,
                    "estimated_run_usd": req.estimated_run_usd,
                    "spend_cap_usd": req.spend_cap_usd,
                    "invocation_depth": req.invocation_depth,
                    "max_loop_depth": req.max_loop_depth,
                }
            )
        )
        mcp_receipt_hmac = hmac_sha256_hex(
            self._signing_secret,
            canonical_json(
                {
                    "tenant_id": tenant_id,
                    "tool_name": req.tool_name,
                    "published_dag_id": req.published_dag_id,
                    "tool_invocation_sha256": tool_invocation_sha256,
                }
            ),
        )

        base_result: dict[str, Any] = {
            "tool_name": req.tool_name,
            "published_dag_id": req.published_dag_id,
            "oauth_scope": req.oauth_scope,
            "estimated_run_usd": req.estimated_run_usd,
            "spend_cap_usd": req.spend_cap_usd,
            "spend_headroom_usd": spend_headroom_usd,
            "invocation_depth": req.invocation_depth,
            "max_loop_depth": req.max_loop_depth,
            "estimated_dispatch_ms": estimated_dispatch_ms,
            "meets_150ms_kpi": meets_150ms_kpi,
            "tool_invocation_sha256": tool_invocation_sha256,
            "mcp_receipt_hmac": mcp_receipt_hmac,
            "status": "invoked",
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
            degraded_payload["fallback_mode"] = "offline_mcp_receipt_queue"
            return degraded_payload

        return self.breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
