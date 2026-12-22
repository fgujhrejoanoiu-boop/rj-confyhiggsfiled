"""Domain adapter for R17-F31 Air-Gapped Sovereign Docker/Helm Bundle."""

from __future__ import annotations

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
        if not _SHA256_DIGEST_RE.fullmatch(val):
            raise ValueError(
                f"Invalid immutable OCI image digest '{raw}'; expected sha256:<64-hex>."
            )
        normalized.append(val)
    return sorted(set(normalized))


class SovereignBundleAdapter:
    """Prepares immutable local manifest metadata without reaching a cluster."""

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
        base_payload: dict[str, Any] = {
            "contract_ref": CONTRACT_REF_F31,
            "owner": "R17",
            "release_tag": req.release_tag,
            "chart_version": req.chart_version,
            "air_gapped_mode": req.air_gapped_mode,
            "image_digests": pinned_digests,
            "gitops_revision": req.gitops_revision,
            "manifest_digest": manifest_digest,
            "reported_cold_boot_seconds": req.cold_boot_seconds,
            "reported_within_target": sla_met,
            "status": "pending",
        }

        base_payload["reconcile_mode"] = "manifest_preview"
        base_payload["cluster_verified"] = False
        # Preview input is not a dispatch or deployment request.
        return base_payload, False, None
