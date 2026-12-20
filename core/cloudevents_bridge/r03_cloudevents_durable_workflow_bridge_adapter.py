"""R17-F13 CloudEvents 1.0 signer, Kahn DAG planner, and deterministic outbox adapter."""

from __future__ import annotations

from typing import Any, Callable

from core.cloudevents_bridge.r03_cloudevents_durable_workflow_bridge_schema import (
    CloudEventsBridgeCreateRequest,
    WorkflowStepSpec,
)
from core.r17_platform.resilience import (
    CloudEventEnvelope,
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
    validate_safe_external_url,
)


def kahn_topological_sort(steps: list[WorkflowStepSpec]) -> list[str]:
    """Run deterministic Kahn topological sort, raising ValueError on cycles or unknown deps."""
    step_ids: list[str] = []
    seen: set[str] = set()
    for step in steps:
        if step.step_id in seen:
            raise ValueError(f"Duplicate workflow step_id detected: '{step.step_id}'.")
        seen.add(step.step_id)
        step_ids.append(step.step_id)

    adjacency: dict[str, list[str]] = {sid: [] for sid in step_ids}
    in_degree: dict[str, int] = {sid: 0 for sid in step_ids}

    for step in steps:
        for dep in sorted(set(step.depends_on)):
            if dep not in seen:
                raise ValueError(
                    f"Step '{step.step_id}' references unknown dependency '{dep}'."
                )
            if dep == step.step_id:
                raise ValueError(f"Self-dependency cycle detected on step '{dep}'.")
            adjacency[dep].append(step.step_id)
            in_degree[step.step_id] += 1

    for sid in adjacency:
        adjacency[sid].sort()

    ready = sorted(sid for sid, deg in in_degree.items() if deg == 0)
    ordered: list[str] = []

    while ready:
        current = ready.pop(0)
        ordered.append(current)
        for nxt in adjacency[current]:
            in_degree[nxt] -= 1
            if in_degree[nxt] == 0:
                ready.append(nxt)
                ready.sort()

    if len(ordered) != len(step_ids):
        raise ValueError(
            "Cycle detected in workflow steps; topological compilation rejected."
        )
    return ordered


class CloudEventsWorkflowBridgeAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        if not isinstance(signing_secret, bytes) or not signing_secret:
            raise ValueError("signing_secret must be non-empty bytes.")
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self.circuit_breaker = circuit_breaker or TenantCircuitBreaker()

    def _build_outbox_record(
        self, *, tenant_id: str, req: CloudEventsBridgeCreateRequest
    ) -> dict[str, Any]:
        safe_url = validate_safe_external_url(req.target_webhook_url)
        execution_order = kahn_topological_sort(req.steps)
        envelope = CloudEventEnvelope.build(
            event_type=req.event_type,
            source="/api/v2/cloudevents-bridge/workflows",
            subject=req.workflow_name,
            data={
                "tenant_id": tenant_id,
                "workflow_name": req.workflow_name,
                "execution_order": execution_order,
                "steps": [step.model_dump() for step in req.steps],
                "event_data": req.event_data,
            },
        ).to_dict()
        signature_hmac_sha256 = hmac_sha256_hex(
            self._signing_secret, canonical_json(envelope)
        )
        outbox_digest = sha256_hex(
            canonical_json(
                {
                    "tenant_id": tenant_id,
                    "workflow_name": req.workflow_name,
                    "event_type": req.event_type,
                    "target_webhook_url": safe_url,
                    "execution_order": execution_order,
                    "signature_hmac_sha256": signature_hmac_sha256,
                }
            )
        )
        return {
            "contract_version": "contracts.workflow.cloudevents.v1",
            "workflow_name": req.workflow_name,
            "event_type": req.event_type,
            "target_webhook_url": safe_url,
            "execution_order": execution_order,
            "step_count": len(execution_order),
            "max_retries": req.max_retries,
            "cloudevent": envelope,
            "signature_hmac_sha256": signature_hmac_sha256,
            "outbox_digest": outbox_digest,
            "delivery_mode": "durable_outbox_direct",
            "status": "enqueued",
        }

    def enqueue_workflow_event(
        self, *, tenant_id: str, req: CloudEventsBridgeCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        baseline = self._build_outbox_record(tenant_id=tenant_id, req=req)

        def _primary() -> dict[str, Any]:
            if self._pool_fn is None:
                return dict(baseline)
            extra = self._pool_fn(baseline)
            merged = dict(baseline)
            merged["status"] = "dispatched"
            merged.update(extra)
            merged["delivery_mode"] = "durable_outbox_dispatcher"
            return merged

        def _fallback() -> dict[str, Any]:
            degraded_record = dict(baseline)
            degraded_record["delivery_mode"] = "local_outbox_fallback"
            degraded_record["status"] = "enqueued"
            return degraded_record

        return self.circuit_breaker.execute_with_fallback(
            tenant_id=tenant_id,
            primary_fn=_primary,
            fallback_fn=_fallback,
            max_retries=max(1, req.max_retries),
        )
