"""Domain adapter for R17-F79 Open-Weight AI Model Research.

Enforces the Apache-2.0 / MIT commercial-safe model license matrix, blocks
quarantined non-commercial or geo-trapped models, computes unit-cost vs.
commercial API benchmark gross margins, and emits HMAC-SHA256 audit signatures.
"""

from __future__ import annotations

import hashlib
import hmac
from typing import Any, Callable

from core.open_weight_model_research.open_weight_ai_model_research_schema import (
    OpenWeightModelResearchCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
)

COMMERCIAL_SAFE_MATRIX: dict[str, dict[str, Any]] = {
    "FLUX.1-schnell": {
        "license": "Apache-2.0",
        "modality": "T2I",
        "unit_cost_usd": 0.003,
        "commercial_api_benchmark_usd": 0.04,
    },
    "FLUX.2-klein-4B": {
        "license": "Apache-2.0",
        "modality": "T2I_Edit",
        "unit_cost_usd": 0.002,
        "commercial_api_benchmark_usd": 0.04,
    },
    "Qwen-Image-v1": {
        "license": "Apache-2.0",
        "modality": "Typography_T2I",
        "unit_cost_usd": 0.004,
        "commercial_api_benchmark_usd": 0.05,
    },
    "Wan2.2-TI2V-5B": {
        "license": "Apache-2.0",
        "modality": "Video",
        "unit_cost_usd": 0.022,
        "commercial_api_benchmark_usd": 0.30,
    },
    "Wan2.2-27B-MoE": {
        "license": "Apache-2.0",
        "modality": "Video",
        "unit_cost_usd": 0.045,
        "commercial_api_benchmark_usd": 0.50,
    },
    "TRELLIS.2": {
        "license": "MIT",
        "modality": "3D_PBR",
        "unit_cost_usd": 0.010,
        "commercial_api_benchmark_usd": 0.20,
    },
    "TripoSR": {
        "license": "MIT",
        "modality": "3D_PBR",
        "unit_cost_usd": 0.005,
        "commercial_api_benchmark_usd": 0.15,
    },
    "ACE-Step-1.5": {
        "license": "MIT",
        "modality": "Audio_DiT",
        "unit_cost_usd": 0.004,
        "commercial_api_benchmark_usd": 0.08,
    },
}

QUARANTINED_MODELS: frozenset[str] = frozenset(
    {
        "FLUX.1-dev",
        "FLUX.2-dev",
        "FLUX.2-klein-9B",
        "Qwen-Image-2.1",
        "LTX-2",
        "HunyuanVideo-1.5",
        "Hunyuan3D-2.x",
    }
)


class OpenWeightModelResearchAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self.breaker = TenantCircuitBreaker(failure_threshold=5, open_window_sec=30.0)

    def sign_audit(self, body: dict[str, Any]) -> str:
        return hmac.new(
            self._signing_secret,
            canonical_json(body).encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

    def verify_audit_signature(self, body: dict[str, Any], signature: str) -> bool:
        expected = self.sign_audit(body)
        return hmac.compare_digest(expected, signature)

    def evaluate(
        self, *, tenant_id: str, req: OpenWeightModelResearchCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        for model_name in req.selected_models:
            if model_name in QUARANTINED_MODELS:
                raise ValueError(
                    "Quarantined non-commercial or restricted model blocked by CI license guard: "
                    f"{model_name}"
                )
            if model_name not in COMMERCIAL_SAFE_MATRIX:
                raise ValueError(f"Unknown or unaudited model: {model_name}")

        selected_entries = [COMMERCIAL_SAFE_MATRIX[m] for m in req.selected_models]
        avg_unit_cost = sum(e["unit_cost_usd"] for e in selected_entries) / len(
            selected_entries
        )
        avg_benchmark = sum(
            e["commercial_api_benchmark_usd"] for e in selected_entries
        ) / len(selected_entries)
        gross_margin_pct = round((1.0 - avg_unit_cost / avg_benchmark) * 100.0, 2)
        licenses = sorted({e["license"] for e in selected_entries})
        modalities = sorted({e["modality"] for e in selected_entries})

        audit_body = {
            "tenant_id": tenant_id,
            "profile_name": req.profile_name,
            "hardware_tier": req.hardware_tier,
            "selected_models": list(req.selected_models),
            "licenses": licenses,
            "commercial_safe_verified": True,
            "avg_unit_cost_usd": round(avg_unit_cost, 6),
            "avg_benchmark_usd": round(avg_benchmark, 6),
            "gross_margin_pct": gross_margin_pct,
        }
        audit_signature = self.sign_audit(audit_body)

        result: dict[str, Any] = {
            "status": "license_verified",
            "profile_name": req.profile_name,
            "hardware_tier": req.hardware_tier,
            "selected_models": list(req.selected_models),
            "monthly_job_volume": req.monthly_job_volume,
            "lora_finetune_enabled": req.lora_finetune_enabled,
            "licenses": licenses,
            "modalities": modalities,
            "commercial_safe_verified": True,
            "avg_unit_cost_usd": round(avg_unit_cost, 6),
            "avg_benchmark_usd": round(avg_benchmark, 6),
            "gross_margin_pct": gross_margin_pct,
            "audit_signature": audit_signature,
            "metadata": dict(req.metadata),
        }

        if self._pool_fn is not None:
            if self.breaker.state(tenant_id) == "open":
                result["status"] = "degraded"
                return (
                    result,
                    True,
                    {
                        "code": "OWM_CIRCUIT_OPEN",
                        "message": "Model research benchmark pool circuit open; served local verified profile.",
                    },
                )
            try:
                hook_out = self._pool_fn(dict(result))
                self.breaker.record_success(tenant_id)
                if isinstance(hook_out, dict):
                    result.update(hook_out)
            except Exception as exc:
                self.breaker.record_failure(tenant_id)
                result["status"] = "degraded"
                return (
                    result,
                    True,
                    {
                        "code": "OWM_BENCHMARK_POOL_DEGRADED",
                        "message": str(exc),
                    },
                )

        return result, False, None
