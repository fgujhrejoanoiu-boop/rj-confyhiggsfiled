"""Isolated Pydantic-validated REST + SSE routes and mounted Web Console for R17-F25."""

from __future__ import annotations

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
from core.feature_flags.r16_feature_flags_controlled_rollout_sdk_service import (
    FeatureFlagRolloutService,
)
from core.r17_platform.db import R17Batch1Database

CONSOLE_F25_HTML_PATH = (
    pathlib.Path(__file__).resolve().parent.parent
    / "web_console"
    / "r17_f25_console.html"
)


@dataclass
class R17F25Runtime:
    db: R17Batch1Database
    auth_store: R17AuthStore
    auth_guard: R17AuthGuard
    service: FeatureFlagRolloutService


def build_f25_runtime(
    *,
    db_path: str | pathlib.Path,
    auth_db_path: str | pathlib.Path | None = None,
    env: dict[str, str] | None = None,
    pool_fn: Any = None,
) -> R17F25Runtime:
    source_env = env if env is not None else os.environ
    signing_secret = load_validated_signing_secret(source_env)
    db = R17Batch1Database.from_sqlite_path(db_path)
    auth_store = R17AuthStore.from_sqlite_path(
        auth_db_path if auth_db_path is not None else db_path
    )
    auth_guard = R17AuthGuard(auth_store, env=source_env)
    return R17F25Runtime(
        db=db,
        auth_store=auth_store,
        auth_guard=auth_guard,
        service=FeatureFlagRolloutService(
            db, signing_secret=signing_secret, pool_fn=pool_fn
        ),
    )


def register_r17_f25_routes(app: web.Application, runtime: R17F25Runtime) -> None:
    """Register isolated REST + SSE routes, slug alias, and mounted console for R17-F25."""
    register_feature_crud_routes(
        app,
        auth_guard=runtime.auth_guard,
        service=runtime.service,
        feature_id="R17-F25",
        event_type="com.atelier.r17.r16_feature_flags_controlled_rollout_sdk.v1",
        prefixes=(
            "/api/v2/rj_confyhiggsfiled/r16-feature-flags-controlled-rollout-sdk",
            "/api/v2/r17/feature-flags",
        ),
    )

    async def console_handler(_request: web.Request) -> web.Response:
        html = CONSOLE_F25_HTML_PATH.read_text(encoding="utf-8")
        return web.Response(
            text=html,
            content_type="text/html",
            headers={"Cache-Control": "no-store"},
        )

    app.router.add_get("/console/r17/f25", console_handler)
