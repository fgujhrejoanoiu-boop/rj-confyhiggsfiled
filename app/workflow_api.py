"""Publish an immutable Comfy API prompt as a scoped, synchronous REST operation."""
import asyncio
import base64
import copy
import hashlib
import json
import math
import os
import re
import tempfile
import time
import uuid
from pathlib import Path
from typing import Any

from aiohttp import web

import execution
import folder_paths
import nodes
from comfy_api.internal import _ComfyNodeInternal
from comfy_api.latest import _io

PREFIX = "/api/r17/v1"
NAME = re.compile(r"[a-z][a-z0-9-]{0,38}[a-z0-9]|[a-z]")
VERSION = re.compile(r"[0-9a-f]{64}")
TYPES = {"INT": "integer", "FLOAT": "number", "BOOLEAN": "boolean", "STRING": "string"}
PRIVATE = re.compile(r"password|secret|api[_-]?key|token|auth|filename|path|directory|upload", re.I)


def canonical(value):
    return json.dumps(value, allow_nan=False, sort_keys=True, separators=(",", ":")).encode()


def version(bundle):
    return hashlib.sha256(canonical(bundle)).hexdigest()


def scalar_schema(spec):
    kind, opts = spec[0], spec[1] if len(spec) > 1 else {}
    choices = kind if isinstance(kind, list) else opts.get("options") if kind == "COMBO" else None
    if choices and all(isinstance(v, str) for v in choices):
        return {"type": "string", "enum": list(choices)}
    if not isinstance(kind, str) or kind not in TYPES:
        return None
    schema = {"type": TYPES[kind]}
    if kind in ("INT", "FLOAT"):
        for key, label in (("min", "minimum"), ("max", "maximum")):
            if key in opts and math.isfinite(opts[key]):
                schema[label] = opts[key]
    return schema


def check_value(name, value, schema):
    kind = schema["type"]
    if kind == "boolean":
        ok = type(value) is bool
    elif kind == "string":
        ok = isinstance(value, str) and ("enum" not in schema or value in schema["enum"])
    else:
        ok = type(value) is int or (kind == "number" and type(value) is float and math.isfinite(value))
        ok = ok and schema.get("minimum", -math.inf) <= value <= schema.get("maximum", math.inf)
    if not ok:
        raise ValueError(f"Invalid {kind} or out-of-range value for {name}")


def inspect_graph(prompt):
    if not isinstance(prompt, dict) or not prompt:
        raise ValueError("Export the workflow in API format")
    classes: dict[str, Any] = {}
    for key, node in prompt.items():
        kind = node.get("class_type") if isinstance(node, dict) else None
        if not isinstance(kind, str) or kind not in nodes.NODE_CLASS_MAPPINGS:
            raise ValueError(f"Node {key} has an unknown class")
        if not isinstance(node.get("inputs"), dict):
            raise ValueError(f"Invalid inputs on node {key}")
        classes[key] = nodes.NODE_CLASS_MAPPINGS[kind]

    available = {}
    pending = [key for key, cls in classes.items() if getattr(cls, "OUTPUT_NODE", False)]
    reached = set()
    while pending:
        key = pending.pop()
        if key in reached:
            continue
        reached.add(key)
        inputs = prompt[key]["inputs"]
        cls = classes[key]
        specs = cls.INPUT_TYPES()
        if issubclass(cls, _ComfyNodeInternal):
            specs = _io.get_finalized_class_inputs(specs, inputs)[0]
        fields = {**specs.get("required", {}), **specs.get("optional", {})}
        for field, value in inputs.items():
            if field not in fields:
                raise ValueError(f"Unknown input {key}.{field}")
            if isinstance(value, list):
                if (len(value) != 2 or not isinstance(value[0], str) or value[0] not in classes
                        or type(value[1]) is not int or not 0 <= value[1] < len(classes[value[0]].RETURN_TYPES)):
                    raise ValueError(f"Invalid link at {key}.{field}")
                pending.append(value[0])
                continue
            schema = scalar_schema(fields[field])
            if schema:
                check_value(f"{key}.{field}", value, schema)
                if not PRIVATE.search(field):
                    available[key, field] = schema
    if missing := prompt.keys() - reached:
        raise ValueError(f"Nodes without an output path: {', '.join(sorted(missing))}")
    return available


async def validate(prompt, job):
    ok, error, outputs, errors = await execution.validate_prompt(job, prompt, None)
    if not ok or errors:  # The editor can queue a partial graph. An API must validate every output.
        details = [f"{key}: {e['message']}" for key, node in errors.items() for e in node["errors"]]
        raise ValueError(", ".join(details) or (error or {}).get("message", "Invalid graph"))
    return sorted(outputs)


