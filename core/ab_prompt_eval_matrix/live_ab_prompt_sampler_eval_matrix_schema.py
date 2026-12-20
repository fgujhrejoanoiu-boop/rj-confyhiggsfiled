"""Pydantic schemas for R17-F67 Live A/B Prompt & Sampler Eval Matrix."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

EVENT_TYPE_F67 = "com.atelier.r17.live_ab_prompt_sampler_eval_matrix.v1"


class AbPromptEvalMatrixCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    experiment_name: str = Field(min_length=3, max_length=128)
    base_prompt: str = Field(min_length=3, max_length=1000)
    cfg_values: list[float] = Field(min_length=1, max_length=8)
    step_values: list[int] = Field(min_length=1, max_length=8)
    lora_weights: list[float] = Field(
        default_factory=lambda: [0.8], min_length=1, max_length=8
    )
    cost_per_cell_usd: float = Field(default=0.004, gt=0.0, le=5.0)
    max_cost_usd: float = Field(default=1.0, gt=0.0, le=500.0)
    metadata: dict[str, str] = Field(default_factory=dict)

    @model_validator(mode="after")
    def _validate_grid_cost_cap(self) -> AbPromptEvalMatrixCreateRequest:
        total_cells = (
            len(self.cfg_values) * len(self.step_values) * len(self.lora_weights)
        )
        estimated_grid_cost_usd = round(total_cells * self.cost_per_cell_usd, 4)
        if estimated_grid_cost_usd > self.max_cost_usd:
            raise ValueError("Grid cost preview exceeds max_cost_usd cap")
        return self


class AbPromptEvalMatrixPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: Literal["evaluated", "promoted", "degraded", "archived"] | None = None
    metadata: dict[str, str] | None = None
