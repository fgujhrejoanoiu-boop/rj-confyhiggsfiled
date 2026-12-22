"""Pydantic schemas for R17-F67 Live A/B Prompt & Sampler Eval Matrix."""

from __future__ import annotations

from decimal import Decimal
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

EVENT_TYPE_F67 = "com.atelier.r17.live_ab_prompt_sampler_eval_matrix.v1"


class AbPromptEvalMatrixCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    experiment_name: str = Field(min_length=3, max_length=128)
    base_prompt: str = Field(min_length=3, max_length=1000)
    cfg_values: list[Annotated[float, Field(ge=0, le=100, allow_inf_nan=False)]] = (
        Field(min_length=1, max_length=8)
    )
    step_values: list[Annotated[int, Field(strict=True, ge=1, le=200)]] = Field(
        min_length=1, max_length=8
    )
    lora_weights: list[Annotated[float, Field(ge=-4, le=4, allow_inf_nan=False)]] = (
        Field(default_factory=lambda: [0.8], min_length=1, max_length=8)
    )
    cost_per_cell_usd: Decimal = Field(
        default=Decimal("0.004"), gt=0, le=5, decimal_places=6
    )
    max_cost_usd: Decimal = Field(default=Decimal("1"), gt=0, le=500, decimal_places=6)
    metadata: dict[str, str] = Field(default_factory=dict)

    @model_validator(mode="after")
    def _validate_grid_cost_cap(self) -> AbPromptEvalMatrixCreateRequest:
        total_cells = (
            len(self.cfg_values) * len(self.step_values) * len(self.lora_weights)
        )
        for axis in (self.cfg_values, self.step_values, self.lora_weights):
            if len(set(axis)) != len(axis):
                raise ValueError("Each grid axis must contain unique values.")
        estimated_grid_cost_usd = total_cells * self.cost_per_cell_usd
        if estimated_grid_cost_usd > self.max_cost_usd:
            raise ValueError("Grid cost preview exceeds max_cost_usd cap")
        return self


class AbPromptEvalMatrixPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["archived"] | None = None
    metadata: dict[str, str] | None = None
