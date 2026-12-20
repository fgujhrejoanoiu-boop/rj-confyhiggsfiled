"""Domain adapter for R17-F32 Sandboxed Plugin & Marketplace Hook Runtime."""

from __future__ import annotations

import hashlib
import hmac
from collections import deque
from typing import Any, Callable

from core.plugins_runtime.sandboxed_plugin_marketplace_hook_runtime_schema import (
    PluginHookCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

SLA_COLD_START_MS = 20.0
CONTRACT_REF_F32 = "Core-Unique:internal.core.v1"
FORBIDDEN_CAPABILITIES = frozenset(
    {"host_shell", "raw_socket", "root_fs", "kernel_exec"}
)


def validate_plugin_dependency_dag(
    plugin_id: str, edges: list[tuple[str, str]]
) -> list[str]:
    """Kahn's algorithm cycle detection for plugin marketplace dependency graphs."""
    nodes: set[str] = {plugin_id}
    adjacency: dict[str, list[str]] = {}
    indegree: dict[str, int] = {plugin_id: 0}

    for parent, child in edges:
        if parent == child:
            raise ValueError(f"Cycle detected in plugin dependency graph: '{parent}'.")
        nodes.add(parent)
        nodes.add(child)
        adjacency.setdefault(parent, []).append(child)
        indegree.setdefault(parent, 0)
        indegree[child] = indegree.get(child, 0) + 1

    queue = deque(sorted(n for n in nodes if indegree.get(n, 0) == 0))
    order: list[str] = []
    while queue:
        current = queue.popleft()
        order.append(current)
        for nxt in sorted(adjacency.get(current, [])):
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                queue.append(nxt)

    if len(order) != len(nodes):
        raise ValueError("Cycle detected in plugin dependency graph.")
    return order


def validate_capabilities(capabilities: list[str]) -> list[str]:
    normalized = sorted({c.strip().lower() for c in capabilities if c.strip()})
    for cap in normalized:
        if cap in FORBIDDEN_CAPABILITIES:
            raise ValueError(f"Forbidden host capability requested: '{cap}'.")
    return normalized


class PluginHookRuntimeAdapter:
    """Capability-manifest sandboxing and signed hook runtime evaluator."""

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

    def register_plugin(
        self, *, tenant_id: str, req: PluginHookCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        safe_caps = validate_capabilities(req.capabilities)
        topological_order = validate_plugin_dependency_dag(
            req.plugin_id, req.dependency_edges
        )
        sla_met = req.cold_start_ms < SLA_COLD_START_MS

        manifest_canonical = canonical_json(
            {
                "tenant_id": tenant_id,
                "plugin_id": req.plugin_id,
                "plugin_version": req.plugin_version,
                "capabilities": safe_caps,
                "hook_events": sorted(set(req.hook_events)),
                "topological_order": topological_order,
            }
        )
        capability_manifest_hash = sha256_hex(manifest_canonical)
        manifest_signature = hmac.new(
            self.signing_secret,
            manifest_canonical.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F32,
            "owner": "R17",
            "plugin_id": req.plugin_id,
            "plugin_version": req.plugin_version,
            "capabilities": safe_caps,
            "hook_events": sorted(set(req.hook_events)),
            "topological_order": topological_order,
            "capability_manifest_hash": capability_manifest_hash,
            "manifest_signature": manifest_signature,
            "cold_start_ms": req.cold_start_ms,
            "sla_met": sla_met,
            "status": "active",
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["sandbox_mode"] = "wasm_capability_isolated"
            if self.pool_fn is not None:
                result["runtime_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "plugin_id": req.plugin_id,
                        "capability_manifest_hash": capability_manifest_hash,
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["sandbox_mode"] = "quarantined_noop_fallback"
            result["status"] = "degraded"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
