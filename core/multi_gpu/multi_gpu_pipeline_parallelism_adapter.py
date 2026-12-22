"""Resilient execution adapter for R17-F04 Multi-GPU Pipeline Parallelism."""

from __future__ import annotations

import math
import time
from typing import Any, Callable

from core.multi_gpu.multi_gpu_pipeline_parallelism_schema import (
    MultiGPUPipelineCreateRequest,
    PipelineStageSpec,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    kahn_topological_sort,
    sha256_hex,
)

STRATEGY_CONFIDENCE_BONUS: dict[str, float] = {
    "pipeline_parallel": 0.04,
    "tensor_parallel": 0.03,
    "ring_attention": 0.03,
    "hybrid": 0.05,
}


class MultiGPUPipelineAdapter:
    """DAG-verified multi-GPU shard planner with per-tenant circuit breaker and deterministic fallback."""

    def __init__(
        self,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self.pool_fn = pool_fn
        self.circuit_breaker = circuit_breaker or TenantCircuitBreaker()

    def circuit_state(self, tenant_id: str) -> str:
        """Return the current per-tenant circuit breaker state."""
        return self.circuit_breaker.state(tenant_id)

    @staticmethod
    def _compute_vram_balance(
        stages: list[PipelineStageSpec],
        world_size: int,
    ) -> tuple[dict[str, int], float]:
        per_gpu: dict[int, int] = {idx: 0 for idx in range(world_size)}
        for stage in stages:
            per_gpu[stage.gpu_index] = (
                per_gpu.get(stage.gpu_index, 0) + stage.vram_budget_mb
            )

        active_loads = [mb for mb in per_gpu.values() if mb > 0]
        if len(active_loads) <= 1:
            score = 1.0
        else:
            mean_load = sum(active_loads) / len(active_loads)
            variance = sum((val - mean_load) ** 2 for val in active_loads) / len(
                active_loads
            )
            std_dev = math.sqrt(variance)
            score = max(0.0, min(1.0, 1.0 - (std_dev / mean_load)))

        formatted_per_gpu = {str(gpu): mb for gpu, mb in sorted(per_gpu.items())}
        return formatted_per_gpu, round(score, 4)

    @staticmethod
    def _compute_grounding_hashes(
        stages_by_id: dict[str, PipelineStageSpec],
        execution_order: list[str],
    ) -> dict[str, str]:
        hashes: dict[str, str] = {}
        for stage_id in execution_order:
            stage = stages_by_id[stage_id]
            span_payload = {
                "stage_id": stage.stage_id,
                "gpu_index": stage.gpu_index,
                "vram_budget_mb": stage.vram_budget_mb,
                "layer_range": [stage.layer_range[0], stage.layer_range[1]],
            }
            hashes[stage_id] = sha256_hex(canonical_json(span_payload))
        return hashes

    @staticmethod
    def _compute_shard_plan_digest(
        *,
        schema_version: str,
        pipeline_name: str,
        world_size: int,
        strategy: str,
        execution_order: list[str],
        dag_depth: int,
        edges: list[tuple[str, str]],
        source_span_grounding_hashes: dict[str, str],
    ) -> str:
        digest_input = {
            "shard_plan_digest_version": 2,
            "edges": sorted(edges),
            "schema_version": schema_version,
            "pipeline_name": pipeline_name,
            "world_size": world_size,
            "strategy": strategy,
            "execution_order": execution_order,
            "dag_depth": dag_depth,
            "source_span_grounding_hashes": source_span_grounding_hashes,
        }
        return sha256_hex(canonical_json(digest_input))

    @staticmethod
    def _compute_calibrated_confidence(
        *,
        vram_balance_score: float,
        used_gpu_count: int,
        world_size: int,
        strategy: str,
        dag_depth: int,
        stage_count: int,
    ) -> float:
        gpu_utilization = min(1.0, used_gpu_count / max(1, world_size))
        depth_efficiency = min(1.0, dag_depth / max(1, stage_count))
        strategy_bonus = STRATEGY_CONFIDENCE_BONUS.get(strategy, 0.02)
        raw_score = (
            0.68
            + (0.16 * vram_balance_score)
            + (0.08 * gpu_utilization)
            + (0.03 * depth_efficiency)
        )
        raw_score += strategy_bonus
        return round(max(0.5, min(0.99, raw_score)), 4)

    def _build_deterministic_plan(
        self,
        *,
        request: MultiGPUPipelineCreateRequest,
        execution_order: list[str],
        dag_depth: int,
        execution_mode: str,
    ) -> dict[str, Any]:
        started = time.perf_counter()
        stages_by_id = {stage.stage_id: stage for stage in request.stages}
        per_gpu_vram_mb, vram_balance_score = self._compute_vram_balance(
            request.stages,
            request.world_size,
        )
        grounding_hashes = self._compute_grounding_hashes(stages_by_id, execution_order)
        shard_plan_digest = self._compute_shard_plan_digest(
            schema_version=request.schema_version,
            pipeline_name=request.pipeline_name,
            world_size=request.world_size,
            strategy=request.strategy,
            execution_order=execution_order,
            dag_depth=dag_depth,
            edges=request.edges,
            source_span_grounding_hashes=grounding_hashes,
        )
        used_gpu_count = sum(1 for mb in per_gpu_vram_mb.values() if mb > 0)
        confidence_score = self._compute_calibrated_confidence(
            vram_balance_score=vram_balance_score,
            used_gpu_count=used_gpu_count,
            world_size=request.world_size,
            strategy=request.strategy,
            dag_depth=dag_depth,
            stage_count=len(request.stages),
        )
        elapsed_ms = (time.perf_counter() - started) * 1000.0
        return {
            "execution_mode": execution_mode,
            "execution_order": execution_order,
            "dag_depth": dag_depth,
            "world_size": request.world_size,
            "strategy": request.strategy,
            "per_gpu_vram_mb": per_gpu_vram_mb,
            "vram_balance_score": vram_balance_score,
            "confidence_score": confidence_score,
            "source_span_grounding_hashes": grounding_hashes,
            "shard_plan_digest": shard_plan_digest,
            "shard_plan_digest_version": 2,
            "latency_ms": round(elapsed_ms, 3),
        }

    def plan_pipeline(
        self,
        *,
        tenant_id: str,
        request: MultiGPUPipelineCreateRequest,
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        """Compile pipeline DAG via Kahn sort and execute shard planning with circuit-breaker fallback."""
        stage_ids = [stage.stage_id for stage in request.stages]
        execution_order, dag_depth = kahn_topological_sort(stage_ids, request.edges)

        def fallback_fn() -> dict[str, Any]:
            return self._build_deterministic_plan(
                request=request,
                execution_order=execution_order,
                dag_depth=dag_depth,
                execution_mode="deterministic_offline_fallback",
            )

        if self.pool_fn is None:

            def primary_fn() -> dict[str, Any]:
                return self._build_deterministic_plan(
                    request=request,
                    execution_order=execution_order,
                    dag_depth=dag_depth,
                    execution_mode="deterministic_local",
                )
        else:
            pool_fn = self.pool_fn

            def primary_fn() -> dict[str, Any]:
                started = time.perf_counter()
                baseline = self._build_deterministic_plan(
                    request=request,
                    execution_order=execution_order,
                    dag_depth=dag_depth,
                    execution_mode="pool_primary",
                )
                pool_input = {
                    "tenant_id": tenant_id,
                    "request": request.model_dump(mode="json"),
                    "execution_order": execution_order.copy(),
                    "dag_depth": dag_depth,
                    "shard_plan_digest": baseline["shard_plan_digest"],
                }
                pool_result = pool_fn(pool_input)
                if not isinstance(pool_result, dict) or any(
                    key in pool_result and pool_result[key] != value
                    for key, value in baseline.items()
                    if key not in ("execution_mode", "latency_ms")
                ):
                    raise RuntimeError(
                        "Execution pool returned an inconsistent shard plan."
                    )
                merged = {**pool_result, **baseline}
                merged["latency_ms"] = round(
                    (time.perf_counter() - started) * 1000.0, 3
                )
                return merged

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id,
            primary_fn=primary_fn,
            fallback_fn=fallback_fn,
        )

    def verify_plan_digest(self, payload: dict[str, Any]) -> bool:
        """Recompute and verify the SHA-256 shard_plan_digest stored in a resource payload."""
        if payload.get("shard_plan_digest_version") != 2:
            return False
        try:
            request = MultiGPUPipelineCreateRequest.model_validate(
                {
                    key: payload[key]
                    for key in MultiGPUPipelineCreateRequest.model_fields
                    if key in payload
                }
            )
            order, depth = kahn_topological_sort(
                [stage.stage_id for stage in request.stages], request.edges
            )
            baseline = self._build_deterministic_plan(
                request=request,
                execution_order=order,
                dag_depth=depth,
                execution_mode="verification",
            )
            fields = (
                "execution_order",
                "dag_depth",
                "world_size",
                "strategy",
                "per_gpu_vram_mb",
                "vram_balance_score",
                "confidence_score",
                "source_span_grounding_hashes",
                "shard_plan_digest",
                "shard_plan_digest_version",
            )
            plan = payload["plan"]
            return all(
                payload.get(key) == baseline[key] == plan.get(key) for key in fields
            )
        except (KeyError, TypeError, ValueError, AttributeError):
            return False