async def compile_workflow(name, data):
    if not NAME.fullmatch(name) or not isinstance(data, dict) or set(data) != {"prompt", "inputs"}:
        raise ValueError("Supply a workflow slug, API prompt and input mapping")
    prompt, inputs = data["prompt"], data["inputs"]
    if not isinstance(inputs, dict):
        raise ValueError("Expected named parameters")
    options = inspect_graph(prompt)
    properties = {}
    for parameter, target in inputs.items():
        if (not re.fullmatch(r"[a-zA-Z][\w-]{0,62}", parameter, re.ASCII) or not isinstance(target, list)
                or len(target) != 2 or not all(isinstance(s, str) for s in target) or tuple(target) not in options):
            raise ValueError(f"Invalid or private input binding for {parameter}")
        properties[parameter] = options.pop(tuple(target))
    outputs = await validate(copy.deepcopy(prompt), str(uuid.uuid4()))
    return {"name": name, "prompt": prompt, "inputs": inputs, "properties": properties, "outputs": outputs}


def bind(bundle, params):
    if not isinstance(params, dict) or params.keys() != bundle["inputs"].keys():
        raise ValueError("Supply exactly the declared input fields")
    prompt = copy.deepcopy(bundle["prompt"])
    for name, (key, field) in bundle["inputs"].items():
        check_value(name, params[name], bundle["properties"][name])
        prompt[key]["inputs"][field] = params[name]
    return prompt


def openapi(bundle):
    name, digest = bundle["name"], version(bundle)
    path = f"{PREFIX}/{name}/{digest}"
    body = {"type": "object", "properties": bundle["properties"], "additionalProperties": False}
    if bundle["inputs"]:
        body["required"] = sorted(bundle["inputs"])
    response = {"type": "object", "required": ["id", "outputs", "files"], "properties": {
        "id": {"type": "string", "format": "uuid"},
        "outputs": {"type": "object", "properties": {key: {"type": "object"} for key in bundle["outputs"]}},
        "files": {"type": "array", "items": {"type": "object", "required": ["node", "name", "base64"],
                  "properties": {"node": {"type": "string"}, "name": {"type": "string"},
                                 "base64": {"type": "string", "contentEncoding": "base64"}}}},
    }}
    return {
        "openapi": "3.1.0", "info": {"title": name, "version": digest},
        "components": {"securitySchemes": {"R22": {"type": "apiKey", "in": "header", "name": "X-API-Key"}}},
        "security": [{"R22": []}],
        "paths": {path: {"post": {
            "operationId": "run_" + name.replace("-", "_"), "x-r22-scope": f"invoke:{name}",
            "requestBody": {"required": True, "content": {"application/json": {"schema": body}}},
            "responses": {"200": {"description": "Completed", "content": {"application/json": {"schema": response}}},
                          "default": {"description": "Invalid inputs, authorization, capacity or execution failure"}},
        }}},
    }


def authorize(keys, request, action, name):
    supplied = request.headers.get("X-API-Key")
    if not supplied:
        raise web.HTTPUnauthorized()
    scopes = json.loads(keys.read_bytes()).get(hashlib.sha256(supplied.encode()).hexdigest())
    if not isinstance(scopes, list) or f"{action}:{name}" not in scopes:
        raise web.HTTPForbidden()


def result_files(outputs):
    remaining = 64 << 20
    files = []
    for key, ui in outputs.items():
        for values in ui.values():
            if not isinstance(values, list):
                continue
            for item in values:
                if not isinstance(item, dict) or "filename" not in item or item.get("type") not in ("output", "temp"):
                    continue
                root = folder_paths.get_output_directory() if item["type"] == "output" else folder_paths.get_temp_directory()
                path = (Path(root) / item.get("subfolder", "") / item["filename"]).resolve()
                if not folder_paths.is_within_directory(root, str(path)) or not path.is_file():
                    raise web.HTTPInternalServerError(text="Invalid output file")
                with path.open("rb") as f:
                    data = f.read(remaining + 1)
                remaining -= len(data)
                if remaining < 0:
                    raise web.HTTPInsufficientStorage(text="Result exceeds 64 MiB")
                files.append({"node": key, "name": path.name, "base64": base64.b64encode(data).decode()})
    return files


async def read_payload(request):
    if request.content_type != "application/json":
        raise web.HTTPUnsupportedMediaType()
    try:
        data = await request.json()
        canonical(data)
        return data
    except (ValueError, RecursionError) as exc:
        raise web.HTTPBadRequest(text="Invalid JSON") from exc


