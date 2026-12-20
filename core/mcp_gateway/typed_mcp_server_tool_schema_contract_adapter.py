"""Domain adapter for R17-F12 Typed MCP Server & Tool-Schema Contract (OWN-20)."""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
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


def sign_capability_token(
    signing_secret: bytes, tenant_id: str, tool_name: str, scopes: list[str]
) -> str:
    """Issue a signed R22 capability token for MCP tool execution."""
    claims = {
        "tenant_id": tenant_id,
        "tool_name": tool_name,
        "scopes": sorted(set(scopes)),
    }
    raw = canonical_json(claims).encode("utf-8")
    b64 = base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")
    sig = hmac.new(signing_secret, b64.encode("ascii"), hashlib.sha256).hexdigest()
    return f"{b64}.{sig}"


def verify_capability_token(
    *,
    signing_secret: bytes,
    token: str,
    expected_tenant_id: str,
    expected_tool_name: str,
    required_scopes: list[str],
) -> tuple[bool, str]:
    """Verify HMAC-SHA256 capability token signature, tenant binding, tool name, and scopes."""
    parts = token.split(".")
    if len(parts) != 2:
        return False, "malformed_capability_token"
    b64, sig = parts
    expected_sig = hmac.new(
        signing_secret, b64.encode("ascii"), hashlib.sha256
    ).hexdigest()
    if not hmac.compare_digest(sig, expected_sig):
        return False, "invalid_capability_signature"
    pad = "=" * ((4 - len(b64) % 4) % 4)
    try:
        claims = json.loads(base64.urlsafe_b64decode(b64 + pad).decode("utf-8"))
    except Exception:
        return False, "corrupt_capability_payload"
    if claims.get("tenant_id") != expected_tenant_id:
        return False, "tenant_capability_mismatch"
    if claims.get("tool_name") != expected_tool_name:
        return False, "tool_capability_mismatch"
    granted = set(claims.get("scopes") or [])
    if not set(required_scopes).issubset(granted):
        return False, "insufficient_capability_scopes"
    return True, "verified"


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

    def evaluate_invocation(
        self, *, tenant_id: str, req: MCPInvocationCreateRequest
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
        elif req.requires_human_approval:
            status = "pending_approval"
            approval_state = "awaiting_human_approval"
        else:
            status = "executed"
            approval_state = "auto_approved"

        base_payload: dict[str, Any] = {
            "contract": "contracts.mcp.gateway.v1",
            "owner": "OWN-20",
            "tool_name": req.tool_name,
            "required_scopes": sorted(set(req.required_scopes)),
            "capability_verified": cap_ok,
            "capability_reason": cap_reason,
            "approval_state": approval_state,
            "requires_human_approval": req.requires_human_approval,
            "parameter_schema": req.parameter_schema,
            "validated_arguments": req.arguments,
            "policy_proxy_overhead_ms": proxy_overhead_ms,
            "status": status,
        }
        base_payload["invocation_digest"] = sha256_hex(canonical_json(base_payload))

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["gateway_mode"] = "mcp_policy_proxy"
            if self.pool_fn is not None and status == "executed":
                result["tool_output"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "tool_name": req.tool_name,
                        "arguments": req.arguments,
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["gateway_mode"] = "safe_hitl_fallback"
            if result["status"] == "executed":
                result["status"] = "pending_approval"
                result["approval_state"] = "fallback_requires_approval"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
