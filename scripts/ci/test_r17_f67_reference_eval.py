"""Optional Pillow/NumPy measured reference-fidelity evaluation."""

import hashlib
import hmac
import io
import json

from PIL import Image
import pytest

from core.ab_prompt_eval_matrix.reference_evaluation import (
    EvalScope,
    evaluate_reference,
    grid_cells,
)

SCOPE = EvalScope("tenant", "workspace", "actor", "experiment", 1)
KEY = b"k" * 32


def png(color, size=(16, 16)):
    b = io.BytesIO()
    Image.new("RGB", size, color).save(b, format="PNG")
    return b.getvalue()


def fixture():
    cells = grid_cells(["5", "7"], [20], ["0", "1"])
    reference = png((10, 20, 30))
    colors = [(10, 20, 30), (11, 20, 30), (20, 20, 30), (10, 22, 30)]
    candidates = {cell["id"]: png(c) for cell, c in zip(cells, colors, strict=True)}
    return cells, dict(
        cfg=["5", "7"],
        steps=[20],
        lora=["0", "1"],
        reference_png=reference,
        candidates=candidates,
        cost_per_cell_micro_usd=1001,
        budget_micro_usd=4004,
        policy=lambda s, d: s == SCOPE and len(d) == 64,
        receipt_key=KEY,
    )


def test_actual_measured_pixel_ranking():
    cells, args = fixture()
    result = evaluate_reference(SCOPE, **args)
    assert [v["id"] for v in result["ranking"]] == [
        cells[i]["id"] for i in (0, 1, 3, 2)
    ]
    assert [v["squared_error"] for v in result["ranking"]] == [0, 256, 1024, 25600]
    assert all(v["sample_count"] == 768 for v in result["ranking"])
    assert (
        result["estimated_grid_micro_usd"] == 4004
        and not result["actual_charge"]
        and not result["aesthetic_score"]
    )
    signature = result.pop("hmac_sha256")
    assert hmac.compare_digest(
        signature,
        hmac.new(
            KEY,
            json.dumps(result, sort_keys=True, separators=(",", ":")).encode(),
            hashlib.sha256,
        ).hexdigest(),
    )


def test_budget_approval_and_shape_fail_closed():
    cells, args = fixture()
    with pytest.raises(ValueError):
        evaluate_reference(SCOPE, **(args | {"budget_micro_usd": 4003}))
    with pytest.raises(ValueError):
        evaluate_reference(SCOPE, **(args | {"cfg": ["5", "5.0"]}))
    with pytest.raises(ValueError):
        evaluate_reference(SCOPE, **(args | {"candidates": {}}))
    approved = evaluate_reference(SCOPE, **args)["manifest_sha256"]
    changed = dict(args["candidates"])
    changed[cells[0]["id"]] = png((10, 20, 31))
    with pytest.raises(PermissionError):
        evaluate_reference(
            SCOPE,
            **(args | {"candidates": changed, "policy": lambda _, d: d == approved}),
        )
    changed[cells[0]["id"]] = png((10, 20, 30), (32, 16))
    with pytest.raises(ValueError):
        evaluate_reference(SCOPE, **(args | {"candidates": changed}))
    checks = iter([True, False])
    with pytest.raises(PermissionError):
        evaluate_reference(SCOPE, **(args | {"policy": lambda *_: next(checks)}))
