"""Domain adapter for R17-F16 Frozen v1.0 OpenAPI/gRPC & Typed Client SDKs."""

from __future__ import annotations

import hashlib
import hmac
import time
from typing import Any, Callable

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)
from core.sdk_v1.frozen_v1_0_openapi_grpc_typed_client_sdks_schema import (
    SDKv1CreateRequest,
)


def compile_typed_sdk_manifest(req: SDKv1CreateRequest) -> dict[str, Any]:
    """Compile deterministic OpenAPI 3.1 + gRPC proto descriptor + typed SDK stubs."""
    sorted_eps = sorted(
        (ep.model_dump() for ep in req.endpoints),
        key=lambda e: (e["path"], e["method"]),
    )
    openapi_paths: dict[str, dict[str, Any]] = {}
    grpc_methods: list[dict[str, str]] = []
    reserved_rpc_names = {f"Invoke{ep['request_schema']}" for ep in sorted_eps}
    used_rpc_names: set[str] = set()
    for idx, ep in enumerate(sorted_eps, start=1):
        openapi_paths.setdefault(ep["path"], {})[ep["method"].lower()] = {
            "operationId": f"op_{idx}_{ep['method'].lower()}",
            "requestSchema": ep["request_schema"],
            "responseSchema": ep["response_schema"],
        }
        rpc_base = f"Invoke{ep['request_schema']}"
        rpc_name = rpc_base
        suffix = 2
        while rpc_name in used_rpc_names or (
            rpc_name != rpc_base and rpc_name in reserved_rpc_names
        ):
            rpc_name = f"{rpc_base}_{suffix}"
            suffix += 1
        used_rpc_names.add(rpc_name)
        grpc_methods.append(
            {
                "rpc": rpc_name,
                "input": ep["request_schema"],
                "output": ep["response_schema"],
            }
        )

    sdk_artifacts = {
        lang: {
            "package": f"atelier-r17-sdk-{lang}",
            "version": req.api_version,
            "typed_methods": len(sorted_eps),
        }
        for lang in sorted(set(req.target_languages))
    }
    return {
        "openapi_version": "3.1.0",
        "api_version": req.api_version,
        "frozen": req.freeze_contract,
        "endpoint_count": len(sorted_eps),
        "openapi_paths": openapi_paths,
        "grpc_service": {"service": "AtelierR17V1", "methods": grpc_methods},
        "sdk_artifacts": sdk_artifacts,
    }


class FrozenSDKv1Adapter:
    """Generates frozen OpenAPI/gRPC contracts and HMAC-signed typed client SDK manifests."""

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

    def build_sdk_contract(
        self, *, tenant_id: str, req: SDKv1CreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        t0 = time.perf_counter()
        manifest = compile_typed_sdk_manifest(req)
        validation_ms = round((time.perf_counter() - t0) * 1000.0, 4)

        canonical = canonical_json(manifest)
        contract_sig = hmac.new(
            self.signing_secret, canonical.encode("utf-8"), hashlib.sha256
        ).hexdigest()
        sdk_digest = sha256_hex(canonical)
        status = "frozen" if req.freeze_contract else "draft"

        base_payload: dict[str, Any] = {
            "contract": "internal.core.v1",
            "owner": "R17",
            "status": status,
            "gateway_validation_ms": validation_ms,
            "sla_within_15ms": validation_ms < 15.0,
            "contract_signature_hmac_sha256": contract_sig,
            "sdk_digest": sdk_digest,
            "manifest": manifest,
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["codegen_mode"] = "schema_first_frozen"
            if self.pool_fn is not None:
                result["registry_ack"] = self.pool_fn(
                    {"tenant_id": tenant_id, "sdk_digest": sdk_digest}
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["codegen_mode"] = "local_cached_spec_fallback"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