class WorkflowAPI:
    def __init__(self, server, keys: Path, store: Path | None = None, bundle: Path | None = None):
        self.server = server
        self.keys = keys
        self.store = store
        self.bundle = bundle
        self.sealed = None

    async def startup(self, app):
        if not isinstance(json.loads(self.keys.read_bytes()), dict):
            raise ValueError("Expected a map of R22 key digests to scopes")
        if self.bundle:
            self.sealed = await self.load(self.bundle, os.environ["RJ_API_VERSION"])

    async def load(self, path, expected):
        data = json.loads(path.read_bytes())
        if version(data) != expected:
            raise ValueError("Workflow digest mismatch")
        compiled = await compile_workflow(data["name"], {"prompt": data["prompt"], "inputs": data["inputs"]})
        if version(compiled) != expected:
            raise ValueError("Node schema changed. Republish this workflow.")
        return compiled

    async def publish(self, request):
        name = request.match_info["name"]
        authorize(self.keys, request, "deploy", name)
        data = await read_payload(request)
        try:
            compiled = await compile_workflow(name, data)
        except ValueError as exc:
            raise web.HTTPUnprocessableEntity(text=str(exc)) from exc
        digest = version(compiled)
        if self.store is None:
            raise web.HTTPNotFound()
        self.store.mkdir(mode=0o700, parents=True, exist_ok=True)
        path = self.store / (digest + ".json")
        with tempfile.NamedTemporaryFile(dir=self.store) as temp:
            temp.write(canonical(compiled))
            temp.flush()
            try:
                os.link(temp.name, path)
            except FileExistsError:
                if path.read_bytes() != canonical(compiled):
                    raise web.HTTPConflict(text="Conflicting bundle on disk") from None
        url = f"{PREFIX}/{name}/{digest}"
        return web.json_response({"endpoint": url, "openapi": url + "/openapi.json", "version": digest}, status=201)

    async def resolve(self, request):
        name, digest = request.match_info["name"], request.match_info["version"]
        authorize(self.keys, request, "invoke", name)
        if not VERSION.fullmatch(digest):
            raise web.HTTPNotFound()
        if self.sealed is not None:
            compiled = self.sealed
            if version(compiled) != digest:
                raise web.HTTPNotFound()
        elif self.store is not None:
            try:
                compiled = await self.load(self.store / (digest + ".json"), digest)
            except FileNotFoundError as exc:
                raise web.HTTPNotFound() from exc
            except ValueError as exc:
                raise web.HTTPConflict(text=str(exc)) from exc
        else:
            raise web.HTTPNotFound()
        if compiled["name"] != name:
            raise web.HTTPNotFound()
        return compiled

    async def spec(self, request):
        return web.json_response(openapi(await self.resolve(request)))

    async def invoke(self, request):
        bundle = await self.resolve(request)
        job = str(uuid.uuid4())
        try:
            prompt = bind(bundle, await read_payload(request))
            outputs = await validate(prompt, job)
            if outputs != bundle["outputs"]:
                raise ValueError("Workflow outputs changed")
        except ValueError as exc:
            raise web.HTTPUnprocessableEntity(text=str(exc)) from exc
        queue = self.server.prompt_queue
        if queue.get_tasks_remaining() >= 8:
            raise web.HTTPTooManyRequests(headers={"Retry-After": "5"})
        number = self.server.number
        self.server.number += 1
        queue.put((number, job, prompt, {"create_time": int(time.time() * 1000)}, outputs, {}))
        try:
            async with asyncio.timeout(600):
                while not (history := queue.get_history(prompt_id=job)):
                    await asyncio.sleep(0.05)
        except TimeoutError as exc:
            queue.delete_queue_item(lambda item: item[1] == job)
            raise web.HTTPGatewayTimeout() from exc
        record = history[job]
        if not record["status"]["completed"]:
            raise web.HTTPInternalServerError(text="Workflow execution failed")
        ui = {k: v for k, v in record["outputs"].items() if k in outputs}
        return web.json_response({"id": job, "outputs": ui, "files": await asyncio.to_thread(result_files, ui)})

    async def ready(self, request):
        return web.json_response({"version": version(self.sealed)})

    def register(self, app):
        app.on_startup.append(self.startup)
        path = PREFIX + "/{name}/{version}"
        app.router.add_post(path, self.invoke)
        app.router.add_get(path + "/openapi.json", self.spec)
        if self.store is not None:
            app.router.add_post(PREFIX + "/{name}", self.publish)
        else:
            app.router.add_get("/ready", self.ready)
