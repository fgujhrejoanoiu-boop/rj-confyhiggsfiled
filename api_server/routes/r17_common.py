"""Shared Pydantic-validated REST + SSE route helper for isolated R17 feature branches (F01..F80)."""

from __future__ import annotations

import json
import secrets
from typing import Any

from aiohttp import web
from pydantic import ValidationError

from core.auth.r17_auth_guard import (
    AuthError,
    R17AuthGuard,
    auth_error_response,
)
from core.r17_platform.db import ConflictError, NotFoundError
from core.r17_platform.resilience import RateLimitError


def _json_response(
    payload: Any, *, status: int = 200, zed_token: str | None = None
) -> web.Response:
    headers = {"Cache-Control": "no-store"}
    if zed_token:
        headers["X-Zed-Token"] = zed_token
    return web.json_response(payload, status=status, headers=headers)


def _format_validation_error(exc: ValidationError) -> list[dict[str, str]]:
    return [
        {
            "loc": ".".join(str(p) for p in err.get("loc", ())),
            "msg": str(err.get("msg", "Invalid field")),
            "type": str(err.get("type", "value_error")),
        }
        for err in exc.errors()
    ]


async def _emit_sse(
    request: web.Request,
    item: dict[str, Any],
    event_type: str,
    zed_token: str,
) -> web.StreamResponse:
    response = web.StreamResponse(
        status=200,
        headers={
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-store",
            "Connection": "keep-alive",
            "X-Zed-Token": zed_token,
        },
    )
    await response.prepare(request)
    envelope = {
        "specversion": "1.0",
        "type": event_type,
        "source": f"/r17/{item.get('tenant_id', 'tenant')}",
        "id": item.get("id", "unknown"),
        "data": item,
    }
    await response.write(
        f"event: {event_type}\ndata: {json.dumps(envelope, sort_keys=True)}\n\n".encode(
            "utf-8"
        )
    )
    await response.write(
        f"event: complete\ndata: {json.dumps({'id': item.get('id'), 'status': item.get('status')})}\n\n".encode(
            "utf-8"
        )
    )
    await response.write_eof()
    return response


