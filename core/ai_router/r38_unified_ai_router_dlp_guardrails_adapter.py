"""DLP scanner, Pareto router, and circuit-broken adapter for R17-F10."""

from __future__ import annotations

import re
import time
from dataclasses import dataclass
from copy import deepcopy
from typing import Any, Callable

from core.ai_router.r38_unified_ai_router_dlp_guardrails_schema import (
    AIRouterCreateRequest,
    RouterCandidateModel,
)
from core.r17_platform.resilience import TenantCircuitBreaker, sha256_hex

_DLP_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("api_key_openai", re.compile(r"\bsk-[A-Za-z0-9_-]{8,}\b")),
    ("api_key_aws", re.compile(r"\bAKIA[0-9A-Za-z]{8,32}\b")),
    ("api_key_github", re.compile(r"\bghp_[A-Za-z0-9]{8,}\b")),
    ("email", re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")),
    ("credit_card", re.compile(r"(?<!\d)\d(?:[- ]?\d){12,18}(?!\d)")),
    ("ssn", re.compile(r"\b\d{3}-\d{2}-\d{4}\b")),
)


@dataclass(frozen=True)
class DLPScanResult:
    """Outcome of regex DLP scanning without retaining raw secret values."""

    findings: list[dict[str, Any]]
    redacted_text: str
    sanitized_prompt: str
    blocked: bool
    prompt_sha256: str


def scan_prompt_dlp(prompt_text: str, dlp_mode: str) -> DLPScanResult:
    """Scan prompt text for secrets/PII and redact using SHA-256 fingerprint prefixes."""
    findings: list[dict[str, Any]] = []
    redacted_text = prompt_text

    for rule_name, pattern in _DLP_PATTERNS:

        def _replace(match: re.Match[str], _rule: str = rule_name) -> str:
            findings.append({"rule": _rule, "length": len(match.group(0))})
            return f"[REDACTED:{_rule}]"

        redacted_text = pattern.sub(_replace, redacted_text)

    has_findings = len(findings) > 0
    blocked = dlp_mode in {"block", "audit_only"} and has_findings
    sanitized_prompt = redacted_text

    return DLPScanResult(
        findings=findings,
        redacted_text=redacted_text,
        sanitized_prompt=sanitized_prompt,
        blocked=blocked,
        prompt_sha256=sha256_hex(prompt_text),
    )


def _dominates(a: RouterCandidateModel, b: RouterCandidateModel) -> bool:
    """Return True if candidate a Pareto-dominates candidate b."""
    no_worse = (
        a.cost_per_1k_tokens_usd <= b.cost_per_1k_tokens_usd
        and a.latency_p95_ms <= b.latency_p95_ms
        and a.quality_score >= b.quality_score
    )
    strictly_better = (
        a.cost_per_1k_tokens_usd < b.cost_per_1k_tokens_usd
        or a.latency_p95_ms < b.latency_p95_ms
        or a.quality_score > b.quality_score
    )
    return no_worse and strictly_better


def compute_pareto_frontier(
    candidates: list[RouterCandidateModel],
) -> list[RouterCandidateModel]:
    """Compute non-dominated candidates across cost, latency, and quality."""
    frontier: list[RouterCandidateModel] = []
    for idx, cand in enumerate(candidates):
        dominated = any(
            idx != other_idx and _dominates(other, cand)
            for other_idx, other in enumerate(candidates)
        )
        if not dominated:
            frontier.append(cand)
    return frontier


def select_pareto_candidate(
    candidates: list[RouterCandidateModel],
    priority: str,
    max_cost_per_1k_usd: float | None = None,
) -> tuple[RouterCandidateModel, list[RouterCandidateModel]]:
    """Select optimal model from Pareto frontier under budget and priority constraints."""
    eligible = [
        c
        for c in candidates
        if max_cost_per_1k_usd is None
        or c.cost_per_1k_tokens_usd <= max_cost_per_1k_usd
    ]
    if not eligible:
        raise ValueError(
            "No candidate satisfies the max_cost_per_1k_usd budget constraint."
        )

    frontier = compute_pareto_frontier(eligible)
    if priority == "cost":
        selected = min(
            frontier,
            key=lambda c: (
                c.cost_per_1k_tokens_usd,
                c.latency_p95_ms,
                -c.quality_score,
                c.model_id,
            ),
        )
    elif priority == "latency":
        selected = min(
            frontier,
            key=lambda c: (
                c.latency_p95_ms,
                c.cost_per_1k_tokens_usd,
                -c.quality_score,
                c.model_id,
            ),
        )
    elif priority == "quality":
        selected = min(
            frontier,
            key=lambda c: (
                -c.quality_score,
                c.cost_per_1k_tokens_usd,
                c.latency_p95_ms,
                c.model_id,
            ),
        )
    else:
        costs = [c.cost_per_1k_tokens_usd for c in frontier]
        latencies = [c.latency_p95_ms for c in frontier]
        qualities = [c.quality_score for c in frontier]
        min_cost, max_cost = min(costs), max(costs)
        min_lat, max_lat = min(latencies), max(latencies)
        min_qual, max_qual = min(qualities), max(qualities)

        def _balanced_key(
            c: RouterCandidateModel,
        ) -> tuple[float, float, int, float, str]:
            cost_score = (
                1.0
                if max_cost == min_cost
                else 1.0 - (c.cost_per_1k_tokens_usd - min_cost) / (max_cost - min_cost)
            )
            lat_score = (
                1.0
                if max_lat == min_lat
                else 1.0 - (c.latency_p95_ms - min_lat) / (max_lat - min_lat)
            )
            qual_score = (
                1.0
                if max_qual == min_qual
                else (c.quality_score - min_qual) / (max_qual - min_qual)
            )
            composite = (cost_score + lat_score + qual_score) / 3.0
            return (
                -composite,
                c.cost_per_1k_tokens_usd,
                c.latency_p95_ms,
                -c.quality_score,
                c.model_id,
            )

        selected = min(frontier, key=_balanced_key)

    return selected, frontier


