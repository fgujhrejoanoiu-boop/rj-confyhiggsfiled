"""Pydantic v2 schemas for R17-F64 Automated Storyboard-to-Animatic DAG."""

from __future__ import annotations

from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

CameraMotion = Literal["static", "dolly_in", "pan_left", "orbit"]
PanelModel = Literal["flux1_schnell", "flux2_klein_4b"]
I2VModel = Literal["wan2_2_5b", "wan2_2_27b"]
AnimaticStatus = Literal["archived"]


class ShotDurationItem(BaseModel):
    model_config = ConfigDict(extra="forbid")

    shot_id: str = Field(min_length=2, max_length=64)
    duration_sec: float = Field(ge=0.5, le=30.0)
    camera_motion: CameraMotion = "static"

    @field_validator("duration_sec")
    @classmethod
    def _whole_milliseconds(cls, value: float) -> float:
        milliseconds = Decimal(str(value)) * 1000
        if milliseconds != milliseconds.to_integral_value():
            raise ValueError("Shot durations must be whole milliseconds.")
        return value


class StoryboardAnimaticDagCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    project_id: str = Field(min_length=3, max_length=128)
    script_text: str = Field(min_length=10, max_length=8000)
    nda_lock_enabled: bool = True
    shots: list[ShotDurationItem] = Field(min_length=1, max_length=48)
    panel_model: PanelModel = "flux1_schnell"
    i2v_model: I2VModel = "wan2_2_5b"
    metadata: dict[str, str] = Field(default_factory=dict)

    @model_validator(mode="after")
    def _validate_nda_and_unique_shots(self) -> StoryboardAnimaticDagCreateRequest:
        if not self.nda_lock_enabled:
            raise ValueError(
                "R22 script NDA lock is mandatory for storyboard animatic DAGs"
            )
        shot_ids = [shot.shot_id for shot in self.shots]
        if len(shot_ids) != len(set(shot_ids)):
            raise ValueError("shots must have unique shot_id values")
        return self


class StoryboardAnimaticDagPatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    expected_version: int = Field(ge=1)
    status: AnimaticStatus | None = None
    shots: list[ShotDurationItem] | None = Field(
        default=None, min_length=1, max_length=48
    )
    metadata: dict[str, str] | None = None

    @field_validator("shots")
    @classmethod
    def _validate_unique_shots(
        cls, value: list[ShotDurationItem] | None
    ) -> list[ShotDurationItem] | None:
        if value is not None:
            shot_ids = [shot.shot_id for shot in value]
            if len(shot_ids) != len(set(shot_ids)):
                raise ValueError("shots must have unique shot_id values")
        return value
