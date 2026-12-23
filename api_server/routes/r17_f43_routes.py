"""Isolated Pydantic-validated REST + SSE routes and mounted Web Console for R17-F43."""

from __future__ import annotations

import json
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
from core.multishot_char_lock.character_consistent_multi_shot_lock_service import (
    MultiShotCharLockService,
)
from core.r17_platform.db import R17Batch1Database

CONSOLE_F43_HTML_PATH = (
    pathlib.Path(__file__).resolve().parent.parent
    / "web_console"
    / "r17_f43_console.html"
)


@dataclass
class R17F43Runtime:
    db: R17Batch1Database
    auth_store: R17AuthStore
    auth_guard: R17AuthGuard
    service: MultiShotCharLockService


def build_f43_runtime(
    *,
    db_path: str | pathlib.Path,
    auth_db_path: str | pathlib.Path | None = None,
    env: dict[str, str] | None = None,
    pool_fn: Any = None,
) -> R17F43Runtime:
    source_env = env if env is not None else os.environ
    signing_secret = load_validated_signing_secret(source_env)
    try:
        configured = json.loads(
            source_env.get("R17_F43_CONSENT_PUBLIC_KEYS_JSON", "{}")
        )
        if not isinstance(configured, dict):
            raise ValueError("Expected tenant map.")
        consent_public_keys = {
            tenant: bytes.fromhex(value) for tenant, value in configured.items()
        }
        if any(
            not tenant or len(key) != 32 for tenant, key in consent_public_keys.items()
        ):
            raise ValueError("Invalid public key.")
    except (ValueError, TypeError):
        raise ValueError(
            "Invalid F43 tenant consent public key configuration."
        ) from None
    db = R17Batch1Database.from_sqlite_path(db_path)
    auth_store = R17AuthStore.from_sqlite_path(
        auth_db_path if auth_db_path is not None else db_path
    )
    auth_guard = R17AuthGuard(auth_store, env=source_env)
    return R17F43Runtime(
        db=db,
        auth_store=auth_store,
        auth_guard=auth_guard,
        service=MultiShotCharLockService(
            db,
            signing_secret=signing_secret,
            pool_fn=pool_fn,
            consent_public_keys=consent_public_keys,
        ),
    )


def register_r17_f43_routes(app: web.Application, runtime: R17F43Runtime) -> None:
    """Register isolated REST + SSE routes, slug alias, and mounted console for R17-F43."""
    register_feature_crud_routes(
        app,
        auth_guard=runtime.auth_guard,
        service=runtime.service,
        feature_id="R17-F43",
        event_type="com.atelier.r17.character_consistent_multi_shot_lock.v1",
        prefixes=(
            "/api/v2/rj_confyhiggsfiled/character-consistent-multi-shot-lock",
            "/api/v2/r17/multishot-char-lock",
        ),
    )

    async def console_handler(_request: web.Request) -> web.Response:
        html = CONSOLE_F43_HTML_PATH.read_text(encoding="utf-8")
        return web.Response(
            text=html,
            content_type="text/html",
            headers={"Cache-Control": "no-store"},
        )

    app.router.add_get("/console/r17/f43", console_handler)
