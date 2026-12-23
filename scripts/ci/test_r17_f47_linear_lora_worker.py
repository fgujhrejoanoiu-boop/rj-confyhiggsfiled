import hashlib
from dataclasses import replace

import numpy as np
import pytest
from safetensors.numpy import load

from core.brand_lora_studio.automated_brand_lora_training_studio_adapter import (
    BrandLoraStudioAdapter,
)
from core.brand_lora_studio.automated_brand_lora_training_studio_schema import (
    BrandLoraCreateRequest,
)
from core.brand_lora_studio.linear_lora_worker import (
    train_linear_adapter,
    training_material_digest,
)
from core.r17_platform.db import StoredRecord


def test_actual_low_rank_training_held_out_validation_and_scope():
    rng = np.random.default_rng(4)
    base = np.zeros((4, 3), dtype=np.float32)
    x = rng.normal(size=(32, 4)).astype(np.float32)
    vx = rng.normal(size=(16, 4)).astype(np.float32)
    delta = np.array([[1], [2], [0], [-1]], dtype=np.float32) @ np.array(
        [[0.5, 1, -0.5]], dtype=np.float32
    )
    y, vy = x @ delta, vx @ delta
    adapter = BrandLoraStudioAdapter(signing_secret=b"fixture")
    p, _, _ = adapter.plan_training_run(
        tenant_id="a",
        req=BrandLoraCreateRequest(brand_key="fixture", dataset_size=48, max_steps=500),
    )
    rec = StoredRecord(
        id="preview",
        tenant_id="a",
        idempotency_key="idem",
        request_fingerprint="fixture",
        status="preview",
        version=1,
        payload=p,
        audit_checksum="fixture",
        deleted_at=None,
        created_at="",
        updated_at="",
    )
    material = training_material_digest(
        [base, x, y, vx, vy], rank=1, steps=500, patience=20
    )

    def policy(*scope):
        return scope == (
            "a",
            "alice",
            "preview",
            1,
            p["training_spec_digest"],
            material,
        )

    kw = dict(
        actor="alice",
        base=base,
        train_x=x,
        train_y=y,
        valid_x=vx,
        valid_y=vy,
        rank=1,
        steps=500,
        patience=20,
        authorize=policy,
    )
    result = train_linear_adapter(rec, **kw)
    assert result.best_validation_mse < result.initial_validation_mse * 0.01
    assert result.stopped_early and result.best_step < result.steps <= 500
    assert hashlib.sha256(result.weights).hexdigest() == result.weights_sha256
    tensors = load(result.weights)
    assert tensors["linear_lora_a"].shape == (4, 1)
    assert tensors["linear_lora_b"].shape == (1, 3)
    assert np.mean(
        (vx @ (base + tensors["linear_lora_a"] @ tensors["linear_lora_b"]) - vy) ** 2
    ) == pytest.approx(result.best_validation_mse)
    assert np.all(base == 0) and rec.status == "preview"
    for bad in ({"actor": "bob"}, {"train_y": y + 0.01}, {"rank": 2}):
        with pytest.raises(PermissionError):
            train_linear_adapter(rec, **{**kw, **bad})
    with pytest.raises(PermissionError):
        train_linear_adapter(replace(rec, status="archived"), **kw)
    with pytest.raises(ValueError, match="overlap"):
        train_linear_adapter(rec, **{**kw, "valid_x": x[:16], "valid_y": y[:16]})
    approvals = iter([True, True, False])
    with pytest.raises(PermissionError, match="revoked"):
        train_linear_adapter(rec, **{**kw, "authorize": lambda *_: next(approvals)})
    print(  # noqa: T201 - record measured fixture metrics
        f"steps={result.steps} best={result.best_step} initial={result.initial_validation_mse:.8f} final={result.best_validation_mse:.8f}"
    )
