import hashlib
from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
import multiprocessing
import os
import numpy as np
from safetensors.numpy import save
from sqlalchemy import create_engine, update
import pytest

from core.spot_gpu_batch_farm.checkpoint_store import Checkpoints, make_scope, jobs
from core.spot_gpu_batch_farm.spot_gpu_checkpointed_batch_farm_adapter import (
    SpotGpuBatchFarmAdapter,
)
from core.spot_gpu_batch_farm.spot_gpu_checkpointed_batch_farm_schema import (
    SpotGpuBatchFarmCreateRequest,
)
from core.r17_platform.db import StoredRecord

KEY = b"fixture-only-checkpoint-key-32-bytes-0000"


def _preempted_worker(url, scope, state):
    ledger = Checkpoints(create_engine(url), KEY)
    fence = ledger.claim(scope, "old", expected_fence=0, authorize=lambda *_: True)
    ledger.save(
        scope,
        "old",
        fence=fence,
        expected_step=0,
        step=5,
        state=state,
        authorize=lambda *_: True,
    )
    os._exit(0)


def test_checkpoint_recovery_and_fencing(tmp_path):
    adapter = SpotGpuBatchFarmAdapter(signing_secret=KEY)
    req = SpotGpuBatchFarmCreateRequest(
        batch_name="synthetic", sku_count=1, tenant_bucket_uri="r2://atelier-a/batch/x"
    )
    p, _, _ = adapter.evaluate(tenant_id="a", req=req)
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
    scope = make_scope(rec, adapter, "sku-1", "a" * 64)
    url = f"sqlite:///{tmp_path / 'checkpoint.db'}"
    engine = create_engine(url)
    ledger = Checkpoints(engine, KEY)
    state = save({"latent": np.array([1, 2], dtype=np.float32)})
    child = multiprocessing.get_context("spawn").Process(
        target=_preempted_worker, args=(url, scope, state)
    )
    child.start()
    child.join(20)
    if child.is_alive():
        child.terminate()
        child.join()
        pytest.fail("Checkpoint worker timed out")
    assert child.exitcode == 0

    def claim(worker):
        try:
            return worker, ledger.claim(
                scope, worker, expected_fence=1, authorize=lambda *_: True
            )
        except ValueError:
            return worker, None

    with ThreadPoolExecutor(max_workers=2) as pool:
        outcomes = list(pool.map(claim, ["new-a", "new-b"]))
    winner, fence = next((w, f) for w, f in outcomes if f)
    assert fence == 2 and len([f for _, f in outcomes if f]) == 1

    def policy(s, w, op):
        return s == scope and w == winner

    recovered = Checkpoints(engine, KEY)
    step, tensors = recovered.resume(scope, winner, fence=fence, authorize=policy)
    assert step == 5 and np.array_equal(tensors["latent"], [1, 2])
    with pytest.raises(PermissionError):
        recovered.save(
            scope,
            "old",
            fence=1,
            expected_step=5,
            step=10,
            state=state,
            authorize=lambda *_: True,
        )
    state2 = save({"latent": np.array([3, 4], dtype=np.float32)})
    assert recovered.save(
        scope, winner, fence=2, expected_step=5, step=10, state=state2, authorize=policy
    ) == (hashlib.sha256(state2).hexdigest(), False)
    assert recovered.save(
        scope, winner, fence=2, expected_step=5, step=10, state=state2, authorize=policy
    )[1]
    with pytest.raises(ValueError, match="conflict"):
        recovered.save(
            scope,
            winner,
            fence=2,
            expected_step=5,
            step=10,
            state=state,
            authorize=policy,
        )
    with pytest.raises(PermissionError):
        recovered.resume(replace(scope, tenant="b"), winner, fence=2, authorize=policy)
    with engine.begin() as conn:
        conn.execute(update(jobs).values(state=state))
    with pytest.raises(ValueError, match="integrity"):
        recovered.resume(scope, winner, fence=2, authorize=policy)
