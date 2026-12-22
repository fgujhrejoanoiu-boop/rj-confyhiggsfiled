"""Domain adapter for R17-F12 Typed MCP Server & Tool-Schema Contract (OWN-20)."""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import re
import time
from typing import Any, Callable

from core.mcp_gateway.typed_mcp_server_tool_schema_contract_schema import (
    MCPInvocationCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

_TYPE_CHECKERS: dict[str, Callable[[Any], bool]] = {
    "str": lambda v: isinstance(v, str),
    "int": lambda v: isinstance(v, int) and not isinstance(v, bool),
    "float": lambda v: isinstance(v, (int, float)) and not isinstance(v, bool),
    "bool": lambda v: isinstance(v, bool),
    "list": lambda v: isinstance(v, list),
    "dict": lambda v: isinstance(v, dict),
}


def _token_mac(secret: bytes, encoded: str) -> str:
    return hmac.new(
        secret, ("r17-f12-capability-v2:" + encoded).encode("ascii"), hashlib.sha256
    ).hexdigest()


def sign_capability_token(
    signing_secret: bytes,
    tenant_id: str,
    tool_name: str,
    scopes: list[str],
    *,
    ttl_seconds: int = 300,
    now: int | None = None,
) -> str:
    """Issue a short-lived local validation token; not a live R22 capability grant."""
    if type(ttl_seconds) is not int or not 1 <= ttl_seconds <= 900:
        raise ValueError("Capability TTL must be 1-900 seconds.")
    issued = int(time.time()) if now is None else now
    claims = {
        "version": 2,
        "audience": "r17-f12-validation",
        "issued_at": issued,
        "expires_at": issued + ttl_seconds,
        "tenant_id": tenant_id,
        "tool_name": tool_name,
        "scopes": sorted(set(scopes)),
    }
    b64 = (
        base64.urlsafe_b64encode(canonical_json(claims).encode())
        .decode("ascii")
        .rstrip("=")
    )
    return f"{b64}.{_token_mac(signing_secret, b64)}"


def verify_capability_token(
    *,
    signing_secret: bytes,
    token: str,
    expected_tenant_id: str,
    expected_tool_name: str,
    required_scopes: list[str],
    now: int | None = None,
) -> tuple[bool, str]:
    if not isinstance(token, str) or len(token) > 1024 or token.count(".") != 1:
        return False, "malformed_capability_token"
    b64, sig = token.split(".")
    if not re.fullmatch(r"[A-Za-z0-9_-]+", b64) or not re.fullmatch(
        r"[a-f0-9]{64}", sig
    ):
        return False, "malformed_capability_token"
    if not hmac.compare_digest(sig, _token_mac(signing_secret, b64)):
        return False, "invalid_capability_signature"
    try:
        claims = json.loads(
            base64.b64decode(
                b64 + "=" * ((4 - len(b64) % 4) % 4), altchars=b"-_", validate=True
            )
        )
        if (
            not isinstance(claims, dict)
            or claims.get("version") != 2
            or claims.get("audience") != "r17-f12-validation"
        ):
            return False, "unsupported_capability"
        issued, expires = claims["issued_at"], claims["expires_at"]
        timestamp = int(time.time()) if now is None else now
        if (
            type(issued) is not int
            or type(expires) is not int
            or not 1 <= expires - issued <= 900
            or not issued <= timestamp < expires
        ):
            return False, "expired_or_future_capability"
        granted = claims["scopes"]
        if (
            not isinstance(granted, list)
            or len(granted) > 32
            or any(
                not isinstance(x, str) or not re.fullmatch(r"[A-Za-z0-9:._-]{1,64}", x)
                for x in granted
            )
        ):
            return False, "invalid_capability_scopes"
    except (ValueError, TypeError, KeyError, UnicodeError):
        return False, "corrupt_capability_payload"
    if claims.get("tenant_id") != expected_tenant_id:
        return False, "tenant_capability_mismatch"
    if claims.get("tool_name") != expected_tool_name:
        return False, "tool_capability_mismatch"
    if not (set(required_scopes) | {"mcp:invoke"}).issubset(set(granted)):
        return False, "insufficient_capability_scopes"
    return True, "verified"


def compile_parameter_schema(parameter_schema: dict[str, str]) -> dict[str, Any]:
    types = {
        "str": "string",
        "int": "integer",
        "float": "number",
        "bool": "boolean",
        "list": "array",
        "dict": "object",
    }
    return {
        "$schema": "https://json-schema.org/draft/2020-12/schema",
        "type": "object",
        "properties": {
            key: {"type": types[value]}
            for key, value in sorted(parameter_schema.items())
        },
        "required": sorted(parameter_schema),
        "additionalProperties": False,
    }


def validate_typed_arguments(
    parameter_schema: dict[str, str], arguments: dict[str, Any]
) -> list[str]:
    """Strictly validate MCP tool arguments against typed parameter schema (no extra/missing keys)."""
    errors: list[str] = []
    expected_keys = set(parameter_schema.keys())
    provided_keys = set(arguments.keys())
    missing = sorted(expected_keys - provided_keys)
    extra = sorted(provided_keys - expected_keys)
    if missing:
        errors.append(f"missing_required_parameters:{','.join(missing)}")
    if extra:
        errors.append(f"unexpected_parameters:{','.join(extra)}")
    for key, expected_type in sorted(parameter_schema.items()):
        if key not in arguments:
            continue
        checker = _TYPE_CHECKERS.get(expected_type)
        if checker is None or not checker(arguments[key]):
            errors.append(f"invalid_type:{key}:expected_{expected_type}")
    return errors


class TypedMCPGatewayAdapter:
    """Enforces JSON-Schema parameter validation, R22 capability tokens, and HITL approval states."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self.signing_secret = signing_secret
        self.pool_fn = pool_fn
        self.circuit_breaker = circuit_breaker or TenantCircuitBreaker()

    def _digest(self, payload: dict[str, Any]) -> str:
        fields = (
            "digest_version",
            "tenant_id",
            "idempotency_key",
            "request_fingerprint",
            "contract",
            "owner",
            "tool_name",
            "required_scopes",
            "capability_verified",
            "capability_reason",
            "initial_approval_state",
            "requires_human_approval",
            "gateway_mode",
            "parameter_schema",
            "json_schema",
            "validated_arguments",
            "policy_proxy_overhead_ms",
            "status",
            "authoritative_schema_verified",
            "authorization_current",
            "execution_verified",
        )
        return hmac.new(
            self.signing_secret,
            canonical_json({k: payload[k] for k in fields}).encode(),
            hashlib.sha256,
        ).hexdigest()

    def verify_validation_record(
        self,
        *,
        tenant_id: str,
        idempotency_key: str,
        fingerprint: str,
        payload: dict[str, Any],
    ) -> bool:
        try:
            digest = payload["invocation_digest"]
            return bool(
                payload["digest_version"] == 2
                and payload["tenant_id"] == tenant_id
                and payload["idempotency_key"] == idempotency_key
                and payload["request_fingerprint"] == fingerprint
                and isinstance(digest, str)
                and hmac.compare_digest(digest.encode(), self._digest(payload).encode())
            )
        except (KeyError, TypeError, ValueError, AttributeError):
            return False

    def evaluate_invocation(
        self,
        *,
        tenant_id: str,
        req: MCPInvocationCreateRequest,
        idempotency_key: str | None = None,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        t0 = time.perf_counter()
        arg_errors = validate_typed_arguments(req.parameter_schema, req.arguments)
        if arg_errors:
            raise ValueError(
                f"MCP parameter validation failed: {'; '.join(arg_errors)}"
            )

        cap_ok, cap_reason = verify_capability_token(
            signing_secret=self.signing_secret,
            token=req.capability_token,
            expected_tenant_id=tenant_id,
            expected_tool_name=req.tool_name,
            required_scopes=req.required_scopes,
        )
        proxy_overhead_ms = round((time.perf_counter() - t0) * 1000.0, 4)

        if not cap_ok:
            status = "denied"
            approval_state = "blocked_capability"
        else:
            status = "pending_approval"
            approval_state = "awaiting_authoritative_policy"

        base_payload: dict[str, Any] = {
            "digest_version": 2,
            "tenant_id": tenant_id,
            "idempotency_key": idempotency_key,
            "request_fingerprint": sha256_hex(canonical_json(req.model_dump())),
            "contract": "contracts.mcp.gateway.v1",
            "json_schema": compile_parameter_schema(req.parameter_schema),
            "authoritative_schema_verified": False,
            "authorization_current": False,
            "execution_verified": False,
            "owner": "OWN-20",
            "tool_name": req.tool_name,
            "required_scopes": sorted(set(req.required_scopes) | {"mcp:invoke"}),
            "capability_verified": cap_ok,
            "capability_reason": cap_reason,
            "initial_approval_state": approval_state,
            "approval_state": approval_state,
            "requires_human_approval": True,
            "gateway_mode": "validation_only",
            "parameter_schema": req.parameter_schema,
            "validated_arguments": req.arguments,
            "policy_proxy_overhead_ms": proxy_overhead_ms,
            "status": status,
        }
        base_payload["invocation_digest"] = self._digest(base_payload)

        # This endpoint records validation only. Execution requires a separate
        # trusted policy decision and an executor acting on the committed record.
        return base_payload, False, None
