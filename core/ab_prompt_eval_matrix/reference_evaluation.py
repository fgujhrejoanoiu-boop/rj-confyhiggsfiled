"""Opt-in measured image reference fidelity for an approved A/B grid."""

from __future__ import annotations

from dataclasses import asdict, dataclass
from decimal import Decimal, InvalidOperation
import hashlib
import hmac
import io
from itertools import product
import json
from typing import Callable


@dataclass(frozen=True)
class EvalScope:
    tenant: str
    workspace: str
    actor: str
    experiment: str
    revision: int

    def __post_init__(self):
        if any(
            type(x) is not str or not 1 <= len(x) <= 128
            for x in (self.tenant, self.workspace, self.actor, self.experiment)
        ):
            raise ValueError("invalid evaluation scope")
        if type(self.revision) is not int or self.revision < 1:
            raise ValueError("invalid experiment revision")


def _json(value):
    return json.dumps(
        value, sort_keys=True, separators=(",", ":"), allow_nan=False
    ).encode()


def _axis(values, low, high):
    if type(values) is not list or not 1 <= len(values) <= 8:
        raise ValueError("invalid grid axis")
    result = []
    for value in values:
        if type(value) is not str or len(value) > 24:
            raise ValueError("use explicit decimal strings")
        try:
            parsed = Decimal(value)
        except InvalidOperation:
            raise ValueError("invalid decimal") from None
        if (
            not parsed.is_finite()
            or not low <= parsed <= high
            or parsed.as_tuple().exponent < -6
        ):
            raise ValueError("out-of-range decimal")
        canonical = "0" if parsed == 0 else format(parsed.normalize(), "f")
        result.append(canonical)
    if len(set(result)) != len(result):
        raise ValueError("duplicate grid axis")
    return result


def grid_cells(cfg: list[str], steps: list[int], lora: list[str]):
    cfg = _axis(cfg, Decimal(0), Decimal(100))
    lora = _axis(lora, Decimal(-4), Decimal(4))
    if (
        type(steps) is not list
        or not 1 <= len(steps) <= 8
        or any(type(s) is not int or not 1 <= s <= 200 for s in steps)
        or len(set(steps)) != len(steps)
    ):
        raise ValueError("invalid steps")
    cells = []
    for c, s, l in product(cfg, steps, lora):
        parameters = {"cfg": c, "steps": s, "lora_weight": l}
        cells.append(
            {"id": hashlib.sha256(_json(parameters)).hexdigest(), **parameters}
        )
    if len(cells) > 64:
        raise ValueError("local evaluation cell budget exceeded")
    return cells


def evaluate_reference(
    scope: EvalScope,
    *,
    cfg: list[str],
    steps: list[int],
    lora: list[str],
    reference_png: bytes,
    candidates: dict[str, bytes],
    cost_per_cell_micro_usd: int,
    budget_micro_usd: int,
    policy: Callable,
    receipt_key: bytes,
):
    """Measured RGB pixel fidelity only. No model runs, scoring provider or charge.

    Operator policy binds the exact approved scope, parameters, artifact digests,
    trusted price estimate and budget before and after local CPU evaluation.
    """
    if type(receipt_key) is not bytes or len(receipt_key) < 32:
        raise ValueError("weak evaluation receipt key")
    if (
        type(cost_per_cell_micro_usd) is not int
        or not 1 <= cost_per_cell_micro_usd <= 5_000_000
        or type(budget_micro_usd) is not int
        or not 1 <= budget_micro_usd <= 500_000_000
    ):
        raise ValueError("invalid micro-USD cost budget")
    cells = grid_cells(cfg, steps, lora)
    estimated = len(cells) * cost_per_cell_micro_usd
    if estimated > budget_micro_usd:
        raise ValueError("exact grid budget exceeded")
    if type(candidates) is not dict or set(candidates) != {
        cell["id"] for cell in cells
    }:
        raise ValueError("missing or extra approved cell")
    assets = dict(candidates)
    for image in [reference_png, *assets.values()]:
        if type(image) is not bytes or not 1 <= len(image) <= 4 * 1024**2:
            raise ValueError("invalid candidate artifact")
    if len(reference_png) + sum(map(len, assets.values())) > 32 * 1024**2:
        raise ValueError("compressed image budget exceeded")
    manifest = {
        "scope": asdict(scope),
        "cells": cells,
        "reference_sha256": hashlib.sha256(reference_png).hexdigest(),
        "candidate_sha256": {
            key: hashlib.sha256(value).hexdigest() for key, value in assets.items()
        },
        "metric": "rgb_reference_squared_error_v1",
        "cost_per_cell_micro_usd": cost_per_cell_micro_usd,
        "budget_micro_usd": budget_micro_usd,
    }
    digest = hashlib.sha256(_json(manifest)).hexdigest()
    if policy(scope, digest) is not True:
        raise PermissionError("evaluation policy denied")
    import numpy as np
    from PIL import Image

    def decode(data):
        with Image.open(io.BytesIO(data)) as image:
            if (
                image.format != "PNG"
                or image.mode != "RGB"
                or getattr(image, "n_frames", 1) != 1
                or not 1 <= image.width <= 1024
                or not 1 <= image.height <= 1024
            ):
                raise ValueError("expected bounded opaque RGB PNG")
            # No implicit resize or color conversion, compare identical code-value layout.
            return np.array(image, dtype=np.int32)

    reference = decode(reference_png)
    if reference.size * len(cells) > 64 * 1024**2:
        raise ValueError("decoded evaluation budget exceeded")
    ranked = []
    for cell in cells:
        candidate = decode(assets[cell["id"]])
        if candidate.shape != reference.shape:
            raise ValueError("candidate/reference shape mismatch")
        diff = candidate - reference
        squared_error = int(np.sum(diff * diff, dtype=np.int64))
        ranked.append(
            {
                **cell,
                "candidate_sha256": manifest["candidate_sha256"][cell["id"]],
                "squared_error": squared_error,
                "sample_count": int(reference.size),
            }
        )
    ranked.sort(key=lambda item: (item["squared_error"], item["id"]))
    if policy(scope, digest) is not True:
        raise PermissionError("evaluation policy denied")
    receipt = {
        "scope": asdict(scope),
        "manifest_sha256": digest,
        "metric": manifest["metric"],
        "reference_sha256": manifest["reference_sha256"],
        "ranking": ranked,
        "estimated_grid_micro_usd": estimated,
        "budget_micro_usd": budget_micro_usd,
        "actual_charge": False,
        "aesthetic_score": False,
        "execution_authorized": False,
    }
    receipt["hmac_sha256"] = hmac.new(
        receipt_key, _json(receipt), hashlib.sha256
    ).hexdigest()
    return receipt
