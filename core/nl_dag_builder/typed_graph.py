"""Strict non-executing compiler against an operator-approved node schema."""

from dataclasses import dataclass
from copy import deepcopy
import math
import re
from typing import Callable

from core.nl_dag_builder.r38_natural_language_to_dag_builder_adapter import (
    validate_dag_acyclic_kahn,
)
from core.r17_platform.db import StoredRecord
from core.r17_platform.resilience import canonical_json, sha256_hex


@dataclass(frozen=True)
class TypedGraph:
    prompt: dict
    graph_sha256: str
    registry_sha256: str


def _literal(rule, value):
    kind = rule["kind"]
    if kind == "enum":
        return type(value) is str and value in rule["choices"]
    if kind == "text":
        return type(value) is str and len(value) <= min(rule["max_length"], 4096)
    if kind == "bool":
        return type(value) is bool
    if kind in ("int", "float"):
        return (
            type(value) in ((int,) if kind == "int" else (int, float))
            and abs(value) <= 2**53 - 1
            and math.isfinite(value)
            and rule["min"] <= value <= rule["max"]
        )
    return False


def compile_typed_graph(
    record: StoredRecord,
    *,
    actor: str,
    registry: dict,
    inputs: dict,
    auto_wire: bool,
    authorize: Callable[[str, str, str, int, str, str, str], bool],
) -> TypedGraph:
    """Registry is curated trusted runtime schema, not supplied by a model.

    Required fields must be explicitly typed; link candidates only derive from
    approved structural edges. Free-text remains ephemeral; no execution or
    prompt persistence here. Policy checks current version and exact material.
    """
    p = record.payload
    if (
        record.status != "structure_preview"
        or p.get("evidence_scope") != "local_structure"
        or not actor
    ):
        raise PermissionError("Current graph preview required")
    if (
        type(auto_wire) is not bool
        or not isinstance(registry, dict)
        or not 1 <= len(registry) <= 128
    ):
        raise ValueError("Invalid registry")
    if len(canonical_json(registry).encode()) > 128 * 1024:
        raise ValueError("Registry bound")
    nodes = {n["id"]: n["type"] for n in p["nodes"]}
    edges = [tuple(e) for e in p["edges"]]
    pin = sha256_hex(
        canonical_json(
            {
                "feature_code": "R17-F52",
                "tenant_id": record.tenant_id,
                "nodes": p["nodes"],
                "edges": p["edges"],
            }
        )
    )
    if (
        p.get("structure_digest") != pin
        or len(nodes) != len(p["nodes"])
        or len(nodes) > 128
    ):
        raise ValueError("Structure digest mismatch")
    order = validate_dag_acyclic_kahn(list(nodes), edges)
    if (
        not isinstance(inputs, dict)
        or set(inputs) != set(nodes)
        or any(t not in registry for t in nodes.values())
    ):
        raise ValueError("Unknown node or input map")
    if len(canonical_json(inputs).encode()) > 64 * 1024:
        raise ValueError("Input byte bound")
    registry = deepcopy(registry)
    inputs = deepcopy(inputs)
    registry_pin = sha256_hex(canonical_json(registry))
    material = sha256_hex(canonical_json({"inputs": inputs, "auto_wire": auto_wire}))
    grant = (
        record.tenant_id,
        actor,
        record.id,
        record.version,
        pin,
        registry_pin,
        material,
    )
    if authorize(*grant) is not True:
        raise PermissionError("Graph compilation denied")
    graph = {}
    used = set()
    for node in order:
        schema = registry[nodes[node]]
        rules = schema["inputs"]
        if len(rules) > 64 or len(schema["outputs"]) > 32:
            raise ValueError("Registry schema bounds")
        supplied = inputs[node]
        if not isinstance(supplied, dict) or set(supplied) - set(rules):
            raise ValueError("Unknown input field")
        resolved = {}
        for field, rule in rules.items():
            if not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]{0,63}", field):
                raise ValueError("Invalid schema field")
            if rule["kind"] == "link":
                candidates = [
                    (src, idx)
                    for src, dst in edges
                    if dst == node
                    for idx, outtype in enumerate(registry[nodes[src]]["outputs"])
                    if outtype == rule["type"]
                ]
                if field in supplied:
                    link = supplied[field]
                    if (
                        not isinstance(link, list)
                        or len(link) != 2
                        or type(link[0]) is not str
                        or type(link[1]) is not int
                        or tuple(link) not in candidates
                    ):
                        raise ValueError("Invalid typed link")
                    chosen = tuple(link)
                elif auto_wire and len(candidates) == 1:
                    chosen = candidates[0]
                elif not rule.get("required", True) and not candidates:
                    continue
                else:
                    raise ValueError("Missing or ambiguous link")
                resolved[field] = list(chosen)
                used.add((chosen[0], node))
            elif field not in supplied:
                if rule.get("required", True):
                    raise ValueError("Missing required scalar")
            else:
                if not _literal(rule, supplied[field]):
                    raise ValueError("Invalid scalar input")
                resolved[field] = supplied[field]
        graph[node] = {"class_type": nodes[node], "inputs": resolved}
    if used != set(edges):
        raise ValueError("Unused structural edge")
    terminal = {n for n in nodes if registry[nodes[n]].get("terminal") is True}
    if not terminal:
        raise ValueError("No approved output node")
    reachable = set(terminal)
    for node in reversed(order):
        if node in reachable:
            reachable.update(src for src, dst in edges if dst == node)
    if reachable != set(nodes):
        raise ValueError("Node cannot reach approved output")
    if authorize(*grant) is not True:
        raise PermissionError("Graph approval revoked")
    return TypedGraph(graph, sha256_hex(canonical_json(graph)), registry_pin)
