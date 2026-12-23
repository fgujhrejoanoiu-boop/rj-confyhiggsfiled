import numpy as np
import pytest
from dataclasses import replace

from core.tensor_context_parallel.cpu_block_attention import (
    online_block_attention,
    attention_material_digest,
)
from core.tensor_context_parallel.multi_gpu_tensor_context_parallelism_adapter import (
    TensorContextParallelAdapter,
)
from core.tensor_context_parallel.multi_gpu_tensor_context_parallelism_schema import (
    TensorContextParallelCreateRequest,
)
from core.r17_platform.db import StoredRecord


@pytest.mark.parametrize("causal", [False, True])
def test_ring_order_blocks_match_dense_reference(causal):
    rng = np.random.default_rng(7)
    q, k = (rng.normal(size=(65, 16)).astype(np.float32) * 20 for _ in range(2))
    v = rng.normal(size=(65, 8)).astype(np.float32)
    p, _, _ = TensorContextParallelAdapter(signing_secret=b"fixture").evaluate(
        tenant_id="a", req=TensorContextParallelCreateRequest(ring_attention_chunks=4)
    )
    rec = StoredRecord(
        id="plan",
        tenant_id="a",
        idempotency_key="idem",
        request_fingerprint="fixture",
        status="planned",
        version=1,
        payload=p,
        audit_checksum="fixture",
        deleted_at=None,
        created_at="",
        updated_at="",
    )
    digest = attention_material_digest(q, k, v, causal=causal, chunks=4)

    def policy(*grant):
        return grant == ("a", "alice", "plan", 1, p["plan_sha256"], digest)

    kw = dict(actor="alice", q=q, k=k, v=v, causal=causal, authorize=policy)
    actual = online_block_attention(rec, **kw)
    scores = q.astype(np.float64) @ k.astype(np.float64).T / np.sqrt(16)
    if causal:
        scores = np.where(np.tri(65, dtype=bool), scores, -np.inf)
    weights = np.exp(scores - np.max(scores, axis=1, keepdims=True))
    expected = (weights / weights.sum(axis=1, keepdims=True)) @ v
    error = float(np.max(np.abs(actual - expected)))
    np.testing.assert_allclose(actual, expected, rtol=1e-12, atol=1e-12)
    assert rec.status == "planned"
    with pytest.raises(PermissionError):
        online_block_attention(rec, **{**kw, "actor": "bob"})
    with pytest.raises(PermissionError):
        online_block_attention(rec, **{**kw, "v": v + 0.05})
    with pytest.raises(ValueError, match="Nonfinite"):
        online_block_attention(rec, **{**kw, "q": q * np.float32(np.nan)})
    with pytest.raises(PermissionError):
        online_block_attention(replace(rec, status="archived"), **kw)
    approvals = iter([True, True, False])
    with pytest.raises(PermissionError, match="revoked"):
        online_block_attention(rec, **{**kw, "authorize": lambda *_: next(approvals)})
    print(f"causal={causal} max_abs_error={error:.3e} max_block=17x17")  # noqa: T201
