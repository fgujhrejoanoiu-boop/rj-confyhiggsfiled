"""Domain adapter for R17-F44 1-Click Workflow-to-Serverless API."""

from __future__ import annotations

from typing import Any, Callable

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    kahn_topological_sort,
    sha256_hex,
)
from core.workflow_api_publisher.workflow_to_serverless_api_schema import (
    WorkflowApiEndpointCreateRequest,
)

SLA_TARGET_F44 = "<30s deploy-to-API"


def validate_replica_bounds(min_replicas: int, max_replicas: int) -> None:
    """Validate that max_replicas is greater than or equal to min_replicas."""
    if max_replicas < min_replicas:
        raise ValueError(
            f"max_replicas ({max_replicas}) must be >= min_replicas ({min_replicas})."
        )


def build_endpoint_path(workflow_slug: str, api_version: str) -> str:
    """Generate a deterministic OpenAPI route path for a published workflow."""
    slug = workflow_slug.strip().lower()
    version = api_version.strip().lower()
    return f"/api/{version}/workflows/{slug}/invoke"


class WorkflowApiPublisherAdapter:
    """DAG validator, OpenAPI schema digester, and HMAC-signed manifest publisher."""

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

    def evaluate(
        self, *, tenant_id: str, req: WorkflowApiEndpointCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        """Validate DAG topology and replica bounds, and build signed API manifest."""
        validate_replica_bounds(req.min_replicas, req.max_replicas)
        dag_order, _depth = kahn_topological_sort(req.nodes, req.edges)

        workflow_slug = req.workflow_slug.strip().lower()
        api_version = req.api_version.strip().lower()
        endpoint_path = build_endpoint_path(workflow_slug, api_version)

        openapi_doc = {
            "openapi": "3.1.0",
            "info": {
                "title": f"Workflow API: {workflow_slug}",
                "version": api_version,
            },
            "paths": {
                endpoint_path: {
                    "post": {
                        "operationId": f"invoke_{workflow_slug}_{api_version}",
                        "security": [{"oauth2": [req.required_scope]}],
                    }
                }
            },
        }
        openapi_schema_sha256 = sha256_hex(canonical_json(openapi_doc))

        manifest_canonical = canonical_json(
            {
                "tenant_id": tenant_id,
                "workflow_slug": workflow_slug,
                "api_version": api_version,
                "endpoint_path": endpoint_path,
                "dag_topological_order": dag_order,
                "node_count": len(req.nodes),
                "edge_count": len(req.edges),
                "min_replicas": req.min_replicas,
                "max_replicas": req.max_replicas,
                "required_scope": req.required_scope,
                "openapi_schema_sha256": openapi_schema_sha256,
            }
        )
        manifest_hmac = hmac_sha256_hex(self.signing_secret, manifest_canonical)

        base_payload: dict[str, Any] = {
            "status": "published",
            "workflow_slug": workflow_slug,
            "api_version": api_version,
            "endpoint_path": endpoint_path,
            "node_count": len(req.nodes),
            "edge_count": len(req.edges),
            "dag_topological_order": dag_order,
            "min_replicas": req.min_replicas,
            "max_replicas": req.max_replicas,
            "required_scope": req.required_scope,
            "openapi_schema_sha256": openapi_schema_sha256,
            "manifest_hmac": manifest_hmac,
            "sla_target": SLA_TARGET_F44,
            "metadata": req.metadata,
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            if self.pool_fn is not None:
                result["deploy_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "workflow_slug": workflow_slug,
                        "api_version": api_version,
                        "endpoint_path": endpoint_path,
                        "manifest_hmac": manifest_hmac,
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
