"""Isolated Pydantic-validated REST + SSE routes and mounted Web Console for R17-F38."""

from __future__ import annotations

import os
import pathlib
from dataclasses import dataclass
from typing import Any

from aiohttp import web

from api_server.routes.r17_common import register_feature_crud_routes
from core.auth.r17_auth_guard import (
    AuthError,
    R17AuthGuard,
    R17AuthStore,
    load_validated_signing_secret,
    auth_error_response,
)
from core.web_app_shell.standalone_web_application_service import (
    StandaloneWebAppService,
)
from core.r17_platform.db import R17Batch1Database

CONSOLE_F38_HTML_PATH = (
    pathlib.Path(__file__).resolve().parent.parent
    / "web_console"
    / "r17_f38_console.html"
)


@dataclass
class R17F38Runtime:
    db: R17Batch1Database
    auth_store: R17AuthStore
    auth_guard: R17AuthGuard
    service: StandaloneWebAppService


def build_f38_runtime(
    *,
    db_path: str | pathlib.Path,
    auth_db_path: str | pathlib.Path | None = None,
    env: dict[str, str] | None = None,
    pool_fn: Any = None,
) -> R17F38Runtime:
    source_env = env if env is not None else os.environ
    signing_secret = load_validated_signing_secret(source_env)
    db = R17Batch1Database.from_sqlite_path(db_path)
    auth_store = R17AuthStore.from_sqlite_path(
        auth_db_path if auth_db_path is not None else db_path
    )
    auth_guard = R17AuthGuard(auth_store, env=source_env)
    return R17F38Runtime(
        db=db,
        auth_store=auth_store,
        auth_guard=auth_guard,
        service=StandaloneWebAppService(
            db, signing_secret=signing_secret, pool_fn=pool_fn
        ),
    )


def register_r17_f38_routes(app: web.Application, runtime: R17F38Runtime) -> None:
    """Register isolated REST + SSE routes, slug alias, and mounted console for R17-F38."""

    async def bootstrap(request: web.Request) -> web.Response:
        try:
            principal = runtime.auth_guard.authenticate_request(
                request, required_roles=("viewer", "operator", "admin")
            )
        except AuthError as err:
            return auth_error_response(err)
        # Only identity already verified by the existing guard. No provisioning,
        # entitlement inference, credentials, or sibling service claims.
        return web.json_response(
            {
                "tenant_id": principal.tenant_id,
                "actor_id": principal.actor_id,
                "roles": sorted(principal.roles),
                "mode": "local_console",
                "available_routes": ["/console/r17/f38"],
                "session_provisioned": False,
                "entitlements_verified": False,
            },
            headers={
                "Cache-Control": "no-store",
                "Vary": "Authorization, X-API-Key, Cookie",
            },
        )

    app.router.add_get("/api/v2/r17/web-app-shell/session/bootstrap", bootstrap)
    register_feature_crud_routes(
        app,
        auth_guard=runtime.auth_guard,
        service=runtime.service,
        feature_id="R17-F38",
        event_type="com.atelier.r17.standalone_web_application.v1",
        prefixes=(
            "/api/v2/rj_confyhiggsfiled/standalone-web-application",
            "/api/v2/r17/web-app-shell",
        ),
    )

    async def console_handler(_request: web.Request) -> web.Response:
        html = CONSOLE_F38_HTML_PATH.read_text(encoding="utf-8")
        return web.Response(
            text=html,
            content_type="text/html",
            headers={"Cache-Control": "no-store"},
        )

    app.router.add_get("/console/r17/f38", console_handler)
