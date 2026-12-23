"""Private disposable localhost fixture; only synthetic API credentials."""

import asyncio
import json
from pathlib import Path
import sys
from aiohttp import web

from api_server.routes.r17_f66_routes import build_f66_runtime, register_r17_f66_routes
from core.auth.r17_auth_guard import R17_AUTH_SIGNING_SECRET_ENV


async def main():
    target = Path(sys.argv[1])
    runtime = build_f66_runtime(
        db_path=target / "vault.db",
        env={
            R17_AUTH_SIGNING_SECRET_ENV: "disposable-test-signing-secret-long-enough-0000000"
        },
    )
    token, _ = runtime.auth_store.issue_api_key(
        tenant_id="tenant-fixture", actor_id="actor-fixture", roles=["operator"]
    )
    app = web.Application()
    register_r17_f66_routes(app, runtime)
    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, "127.0.0.1", 0)
    await site.start()
    port = site._server.sockets[0].getsockname()[1]
    (target / "ready.json").write_text(
        json.dumps({"base": f"http://127.0.0.1:{port}", "token": token})
    )
    try:
        await asyncio.Event().wait()
    finally:
        await runner.cleanup()


if __name__ == "__main__":
    asyncio.run(main())
