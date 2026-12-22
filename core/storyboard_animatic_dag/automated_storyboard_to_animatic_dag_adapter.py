"""Domain adapter for R17-F64 Automated Storyboard-to-Animatic DAG."""

from __future__ import annotations

from collections.abc import Callable
from decimal import Decimal
from typing import Any

from core.r17_platform.resilience import TenantCircuitBreaker
from core.storyboard_animatic_dag.automated_storyboard_to_animatic_dag_schema import (
    ShotDurationItem,
    StoryboardAnimaticDagCreateRequest,
)


def build_timeline(shots: list[ShotDurationItem]) -> dict[str, Any]:
    cursor = 0
    timeline = []
    for shot in shots:
        duration_ms = int(Decimal(str(shot.duration_sec)) * 1000)
        timeline.append(
            {
                "shot_id": shot.shot_id,
                "camera_motion": shot.camera_motion,
                "start_ms": cursor,
                "end_ms": cursor + duration_ms,
            }
        )
        cursor += duration_ms
    return {"timeline": timeline, "duration_ms": cursor}


class StoryboardAnimaticDagAdapter:
    """Build a draft timeline without processing script text or dispatching renders."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        pass

    def evaluate(
        self, *, tenant_id: str, req: StoryboardAnimaticDagCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        return (
            {
                "status": "draft",
                "project_id": req.project_id,
                "panel_model": req.panel_model,
                "i2v_model": req.i2v_model,
                **build_timeline(req.shots),
            },
            False,
            None,
        )
