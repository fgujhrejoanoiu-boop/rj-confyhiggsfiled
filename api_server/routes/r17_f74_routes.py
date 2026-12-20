"""Isolated Pydantic-validated REST + SSE routes and mounted Web Console for R17-F74."""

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
from core.video_camera_motion_brush.video_camera_control_motion_brush_dag_service import (
    VideoCameraMotionBrushService,
)
from core.r17_platform.db import R17Batch1Database

CONSOLE_F74_HTML_PATH = (
    pathlib.Path(__file__).resolve().parent.parent
    / "web_console"
    / "r17_f74_console.html"
)


@dataclass
class R17F74Runtime:
    db: R17Batch1Database
    auth_store: R17AuthStore
    auth_guard: R17AuthGuard
    service: VideoCameraMotionBrushService


def build_f74_runtime(
    *,
    db_path: str | pathlib.Path,
    auth_db_path: str | pathlib.Path | None = None,
    env: dict[str, str] | None = None,
    pool_fn: Any = None,
) -> R17F74Runtime:
    source_env = env if env is not None else os.environ
    signing_secret = load_validated_signing_secret(source_env)
    db = R17Batch1Database.from_sqlite_path(db_path)
    auth_store = R17AuthStore.from_sqlite_path(
        auth_db_path if auth_db_path is not None else db_path
    )
    auth_guard = R17AuthGuard(auth_store, env=source_env)
    return R17F74Runtime(
        db=db,
        auth_store=auth_store,
        auth_guard=auth_guard,
        service=VideoCameraMotionBrushService(
            db, signing_secret=signing_secret, pool_fn=pool_fn
        ),
    )


def register_r17_f74_routes(app: web.Application, runtime: R17F74Runtime) -> None:
    """Register isolated REST + SSE routes, slug alias, and mounted console for R17-F74."""
    register_feature_crud_routes(
        app,
        auth_guard=runtime.auth_guard,
        service=runtime.service,
        feature_id="R17-F74",
        event_type="com.atelier.r17.video_camera_control_motion_brush_dag.v1",
        prefixes=(
            "/api/v2/rj_confyhiggsfiled/video-camera-control-and-motion-brush-dag",
            "/api/v2/r17/video-camera-motion-brush",
        ),
    )

    async def console_handler(_request: web.Request) -> web.Response:
        html = CONSOLE_F74_HTML_PATH.read_text(encoding="utf-8")
        return web.Response(
            text=html,
            content_type="text/html",
            headers={"Cache-Control": "no-store"},
        )

    app.router.add_get("/console/r17/f74", console_handler)
