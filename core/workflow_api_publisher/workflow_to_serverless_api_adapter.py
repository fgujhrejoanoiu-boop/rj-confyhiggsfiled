"""Validate and sign a local typed workflow API contract; no deployment."""

from __future__ import annotations

import hmac
import math
import re
from typing import Any, Callable

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    kahn_topological_sort,
    sha256_hex,
)
from core.workflow_api_publisher.workflow_to_serverless_api_schema import (
    ScalarInput,
    WorkflowApiEndpointCreateRequest,
)

SLA_TARGET_F44 = "<30s deploy-to-API"
MAX_SAFE_INT = 2**53 - 1


def validate_replica_bounds(min_replicas: int, max_replicas: int) -> None:
    if max_replicas < min_replicas:
        raise ValueError("max_replicas must be >= min_replicas.")


def build_endpoint_path(workflow_slug: str, api_version: str) -> str:
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]{1,63}", workflow_slug) or not re.fullmatch(
        r"v[1-9][0-9]{0,8}", api_version
    ):
        raise ValueError("Invalid workflow slug or version.")
    return f"/api/{api_version}/workflows/{workflow_slug}/invoke"


def _validated_specs(raw: list[dict[str, Any]]) -> list[ScalarInput]:
    specs = [ScalarInput.model_validate(s) for s in raw]
    if (
        len(specs) > 64
        or len({s.name for s in specs}) != len(specs)
        or len({(s.node_id, s.field) for s in specs}) != len(specs)
    ):
        raise ValueError("Duplicate or excessive scalar bindings.")
    if any(
        s.name in ("constructor", "prototype")
        or s.field in ("constructor", "prototype")
        or s.node_id in ("__proto__", "constructor", "prototype")
        for s in specs
    ):
        raise ValueError("Reserved binding name.")
    return specs


def bind_scalar_inputs(
    raw_specs: list[dict[str, Any]], values: dict[str, Any]
) -> dict[str, dict[str, Any]]:
    """Pure request-to-node input projection; never interprets or invokes a node."""
    specs = _validated_specs(raw_specs)
    if not isinstance(values, dict) or set(values) - {s.name for s in specs}:
        raise ValueError("Undeclared input.")
    bound: dict[str, dict[str, Any]] = {}
    for spec in specs:
        if spec.name not in values:
            if spec.required:
                raise ValueError("Missing required input.")
            continue
        value = values[spec.name]
        valid = (
            (spec.type == "string" and type(value) is str and len(value) <= 4096)
            or (spec.type == "boolean" and type(value) is bool)
            or (
                spec.type == "integer"
                and type(value) in (int, float)
                and abs(value) <= MAX_SAFE_INT
                and (type(value) is int or value.is_integer())
            )
            or (
                spec.type == "number"
                and type(value) in (int, float)
                and abs(value) <= MAX_SAFE_INT
                and math.isfinite(value)
            )
        )
        if not valid:
            raise ValueError("Invalid scalar input.")
        bound.setdefault(spec.node_id, {})[spec.field] = (
            int(value) if spec.type == "integer" else value
        )
    return bound


class WorkflowApiPublisherAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self.signing_secret = signing_secret
        # Legacy callback accepted but not invoked before governed deployment.

    def evaluate(
        self, *, tenant_id: str, req: WorkflowApiEndpointCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        validate_replica_bounds(req.min_replicas, req.max_replicas)
        if len(set(req.nodes)) != len(req.nodes) or any(
            not n.strip() or len(n) > 128 for n in req.nodes
        ):
            raise ValueError("Duplicate or invalid node IDs.")
        if len(set(req.edges)) != len(req.edges):
            raise ValueError("Duplicate DAG edges.")
        dag_order, depth = kahn_topological_sort(req.nodes, req.edges)
        specs = _validated_specs([s.model_dump() for s in req.input_specs])
        if any(s.node_id not in req.nodes for s in specs):
            raise ValueError("Input binding references unknown node.")
        path = build_endpoint_path(req.workflow_slug, req.api_version)
        properties = {}
        for s in sorted(specs, key=lambda s: s.name):
            item = {"type": s.type}
            if s.type == "string":
                item["maxLength"] = 4096
            if s.type in ("number", "integer"):
                item.update(minimum=-MAX_SAFE_INT, maximum=MAX_SAFE_INT)
            properties[s.name] = item
        document = {
            "openapi": "3.1.0",
            "info": {
                "title": f"Workflow API: {req.workflow_slug}",
                "version": req.api_version,
            },
            "paths": {
                path: {
                    "post": {
                        "operationId": f"invoke_{req.workflow_slug}_{req.api_version}",
                        "security": [{"bearerAuth": []}],
                        "x-required-scope": req.required_scope,
                        "requestBody": {
                            "required": True,
                            "content": {
                                "application/json": {
                                    "schema": {
                                        "type": "object",
                                        "additionalProperties": False,
                                        "properties": properties,
                                        "required": sorted(
                                            s.name for s in specs if s.required
                                        ),
                                    }
                                }
                            },
                        },
                        "responses": {
                            "200": {
                                "description": "Successful invocation (proposed contract)"
                            },
                            "400": {"description": "Invalid input"},
                            "401": {"description": "Authentication required"},
                            "403": {"description": "Scope not authorized"},
                        },
                    }
                }
            },
            "components": {
                "securitySchemes": {"bearerAuth": {"type": "http", "scheme": "bearer"}}
            },
            "x-deployment-verified": False,
        }
        manifest = {
            "manifest_version": 1,
            "tenant_id": tenant_id,
            "workflow_slug": req.workflow_slug,
            "api_version": req.api_version,
            "endpoint_path": path,
            "nodes": sorted(req.nodes),
            "edges": [list(e) for e in sorted(req.edges)],
            "dag_topological_order": dag_order,
            "dag_depth": depth,
            "node_count": len(req.nodes),
            "edge_count": len(req.edges),
            "input_specs": [
                s.model_dump() for s in sorted(specs, key=lambda s: s.name)
            ],
            "min_replicas": req.min_replicas,
            "max_replicas": req.max_replicas,
            "required_scope": req.required_scope,
            "openapi_document": document,
            "openapi_schema_sha256": sha256_hex(canonical_json(document)),
            "deployment_verified": False,
            "native_node_bindings_verified": False,
            "scope_enforcement_verified": False,
        }
        digest = sha256_hex(canonical_json(manifest))
        return (
            {
                **manifest,
                "status": "planned",
                "signed_manifest": manifest,
                "manifest_sha256": digest,
                "manifest_signature": hmac_sha256_hex(
                    self.signing_secret, f"r17-f44-contract-v1:{digest}"
                ),
                "metadata": req.metadata,
            },
            False,
            None,
        )

    def verify_manifest(self, payload: dict[str, Any], tenant_id: str) -> bool:
        manifest = payload.get("signed_manifest")
        sig = payload.get("manifest_signature")
        if (
            not isinstance(manifest, dict)
            or manifest.get("manifest_version") != 1
            or manifest.get("tenant_id") != tenant_id
        ):
            return False
        if not isinstance(sig, str) or not sig.isascii():
            return False
        digest = sha256_hex(canonical_json(manifest))
        return (
            all(payload.get(k) == v for k, v in manifest.items())
            and payload.get("manifest_sha256") == digest
            and hmac.compare_digest(
                sig,
                hmac_sha256_hex(self.signing_secret, f"r17-f44-contract-v1:{digest}"),
            )
        )
