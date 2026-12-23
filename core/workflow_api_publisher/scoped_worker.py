"""Opt-in, single-contract HTTP worker boundary; no automatic deployment."""

import asyncio
from copy import deepcopy
import json
import time
from typing import Awaitable, Callable

from aiohttp import web
import jwt

from core.workflow_api_publisher.workflow_to_serverless_api_adapter import (
    WorkflowApiPublisherAdapter,
    bind_scalar_inputs,
    build_endpoint_path,
)
from core.r17_platform.db import StoredRecord

MAX_BODY = 64 * 1024


def build_worker(
    *,
    adapter: WorkflowApiPublisherAdapter,
    record: StoredRecord,
    issuer: str,
    audience: str,
    public_key: str | bytes,
    authorize: Callable[[str, str, str, int, str], bool],
    execute_read_only: Callable[[dict], Awaitable[dict]],
) -> web.Application:
    """Operator selects one signed contract and a reviewed read-only implementation.

    The policy must verify current actor, tenant, exact stored version and digest,
    native graph/binding approval, and revocation. Never use caller callbacks.
    The executor must honor cancellation and may not mutate external systems.
    """
    if not issuer or not audience or not public_key:
        raise ValueError("Worker issuer, audience and pinned key required")
    manifest = record.payload
    tenant, resource, version = record.tenant_id, record.id, record.version
    if record.status != "planned" or not adapter.verify_manifest(manifest, tenant):
        raise ValueError("Unverified worker contract")
    digest = manifest["manifest_sha256"]
    scope = manifest["required_scope"]
    path = build_endpoint_path(manifest["workflow_slug"], manifest["api_version"])
    if path != manifest["endpoint_path"]:
        raise ValueError("Invalid route")
    specs = deepcopy(manifest["input_specs"])
    app = web.Application(client_max_size=MAX_BODY)

    async def invoke(request):
        token = request.headers.get("Authorization", "")
        if not token.startswith("Bearer ") or len(token) > 8192:
            raise web.HTTPUnauthorized()
        try:
            claims = jwt.decode(
                token[7:],
                public_key,
                algorithms=["RS256"],
                audience=audience,
                issuer=issuer,
                options={"require": ["exp", "iat", "nbf", "sub", "iss", "aud"]},
            )
            if (
                type(claims["exp"]) is not int
                or type(claims["iat"]) is not int
                or type(claims["nbf"]) is not int
                or claims["exp"] - claims["iat"] > 300
                or claims["exp"] <= claims["iat"]
                or claims["exp"] <= int(time.time())
            ):
                raise ValueError("Invalid token lifetime")
        except (jwt.InvalidTokenError, ValueError, TypeError):
            raise web.HTTPUnauthorized() from None
        actor = claims.get("sub")
        scopes = claims.get("scope")
        if (
            not isinstance(actor, str)
            or not 0 < len(actor) <= 128
            or claims.get("tenant_id") != tenant
            or claims.get("resource_id") != resource
            or type(claims.get("version")) is not int
            or claims["version"] != version
            or claims.get("manifest_sha256") != digest
            or not isinstance(scopes, str)
            or scope not in scopes.split()
            or authorize(tenant, actor, resource, version, digest) is not True
        ):
            raise web.HTTPForbidden()
        if request.content_type != "application/json":
            raise web.HTTPUnsupportedMediaType()
        try:

            def unique(pairs):
                result = {}
                for key, val in pairs:
                    if key in result:
                        raise ValueError("Duplicate property")
                    result[key] = val
                return result

            values = json.loads(await request.read(), object_pairs_hook=unique)
            bound = bind_scalar_inputs(specs, values)
        except (ValueError, TypeError, UnicodeError, RecursionError):
            raise web.HTTPBadRequest() from None
        if claims["exp"] <= int(time.time()):
            raise web.HTTPUnauthorized()
        if authorize(tenant, actor, resource, version, digest) is not True:
            raise web.HTTPForbidden()
        try:
            async with asyncio.timeout(2):
                result = await execute_read_only(bound)
            if not isinstance(result, dict):
                raise ValueError("Invalid result")
            payload = json.dumps(result, allow_nan=False).encode()
            if len(payload) > MAX_BODY:
                raise ValueError("Result too large")
        except TimeoutError:
            raise web.HTTPGatewayTimeout() from None
        except (ValueError, TypeError):
            raise web.HTTPBadGateway() from None
        if claims["exp"] <= int(time.time()):
            raise web.HTTPUnauthorized()
        if authorize(tenant, actor, resource, version, digest) is not True:
            raise web.HTTPForbidden()
        return web.Response(
            body=payload,
            content_type="application/json",
            headers={"Cache-Control": "no-store"},
        )

    app.router.add_post(path, invoke)
    return app
