"""Resilient DAG compiler, HMAC consent sealer, and fail-closed evaluator for R17-F05."""

from __future__ import annotations

import hmac
import time
from copy import deepcopy
from typing import Any, Callable

from core.character.character_brand_consistency_nodes_schema import (
    CharacterConsistencyCreateRequest,
    ConsistencyRuleNode,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    kahn_topological_sort,
    sha256_hex,
)

PoolEvaluatorFn = Callable[[str, dict[str, Any]], dict[str, Any]]


def _validate_signing_secret(signing_secret: bytes) -> bytes:
    if not isinstance(signing_secret, bytes) or len(signing_secret) == 0:
        raise ValueError(
            "signing_secret must be non-empty bytes provided via service/env."
        )
    return signing_secret


class CharacterConsistencyAdapter:
    """Evaluates character/brand consistency DAGs with fail-closed boundaries and offline fallback."""

    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: PoolEvaluatorFn | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self._signing_secret = _validate_signing_secret(signing_secret)
        self._pool_fn = pool_fn
        self.circuit_breaker = (
            circuit_breaker if circuit_breaker is not None else TenantCircuitBreaker()
        )

    def compile_dag(
        self,
        rules: list[ConsistencyRuleNode],
        edges: list[tuple[str, str]],
    ) -> tuple[list[str], int]:
        """Compile rule nodes and edges into a deterministic topological order."""
        node_ids = [rule.node_id for rule in rules]
        return kahn_topological_sort(node_ids, edges)

    def compute_dag_digest(
        self,
        *,
        character_handle: str,
        consent_grant_id: str,
        consent_signer: str,
        asset_url: str | None,
        execution_order: list[str],
        rules_by_id: dict[str, dict[str, Any]],
        edges: list[tuple[str, str]],
    ) -> str:
        """Compute deterministic SHA-256 digest of the compiled consistency DAG."""
        ordered_rules = [rules_by_id[node_id] for node_id in execution_order]
        sorted_edges = sorted([list(edge) for edge in edges])
        material = {
            "character_handle": character_handle,
            "consent_grant_id": consent_grant_id,
            "consent_signer": consent_signer,
            "asset_url": asset_url,
            "execution_order": execution_order,
            "rules": ordered_rules,
            "edges": sorted_edges,
        }
        return sha256_hex(canonical_json(material))

    def compute_consent_seal(
        self,
        *,
        tenant_id: str,
        character_handle: str,
        consent_grant_id: str,
        consent_signer: str,
        dag_digest_sha256: str,
    ) -> str:
        """Compute cryptographic HMAC-SHA256 consent seal bound to tenant and DAG digest."""
        seal_payload = {
            "tenant_id": tenant_id,
            "character_handle": character_handle,
            "consent_grant_id": consent_grant_id,
            "consent_signer": consent_signer,
            "dag_digest_sha256": dag_digest_sha256,
        }
        return hmac_sha256_hex(self._signing_secret, canonical_json(seal_payload))

    def _evaluate_offline_deterministic(
        self,
        *,
        tenant_id: str,
        request: CharacterConsistencyCreateRequest,
        execution_order: list[str],
        dag_depth: int,
        dag_digest_sha256: str,
        consent_seal: str,
        rules_by_id: dict[str, ConsistencyRuleNode],
    ) -> dict[str, Any]:
        """Deterministic in-process fail-closed boundary evaluation (<45ms, zero network I/O)."""
        node_evaluations: list[dict[str, Any]] = []

        for node_id in execution_order:
            rule = rules_by_id[node_id]
            boundary_digest = sha256_hex(
                canonical_json(
                    {
                        "tenant_id": tenant_id,
                        "node_id": rule.node_id,
                        "rule_kind": rule.rule_kind,
                        "reference_digest_sha256": rule.reference_digest_sha256,
                        "min_similarity": rule.min_similarity,
                        "consent_grant_id": request.consent_grant_id,
                    }
                )
            )
            node_evaluations.append(
                {
                    "node_id": rule.node_id,
                    "rule_kind": rule.rule_kind,
                    "min_similarity": rule.min_similarity,
                    "observed_similarity": None,
                    "passed": False,
                    "boundary_digest_sha256": boundary_digest,
                }
            )

        return {
            "execution_order": execution_order,
            "dag_depth": dag_depth,
            "dag_digest_sha256": dag_digest_sha256,
            "consent_seal": consent_seal,
            "boundary_passed": False,
            "evaluation_mode": "deterministic_offline",
            "node_evaluations": node_evaluations,
        }

    def _validate_pool_response(
        self,
        *,
        pool_result: Any,
        execution_order: list[str],
        dag_depth: int,
        dag_digest_sha256: str,
        consent_seal: str,
        rules_by_id: dict[str, ConsistencyRuleNode],
    ) -> dict[str, Any]:
        """Fail-closed validation of external pool evaluation output."""
        if not isinstance(pool_result, dict):
            return {
                "execution_order": execution_order,
                "dag_depth": dag_depth,
                "dag_digest_sha256": dag_digest_sha256,
                "consent_seal": consent_seal,
                "boundary_passed": False,
                "evaluation_mode": "pool_fail_closed",
                "failure_reason": "Execution pool returned non-dict response.",
                "node_evaluations": [],
            }

        raw_scores = pool_result.get("similarity_scores")
        explicit_passed = pool_result.get("boundary_passed")
        node_evaluations: list[dict[str, Any]] = []
        all_passed = explicit_passed is True

        for node_id in execution_order:
            rule = rules_by_id[node_id]
            observed: float | None = None
            if isinstance(raw_scores, dict) and node_id in raw_scores:
                raw_val = raw_scores[node_id]
                if (
                    isinstance(raw_val, (int, float))
                    and not isinstance(raw_val, bool)
                    and 0.0 <= raw_val <= 1.0
                ):
                    observed = float(raw_val)

            node_passed = observed is not None and observed >= rule.min_similarity
            if not node_passed:
                all_passed = False

            node_evaluations.append(
                {
                    "node_id": rule.node_id,
                    "rule_kind": rule.rule_kind,
                    "min_similarity": rule.min_similarity,
                    "observed_similarity": observed,
                    "passed": node_passed,
                }
            )

        return {
            "execution_order": execution_order,
            "dag_depth": dag_depth,
            "dag_digest_sha256": dag_digest_sha256,
            "consent_seal": consent_seal,
            "boundary_passed": all_passed,
            "evaluation_mode": "pool_primary",
            "node_evaluations": node_evaluations,
        }

    def evaluate(
        self,
        *,
        tenant_id: str,
        request: CharacterConsistencyCreateRequest,
    ) -> dict[str, Any]:
        """Compile rule DAG, seal consent with HMAC-SHA256, and evaluate fail-closed."""
        started = time.perf_counter()
        execution_order, dag_depth = self.compile_dag(request.rules, request.edges)
        rules_by_id = {rule.node_id: rule for rule in request.rules}
        rules_dump_by_id = {
            rule.node_id: rule.model_dump(mode="json") for rule in request.rules
        }

        dag_digest_sha256 = self.compute_dag_digest(
            character_handle=request.character_handle,
            consent_grant_id=request.consent_grant_id,
            consent_signer=request.consent_signer,
            asset_url=request.asset_url,
            execution_order=execution_order,
            rules_by_id=rules_dump_by_id,
            edges=request.edges,
        )
        consent_seal = self.compute_consent_seal(
            tenant_id=tenant_id,
            character_handle=request.character_handle,
            consent_grant_id=request.consent_grant_id,
            consent_signer=request.consent_signer,
            dag_digest_sha256=dag_digest_sha256,
        )

        def _fallback() -> dict[str, Any]:
            return self._evaluate_offline_deterministic(
                tenant_id=tenant_id,
                request=request,
                execution_order=execution_order,
                dag_depth=dag_depth,
                dag_digest_sha256=dag_digest_sha256,
                consent_seal=consent_seal,
                rules_by_id=rules_by_id,
            )

        pool_fn = self._pool_fn
        if pool_fn is None:
            result = _fallback()
            degraded = False
            error_envelope = None
        else:
            eval_input = {
                "tenant_id": tenant_id,
                "character_handle": request.character_handle,
                "consent_grant_id": request.consent_grant_id,
                "consent_signer": request.consent_signer,
                "asset_url": request.asset_url,
                "execution_order": execution_order,
                "dag_digest_sha256": dag_digest_sha256,
                "consent_seal": consent_seal,
                "rules": [rules_dump_by_id[nid] for nid in execution_order],
            }

            def _primary() -> dict[str, Any]:
                raw_out = pool_fn(tenant_id, deepcopy(eval_input))
                return self._validate_pool_response(
                    pool_result=raw_out,
                    execution_order=execution_order,
                    dag_depth=dag_depth,
                    dag_digest_sha256=dag_digest_sha256,
                    consent_seal=consent_seal,
                    rules_by_id=rules_by_id,
                )

            result, degraded, error_envelope = (
                self.circuit_breaker.execute_with_fallback(
                    tenant_id=tenant_id,
                    primary_fn=_primary,
                    fallback_fn=_fallback,
                )
            )

        elapsed_ms = round((time.perf_counter() - started) * 1000.0, 3)
        result["degraded_fallback_used"] = degraded
        result["error_envelope"] = error_envelope
        result["latency_ms"] = elapsed_ms
        return result

    def verify_stored_payload(
        self,
        *,
        tenant_id: str,
        payload: dict[str, Any],
    ) -> dict[str, Any]:
        """Recompute DAG digest and verify HMAC-SHA256 consent seal in constant time."""
        try:
            rules_list = payload["rules"]
            execution_order = payload["execution_order"]
            edges = [tuple(edge) for edge in payload.get("edges", [])]
            stored_dag_digest = str(payload["dag_digest_sha256"])
            stored_consent_seal = str(payload["consent_seal"])
            character_handle = str(payload["character_handle"])
            consent_grant_id = str(payload["consent_grant_id"])
            consent_signer = str(payload["consent_signer"])
            asset_url = payload.get("asset_url")
            rules_by_id = {rule["node_id"]: rule for rule in rules_list}
        except (KeyError, TypeError, ValueError) as exc:
            return {
                "valid": False,
                "dag_digest_valid": False,
                "consent_seal_valid": False,
                "reason": f"Malformed stored payload: {exc}",
            }

        expected_dag_digest = self.compute_dag_digest(
            character_handle=character_handle,
            consent_grant_id=consent_grant_id,
            consent_signer=consent_signer,
            asset_url=asset_url,
            execution_order=execution_order,
            rules_by_id=rules_by_id,
            edges=edges,
        )
        dag_digest_valid = hmac.compare_digest(stored_dag_digest, expected_dag_digest)

        expected_seal = self.compute_consent_seal(
            tenant_id=tenant_id,
            character_handle=character_handle,
            consent_grant_id=consent_grant_id,
            consent_signer=consent_signer,
            dag_digest_sha256=expected_dag_digest,
        )
        consent_seal_valid = hmac.compare_digest(stored_consent_seal, expected_seal)

        return {
            "valid": bool(dag_digest_valid and consent_seal_valid),
            "dag_digest_valid": dag_digest_valid,
            "consent_seal_valid": consent_seal_valid,
            "expected_dag_digest_sha256": expected_dag_digest,
        }

    def seal_evaluation(
        self, *, tenant_id: str, idempotency_key: str, payload: dict[str, Any]
    ) -> str:
        fields = (
            "boundary_evidence_version",
            "dag_digest_sha256",
            "consent_seal",
            "boundary_passed",
            "evaluation_mode",
            "node_evaluations",
            "dag_depth",
            "consent_authority_verified",
        )
        material = {
            "domain": "r17-f05-evaluation-v2",
            "tenant_id": tenant_id,
            "idempotency_key": idempotency_key,
            **{key: payload[key] for key in fields},
        }
        return hmac_sha256_hex(self._signing_secret, canonical_json(material))

    def verify_evaluation(
        self, *, tenant_id: str, idempotency_key: str, payload: dict[str, Any]
    ) -> bool:
        try:
            signature = payload["evaluation_signature"]
            if (
                not isinstance(signature, str)
                or not signature.isascii()
                or payload.get("boundary_evidence_version") != 2
            ):
                return False
            expected = self.seal_evaluation(
                tenant_id=tenant_id, idempotency_key=idempotency_key, payload=payload
            )
            if not hmac.compare_digest(signature, expected):
                return False
            # Recompile validated rules rather than trusting stored order/depth.
            request = CharacterConsistencyCreateRequest.model_validate(
                {
                    key: payload[key]
                    for key in CharacterConsistencyCreateRequest.model_fields
                    if key in payload
                }
            )
            order, depth = self.compile_dag(request.rules, request.edges)
            if order != payload["execution_order"] or depth != payload["dag_depth"]:
                return False
            return bool(
                self.verify_stored_payload(tenant_id=tenant_id, payload=payload)[
                    "valid"
                ]
            )
        except (KeyError, TypeError, ValueError, AttributeError):
            return False

    def healthz(self, tenant_id: str = "system") -> dict[str, Any]:
        """Return per-tenant circuit breaker and adapter readiness telemetry."""
        circuit_state = self.circuit_breaker.state(tenant_id)
        return {
            "tenant_id": tenant_id,
            "circuit_state": circuit_state,
            "failure_threshold": self.circuit_breaker.failure_threshold,
            "open_window_sec": self.circuit_breaker.open_window_sec,
            "probe_interval_sec": self.circuit_breaker.probe_interval_sec,
            "pool_configured": self._pool_fn is not None,
            "offline_fallback_ready": True,
        }
