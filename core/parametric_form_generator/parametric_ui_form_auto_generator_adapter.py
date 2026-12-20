"""Domain adapter for R17-F61 Parametric UI Form Auto-Generator."""

from __future__ import annotations

from typing import Any, Callable

from core.parametric_form_generator.parametric_ui_form_auto_generator_schema import (
    ParametricFormGeneratorCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)

_ZOD_TYPE_MAP = {
    "string": "z.string()",
    "integer": "z.number().int()",
    "float": "z.number()",
    "boolean": "z.boolean()",
    "enum": "z.enum",
}


class ParametricFormGeneratorAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self.breaker = TenantCircuitBreaker(failure_threshold=5, open_window_sec=30.0)

    def evaluate(
        self, *, tenant_id: str, req: ParametricFormGeneratorCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        zod_fields: dict[str, str] = {}
        for field in req.fields:
            base_zod = _ZOD_TYPE_MAP[field.field_type]
            if field.field_type == "enum" and field.enum_values:
                base_zod = f"z.enum({field.enum_values!r})"
            zod_fields[field.name] = (
                base_zod if field.required else f"{base_zod}.optional()"
            )

        # R22 hide-graph mode: NEVER persist raw_graph_json; only store SHA-256 digest
        source_graph_sha256 = (
            sha256_hex(req.raw_graph_json) if req.raw_graph_json else None
        )
        form_schema_sha256 = sha256_hex(
            canonical_json(
                {
                    "tenant_id": tenant_id,
                    "workflow_id": req.workflow_id,
                    "form_title": req.form_title,
                    "zod_fields": zod_fields,
                }
            )
        )
        publish_attestation_hmac = hmac_sha256_hex(
            self._signing_secret,
            canonical_json(
                {
                    "tenant_id": tenant_id,
                    "workflow_id": req.workflow_id,
                    "form_schema_sha256": form_schema_sha256,
                    "hide_graph_mode": req.hide_graph_mode,
                }
            ),
        )

        base_result: dict[str, Any] = {
            "workflow_id": req.workflow_id,
            "form_title": req.form_title,
            "hide_graph_mode": req.hide_graph_mode,
            "source_graph_sha256": source_graph_sha256,
            "field_count": len(req.fields),
            "zod_schema_contract": zod_fields,
            "one_click_publish_ready": True,
            "form_schema_sha256": form_schema_sha256,
            "publish_attestation_hmac": publish_attestation_hmac,
            "status": "published",
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            if self._pool_fn is not None:
                extra = self._pool_fn(dict(base_result))
                if isinstance(extra, dict):
                    merged = dict(base_result)
                    merged.update(extra)
                    return merged
            return dict(base_result)

        def _fallback() -> dict[str, Any]:
            degraded_payload = dict(base_result)
            degraded_payload["status"] = "degraded"
            degraded_payload["fallback_mode"] = "static_json_form_renderer"
            return degraded_payload

        return self.breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
