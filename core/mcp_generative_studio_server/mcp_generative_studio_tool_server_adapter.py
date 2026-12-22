"""Domain adapter for R17-F69 MCP Generative-Studio Tool Server."""

from __future__ import annotations

from typing import Any, Callable

from core.mcp_generative_studio_server.mcp_generative_studio_tool_server_schema import (
    McpGenerativeStudioServerCreateRequest,
)


class McpGenerativeStudioServerAdapter:
    """Check declared request limits without enabling agent tool execution."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        pass

    def evaluate(
        self, *, tenant_id: str, req: McpGenerativeStudioServerCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        return (
            {
                "status": "blocked_pending_authorization",
                "tool_name": req.tool_name,
                "published_dag_id": req.published_dag_id,
                "estimated_run_usd": str(req.estimated_run_usd.normalize()),
                "spend_cap_usd": str(req.spend_cap_usd.normalize()),
                "spend_headroom_usd": str(
                    (req.spend_cap_usd - req.estimated_run_usd).normalize()
                ),
                "invocation_depth": req.invocation_depth,
                "max_loop_depth": req.max_loop_depth,
                "execution_authorized": False,
                "scope_verified": False,
            },
            False,
            None,
        )
