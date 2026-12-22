"""R17-F06 Sandboxed Custom-Node Security AST analyzer, RRF query planner & deterministic fallback."""

from __future__ import annotations

import ast
from copy import deepcopy
from typing import Any, Callable

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)
from core.sandboxed.sandboxed_custom_node_security_schema import (
    SandboxedNodeCreateRequest,
)

FORBIDDEN_IMPORTS = frozenset(
    {"subprocess", "ctypes", "socket", "shutil", "pickle", "marshal", "pty"}
)
FORBIDDEN_CALLS = frozenset(
    {"eval", "exec", "compile", "__import__", "system", "popen"}
)


def _analyze_python_ast(source_code: str) -> tuple[list[str], bool]:
    findings: list[str] = []
    try:
        tree = ast.parse(source_code)
    except SyntaxError as exc:
        return [f"syntax_error:line_{exc.lineno or 0}"], False

    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                root = alias.name.split(".")[0]
                if root in FORBIDDEN_IMPORTS:
                    findings.append(f"forbidden_import:{root}")
        elif isinstance(node, ast.ImportFrom) and node.module:
            root = node.module.split(".")[0]
            if root in FORBIDDEN_IMPORTS:
                findings.append(f"forbidden_import:{root}")
        elif isinstance(node, ast.Call):
            if isinstance(node.func, ast.Name) and node.func.id in FORBIDDEN_CALLS:
                findings.append(f"forbidden_call:{node.func.id}")
            elif (
                isinstance(node.func, ast.Attribute)
                and node.func.attr in FORBIDDEN_CALLS
            ):
                findings.append(f"forbidden_call:{node.func.attr}")
    return sorted(set(findings)), len(findings) == 0


def _reciprocal_rank_fusion(terms: list[str], tags: list[str], k: int = 60) -> float:
    score = 0.0
    for idx, term in enumerate(dict.fromkeys(terms), start=1):
        if term in tags:
            score += 1.0 / (k + idx)
    return round(score, 6)


class SandboxedCustomNodeAdapter:
    def __init__(
        self,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self._pool_fn = pool_fn
        self.circuit_breaker = circuit_breaker or TenantCircuitBreaker()

    def _evaluate_offline(self, req: SandboxedNodeCreateRequest) -> dict[str, Any]:
        findings, is_safe = _analyze_python_ast(req.source_code)
        if req.allow_network:
            findings.append("policy_warning:network_requested")
            is_safe = False
        code_sha256 = sha256_hex(req.source_code)
        rrf_score = _reciprocal_rank_fusion(req.query_terms, req.rebac_bitmap_tags)
        manifest_digest = sha256_hex(
            canonical_json(
                {
                    "node_pack_name": req.node_pack_name,
                    "code_sha256": code_sha256,
                    "sandbox_runtime": req.sandbox_runtime,
                    "memory_limit_mb": req.memory_limit_mb,
                    "findings": findings,
                    "allow_network": req.allow_network,
                    "query_terms": req.query_terms,
                    "rebac_bitmap_tags": req.rebac_bitmap_tags,
                    "source_repo_url": req.source_repo_url,
                }
            )
        )
        return {
            "schema_version": req.schema_version,
            "node_pack_name": req.node_pack_name,
            "sandbox_runtime": req.sandbox_runtime,
            "memory_limit_mb": req.memory_limit_mb,
            "allow_network": req.allow_network,
            "code_sha256": code_sha256,
            "ast_findings": findings,
            "ast_safe": is_safe,
            "rrf_rank_score": rrf_score,
            "rebac_authorization_verified": False,
            "policy_decision": "quarantined",
            "runtime_isolation_verified": False,
            "manifest_digest": manifest_digest,
            "execution_mode": "deterministic_offline_ast_gate",
        }

    def evaluate_node_pack(
        self, *, tenant_id: str, req: SandboxedNodeCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        baseline = self._evaluate_offline(req)
        pool_fn = self._pool_fn
        if pool_fn is None:
            return baseline, False, None

        def _primary() -> dict[str, Any]:
            result = pool_fn(deepcopy(baseline))
            if not isinstance(result, dict):
                raise RuntimeError("Static scanner returned an invalid response.")
            # A scanner can supply diagnostics, not runtime-isolation evidence.
            updated = {**baseline, "execution_mode": "static_scan_pool"}
            scanner_status = result.get("scanner_status")
            if isinstance(scanner_status, str):
                updated["scanner_status"] = scanner_status[:128]
            return updated

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id,
            primary_fn=_primary,
            fallback_fn=lambda: baseline,
        )
