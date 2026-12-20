"""Domain adapter for R17-F64 Automated Storyboard-to-Animatic DAG."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)
from core.storyboard_animatic_dag.automated_storyboard_to_animatic_dag_schema import (
    StoryboardAnimaticDagCreateRequest,
)


class StoryboardAnimaticDagAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self.breaker = circuit_breaker or TenantCircuitBreaker(
            failure_threshold=5, open_window_sec=30.0
        )

    def evaluate(
        self,
        *,
        tenant_id: str,
        req: StoryboardAnimaticDagCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        script_sha256 = sha256_hex(req.script_text)
        script_char_count = len(req.script_text)

        shots_payload = [shot.model_dump() for shot in req.shots]
        total_animatic_sec = round(sum(s.duration_sec for s in req.shots), 2)
        sec_per_shot = 14.5 if req.i2v_model == "wan2_2_5b" else 22.0
        estimated_build_sec = round(len(req.shots) * sec_per_shot, 2)
        meets_4m_kpi = estimated_build_sec < 240.0

        manifest: dict[str, Any] = {
            "tenant_id": tenant_id,
            "project_id": req.project_id,
            "script_sha256": script_sha256,
            "script_char_count": script_char_count,
            "nda_lock_enabled": req.nda_lock_enabled,
            "shots": shots_payload,
            "panel_model": req.panel_model,
            "i2v_model": req.i2v_model,
            "total_animatic_sec": total_animatic_sec,
            "estimated_build_sec": estimated_build_sec,
            "meets_4m_kpi": meets_4m_kpi,
        }
        canonical_manifest = canonical_json(manifest)
        animatic_manifest_sha256 = sha256_hex(canonical_manifest)
        animatic_attestation_hmac = hmac_sha256_hex(
            self._signing_secret, canonical_manifest
        )

        base_payload: dict[str, Any] = {
            "status": "compiled",
            "project_id": req.project_id,
            "script_sha256": script_sha256,
            "script_char_count": script_char_count,
            "nda_lock_enabled": req.nda_lock_enabled,
            "shots": shots_payload,
            "panel_model": req.panel_model,
            "i2v_model": req.i2v_model,
            "total_animatic_sec": total_animatic_sec,
            "estimated_build_sec": estimated_build_sec,
            "meets_4m_kpi": meets_4m_kpi,
            "animatic_manifest_sha256": animatic_manifest_sha256,
            "animatic_attestation_hmac": animatic_attestation_hmac,
            "metadata": dict(req.metadata),
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            if self._pool_fn is not None:
                result["render_pool_ack"] = self._pool_fn(manifest)
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["status"] = "degraded"
            return result

        return self.breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
