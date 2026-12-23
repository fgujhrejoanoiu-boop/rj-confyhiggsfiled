"""Disposable loopback F49 console fixture for the browser regression script."""

import argparse
import os
from pathlib import Path
import secrets
from tempfile import TemporaryDirectory

from aiohttp import web

from api_server.routes.r17_f49_routes import build_f49_runtime, register_r17_f49_routes
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--env-file", type=Path, required=True)
    parser.add_argument("--port", type=int, default=18749)
    args = parser.parse_args()
    with TemporaryDirectory(prefix="r17-f49-fixture-") as folder:
        runtime = build_f49_runtime(
            db_path=Path(folder) / "fixture.db",
            env={R17_AUTH_SIGNING_SECRET_ENV: secrets.token_hex(32)},
        )
        tokens = [
            runtime.auth_store.issue_api_key(
                tenant_id=tenant, actor_id="fixture", roles=["operator"]
            )[0]
            for tenant in ("a", "b")
        ]
        fd = os.open(args.env_file, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        try:
            with os.fdopen(fd, "w") as env:
                env.write(
                    f"export R17_F49_KEY_A={tokens[0]}\n"
                    f"export R17_F49_KEY_B={tokens[1]}\n"
                    f"export R17_F49_FIXTURE_ORIGIN=http://127.0.0.1:{args.port}\n"
                )
            app = web.Application()
            register_r17_f49_routes(app, runtime)
            web.run_app(app, host="127.0.0.1", port=args.port)
        finally:
            args.env_file.unlink(missing_ok=True)


if __name__ == "__main__":
    main()
