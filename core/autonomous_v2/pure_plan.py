"""Bounded, authorized pure numeric DAG evaluation; no tools or external effects."""

from __future__ import annotations

import hashlib
import hmac
import json
import time
from collections.abc import Callable
from typing import Any

from sqlalchemy import Column, Integer, MetaData, String, Table, Text, insert, select
from sqlalchemy.exc import IntegrityError

from core.autonomous_v2.self_optimizing_autonomous_domain_agent_v2_adapter import (
    validate_agent_plan_dag,
)
from core.r17_platform.db import R17FeatureRepository
from core.r17_platform.resilience import canonical_json

metadata = MetaData()
results = Table(
    "r17_f35_pure_plan_results",
    metadata,
    Column("tenant_id", String(128), primary_key=True),
    Column("run_id", String(64), primary_key=True),
    Column("version", Integer, primary_key=True),
    Column("recipe_digest", String(64), nullable=False),
    Column("receipt", Text, nullable=False),
    Column("signature", String(64), nullable=False),
)
BOUND = 10**12


class PurePlanWorker:
    def __init__(
        self,
        repo: R17FeatureRepository,
        *,
        secret: bytes,
        authorize: Callable[[str, str, str, int, str, str], bool],
    ):
        if len(secret) < 32:
            raise ValueError("Worker signing key too short")
        self.repo = repo
        self.secret = secret
        self.authorize = authorize
        metadata.create_all(repo.db.engine)

    def _signature(self, tenant, run, version, recipe, receipt):
        raw = canonical_json(
            ["r17-f35-receipt-v1", tenant, run, version, recipe, receipt]
        )
        return hmac.new(self.secret, raw.encode(), hashlib.sha256).hexdigest()

    def evaluate(
        self,
        *,
        tenant: str,
        actor: str,
        run: str,
        version: int,
        recipe: dict[str, dict[str, Any]],
    ) -> dict[str, Any]:
        started = time.perf_counter()
        if not isinstance(recipe, dict) or not 1 <= len(recipe) <= 20:
            raise ValueError("Recipe bounds")
        for name, spec in recipe.items():
            if (
                not isinstance(name, str)
                or not 1 <= len(name) <= 128
                or not isinstance(spec, dict)
            ):
                raise ValueError("Invalid recipe step")
            op = spec.get("op")
            if op == "literal":
                if (
                    set(spec) != {"op", "value"}
                    or type(spec["value"]) is not int
                    or abs(spec["value"]) > BOUND
                ):
                    raise ValueError("Bounded integer literal required")
            elif op not in ("sum", "min", "max") or set(spec) != {"op"}:
                raise ValueError("Only predetermined numeric operations")
        # Freeze normalized inputs before any policy callback.
        frozen = canonical_json(recipe)
        recipe = json.loads(frozen)
        digest = hashlib.sha256(frozen.encode()).hexdigest()

        def current():
            row = self.repo.get_by_id(tenant_id=tenant, resource_id=run)
            if (
                row is None
                or row.status != "preview"
                or row.version != version
                or not self.authorize(
                    tenant, actor, run, version, row.payload["plan_digest"], digest
                )
            ):
                raise PermissionError("Plan evaluation denied")
            return row

        row = current()
        steps = row.payload["plan_steps"]
        edges = [tuple(e) for e in row.payload["step_edges"]]
        ordered = validate_agent_plan_dag(steps, edges)
        if set(steps) != set(recipe) or len(steps) > row.payload["max_iterations"]:
            raise ValueError("Recipe must exactly match bounded approved plan")
        where = (
            results.c.tenant_id == tenant,
            results.c.run_id == run,
            results.c.version == version,
        )

        def load():
            with self.repo.db.engine.connect() as conn:
                existing = (
                    conn.execute(select(results).where(*where)).mappings().one_or_none()
                )
            if existing is None:
                return None
            if existing["recipe_digest"] != digest:
                raise ValueError("Run version already evaluated with another recipe")
            expected = self._signature(
                tenant, run, version, digest, existing["receipt"]
            )
            if not hmac.compare_digest(expected, existing["signature"]):
                raise ValueError("Stored evaluation integrity failure")
            value = json.loads(existing["receipt"])
            if value["plan_digest"] != row.payload["plan_digest"]:
                raise ValueError("Plan receipt mismatch")
            if current().audit_checksum != row.audit_checksum:
                raise PermissionError("Plan changed")
            return value | {"replay": True}

        prior = load()
        if prior is not None:
            return prior
        computed = {}
        checkpoints = []
        for step in ordered:
            inputs = [computed[src] for src, target in edges if target == step]
            op = recipe[step]["op"]
            if op == "literal":
                if inputs:
                    raise ValueError("Literal cannot ignore dependencies")
                value = recipe[step]["value"]
            else:
                if not inputs:
                    raise ValueError("Operation requires dependencies")
                value = {"sum": sum, "min": min, "max": max}[op](inputs)
            if abs(value) > BOUND:
                raise ValueError("Result bound exceeded")
            computed[step] = value
            checkpoints.append({"step": step, "value": value})
        if current().audit_checksum != row.audit_checksum:
            raise PermissionError("Plan changed")
        result = {
            "run_id": run,
            "version": version,
            "plan_digest": row.payload["plan_digest"],
            "recipe_digest": digest,
            "checkpoints": checkpoints,
            "elapsed_ms": round((time.perf_counter() - started) * 1000, 3),
            "mode": "pure_numeric_dag",
        }
        receipt = canonical_json(result)
        try:
            with self.repo.db.engine.begin() as conn:
                conn.execute(
                    insert(results).values(
                        tenant_id=tenant,
                        run_id=run,
                        version=version,
                        recipe_digest=digest,
                        receipt=receipt,
                        signature=self._signature(
                            tenant, run, version, digest, receipt
                        ),
                    )
                )
        except IntegrityError:
            winner = load()
            if winner is None:
                raise
            return winner
        if current().audit_checksum != row.audit_checksum:
            raise PermissionError("Plan changed")
        return result | {"replay": False}
