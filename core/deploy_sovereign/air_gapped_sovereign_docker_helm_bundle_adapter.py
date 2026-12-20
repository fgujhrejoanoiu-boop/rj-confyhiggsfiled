"""Domain adapter for R17-F31 Air-Gapped Sovereign Docker/Helm Bundle."""

from __future__ import annotations

import hashlib
import hmac
import re
from typing import Any, Callable

from core.deploy_sovereign.air_gapped_sovereign_docker_helm_bundle_schema import (
    SovereignBundleCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

SLA_COLD_BOOT_SECONDS = 90.0
CONTRACT_REF_F31 = "Core-Unique:internal.core.v1"
_SHA256_DIGEST_RE = re.compile(r"^sha256:[0-9a-f]{64}$")


def validate_image_digests(digests: list[str]) -> list[str]:
    """Ensure every container image reference is pinned by an immutable sha256 digest."""
    normalized: list[str] = []
    for raw in digests:
        val = raw.strip().lower()
        if not _SHA256_DIGEST_RE.match(val):
            raise ValueError(
                f"Invalid immutable OCI image digest '{raw}'; expected sha256:<64-hex>."
            )
        normalized.append(val)
    return sorted(set(normalized))


class SovereignBundleAdapter:
    """Declarative GitOps reconciliation and signed air-gapped OCI/Helm manifest builder."""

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

    def reconcile_bundle(
        self, *, tenant_id: str, req: SovereignBundleCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        pinned_digests = validate_image_digests(req.image_digests)
        sla_met = req.cold_boot_seconds < SLA_COLD_BOOT_SECONDS

        manifest_canonical = canonical_json(
            {
                "tenant_id": tenant_id,
                "release_tag": req.release_tag,
                "chart_version": req.chart_version,
                "air_gapped_mode": req.air_gapped_mode,
                "image_digests": pinned_digests,
                "gitops_revision": req.gitops_revision,
            }
        )
        manifest_digest = sha256_hex(manifest_canonical)
        provenance_signature = hmac.new(
            self.signing_secret,
            manifest_canonical.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F31,
            "owner": "R17",
            "release_tag": req.release_tag,
            "chart_version": req.chart_version,
            "air_gapped_mode": req.air_gapped_mode,
            "image_digests": pinned_digests,
            "gitops_revision": req.gitops_revision,
            "manifest_digest": manifest_digest,
            "provenance_signature": provenance_signature,
            "cold_boot_seconds": req.cold_boot_seconds,
            "sla_met": sla_met,
            "status": "reconciled",
        }

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["reconcile_mode"] = (
                "air_gapped_offline_mirror"
                if req.air_gapped_mode
                else "connected_gitops"
            )
            if self.pool_fn is not None:
                result["cluster_ack"] = self.pool_fn(
                    {
                        "tenant_id": tenant_id,
                        "release_tag": req.release_tag,
                        "manifest_digest": manifest_digest,
                    }
                )
            return result

        def _fallback() -> dict[str, Any]:
            result = dict(base_payload)
            result["reconcile_mode"] = "cached_helm_snapshot_fallback"
            result["status"] = "degraded"
            return result

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id, primary_fn=_primary, fallback_fn=_fallback
        )
