"""R17-F07 Simplified Parameter Form-Mode Apps adapter with durable delivery backoff & deterministic fallback."""

from __future__ import annotations

from copy import deepcopy
from typing import Any, Callable

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)
from core.simplified.simplified_parameter_form_mode_apps_schema import (
    SimplifiedFormAppCreateRequest,
)


class SimplifiedFormAppAdapter:
    def __init__(
        self,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self._pool_fn = pool_fn
        self.circuit_breaker = circuit_breaker or TenantCircuitBreaker()

    def _build_schema_offline(
        self, req: SimplifiedFormAppCreateRequest
    ) -> dict[str, Any]:
        properties: dict[str, Any] = {}
        required_fields: list[str] = []
        for f in req.fields:
            json_type = {
                "float": "number",
                "enum": "string",
                "image_ref": "string",
            }.get(f.field_type, f.field_type)
            spec: dict[str, Any] = {"type": json_type}
            if f.default_value is not None:
                spec["default"] = f.default_value
            if f.choices:
                spec["enum"] = f.choices
            properties[f.name] = spec
            if f.required:
                required_fields.append(f.name)

        form_schema = {
            "title": req.app_name,
            "type": "object",
            "properties": properties,
            "required": sorted(required_fields),
        }
        schema_digest = sha256_hex(canonical_json(form_schema))
        backoff_schedule_ms = [
            min(30000, 250 * (2**i)) for i in range(req.max_retry_attempts)
        ]
        return {
            "schema_version": req.schema_version,
            "app_name": req.app_name,
            "workflow_lockfile_digest": req.workflow_lockfile_digest,
            "form_schema": form_schema,
            "form_schema_digest": schema_digest,
            "field_count": len(req.fields),
            "retry_backoff_schedule_ms": backoff_schedule_ms,
            "execution_mode": "deterministic_offline_form_compiler",
        }

    def compile_form_app(
        self, *, tenant_id: str, req: SimplifiedFormAppCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        baseline = self._build_schema_offline(req)
        pool_fn = self._pool_fn
        if pool_fn is None:
            return baseline, False, None

        def _primary() -> dict[str, Any]:
            extra = pool_fn(deepcopy(baseline))
            if not isinstance(extra, dict) or any(
                key in extra and extra[key] != value
                for key, value in baseline.items()
                if key != "execution_mode"
            ):
                raise RuntimeError(
                    "Delivery pool returned an inconsistent form schema."
                )
            merged = {**extra, **baseline}
            merged["execution_mode"] = "form_app_delivery_pool"
            return merged

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id,
            primary_fn=_primary,
            fallback_fn=lambda: baseline,
        )
