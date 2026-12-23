"""Numerically stable ring-order block attention reference on CPU.

This is a reference kernel, not an NCCL/xDiT transport or GPU allocator.
"""

import hashlib
import math
from typing import Callable

import numpy as np

from core.r17_platform.db import StoredRecord
from core.r17_platform.resilience import canonical_json, sha256_hex


def _matrix(a):
    if (
        not isinstance(a, np.ndarray)
        or a.dtype != np.float32
        or a.ndim != 2
        or not 1 <= a.shape[0] <= 512
        or not 1 <= a.shape[1] <= 64
    ):
        raise ValueError("Bounded float32 attention matrix required")
    result = np.array(a, dtype="<f4", order="C", copy=True)
    if not np.all(np.isfinite(result)) or np.max(np.abs(result)) > 100:
        raise ValueError("Nonfinite or unbounded attention inputs")
    return result


def attention_material_digest(q, k, v, *, causal: bool, chunks: int) -> str:
    return sha256_hex(
        canonical_json(
            {
                "purpose": "r17-f51-cpu-online-block-v1",
                "causal": causal,
                "chunks": chunks,
                "arrays": [
                    {
                        "shape": list(a.shape),
                        "sha256": hashlib.sha256(
                            a.astype("<f4", copy=False).tobytes(order="C")
                        ).hexdigest(),
                    }
                    for a in (q, k, v)
                ],
            }
        )
    )


def online_block_attention(
    record: StoredRecord,
    *,
    actor: str,
    q,
    k,
    v,
    causal: bool,
    authorize: Callable[[str, str, str, int, str, str], bool],
):
    """Compute exact scaled dot-product attention via cyclic block traversal.

    Current policy authorizes exact local plan and input material. Intermediate
    score blocks are at most ceil(n/chunks) squared; never allocate full n×n
    when chunks > 1. All local arithmetic uses float64 for reference stability.
    """
    p = record.payload
    if (
        record.status != "planned"
        or p.get("evidence_scope") != "local_plan"
        or not actor
    ):
        raise PermissionError("Current local plan required")
    manifest = {
        key: p[key]
        for key in (
            "model_family",
            "gpu_count",
            "resolution",
            "duration_sec",
            "ring_attention_chunks",
            "async_all_gather",
            "nvlink_isolated_pod",
            "vram_per_gpu_gb",
        )
    }
    manifest.update(feature_code="R17-F51", tenant_id=record.tenant_id)
    pin = sha256_hex(canonical_json(manifest))
    if pin != p.get("plan_sha256") or type(causal) is not bool:
        raise ValueError("Plan digest or causal setting mismatch")
    q, k, v = map(_matrix, (q, k, v))
    if q.shape != k.shape or len(q) != len(v):
        raise ValueError("Expected matching Q/K rows and dimensions and V rows")
    chunks = p["ring_attention_chunks"]
    if type(chunks) is not int or not 1 <= chunks <= min(16, len(q)):
        raise ValueError("Invalid nonempty block count")
    material = attention_material_digest(q, k, v, causal=causal, chunks=chunks)
    grant = (record.tenant_id, actor, record.id, record.version, pin, material)
    if authorize(*grant) is not True:
        raise PermissionError("Attention material denied")
    blocks = np.array_split(np.arange(len(q)), chunks)
    q, k, v = [a.astype(np.float64) for a in (q, k, v)]
    result = np.empty((len(q), v.shape[1]), dtype=np.float64)
    scale = 1 / math.sqrt(q.shape[1])
    for rank, qi in enumerate(blocks):
        maximum = np.full(len(qi), -np.inf)
        denominator = np.zeros(len(qi))
        numerator = np.zeros((len(qi), v.shape[1]))
        for hop in range(chunks):
            if authorize(*grant) is not True:
                raise PermissionError("Attention approval revoked")
            ki = blocks[(rank - hop) % chunks]
            scores = q[qi] @ k[ki].T * scale
            if causal:
                scores = np.where(ki[None, :] <= qi[:, None], scores, -np.inf)
            next_max = np.maximum(maximum, np.max(scores, axis=1))
            active = np.isfinite(next_max)
            old_scale = np.zeros(len(qi))
            old_active = active & np.isfinite(maximum)
            old_scale[old_active] = np.exp(maximum[old_active] - next_max[old_active])
            weights = np.zeros_like(scores)
            weights[active] = np.exp(scores[active] - next_max[active, None])
            denominator = denominator * old_scale + np.sum(weights, axis=1)
            numerator = numerator * old_scale[:, None] + weights @ v[ki]
            maximum = next_max
        if np.any(denominator <= 0):
            raise ValueError("Empty attention row")
        result[qi] = numerator / denominator[:, None]
    if authorize(*grant) is not True:
        raise PermissionError("Attention release denied")
    if not np.all(np.isfinite(result)):
        raise ValueError("Nonfinite attention output")
    return result