def register_feature_crud_routes(
    app: web.Application,
    *,
    auth_guard: R17AuthGuard,
    service: Any,
    feature_id: str,
    event_type: str,
    prefixes: tuple[str, ...],
) -> None:
    """Register authenticated REST + SSE routes for a single R17 feature."""

    async def healthz_handler(request: web.Request) -> web.Response:
        try:
            principal = auth_guard.authenticate_request(
                request, required_roles=("viewer", "operator", "admin")
            )
        except AuthError as err:
            return auth_error_response(err)
        if hasattr(service, "healthz"):
            body = dict(service.healthz(tenant_id=principal.tenant_id))
        else:
            body = {"status": "ok"}
        # Route and authenticated principal own the response identity.
        body["feature_id"] = feature_id
        body["tenant_id"] = principal.tenant_id
        # Older feature implementations count an entire in-memory event ring
        # here. It is not tenant scoped and must not be visible to viewers.
        body.pop("recent_events", None)
        body.pop("recent_events_count", None)
        return _json_response(body, zed_token=principal.zed_token)

    async def create_handler(request: web.Request) -> web.Response:
        try:
            principal = auth_guard.authenticate_request(
                request, required_roles=("operator", "admin")
            )
            raw = await request.json()
            if not isinstance(raw, dict):
                return _json_response(
                    {
                        "error": {
                            "code": "OWN12_INVALID_PAYLOAD",
                            "message": "Request body must be a JSON object.",
                        }
                    },
                    status=400,
                )
            idem_key = (
                request.headers.get("Idempotency-Key") or ""
            ).strip() or f"auto_{secrets.token_hex(12)}"
            result, is_replay = service.create_or_replay(
                tenant_id=principal.tenant_id,
                actor_id=principal.actor_id,
                idempotency_key=idem_key,
                raw_payload=raw,
            )
            result.setdefault("feature_id", feature_id)
            result["idempotent_replay"] = is_replay
            return _json_response(
                result, status=200 if is_replay else 201, zed_token=principal.zed_token
            )
        except AuthError as err:
            return auth_error_response(err)
        except json.JSONDecodeError:
            return _json_response(
                {
                    "error": {
                        "code": "OWN12_INVALID_JSON",
                        "message": "Malformed JSON request body.",
                    }
                },
                status=400,
            )
        except ValidationError as exc:
            return _json_response(
                {
                    "error": {
                        "code": "OWN12_SCHEMA_VALIDATION_FAILED",
                        "message": "Schema validation failed.",
                        "details": _format_validation_error(exc),
                    }
                },
                status=400,
            )
        except ValueError as exc:
            return _json_response(
                {"error": {"code": "OWN12_VALIDATION_ERROR", "message": str(exc)}},
                status=400,
            )
        except ConflictError as exc:
            return _json_response(
                {"error": {"code": exc.code, "message": exc.message}},
                status=409,
            )
        except RateLimitError as exc:
            return web.json_response(
                {"error": {"code": "OWN12_RATE_LIMITED", "message": str(exc)}},
                status=429,
                headers={
                    "Cache-Control": "no-store",
                    "Retry-After": f"{exc.retry_after_sec:.2f}",
                },
            )
        except Exception:
            return _json_response(
                {
                    "error": {
                        "code": "OWN12_INTERNAL_ERROR",
                        "message": "Unexpected internal error.",
                    }
                },
                status=500,
            )

    async def list_handler(request: web.Request) -> web.Response:
        try:
            principal = auth_guard.authenticate_request(
                request, required_roles=("viewer", "operator", "admin")
            )
            limit = int(request.query.get("limit", "50"))
            offset = int(request.query.get("offset", "0"))
            items = service.list_items(
                tenant_id=principal.tenant_id, limit=limit, offset=offset
            )
            return _json_response(
                {"items": items, "count": len(items), "tenant_id": principal.tenant_id},
                zed_token=principal.zed_token,
            )
        except AuthError as err:
            return auth_error_response(err)
        except ValueError:
            return _json_response(
                {
                    "error": {
                        "code": "OWN12_INVALID_QUERY",
                        "message": "limit and offset must be integers.",
                    }
                },
                status=400,
            )

    async def get_handler(request: web.Request) -> web.StreamResponse:
        try:
            principal = auth_guard.authenticate_request(
                request, required_roles=("viewer", "operator", "admin")
            )
            resource_id = request.match_info["id"]
            item = service.get(tenant_id=principal.tenant_id, resource_id=resource_id)
            if "text/event-stream" in (request.headers.get("Accept") or ""):
                return await _emit_sse(request, item, event_type, principal.zed_token)
            return _json_response(item, zed_token=principal.zed_token)
        except AuthError as err:
            return auth_error_response(err)
        except NotFoundError as exc:
            return _json_response(
                {"error": {"code": "OWN12_NOT_FOUND", "message": exc.message}},
                status=404,
            )

    async def update_handler(request: web.Request) -> web.Response:
        try:
            principal = auth_guard.authenticate_request(
                request, required_roles=("operator", "admin")
            )
            resource_id = request.match_info["id"]
            raw = await request.json()
            if not isinstance(raw, dict):
                return _json_response(
                    {
                        "error": {
                            "code": "OWN12_INVALID_PAYLOAD",
                            "message": "Request body must be a JSON object.",
                        }
                    },
                    status=400,
                )
            updated = service.update_optimistic(
                tenant_id=principal.tenant_id,
                actor_id=principal.actor_id,
                resource_id=resource_id,
                raw_payload=raw,
            )
            return _json_response(updated, zed_token=principal.zed_token)
        except AuthError as err:
            return auth_error_response(err)
        except json.JSONDecodeError:
            return _json_response(
                {
                    "error": {
                        "code": "OWN12_INVALID_JSON",
                        "message": "Malformed JSON request body.",
                    }
                },
                status=400,
            )
        except ValidationError as exc:
            return _json_response(
                {
                    "error": {
                        "code": "OWN12_SCHEMA_VALIDATION_FAILED",
                        "message": "Schema validation failed.",
                        "details": _format_validation_error(exc),
                    }
                },
                status=400,
            )
        except NotFoundError as exc:
            return _json_response(
                {"error": {"code": "OWN12_NOT_FOUND", "message": exc.message}},
                status=404,
            )
        except ConflictError as exc:
            return _json_response(
                {"error": {"code": exc.code, "message": exc.message}}, status=409
            )
        except RateLimitError as exc:
            return web.json_response(
                {"error": {"code": "OWN12_RATE_LIMITED", "message": str(exc)}},
                status=429,
                headers={
                    "Cache-Control": "no-store",
                    "Retry-After": f"{exc.retry_after_sec:.2f}",
                },
            )

    async def delete_handler(request: web.Request) -> web.Response:
        try:
            principal = auth_guard.authenticate_request(
                request, required_roles=("admin", "operator")
            )
            resource_id = request.match_info["id"]
            deleted = service.delete(
                tenant_id=principal.tenant_id,
                actor_id=principal.actor_id,
                resource_id=resource_id,
            )
            return _json_response(deleted, zed_token=principal.zed_token)
        except AuthError as err:
            return auth_error_response(err)
        except ConflictError as exc:
            return _json_response(
                {"error": {"code": exc.code, "message": exc.message}},
                status=409,
            )
        except NotFoundError as exc:
            return _json_response(
                {"error": {"code": "OWN12_NOT_FOUND", "message": exc.message}},
                status=404,
            )

    async def verify_handler(request: web.Request) -> web.Response:
        try:
            principal = auth_guard.authenticate_request(
                request, required_roles=("viewer", "operator", "admin")
            )
            resource_id = request.match_info["id"]
            if hasattr(service, "verify"):
                result = service.verify(
                    tenant_id=principal.tenant_id, resource_id=resource_id
                )
            else:
                result = service.repo.verify_audit_chain(
                    tenant_id=principal.tenant_id, resource_id=resource_id
                )
            return _json_response(result, zed_token=principal.zed_token)
        except AuthError as err:
            return auth_error_response(err)
        except NotFoundError as exc:
            return _json_response(
                {"error": {"code": "OWN12_NOT_FOUND", "message": exc.message}},
                status=404,
            )

    async def stream_handler(request: web.Request) -> web.StreamResponse:
        try:
            principal = auth_guard.authenticate_request(
                request, required_roles=("viewer", "operator", "admin")
            )
            resource_id = request.match_info["id"]
            item = service.get(tenant_id=principal.tenant_id, resource_id=resource_id)
            return await _emit_sse(request, item, event_type, principal.zed_token)
        except AuthError as err:
            return auth_error_response(err)
        except NotFoundError as exc:
            return _json_response(
                {"error": {"code": "OWN12_NOT_FOUND", "message": exc.message}},
                status=404,
            )

    for prefix in prefixes:
        app.router.add_get(f"{prefix}/healthz", healthz_handler)
        app.router.add_post(prefix, create_handler)
        app.router.add_get(prefix, list_handler)
        app.router.add_get(f"{prefix}/{{id}}", get_handler)
        app.router.add_patch(f"{prefix}/{{id}}", update_handler)
        app.router.add_delete(f"{prefix}/{{id}}", delete_handler)
        app.router.add_post(f"{prefix}/{{id}}/verify", verify_handler)
        app.router.add_get(f"{prefix}/{{id}}/stream", stream_handler)