class AIRouterDLPAdapter:
    """Circuit-broken AI router & DLP guardrail execution adapter."""

    def __init__(
        self,
        *,
        breaker: TenantCircuitBreaker | None = None,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        self.breaker = breaker or TenantCircuitBreaker()
        self.pool_fn = pool_fn

    def route_and_scan(
        self,
        *,
        tenant_id: str,
        request: AIRouterCreateRequest,
        invoke_pool: bool = True,
    ) -> tuple[str, dict[str, Any]]:
        """Run regex DLP scan, Pareto selection, and circuit-broken routing."""
        started = time.perf_counter()
        scan = scan_prompt_dlp(request.prompt_text, request.dlp_mode)
        if any(
            scan_prompt_dlp(c.model_id + " " + c.provider, "block").blocked
            for c in request.candidates
        ):
            raise ValueError(
                "Routing identifiers must not contain detected credentials or PII."
            )

        if scan.blocked:
            overhead_ms = round((time.perf_counter() - started) * 1000.0, 3)
            payload: dict[str, Any] = {
                "schema_version": request.schema_version,
                "dlp_mode": request.dlp_mode,
                "priority": request.priority,
                "max_cost_per_1k_usd": request.max_cost_per_1k_usd,
                "prompt_retained": False,
                "prompt_egress": False,
                "inference_execution_verified": False,
                "prompt_sha256": scan.prompt_sha256,
                "dlp_findings": scan.findings,
                "dlp_finding_count": len(scan.findings),
                "dlp_blocked": True,
                "selected_candidate": None,
                "pareto_frontier": [],
                "degraded_fallback_used": False,
                "error_envelope": None,
                "router_overhead_ms": overhead_ms,
            }
            return "blocked", payload

        selected, frontier = select_pareto_candidate(
            request.candidates,
            priority=request.priority,
            max_cost_per_1k_usd=request.max_cost_per_1k_usd,
        )

        selected_dict = selected.model_dump()
        frontier_dicts = [c.model_dump() for c in frontier]

        def _offline_fallback() -> dict[str, Any]:
            return {
                "selected_candidate": selected_dict,
                "pareto_frontier": frontier_dicts,
                "routing_source": "deterministic_pareto_offline",
            }

        pool_fn = self.pool_fn
        if pool_fn is not None and invoke_pool:
            sanitized_pool_input = {
                "tenant_id": tenant_id,
                "schema_version": request.schema_version,
                "dlp_mode": request.dlp_mode,
                "priority": request.priority,
                "prompt_egress": False,
                "selected_candidate": selected_dict,
                "pareto_frontier": frontier_dicts,
            }

            def _primary_fn() -> dict[str, Any]:
                pool_result = pool_fn(deepcopy(sanitized_pool_input))
                if not isinstance(pool_result, dict):
                    raise RuntimeError("Routing pool returned an invalid response.")
                proposed = pool_result.get("selected_candidate")
                canonical = next(
                    (
                        candidate
                        for candidate in frontier_dicts
                        if candidate == proposed
                    ),
                    None,
                )
                if canonical is None:
                    raise RuntimeError(
                        "Routing pool candidate is not on the eligible frontier."
                    )
                return {
                    "selected_candidate": canonical,
                    "pareto_frontier": frontier_dicts,
                    "routing_source": "configured_selector_callback",
                }

            decision, degraded, error_envelope = self.breaker.execute_with_fallback(
                tenant_id=tenant_id,
                primary_fn=_primary_fn,
                fallback_fn=_offline_fallback,
                max_retries=1,
            )
        else:
            decision, degraded, error_envelope = _offline_fallback(), False, None

        if error_envelope is not None:
            error_envelope = {
                **error_envelope,
                "message": "Routing selector unavailable; local fallback used.",
            }
        overhead_ms = round((time.perf_counter() - started) * 1000.0, 3)
        status = (
            "redacted"
            if request.dlp_mode == "redact" and len(scan.findings) > 0
            else "routed"
        )
        payload = {
            "schema_version": request.schema_version,
            "dlp_mode": request.dlp_mode,
            "priority": request.priority,
            "max_cost_per_1k_usd": request.max_cost_per_1k_usd,
            "prompt_retained": False,
            "prompt_egress": False,
            "inference_execution_verified": False,
            "prompt_sha256": scan.prompt_sha256,
            "dlp_findings": scan.findings,
            "dlp_finding_count": len(scan.findings),
            "dlp_blocked": False,
            "selected_candidate": decision["selected_candidate"],
            "pareto_frontier": decision["pareto_frontier"],
            "routing_source": decision["routing_source"],
            "degraded_fallback_used": degraded,
            "error_envelope": error_envelope,
            "router_overhead_ms": overhead_ms,
        }
        return status, payload
