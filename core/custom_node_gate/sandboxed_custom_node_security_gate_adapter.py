"""Domain adapter for R17-F46 Sandboxed Custom-Node Security Gate."""

from __future__ import annotations

import ast
import hmac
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
    """Bounded static diagnostics, never a runtime sandbox."""
    if len(source.encode("utf-8")) > 65536:
        raise ValueError("Source exceeds diagnostic byte limit.")
    try:
        tree = ast.parse(source)
    except (SyntaxError, RecursionError, ValueError) as exc:
        raise ValueError(
            "Custom-node Python source could not be parsed safely."
        ) from exc

    violations: list[str] = []
    for idx, node in enumerate(ast.walk(tree)):
        if idx >= 10000:
            raise ValueError("Source exceeds diagnostic AST node limit.")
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
        reviewed_source_digests: dict[str, dict[str, str]] | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._reviewed_source_digests = reviewed_source_digests or {}
        # No untrusted source or requested network capability is dispatched.

    def operator_digest_match(
        self, tenant_id: str, pack_name: str, source_sha256: str
    ) -> bool:
        pin = self._reviewed_source_digests.get(tenant_id, {}).get(pack_name)
        return isinstance(pin, str) and hmac.compare_digest(pin, source_sha256)

    def sign_review(
        self, manifest: dict[str, Any], metadata: dict[str, Any]
    ) -> dict[str, Any]:
        digest = sha256_hex(canonical_json(manifest))
        return {
            **manifest,
            "status": "quarantined",
            "signed_review": manifest,
            "review_sha256": digest,
            "gate_signature_hmac": hmac_sha256_hex(
                self._signing_secret, f"r17-f46-static-v1:{digest}"
            ),
            "operator_source_digest_match": self.operator_digest_match(
                manifest["tenant_id"], manifest["pack_name"], manifest["source_sha256"]
            ),
            "metadata": metadata,
        }

    def evaluate_pack(
        self, *, tenant_id: str, req: CustomNodeGateCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        scan_python_ast_safety(req.python_source)
        manifest = {
            "review_version": 1,
            "tenant_id": tenant_id,
            "pack_name": req.pack_name,
            "source_sha256": sha256_hex(req.python_source),
            "egress_allowlist": req.egress_allowlist,
            "effective_egress_allowlist": [],
            "sandbox_runtime": req.sandbox_runtime,
            "ast_violations": 0,
            "review_scope": "single_source_static_diagnostics",
            "runtime_isolation_verified": False,
            "admission_verified": False,
        }
        return self.sign_review(manifest, dict(req.metadata)), False, None

    def verify_review(self, payload: dict[str, Any], tenant_id: str) -> bool:
        manifest = payload.get("signed_review")
        sig = payload.get("gate_signature_hmac")
        if (
            not isinstance(manifest, dict)
            or manifest.get("review_version") != 1
            or manifest.get("tenant_id") != tenant_id
        ):
            return False
        if not isinstance(sig, str) or not sig.isascii():
            return False
        digest = sha256_hex(canonical_json(manifest))
        return (
            all(payload.get(k) == v for k, v in manifest.items())
            and payload.get("review_sha256") == digest
            and hmac.compare_digest(
                sig,
                hmac_sha256_hex(self._signing_secret, f"r17-f46-static-v1:{digest}"),
            )
        )
