"""Isolated Pydantic-validated REST + SSE routes and mounted Web Console for R17-F46."""

from __future__ import annotations

import json
import re
import os
import pathlib
from dataclasses import dataclass
from typing import Any

from aiohttp import web

from api_server.routes.r17_common import register_feature_crud_routes
from core.auth.r17_auth_guard import (
    R17AuthGuard,
    R17AuthStore,
    load_validated_signing_secret,
)
from core.custom_node_gate.sandboxed_custom_node_security_gate_service import (
    CustomNodeGateService,
)
from core.r17_platform.db import R17Batch1Database

CONSOLE_F46_HTML_PATH = (
    pathlib.Path(__file__).resolve().parent.parent
    / "web_console"
    / "r17_f46_console.html"
)


@dataclass
class R17F46Runtime:
    db: R17Batch1Database
    auth_store: R17AuthStore
    auth_guard: R17AuthGuard
    service: CustomNodeGateService


def build_f46_runtime(
    *,
    db_path: str | pathlib.Path,
    auth_db_path: str | pathlib.Path | None = None,
    env: dict[str, str] | None = None,
    pool_fn: Any = None,
) -> R17F46Runtime:
    source_env = env if env is not None else os.environ
    signing_secret = load_validated_signing_secret(source_env)
    try:
        registry = json.loads(
            source_env.get("R17_F46_REVIEWED_SOURCE_DIGESTS_JSON", "{}")
        )
        if not isinstance(registry, dict) or any(
            not tenant
            or not isinstance(packs, dict)
            or any(
                not name
                or not isinstance(digest, str)
                or not re.fullmatch(r"[0-9a-f]{64}", digest)
                for name, digest in packs.items()
            )
            for tenant, packs in registry.items()
        ):
            raise ValueError("Invalid registry.")
    except (TypeError, ValueError):
        raise ValueError(
            "Invalid operator reviewed-source registry configuration."
        ) from None
    db = R17Batch1Database.from_sqlite_path(db_path)
    auth_store = R17AuthStore.from_sqlite_path(
        auth_db_path if auth_db_path is not None else db_path
    )
    auth_guard = R17AuthGuard(auth_store, env=source_env)
    return R17F46Runtime(
        db=db,
        auth_store=auth_store,
        auth_guard=auth_guard,
        service=CustomNodeGateService(
            db,
            signing_secret=signing_secret,
            pool_fn=pool_fn,
            reviewed_source_digests=registry,
        ),
    )


def register_r17_f46_routes(app: web.Application, runtime: R17F46Runtime) -> None:
    """Register isolated REST + SSE routes, slug alias, and mounted console for R17-F46."""
    register_feature_crud_routes(
        app,
        auth_guard=runtime.auth_guard,
        service=runtime.service,
        feature_id="R17-F46",
        event_type="com.atelier.r17.sandboxed_custom_node_security_gate.v1",
        prefixes=(
            "/api/v2/rj_confyhiggsfiled/sandboxed-custom-node-security-gate",
            "/api/v2/r17/custom-node-gate",
        ),
    )

    async def console_handler(_request: web.Request) -> web.Response:
        html = CONSOLE_F46_HTML_PATH.read_text(encoding="utf-8")
        return web.Response(
            text=html,
            content_type="text/html",
            headers={"Cache-Control": "no-store"},
        )

    app.router.add_get("/console/r17/f46", console_handler)
