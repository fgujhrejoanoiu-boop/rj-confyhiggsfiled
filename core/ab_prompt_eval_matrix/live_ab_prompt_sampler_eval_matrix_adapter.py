"""Domain adapter for R17-F67 Live A/B Prompt & Sampler Eval Matrix."""

from __future__ import annotations

from collections.abc import Callable
from itertools import product
from typing import Any

from core.ab_prompt_eval_matrix.live_ab_prompt_sampler_eval_matrix_schema import (
    AbPromptEvalMatrixCreateRequest,
)


class AbPromptEvalMatrixAdapter:
    """Enumerate a budget-limited test plan; do not score or dispatch it."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        pass

    def evaluate(
        self, *, tenant_id: str, req: AbPromptEvalMatrixCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        cells = [
            {"cfg": cfg, "steps": steps, "lora_weight": lora}
            for cfg, steps, lora in product(
                req.cfg_values, req.step_values, req.lora_weights
            )
        ]
        return (
            {
                "status": "preview",
                "experiment_name": req.experiment_name,
                "total_cells": len(cells),
                "cells": cells,
                "estimated_grid_cost_usd": format(
                    (len(cells) * req.cost_per_cell_usd).normalize(), "f"
                ),
            },
            False,
            None,
        )
