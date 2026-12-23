"""Tenant-bound deterministic replay specification and pure artifact verification."""

from __future__ import annotations

import hashlib
import hmac
import re
from typing import Any, BinaryIO, Callable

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
WORKSPACE_FLAGS = {"CUBLAS_WORKSPACE_CONFIG=:4096:8", "CUBLAS_WORKSPACE_CONFIG=:16:8"}


def validate_oci_image_digest(oci_image_digest: str) -> str:
    if not re.fullmatch(r"sha256:[0-9a-f]{64}", oci_image_digest):
        raise ValueError(
            "OCI image must be pinned by a complete lowercase SHA-256 digest."
        )
    return oci_image_digest


def verify_artifact_streams(
    expected: dict[str, str], observed: dict[str, BinaryIO]
) -> bool:
    """Compare real bytes with trusted reference hashes; never open caller paths."""
    if not expected or set(expected) != set(observed):
        return False
    for name, pin in expected.items():
        if not re.fullmatch(r"[0-9a-f]{64}", pin):
            return False
        digest = hashlib.sha256()
        while chunk := observed[name].read(1024 * 1024):
            digest.update(chunk)
        if not hmac.compare_digest(digest.hexdigest(), pin):
            return False
    return True


class DeterministicDagLockAdapter:
    def __init__(
        self,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self.signing_secret = signing_secret
        # Preserve old injection signature, but no unmanaged rendering.

    def evaluate_lock(
        self, *, tenant_id: str, req: DeterministicDagLockCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        digest = validate_oci_image_digest(req.oci_image_digest)
        if len(set(req.graph_nodes)) != len(req.graph_nodes) or any(
            not n.strip() or len(n) > 128 for n in req.graph_nodes
        ):
            raise ValueError("Invalid or duplicate DAG node IDs.")
        if len(set(req.graph_edges)) != len(req.graph_edges):
            raise ValueError("Duplicate DAG edges.")
        order, depth = kahn_topological_sort(req.graph_nodes, req.graph_edges)
        sorted_edges = [list(e) for e in sorted(req.graph_edges)]
        flags = set(req.cuda_algo_flags)
        if (
            len(req.cuda_algo_flags) != 2
            or len(flags) != 2
            or "CUDNN_DETERMINISTIC=1" not in flags
            or len(flags & WORKSPACE_FLAGS) != 1
        ):
            raise ValueError(
                "Only a pinned cuBLAS workspace and deterministic cuDNN setting are accepted."
            )
        dag_hash = sha256_hex(
            canonical_json(
                {
                    "nodes": order,
                    "edges": sorted_edges,
                    "graph_content_sha256": req.graph_content_sha256,
                }
            )
        )
        plan = {
            "lock_version": 1,
            "tenant_id": tenant_id,
            "lock_name": req.lock_name,
            "seed": str(req.seed),
            "oci_image_digest": digest,
            "cuda_algo_flags": sorted(flags),
            "graph_nodes": sorted(req.graph_nodes),
            "graph_edges": sorted_edges,
            "graph_content_sha256": req.graph_content_sha256,
            "dag_hash_sha256": dag_hash,
            "model_digests": req.model_digests,
            "input_digests": req.input_digests,
            "expected_artifacts": req.expected_artifacts,
            "ssim_target": req.ssim_target,
            "dag_depth": depth,
            "topological_order": order,
            "replay_verified": False,
            "runtime_verified": False,
        }
        lock_digest = sha256_hex(canonical_json(plan))
        return (
            {
                **plan,
                "status": "planned",
                "signed_lock": plan,
                "lock_digest_sha256": lock_digest,
                "replay_signature_hmac": hmac_sha256_hex(
                    self.signing_secret, f"r17-f45-lock-v1:{lock_digest}"
                ),
                "metadata": dict(req.metadata),
            },
            False,
            None,
        )

    def verify_lock(self, payload: dict[str, Any], tenant_id: str) -> bool:
        body = payload.get("signed_lock")
        sig = payload.get("replay_signature_hmac")
        if (
            not isinstance(body, dict)
            or body.get("lock_version") != 1
            or body.get("tenant_id") != tenant_id
        ):
            return False
        if not isinstance(sig, str) or not sig.isascii():
            return False
        digest = sha256_hex(canonical_json(body))
        return (
            all(payload.get(k) == v for k, v in body.items())
            and payload.get("lock_digest_sha256") == digest
            and hmac.compare_digest(
                sig, hmac_sha256_hex(self.signing_secret, f"r17-f45-lock-v1:{digest}")
            )
        )
