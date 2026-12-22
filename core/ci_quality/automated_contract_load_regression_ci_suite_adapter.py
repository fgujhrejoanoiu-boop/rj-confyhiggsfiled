"""R17-F15 Automated Contract, Load & Regression CI Suite adapter and offline gates."""

from __future__ import annotations

import math
import statistics
from copy import deepcopy
from typing import Any, Callable

from core.ci_quality.automated_contract_load_regression_ci_suite_schema import (
    CIQualityCreateRequest,
    IDORProbeCase,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

IDOR_SAFE_STATUS_CODES = frozenset({401, 403, 404})
COVERAGE_GATE_MIN_PERCENT = 85.0


def detect_schema_drift(
    baseline: dict[str, str], candidate: dict[str, str]
) -> dict[str, Any]:
    removed_fields = sorted(k for k in baseline if k not in candidate)
    type_changed_fields = sorted(
        k for k in baseline if k in candidate and baseline[k] != candidate[k]
    )
    added_fields = sorted(k for k in candidate if k not in baseline)
    has_breaking_drift = bool(removed_fields or type_changed_fields)
    return {
        "removed_fields": removed_fields,
        "type_changed_fields": type_changed_fields,
        "added_fields": added_fields,
        "has_breaking_drift": has_breaking_drift,
    }


def evaluate_idor_probes(probes: list[IDORProbeCase]) -> dict[str, Any]:
    cross_tenant_probes = 0
    idor_leaks: list[dict[str, Any]] = []
    for probe in probes:
        if probe.owner_tenant_id != probe.caller_tenant_id:
            cross_tenant_probes += 1
            if probe.observed_status_code not in IDOR_SAFE_STATUS_CODES:
                idor_leaks.append(
                    {
                        "probe_id": probe.probe_id,
                        "owner_tenant_id": probe.owner_tenant_id,
                        "caller_tenant_id": probe.caller_tenant_id,
                        "observed_status_code": probe.observed_status_code,
                        "finding": "idor_leak",
                    }
                )
    return {
        "total_probes": len(probes),
        "cross_tenant_probes": cross_tenant_probes,
        "idor_leaks": idor_leaks,
        "idor_leak_count": len(idor_leaks),
        "idor_safe": cross_tenant_probes > 0 and not idor_leaks,
    }


def compute_p95(samples: list[float]) -> float:
    if not samples:
        raise ValueError("latency samples must not be empty")
    ordered = sorted(float(value) for value in samples)
    rank = math.ceil(0.95 * len(ordered))
    idx = max(0, min(len(ordered) - 1, rank - 1))
    return ordered[idx]


class CIQualitySuiteAdapter:
    def __init__(
        self,
        *,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self._pool_fn = pool_fn
        self.circuit_breaker = circuit_breaker or TenantCircuitBreaker()

    @property
    def has_pool(self) -> bool:
        return self._pool_fn is not None

    def _evaluate_offline(self, req: CIQualityCreateRequest) -> dict[str, Any]:
        schema_drift = detect_schema_drift(
            req.baseline_schema_fields, req.candidate_schema_fields
        )
        idor_report = evaluate_idor_probes(req.idor_probes)
        p95_ms = compute_p95(req.latency_samples_ms)
        mean_ms = (
            round(
                statistics.fmean(
                    v / max(req.latency_samples_ms) for v in req.latency_samples_ms
                )
                * max(req.latency_samples_ms),
                4,
            )
            if max(req.latency_samples_ms)
            else 0.0
        )
        p95_within_budget = p95_ms <= req.p95_budget_ms
        coverage_gate_passed = req.coverage_percent >= COVERAGE_GATE_MIN_PERCENT

        gate_passed = (
            not schema_drift["has_breaking_drift"]
            and idor_report["idor_safe"]
            and p95_within_budget
            and coverage_gate_passed
        )
        gate_decision = "passed" if gate_passed else "failed"

        snapshot_digest = sha256_hex(
            canonical_json(
                {
                    "request_digest": sha256_hex(canonical_json(req.model_dump())),
                    "pipeline_name": req.pipeline_name,
                    "commit_sha": req.commit_sha,
                    "schema_drift": schema_drift,
                    "idor_report": idor_report,
                    "p95_ms": p95_ms,
                    "p95_budget_ms": req.p95_budget_ms,
                    "coverage_percent": req.coverage_percent,
                    "gate_decision": gate_decision,
                }
            )
        )
        return {
            "pipeline_name": req.pipeline_name,
            "commit_sha": req.commit_sha,
            "schema_drift": schema_drift,
            "idor_report": idor_report,
            "idor_leak_count": idor_report["idor_leak_count"],
            "p95_ms": p95_ms,
            "mean_ms": mean_ms,
            "p95_budget_ms": req.p95_budget_ms,
            "p95_within_budget": p95_within_budget,
            "coverage_percent": req.coverage_percent,
            "coverage_gate_min_percent": COVERAGE_GATE_MIN_PERCENT,
            "coverage_gate_passed": coverage_gate_passed,
            "gate_decision": gate_decision,
            "snapshot_digest": snapshot_digest,
            "execution_mode": "deterministic_offline_ci_gate",
            "ci_execution_verified": False,
            "measurement_source": "submitted_unverified",
        }

    def evaluate_quality_snapshot(
        self, *, tenant_id: str, req: CIQualityCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        baseline = self._evaluate_offline(req)
        pool_fn = self._pool_fn
        if pool_fn is None:
            return baseline, False, None

        def _primary() -> dict[str, Any]:
            extra = pool_fn({"tenant_id": tenant_id, **deepcopy(baseline)})
            if extra != {"snapshot_digest": baseline["snapshot_digest"]}:
                raise RuntimeError(
                    "CI runner returned an invalid snapshot acknowledgement."
                )
            return {**baseline, "execution_mode": "ci_quality_runner_acknowledged"}

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id,
            primary_fn=_primary,
            fallback_fn=lambda: baseline,
            max_retries=1,
        )
