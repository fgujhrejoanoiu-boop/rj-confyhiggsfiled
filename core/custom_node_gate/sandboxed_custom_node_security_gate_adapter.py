"""Domain adapter for R17-F46 Sandboxed Custom-Node Security Gate."""

from __future__ import annotations

import ast
from typing import Any, Callable

from core.custom_node_gate.sandboxed_custom_node_security_gate_schema import (
    CustomNodeGateCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)

_FORBIDDEN_IMPORTS = frozenset(
    {"os", "subprocess", "socket", "shutil", "ctypes", "sys", "pathlib", "urllib"}
)
_FORBIDDEN_CALLS = frozenset({"eval", "exec", "compile", "__import__", "open"})


def scan_python_ast_safety(source: str) -> list[str]:
    """Static AST check rejecting dangerous imports and dynamic execution calls."""
    try:
        tree = ast.parse(source)
    except SyntaxError as exc:
        raise ValueError(f"Custom-node Python syntax error: {exc.msg}") from exc

    violations: list[str] = []
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                root = alias.name.split(".")[0]
                if root in _FORBIDDEN_IMPORTS:
                    violations.append(f"forbidden_import:{root}")
        elif isinstance(node, ast.ImportFrom) and node.module:
            root = node.module.split(".")[0]
            if root in _FORBIDDEN_IMPORTS:
                violations.append(f"forbidden_import:{root}")
        elif isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
            if node.func.id in _FORBIDDEN_CALLS:
                violations.append(f"forbidden_call:{node.func.id}")
    if violations:
        raise ValueError(
            f"Custom-node security gate rejected source: {', '.join(sorted(set(violations)))}"
        )
    return []


class CustomNodeGateAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self._cb = circuit_breaker or TenantCircuitBreaker()

    def evaluate_pack(
        self,
        *,
        tenant_id: str,
        req: CustomNodeGateCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        scan_python_ast_safety(req.python_source)
        source_sha256 = sha256_hex(req.python_source)
        allowlist = sorted(
            {h.strip().lower() for h in req.egress_allowlist if h.strip()}
        )
        manifest = {
            "tenant_id": tenant_id,
            "pack_name": req.pack_name,
            "source_sha256": source_sha256,
            "egress_allowlist": allowlist,
            "sandbox_runtime": req.sandbox_runtime,
        }
        gate_hmac = hmac_sha256_hex(self._signing_secret, canonical_json(manifest))

        base_payload: dict[str, Any] = {
            "status": "approved",
            "pack_name": req.pack_name,
            "source_sha256": source_sha256,
            "egress_allowlist": allowlist,
            "sandbox_runtime": req.sandbox_runtime,
            "ast_violations": 0,
            "gate_signature_hmac": gate_hmac,
            "kpi_target": "0 sandbox escapes",
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            if self._pool_fn is not None:
                result["sandbox_ack"] = self._pool_fn(manifest)
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            return result

        return self._cb.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
