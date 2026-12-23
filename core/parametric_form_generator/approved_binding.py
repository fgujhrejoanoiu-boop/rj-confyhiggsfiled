"""Server-side, policy-gated form publication and input binding.

This module never executes a graph and must not be exposed as a raw-graph API.
"""

from __future__ import annotations

import hashlib
import hmac
import json
import math
from dataclasses import dataclass
from typing import Callable

from .parametric_ui_form_auto_generator_adapter import ParametricFormGeneratorAdapter
from .parametric_ui_form_auto_generator_schema import (
    ParametricFormGeneratorCreateRequest,
)


@dataclass(frozen=True)
class Scope:
    tenant: str
    workspace: str
    actor: str
    workflow: str
    revision: int

    def __post_init__(self):
        if any(
            not isinstance(v, str) or not 1 <= len(v) <= 128
            for v in (self.tenant, self.workspace, self.actor, self.workflow)
        ):
            raise ValueError("invalid scope")
        if type(self.revision) is not int or self.revision < 1:
            raise ValueError("invalid revision")


def _canonical(value) -> bytes:
    return json.dumps(
        value, sort_keys=True, separators=(",", ":"), ensure_ascii=True, allow_nan=False
    ).encode()


class ApprovedForms:
    """Trusted callback supplies an approved workflow revision, never request data.

    Policy actions: publish, view and bind. Public metadata contains no node IDs,
    graph, unexposed defaults or binding destinations.
    """

    def __init__(self, *, secret: bytes, policy: Callable, catalog: Callable):
        if not isinstance(secret, bytes) or len(secret) < 32:
            raise ValueError("weak publication secret")
        self.secret, self.policy, self.catalog = secret, policy, catalog

    def _allow(self, scope, action):
        if self.policy(scope, action) is not True:
            raise PermissionError("form policy denied")

    def _load(self, scope):
        data = self.catalog(scope)
        # Catalog is trusted server configuration, but validate its entire contract.
        if type(data) is not dict or set(data) != {
            "tenant",
            "workspace",
            "workflow",
            "revision",
            "title",
            "fields",
            "bindings",
            "graph",
        }:
            raise ValueError("invalid approved catalog entry")
        if (data["tenant"], data["workspace"], data["workflow"], data["revision"]) != (
            scope.tenant,
            scope.workspace,
            scope.workflow,
            scope.revision,
        ):
            raise PermissionError("catalog scope mismatch")
        encoded = _canonical(data)
        if len(encoded) > 256_000:
            raise ValueError("catalog too large")
        data = json.loads(encoded)
        req = ParametricFormGeneratorCreateRequest.model_validate(
            {
                "workflow_id": scope.workflow,
                "form_title": data["title"],
                "fields": data["fields"],
            }
        )
        graph, bindings = data["graph"], data["bindings"]
        if type(graph) is not dict or type(bindings) is not dict or len(graph) > 256:
            raise ValueError("invalid graph or bindings")
        if set(bindings) != {field.name for field in req.fields}:
            raise ValueError("incomplete bindings")
        used = set()
        for field in req.fields:
            path = bindings[field.name]
            if (
                type(path) is not list
                or len(path) != 2
                or any(
                    type(part) is not str or not 1 <= len(part) <= 128 for part in path
                )
            ):
                raise ValueError("invalid binding destination")
            node, port = path
            if tuple(path) in used:
                raise ValueError("duplicate binding destination")
            used.add(tuple(path))
            node_data = graph.get(node)
            if (
                type(node_data) is not dict
                or type(node_data.get("inputs")) is not dict
                or port not in node_data["inputs"]
            ):
                raise ValueError("unknown binding destination")
            # The server-owned existing literal must match the declared type;
            # never replace a link, list, object or hidden input wholesale.
            self._validate(field, node_data["inputs"][port])
            if field.default_value is not None:
                self._validate(field, field.default_value)
        schema = ParametricFormGeneratorAdapter(signing_secret=self.secret).evaluate(
            tenant_id=scope.tenant, req=req
        )[0]["form_schema"]
        for field in req.fields:
            spec = schema["properties"][field.name]
            if field.field_type in {"integer", "float"}:
                spec.update(minimum=-(2**53 - 1), maximum=2**53 - 1)
            elif field.field_type == "string":
                spec["maxLength"] = 4096
        identity = [
            scope.tenant,
            scope.workspace,
            scope.workflow,
            scope.revision,
            hashlib.sha256(encoded).hexdigest(),
        ]
        token = hmac.new(self.secret, _canonical(identity), hashlib.sha256).hexdigest()
        return req, graph, bindings, schema, token

    @staticmethod
    def _validate(field, value):
        kinds = {
            "string": (str,),
            "integer": (int,),
            "float": (int, float),
            "boolean": (bool,),
            "enum": (str,),
        }
        if type(value) not in kinds[field.field_type]:
            raise ValueError("invalid input type")
        if type(value) is str and len(value) > 4096:
            raise ValueError("input too long")
        if type(value) in (int, float) and (
            abs(value) > 2**53 - 1 or not math.isfinite(value)
        ):
            raise ValueError("numeric input out of bounds")
        if field.field_type == "enum" and value not in field.enum_values:
            raise ValueError("invalid choice")

    def publish(self, scope: Scope) -> dict:
        self._allow(scope, "publish")
        req, _, _, schema, token = self._load(scope)
        self._allow(scope, "publish")
        return {
            "workflow": scope.workflow,
            "revision": scope.revision,
            "title": req.form_title,
            "schema": schema,
            "publication": token,
        }

    def view(self, scope: Scope, publication: str) -> dict:
        self._allow(scope, "view")
        req, _, _, schema, token = self._load(scope)
        self._verify(publication, token)
        self._allow(scope, "view")
        return {
            "workflow": scope.workflow,
            "revision": scope.revision,
            "title": req.form_title,
            "schema": schema,
            "publication": token,
        }

    @staticmethod
    def _verify(publication, token):
        if (
            type(publication) is not str
            or len(publication) != 64
            or not publication.isascii()
            or not hmac.compare_digest(publication, token)
        ):
            raise PermissionError("publication does not match approved revision")

    def bind_for_server(self, scope: Scope, publication: str, inputs: dict) -> dict:
        """Private worker-side graph only; do not serialize this into an artist response."""
        self._allow(scope, "bind")
        req, graph, bindings, _, token = self._load(scope)
        self._verify(publication, token)
        if type(inputs) is not dict or set(inputs) - set(bindings):
            raise ValueError("unknown input")
        for field in req.fields:
            if field.name in inputs:
                value = inputs[field.name]
            elif field.required:
                raise ValueError("missing required input")
            elif field.default_value is not None:
                value = field.default_value
            else:
                continue
            self._validate(field, value)
            node, port = bindings[field.name]
            graph[node]["inputs"][port] = value
        self._allow(scope, "bind")
        return graph
