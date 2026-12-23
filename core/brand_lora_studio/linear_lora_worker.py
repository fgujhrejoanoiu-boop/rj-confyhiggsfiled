"""Bounded CPU low-rank training primitive, not a diffusion-model trainer."""

from dataclasses import dataclass
import hashlib
from typing import Callable

import numpy as np
from safetensors.numpy import save

from core.r17_platform.db import StoredRecord
from core.r17_platform.resilience import canonical_json, sha256_hex


@dataclass(frozen=True)
class LinearTrainingResult:
    weights: bytes
    weights_sha256: str
    steps: int
    best_step: int
    initial_validation_mse: float
    best_validation_mse: float
    stopped_early: bool


def _array(value):
    if (
        not isinstance(value, np.ndarray)
        or value.dtype != np.float32
        or value.ndim != 2
        or not 1 <= value.shape[0] <= 500
        or not 1 <= value.shape[1] <= 64
    ):
        raise ValueError("Expected bounded float32 matrix")
    result = np.array(value, dtype="<f4", order="C", copy=True)
    if not np.all(np.isfinite(result)) or np.max(np.abs(result)) > 10:
        raise ValueError("Matrix must be finite and bounded")
    return result


def training_material_digest(
    arrays: list[np.ndarray], *, rank: int, steps: int, patience: int
) -> str:
    """Exact content commitment, including dimensions and hyperparameters."""
    return sha256_hex(
        canonical_json(
            {
                "purpose": "r17-f47-linear-cpu-v1",
                "rank": rank,
                "steps": steps,
                "patience": patience,
                "arrays": [
                    {
                        "shape": list(a.shape),
                        "sha256": hashlib.sha256(
                            a.astype("<f4", copy=False).tobytes(order="C")
                        ).hexdigest(),
                    }
                    for a in arrays
                ],
            }
        )
    )


def train_linear_adapter(
    record: StoredRecord,
    *,
    actor: str,
    base,
    train_x,
    train_y,
    valid_x,
    valid_y,
    rank: int,
    steps: int,
    patience: int,
    authorize: Callable[[str, str, str, int, str, str], bool],
) -> LinearTrainingResult:
    """Trusted worker policy pins current preview, exact material and rights.

    No URL/path, dataset fetching, provider dispatch or credential issuance.
    Learns delta=A@B on a frozen linear map, with held-out MSE (not CLIP/DINO).
    Returns local bytes only; it never marks a preview as completed.
    """
    payload = record.payload
    if (
        record.status != "preview"
        or payload.get("evidence_scope") != "local_preview"
        or not actor
    ):
        raise PermissionError("Active preview required")
    spec = {
        k: payload[k]
        for k in (
            "brand_key",
            "base_model",
            "dataset_size",
            "auto_caption_vlm",
            "early_stop_metric",
            "max_steps",
        )
    }
    spec["tenant_id"] = record.tenant_id
    spec_pin = sha256_hex(canonical_json(spec))
    if spec_pin != payload.get("training_spec_digest"):
        raise ValueError("Preview digest mismatch")
    if (
        type(rank) is not int
        or type(steps) is not int
        or type(patience) is not int
        or not 1 <= rank <= 8
        or not 1 <= steps <= min(500, spec["max_steps"])
        or not 2 <= patience <= 50
    ):
        raise ValueError("Training bounds")
    arrays = [_array(a) for a in (base, train_x, train_y, valid_x, valid_y)]
    w, x, y, vx, vy = arrays
    if (
        max(w.shape) > 64
        or rank > min(w.shape)
        or x.shape[1] != w.shape[0]
        or vx.shape[1] != w.shape[0]
        or y.shape != (len(x), w.shape[1])
        or vy.shape != (len(vx), w.shape[1])
        or len(x) < 2
        or len(vx) < 2
        or len(x) + len(vx) != spec["dataset_size"]
    ):
        raise ValueError("Dataset or projection shape mismatch")
    if {r.tobytes() for r in x} & {r.tobytes() for r in vx}:
        raise ValueError("Training and validation input overlap")
    material = training_material_digest(
        arrays, rank=rank, steps=steps, patience=patience
    )
    grant = (record.tenant_id, actor, record.id, record.version, spec_pin, material)
    if authorize(*grant) is not True:
        raise PermissionError("Training material denied")
    rng = np.random.default_rng(0)
    a = rng.normal(0, 0.05, size=(w.shape[0], rank)).astype(np.float32)
    b = np.zeros((rank, w.shape[1]), dtype=np.float32)

    def mse():
        return float(np.mean((vx @ (w + a @ b) - vy) ** 2))

    initial = best = mse()
    best_a, best_b = a.copy(), b.copy()
    best_step = 0
    for step in range(1, steps + 1):
        if authorize(*grant) is not True:
            raise PermissionError("Training approval revoked")
        err = x @ (w + a @ b) - y
        grad = 2 * x.T @ err / y.size
        ga, gb = grad @ b.T, a.T @ grad
        a -= 0.05 * ga
        b -= 0.05 * gb
        score = mse()
        if not np.isfinite(score):
            raise ValueError("Nonfinite training metric")
        if score < best - 1e-7:
            best, best_a, best_b, best_step = score, a.copy(), b.copy(), step
        if step - best_step >= patience:
            break
    if best_step == 0:
        raise ValueError("No held-out improvement")
    weights = save({"linear_lora_a": best_a, "linear_lora_b": best_b})
    if authorize(*grant) is not True:
        raise PermissionError("Weight release denied")
    return LinearTrainingResult(
        weights,
        hashlib.sha256(weights).hexdigest(),
        step,
        best_step,
        initial,
        best,
        step < steps,
    )
