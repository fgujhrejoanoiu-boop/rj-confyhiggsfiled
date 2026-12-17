"""Operator-side R22 gate. This process never imports a pack or installs its dependencies."""
import argparse
import asyncio
import base64
import json
import re
import secrets
import shutil
import sys
from pathlib import Path, PurePosixPath

from aiohttp import web

from app.node_admission import inspect_pack, prepare, principal_for


MAX_RESPONSE = 24 << 20


class WorkerError(Exception):
    pass


def worker_args(image, name):
    if not re.fullmatch(r"(?:[a-z0-9][a-z0-9./:_-]*@)?sha256:[0-9a-f]{64}", image):
        raise ValueError("Use a locally provisioned image pinned by digest")
    return [
        "run", "--pull=never", "--rm", "--interactive", "--name", name, "--runtime=runsc",
        "--network=none", "--ipc=private", "--read-only", "--user=10001:10001", "--cap-drop=ALL",
        "--security-opt=no-new-privileges", "--pids-limit=128", "--memory=4g", "--cpus=2",
        "--ulimit=nofile=1024:1024", "--no-healthcheck", "--log-driver=none",
        "--tmpfs=/work:rw,noexec,nosuid,nodev,size=536870912,uid=10001,gid=10001,mode=0700",
        "--env=RJ_ISOLATED_JOB=1", "--env=PYTHONDONTWRITEBYTECODE=1",
        "--entrypoint=python", image, "-B", "-m", "scripts.node_worker",
    ]


async def _exchange(process, payload):
    async def write():
        process.stdin.write(payload)
        await process.stdin.drain()
        process.stdin.close()

    async def read():
        data = bytearray()
        while chunk := await process.stdout.read(65536):
            data.extend(chunk)
            if len(data) > MAX_RESPONSE:
                raise WorkerError("Result too large")
        return data

    _, result = await asyncio.gather(write(), read())
    if await process.wait() != 0:
        raise WorkerError("Execution refused or failed")
    return result


async def execute(docker, image, payload, timeout):
    name = "r17-" + secrets.token_hex(16)
    proc = await asyncio.create_subprocess_exec(docker, *worker_args(image, name),
                                                stdin=asyncio.subprocess.PIPE, stdout=asyncio.subprocess.PIPE,
                                                stderr=asyncio.subprocess.DEVNULL)
    try:
        return await asyncio.wait_for(_exchange(proc, payload), timeout)
    except (BrokenPipeError, ConnectionResetError) as exc:
        raise WorkerError("Sandbox unavailable") from exc
    finally:
        if proc.returncode is None:
            proc.kill()
            cleanup = await asyncio.create_subprocess_exec(docker, "rm", "-f", name,
                                                           stdout=asyncio.subprocess.DEVNULL, stderr=asyncio.subprocess.DEVNULL)
            await asyncio.wait_for(cleanup.wait(), 30)
            await proc.communicate()


def parse_result(data):
    # Treat even a successful worker as untrusted. Never unpickle a result or write host files.
    try:
        obj = json.loads(data)
        if not isinstance(obj, dict) or set(obj) != {"outputs", "files"}:
            raise ValueError
        if not isinstance(obj["outputs"], dict) or not isinstance(obj["files"], dict) or len(obj["files"]) > 64:
            raise ValueError
        for name, content in obj["files"].items():
            if (not name or ".." in PurePosixPath(name).parts or PurePosixPath(name).is_absolute()
                    or "\\" in name or ":" in name or not name.isprintable() or not isinstance(content, str)):
                raise ValueError
            base64.b64decode(content, validate=True)
        json.dumps(obj, allow_nan=False)
        return obj
    except (ValueError, RecursionError) as exc:
        raise WorkerError("Invalid worker response") from exc


def application(root: Path, image: str, docker: str, timeout=300):
    worker_args(image, "validation")
    app = web.Application(client_max_size=24 << 20)
    slot = asyncio.Semaphore(1)

    async def run(request):
        if not request.headers.get("X-API-Key"):
            raise web.HTTPUnauthorized()
        try:
            principal_for(json.loads((root / "policy.json").read_bytes()), request.headers["X-API-Key"])
        except PermissionError as exc:
            raise web.HTTPForbidden() from exc
        except (OSError, ValueError, TypeError, KeyError) as exc:
            raise web.HTTPServiceUnavailable() from exc
        if request.content_type != "application/json":
            raise web.HTTPUnsupportedMediaType()
        if slot.locked():
            raise web.HTTPTooManyRequests(headers={"Retry-After": "5"})
        async with slot:
            try:
                body = await asyncio.wait_for(request.json(), 15)
                digest, payload = await asyncio.to_thread(prepare, root, request.headers["X-API-Key"], body)
            except PermissionError as exc:
                raise web.HTTPForbidden() from exc
            except (ValueError, RecursionError) as exc:
                raise web.HTTPUnprocessableEntity(text="Invalid request or rejected pack") from exc
            except (OSError, KeyError, TypeError) as exc:
                raise web.HTTPServiceUnavailable(text="Invalid or missing catalog entry") from exc
            except asyncio.TimeoutError as exc:
                raise web.HTTPRequestTimeout() from exc
            try:
                response = await execute(docker, image, payload, timeout)
                result = parse_result(response)
            except asyncio.TimeoutError as exc:
                raise web.HTTPGatewayTimeout() from exc
            except (OSError, WorkerError) as exc:
                raise web.HTTPBadGateway(text="Sandbox execution failed") from exc
        return web.json_response({"pack_sha256": digest, **result}, headers={
            "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store"})

    app.router.add_post("/api/r17/v1/node-runs", run)
    return app


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    audit = commands.add_parser("audit")
    audit.add_argument("directory", type=Path)
    serve = commands.add_parser("serve")
    serve.add_argument("catalog", type=Path)
    serve.add_argument("--image", required=True)
    serve.add_argument("--port", type=int, default=8278)
    args = parser.parse_args()
    if args.command == "audit":
        digest, source = inspect_pack(args.directory)
        sys.stdout.write(json.dumps({"sha256": digest, "files": sorted(source)}) + "\n")
        return
    docker = shutil.which("docker")
    if not docker:
        parser.error("Docker with a registered runsc runtime is required")
    web.run_app(application(args.catalog, args.image, docker), host="127.0.0.1", port=args.port, access_log=None)


if __name__ == "__main__":
    main()
