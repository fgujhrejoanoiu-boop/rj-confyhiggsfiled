"""Opt-in authenticated SCIM 2.0 Users subset. No production default mount."""

from __future__ import annotations

import json
import re
from aiohttp import web

from core.auth.r17_auth_guard import AuthError, R17AuthGuard
from core.enterprise_sso.scim_users import PATCH_SCHEMA, ScimUserDirectory
from core.r17_platform.db import ConflictError, NotFoundError
from core.r17_platform.resilience import TenantTokenBucketLimiter, RateLimitError

ERROR_SCHEMA = "urn:ietf:params:scim:api:messages:2.0:Error"


def register_scim_user_routes(
    app: web.Application,
    *,
    auth_guard: R17AuthGuard,
    directory: ScimUserDirectory,
    limiter: TenantTokenBucketLimiter,
):
    """Only configured connector deployments should call this registration."""

    def response(data, status=200):
        headers = {"Cache-Control": "no-store"}
        if "meta" in data:
            headers["ETag"] = data["meta"]["version"]
        return web.json_response(
            data, status=status, headers=headers, content_type="application/scim+json"
        )

    def error(status, detail, scim_type=None):
        body = {"schemas": [ERROR_SCHEMA], "status": str(status), "detail": detail}
        if scim_type:
            body["scimType"] = scim_type
        return response(body, status)

    async def payload(request):
        raw = await request.read()
        if not raw or len(raw) > 16384:
            raise ValueError("Invalid SCIM body size")

        def unique(pairs):
            out = {}
            for k, v in pairs:
                if k in out:
                    raise ValueError("Duplicate JSON property")
                out[k] = v
            return out

        data = json.loads(raw.decode("utf-8"), object_pairs_hook=unique)
        if not isinstance(data, dict):
            raise ValueError("Expected SCIM object")
        return data

    async def handler(request):
        try:
            principal = auth_guard.authenticate_request(
                request, required_roles=("admin",)
            )
            if principal.auth_method != "api_key":
                return error(
                    403, "Provisioning requires an authorized machine credential"
                )
            limiter.consume(principal.tenant_id)
            user_id = request.match_info.get("id")
            if request.method == "POST":
                result = directory.create(principal, await payload(request))
                res = response(result, 201)
                res.headers["Location"] = "/scim/v2/Users/" + result["id"]
                return res
            if request.method == "GET":
                return response(directory.read(principal, user_id))
            version = re.fullmatch(
                r'W/"([1-9][0-9]{0,9})"', request.headers.get("If-Match", "")
            )
            if version is None:
                return error(428, "A current weak ETag is required")
            raw = await payload(request)
            if (
                set(raw) != {"schemas", "Operations"}
                or raw["schemas"] != [PATCH_SCHEMA]
                or not isinstance(raw["Operations"], list)
                or len(raw["Operations"]) != 1
            ):
                raise ValueError("Unsupported SCIM patch")
            op = raw["Operations"][0]
            if (
                not isinstance(op, dict)
                or set(op) != {"op", "path", "value"}
                or op["op"] != "replace"
                or op["path"] != "active"
                or type(op["value"]) is not bool
            ):
                raise ValueError("Only replace active with a Boolean is supported")
            return response(
                directory.set_active(
                    principal,
                    user_id,
                    expected_version=int(version[1]),
                    active=op["value"],
                )
            )
        except AuthError as exc:
            return error(exc.status, "SCIM authentication failed")
        except RateLimitError:
            return error(429, "SCIM request rate exceeded")
        except PermissionError:
            return error(403, "SCIM lifecycle denied")
        except NotFoundError:
            return error(404, "SCIM user not found")
        except ConflictError as exc:
            return (
                error(409, "SCIM uniqueness conflict", "uniqueness")
                if exc.code == "uniqueness"
                else error(412, "SCIM version conflict")
            )
        except (ValueError, TypeError, UnicodeError, RecursionError):
            return error(400, "Invalid or unsupported SCIM request", "invalidValue")

    app.router.add_post("/scim/v2/Users", handler)
    app.router.add_get("/scim/v2/Users/{id}", handler)
    app.router.add_patch("/scim/v2/Users/{id}", handler)
