"""Serve only F01 and F02 with disposable local credentials for browser tests."""

import json
import os
from pathlib import Path
import secrets
import sys
from tempfile import TemporaryDirectory

from aiohttp import web

from api_server.routes.r17_f01_routes import build_f01_runtime, register_r17_f01_routes
from api_server.routes.r17_f02_routes import build_f02_runtime, register_r17_f02_routes
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV


def main():
    with TemporaryDirectory(prefix="r17-f02-browser-") as folder:
        db = Path(folder) / "fixture.db"
        env = {R17_AUTH_SIGNING_SECRET_ENV: secrets.token_hex(32)}
        f01 = build_f01_runtime(db_path=db, env=env)

        def forbidden_dispatch(_plan):
            raise AssertionError("Linked worker plan must not dispatch")

        f02 = build_f02_runtime(db_path=db, env=env, pool_fn=forbidden_dispatch)
        tokens = [
            f01.auth_store.issue_api_key(
                tenant_id=tenant, actor_id="fixture", roles=["operator"]
            )[0]
            for tenant in ("a", "b")
        ]
        port = 18702
        ready = Path(sys.argv[1])
        fd = os.open(ready, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        try:
            with os.fdopen(fd, "w") as handle:
                json.dump(
                    {"origin": f"http://127.0.0.1:{port}", "keys": tokens}, handle
                )
            app = web.Application()
            register_r17_f01_routes(app, f01)
            register_r17_f02_routes(app, f02)
            web.run_app(app, host="127.0.0.1", port=port)
        finally:
            ready.unlink(missing_ok=True)


if __name__ == "__main__":
    main()
