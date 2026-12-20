"""Domain adapter for R17-F45 Deterministic Seed & DAG Hash Lock."""

from __future__ import annotations

from typing import Any, Callable

from core.deterministic_dag_lock.deterministic_seed_dag_hash_lock_schema import (
    DeterministicDagLockCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    kahn_topological_sort,
    sha256_hex,
)

KPI_TARGET_F45 = "99.9% SSIM replay"


def validate_oci_image_digest(oci_image_digest: str) -> str:
    """Validate that the OCI image digest uses the sha256: prefix."""
    digest = oci_image_digest.strip()
    if not digest.startswith("sha256:"):
        raise ValueError(f"oci_image_digest must start with 'sha256:', got {digest!r}.")
    return digest


class DeterministicDagLockAdapter:
    """Deterministic seed, OCI image digest, and DAG hash lock evaluator."""

    def __init__(
        self,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self.signing_secret = signing_secret
        self.pool_fn = pool_fn
        self.circuit_breaker = circuit_breaker or TenantCircuitBreaker()

    def evaluate_lock(
        self, *, tenant_id: str, req: DeterministicDagLockCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        digest = validate_oci_image_digest(req.oci_image_digest)
        ordered_nodes, dag_depth = kahn_topological_sort(
            req.graph_nodes, req.graph_edges
        )
        sorted_edges = sorted([list(edge) for edge in req.graph_edges])
        sorted_flags = sorted(
            flag.strip() for flag in req.cuda_algo_flags if flag.strip()
        )

        dag_canonical = canonical_json(
            {
                "nodes": ordered_nodes,
                "edges": sorted_edges,
            }
        )
        dag_hash_sha256 = sha256_hex(dag_canonical)

        lock_canonical = canonical_json(
            {
                "seed": req.seed,
                "oci_image_digest": digest,
                "dag_hash_sha256": dag_hash_sha256,
                "cuda_algo_flags": sorted_flags,
            }
        )
        lock_digest_sha256 = sha256_hex(lock_canonical)
        replay_signature_hmac = hmac_sha256_hex(self.signing_secret, lock_canonical)

        base_payload: dict[str, Any] = {
            "status": "locked",
            "lock_name": req.lock_name,
            "seed": req.seed,
            "oci_image_digest": digest,
            "cuda_algo_flags": sorted_flags,
            "dag_hash_sha256": dag_hash_sha256,
            "lock_digest_sha256": lock_digest_sha256,
            "replay_signature_hmac": replay_signature_hmac,
            "ssim_target": req.ssim_target,
            "kpi_target": KPI_TARGET_F45,
            "dag_depth": dag_depth,
            "topological_order": ordered_nodes,
            "metadata": dict(req.metadata),
        }

        if self.pool_fn is None:
            return base_payload, False, None

        def _primary() -> dict[str, Any]:
            result = dict(base_payload)
            result["pool_ack"] = self.pool_fn(
                {
                    "tenant_id": tenant_id,
                    "lock_name": req.lock_name,
                    "dag_hash_sha256": dag_hash_sha256,
                    "lock_digest_sha256": lock_digest_sha256,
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
