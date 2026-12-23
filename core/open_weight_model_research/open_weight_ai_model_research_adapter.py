"""Local research-menu intake and illustrative unit-cost planning.

Roadmap labels are not independently verified licenses or benchmark evidence.
"""

from __future__ import annotations

import hashlib
import hmac
from decimal import Decimal, ROUND_HALF_EVEN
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
        if len(set(req.selected_models)) != len(req.selected_models):
            raise ValueError("Duplicate model in research mix.")
        for model_name in req.selected_models:
            if model_name in QUARANTINED_MODELS:
                raise ValueError(
                    "Quarantined non-commercial or restricted model blocked by CI license guard: "
                    f"{model_name}"
                )
            if model_name not in COMMERCIAL_SAFE_MATRIX:
                raise ValueError(f"Unknown or unaudited model: {model_name}")

        selected_entries = [COMMERCIAL_SAFE_MATRIX[m] for m in req.selected_models]
        quotient, remainder = divmod(req.monthly_job_volume, len(selected_entries))
        monthly_mix = []
        total_cost = Decimal("0")
        total_benchmark = Decimal("0")
        money = Decimal("0.000001")
        for index, (model, entry) in enumerate(
            zip(req.selected_models, selected_entries)
        ):
            jobs = quotient + (1 if index < remainder else 0)
            cost = Decimal(str(entry["unit_cost_usd"]))
            benchmark = Decimal(str(entry["commercial_api_benchmark_usd"]))
            total_cost += jobs * cost
            total_benchmark += jobs * benchmark
            monthly_mix.append(
                {
                    "model": model,
                    "jobs": jobs,
                    "roadmap_license_claim": entry["license"],
                    "license_verified": False,
                    "illustrative_unit_cost_usd": str(cost.quantize(money)),
                    "illustrative_benchmark_usd": str(benchmark.quantize(money)),
                }
            )
        avg_unit_cost = (total_cost / req.monthly_job_volume).quantize(
            money, rounding=ROUND_HALF_EVEN
        )
        avg_benchmark = (total_benchmark / req.monthly_job_volume).quantize(
            money, rounding=ROUND_HALF_EVEN
        )
        scenario_savings_pct = (
            (Decimal(1) - total_cost / total_benchmark) * 100
        ).quantize(Decimal("0.01"), rounding=ROUND_HALF_EVEN)
        licenses = sorted({e["license"] for e in selected_entries})
        modalities = sorted({e["modality"] for e in selected_entries})

        audit_body = {
            "scope": "research_plan_v1",
            "tenant_id": tenant_id,
            "profile_name": req.profile_name,
            "hardware_tier": req.hardware_tier,
            "selected_models": list(req.selected_models),
            "monthly_job_volume": req.monthly_job_volume,
            "monthly_model_mix": monthly_mix,
            "commercial_safe_verified": False,
            "benchmark_verified": False,
            "promotion_authorized": False,
            "estimated_monthly_model_cost_usd": str(total_cost.quantize(money)),
            "estimated_monthly_benchmark_usd": str(total_benchmark.quantize(money)),
            "illustrative_savings_pct": str(scenario_savings_pct),
        }
        audit_signature = self.sign_audit(audit_body)

        result: dict[str, Any] = {
            "status": "research_plan",
            "verification_scope": "research_plan_v1",
            "promotion_authorized": False,
            "benchmark_verified": False,
            "hardware_verified": False,
            "lora_execution_authorized": False,
            "profile_name": req.profile_name,
            "hardware_tier": req.hardware_tier,
            "selected_models": list(req.selected_models),
            "monthly_job_volume": req.monthly_job_volume,
            "lora_finetune_enabled": req.lora_finetune_enabled,
            "licenses": licenses,
            "modalities": modalities,
            "commercial_safe_verified": False,
            "avg_unit_cost_usd": float(avg_unit_cost),
            "avg_benchmark_usd": float(avg_benchmark),
            "gross_margin_pct": None,
            "monthly_model_mix": monthly_mix,
            "estimated_monthly_model_cost_usd": audit_body[
                "estimated_monthly_model_cost_usd"
            ],
            "estimated_monthly_benchmark_usd": audit_body[
                "estimated_monthly_benchmark_usd"
            ],
            "illustrative_savings_pct": audit_body["illustrative_savings_pct"],
            "economics_basis": "static_roadmap_equal_job_mix_not_measured",
            "audit_signature_material": audit_body,
            "audit_signature": audit_signature,
            "metadata": dict(req.metadata),
        }

        return result, False, None
