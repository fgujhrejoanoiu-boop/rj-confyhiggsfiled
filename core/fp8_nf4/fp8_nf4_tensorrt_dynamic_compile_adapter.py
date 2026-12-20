"""Adapter for R17-F03 (FP8/NF4 & TensorRT Dynamic Compile) with per-tenant circuit breaking."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

_PRECISION_PROFILES: dict[str, dict[str, Any]] = {
    "fp8_e4m3fn": {
        "bits": 8,
        "quant_scheme": "e4m3fn_per_tensor",
        "compression_ratio": 2.0,
    },
    "fp8_e5m2": {"bits": 8, "quant_scheme": "e5m2_grad_safe", "compression_ratio": 2.0},
    "nf4": {
        "bits": 4,
        "quant_scheme": "normalfloat4_double_quant",
        "compression_ratio": 4.0,
    },
    "fp16": {"bits": 16, "quant_scheme": "ieee754_half", "compression_ratio": 1.0},
}

_ENGINE_PROFILES: dict[str, dict[str, Any]] = {
    "tensorrt": {"runtime": "tensorrt_dynamic_shape", "graph_capture": "cuda_graph"},
    "torch_compile": {"runtime": "inductor_triton", "graph_capture": "fx_aot"},
    "onnx_ort": {"runtime": "onnxruntime_ep", "graph_capture": "ort_graph_opt"},
}


def merge_vector_clocks(
    clock_a: dict[str, int], clock_b: dict[str, int]
) -> dict[str, int]:
    """Deterministically merge two vector clocks using element-wise maximum."""
    merged: dict[str, int] = {}
    for node_id in sorted(set(clock_a.keys()) | set(clock_b.keys())):
        merged[node_id] = max(
            int(clock_a.get(node_id, 0)), int(clock_b.get(node_id, 0))
        )
    return merged


def _op_sort_key(op: dict[str, Any]) -> tuple[int, str, str, str]:
    lamport_raw = op.get("lamport_ts", op.get("ts", 0))
    lamport_ts = int(lamport_raw) if isinstance(lamport_raw, (int, float)) else 0
    node_id = str(op.get("node_id", op.get("replica_id", op.get("actor", ""))))
    op_id = str(op.get("op_id", op.get("id", "")))
    return (lamport_ts, node_id, op_id, canonical_json(op))


def reconcile_deltas(
    base_clock: dict[str, int],
    incoming_clock: dict[str, int],
    existing_ops: list[dict[str, Any]],
    incoming_ops: list[dict[str, Any]],
) -> tuple[dict[str, int], list[dict[str, Any]]]:
    """Perform conflict-free delta reconciliation ordered by Lamport/vector clocks."""
    merged_clock = merge_vector_clocks(base_clock, incoming_clock)
    seen_hashes: set[str] = set()
    combined_ops: list[dict[str, Any]] = []

    for op in [*existing_ops, *incoming_ops]:
        op_clock = op.get("vector_clock")
        if isinstance(op_clock, dict):
            normalized = {
                str(k): int(v)
                for k, v in op_clock.items()
                if isinstance(v, int) and v >= 0
            }
            merged_clock = merge_vector_clocks(merged_clock, normalized)
        op_digest = sha256_hex(canonical_json(op))
        if op_digest not in seen_hashes:
            seen_hashes.add(op_digest)
            combined_ops.append(op)

    combined_ops.sort(key=_op_sort_key)
    return merged_clock, combined_ops


def compact_snapshot(
    *,
    model_id: str,
    precision: str,
    engine_target: str,
    max_batch_size: int,
    vector_clock: dict[str, int],
    reconciled_ops: list[dict[str, Any]],
) -> dict[str, Any]:
    """Deterministically compact reconciled delta ops into a SHA-256 snapshot and compile plan."""
    compacted_state: dict[str, Any] = {}
    tombstones: set[str] = set()

    for idx, op in enumerate(reconciled_ops):
        key = str(
            op.get("key")
            or op.get("layer")
            or op.get("target")
            or op.get("op_id")
            or f"op_{idx}"
        )
        action = str(op.get("op", op.get("action", "set"))).lower()
        if action == "delete" or op.get("tombstone") is True:
            compacted_state.pop(key, None)
            tombstones.add(key)
        else:
            tombstones.discard(key)
            compacted_state[key] = op.get("value", op)

    sorted_state = {k: compacted_state[k] for k in sorted(compacted_state.keys())}
    sorted_tombstones = sorted(tombstones)
    lamport_watermark = max(vector_clock.values(), default=0)

    snapshot_material = {
        "vector_clock": vector_clock,
        "lamport_watermark": lamport_watermark,
        "state": sorted_state,
        "tombstones": sorted_tombstones,
    }
    compacted_snapshot_digest = sha256_hex(canonical_json(snapshot_material))

    precision_meta = _PRECISION_PROFILES.get(precision, _PRECISION_PROFILES["fp16"])
    engine_meta = _ENGINE_PROFILES.get(engine_target, _ENGINE_PROFILES["tensorrt"])
    kernel_profile = {
        "precision": precision,
        "engine_target": engine_target,
        "max_batch_size": max_batch_size,
        "bits": precision_meta["bits"],
        "quant_scheme": precision_meta["quant_scheme"],
        "compression_ratio": precision_meta["compression_ratio"],
        "runtime": engine_meta["runtime"],
        "graph_capture": engine_meta["graph_capture"],
    }

    plan_material = {
        "model_id": model_id,
        "kernel_profile": kernel_profile,
        "vector_clock": vector_clock,
        "compacted_snapshot_digest": compacted_snapshot_digest,
    }
    plan_digest = sha256_hex(canonical_json(plan_material))

    return {
        "vector_clock": vector_clock,
        "lamport_watermark": lamport_watermark,
        "reconciled_ops": reconciled_ops,
        "compacted_state": sorted_state,
        "tombstones": sorted_tombstones,
        "compacted_op_count": len(reconciled_ops),
        "kernel_profile": kernel_profile,
        "compacted_snapshot_digest": compacted_snapshot_digest,
        "plan_digest": plan_digest,
    }


class FP8DynamicCompileAdapter:
    """Per-tenant resilient compile adapter with primary pool hook and deterministic offline fallback."""

    def __init__(
        self,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self.pool_fn = pool_fn
        self.breaker = breaker or TenantCircuitBreaker()

    def breaker_state(self, tenant_id: str) -> str:
        """Return the current circuit breaker state for a tenant."""
        return self.breaker.state(tenant_id)

    def compile_and_reconcile(
        self,
        *,
        tenant_id: str,
        model_id: str,
        precision: str,
        engine_target: str,
        max_batch_size: int,
        base_clock: dict[str, int],
        incoming_clock: dict[str, int],
        existing_ops: list[dict[str, Any]],
        incoming_ops: list[dict[str, Any]],
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        """Compile via primary execution pool with automatic deterministic offline fallback (<500ms)."""
        merged_clock, reconciled_ops = reconcile_deltas(
            base_clock=base_clock,
            incoming_clock=incoming_clock,
            existing_ops=existing_ops,
            incoming_ops=incoming_ops,
        )

        def _offline_compile() -> dict[str, Any]:
            result = compact_snapshot(
                model_id=model_id,
                precision=precision,
                engine_target=engine_target,
                max_batch_size=max_batch_size,
                vector_clock=merged_clock,
                reconciled_ops=reconciled_ops,
            )
            result["execution_mode"] = "deterministic_offline_fallback"
            return result

        pool_callable = self.pool_fn
        if pool_callable is None:
            local_result = compact_snapshot(
                model_id=model_id,
                precision=precision,
                engine_target=engine_target,
                max_batch_size=max_batch_size,
                vector_clock=merged_clock,
                reconciled_ops=reconciled_ops,
            )
            local_result["execution_mode"] = "deterministic_local"
            return local_result, False, None

        pool_request = {
            "tenant_id": tenant_id,
            "model_id": model_id,
            "precision": precision,
            "engine_target": engine_target,
            "max_batch_size": max_batch_size,
            "vector_clock": merged_clock,
            "delta_ops": reconciled_ops,
        }

        def _primary_compile() -> dict[str, Any]:
            pool_output = pool_callable(pool_request)
            baseline = compact_snapshot(
                model_id=model_id,
                precision=precision,
                engine_target=engine_target,
                max_batch_size=max_batch_size,
                vector_clock=merged_clock,
                reconciled_ops=reconciled_ops,
            )
            merged_output = dict(baseline)
            if isinstance(pool_output, dict):
                merged_output.update(pool_output)
            merged_output["vector_clock"] = merged_clock
            merged_output["reconciled_ops"] = reconciled_ops
            merged_output["compacted_snapshot_digest"] = baseline[
                "compacted_snapshot_digest"
            ]
            merged_output["plan_digest"] = baseline["plan_digest"]
            merged_output["execution_mode"] = "primary_pool"
            return merged_output

        return self.breaker.execute_with_fallback(
            tenant_id=tenant_id,
            primary_fn=_primary_compile,
            fallback_fn=_offline_compile,
        )
