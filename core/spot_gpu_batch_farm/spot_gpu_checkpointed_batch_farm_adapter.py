"""Domain adapter for R17-F58 Spot-GPU Checkpointed Batch Farm."""

from __future__ import annotations

from collections.abc import Callable
import hmac
import re
from urllib.parse import urlsplit
from typing import Any

from core.r17_platform.resilience import (
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)
from core.spot_gpu_batch_farm.spot_gpu_checkpointed_batch_farm_schema import (
    FEATURE_CODE,
    KPI_TARGET,
    SpotGpuBatchFarmCreateRequest,
)

_ON_DEMAND_HOURLY_USD = {
    "l40s_spot": 1.09,
    "a100_spot": 2.09,
    "h100_spot": 2.89,
}
_SPOT_DISCOUNT = 0.52


class SpotGpuBatchFarmAdapter:
    """Schedules spot-GPU batch jobs with deterministic checkpointing and resume."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        # Preserve constructor but never dispatch a proposal.

    @staticmethod
    def validate_storage(tenant_id: str, uri: str) -> None:
        parts = urlsplit(uri)
        segments = parts.path.split("/")[1:]
        if (
            not re.fullmatch(r"[a-z0-9][a-z0-9-]{0,54}", tenant_id)
            or parts.scheme not in ("s3", "r2")
            or parts.netloc != "atelier-" + tenant_id
            or not segments
            or any(
                not re.fullmatch(r"[A-Za-z0-9_-][A-Za-z0-9_.-]{0,127}", s)
                or s in (".", "..")
                for s in segments
            )
            or "?" in uri
            or "#" in uri
            or any(c.isspace() or ord(c) < 32 for c in uri)
        ):
            raise ValueError("Expected exact tenant bucket and safe object prefix")

    def evaluate(
        self,
        *,
        tenant_id: str,
        req: SpotGpuBatchFarmCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        self.validate_storage(tenant_id, req.tenant_bucket_uri)
        on_demand_rate = _ON_DEMAND_HOURLY_USD[req.gpu_pool]
        spot_rate = round(on_demand_rate * (1.0 - _SPOT_DISCOUNT), 4)
        checkpoint_slots = max(
            1,
            (req.total_diffusion_steps + req.checkpoint_every_steps - 1)
            // req.checkpoint_every_steps,
        )

        manifest: dict[str, Any] = {
            "feature_code": FEATURE_CODE,
            "tenant_id": tenant_id,
            "batch_name": req.batch_name,
            "sku_count": req.sku_count,
            "gpu_pool": req.gpu_pool,
            "checkpoint_every_steps": req.checkpoint_every_steps,
            "total_diffusion_steps": req.total_diffusion_steps,
            "tenant_bucket_uri": req.tenant_bucket_uri,
            "resume_from_step": req.resume_from_step,
            "max_reclaim_retries": req.max_reclaim_retries,
            "checkpoint_slots": checkpoint_slots,
        }
        canonical = canonical_json(manifest)
        checkpoint_manifest_sha256 = sha256_hex(canonical)
        reclaim_resume_hmac = hmac_sha256_hex(self._signing_secret, canonical)

        base_payload: dict[str, Any] = {
            "status": "planned",
            "evidence_scope": "local_plan",
            "allocation_started": False,
            "checkpoint_verified": False,
            "pricing_basis": "configuration_heuristic",
            "batch_name": req.batch_name,
            "sku_count": req.sku_count,
            "gpu_pool": req.gpu_pool,
            "checkpoint_every_steps": req.checkpoint_every_steps,
            "total_diffusion_steps": req.total_diffusion_steps,
            "tenant_bucket_uri": req.tenant_bucket_uri,
            "resume_from_step": req.resume_from_step,
            "max_reclaim_retries": req.max_reclaim_retries,
            "on_demand_hourly_usd": on_demand_rate,
            "spot_hourly_usd": spot_rate,
            "spot_discount": _SPOT_DISCOUNT,
            "estimated_cogs_reduction_pct": round(_SPOT_DISCOUNT * 100.0, 2),
            "spot_savings_pct": round(_SPOT_DISCOUNT * 100.0, 2),
            "checkpoint_slots": checkpoint_slots,
            "checkpoint_manifest_sha256": checkpoint_manifest_sha256,
            "reclaim_resume_hmac": reclaim_resume_hmac,
            "kpi_target": KPI_TARGET,
            "metadata": dict(req.metadata),
        }

        return base_payload, False, None

    def verify_plan(self, payload: dict[str, Any], tenant_id: str) -> bool:
        try:
            if payload.get("evidence_scope") != "local_plan":
                return False
            self.validate_storage(tenant_id, payload["tenant_bucket_uri"])
            manifest = {
                key: payload[key]
                for key in (
                    "batch_name",
                    "sku_count",
                    "gpu_pool",
                    "checkpoint_every_steps",
                    "total_diffusion_steps",
                    "tenant_bucket_uri",
                    "resume_from_step",
                    "max_reclaim_retries",
                    "checkpoint_slots",
                )
            }
            manifest.update(feature_code=FEATURE_CODE, tenant_id=tenant_id)
            canonical = canonical_json(manifest)
            sig = payload["reclaim_resume_hmac"]
            return (
                payload["checkpoint_manifest_sha256"] == sha256_hex(canonical)
                and isinstance(sig, str)
                and sig.isascii()
                and hmac.compare_digest(
                    sig, hmac_sha256_hex(self._signing_secret, canonical)
                )
            )
        except (KeyError, TypeError, ValueError):
            return False
