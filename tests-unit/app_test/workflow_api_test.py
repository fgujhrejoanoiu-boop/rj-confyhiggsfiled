import copy
import hashlib
import json
from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest
import pytest_asyncio
import torch
from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer

from comfy.cli_args import args

if not torch.cuda.is_available():
    args.cpu = True

import folder_paths
from app import workflow_api as api
from scripts.deploy_workflow import resources


def recipe():
    return {"prompt": {
        "1": {"class_type": "EmptyImage", "inputs": {"width": 32, "height": 24, "color": 0, "batch_size": 1}},
        "2": {"class_type": "SaveImage", "inputs": {"images": ["1", 0], "filename_prefix": "test"}},
    }, "inputs": {"color": ["1", "color"]}}


@pytest.mark.asyncio
async def test_version_immutable_and_openapi():
    source = recipe()
    compiled = await api.compile_workflow("studio", source)
    same = await api.compile_workflow("studio", json.loads(api.canonical(source)))
    assert api.version(compiled) == api.version(same)
    path, = api.openapi(compiled)["paths"].values()
    schema = path["post"]["requestBody"]["content"]["application/json"]["schema"]
    assert schema["properties"]["color"] == {"type": "integer", "minimum": 0, "maximum": 0xffffff}
    assert schema["required"] == ["color"] and not schema["additionalProperties"]
    assert path["post"]["x-r22-scope"] == "invoke:studio"
    prompt = api.bind(compiled, {"color": 67})
    assert prompt["1"]["inputs"]["color"] == 67 and source == recipe()
    source["prompt"]["1"]["inputs"]["height"] += 1
    assert api.version(await api.compile_workflow("studio", source)) != api.version(same)


@pytest.mark.parametrize("value", [False, None, -1, 0x1000000, "0", 0.5, ["1", 0], {}, float("nan")])
@pytest.mark.asyncio
async def test_reject_rewiring_and_coercion(value):
    with pytest.raises(ValueError):
        api.bind(await api.compile_workflow("studio", recipe()), {"color": value})


@pytest.mark.parametrize("spec,value,bad", [
    (("FLOAT", {"min": 0}), 0.1, float("inf")), (("BOOLEAN",), True, 1),
    (("STRING",), "p", False), ((["a", "b"],), "a", "c"), (("COMBO", {"options": ["x"]}), "x", "y"),
])
def test_scalar_types(spec, value, bad):
    schema = api.scalar_schema(spec)
    api.check_value("value", value, schema)
    with pytest.raises(ValueError):
        api.check_value("value", bad, schema)


@pytest.mark.asyncio
@pytest.mark.parametrize("field,binding", [
    ("linked", ["2", "images"]), ("private", ["2", "filename_prefix"]), ("duplicate", ["1", "color"]),
    ("absent", ["4", "a"]), ("invalid.key", ["1", "width"]), ("nested", [[], []]),
])
async def test_binding_allowlist(field, binding):
    data = recipe()
    data["inputs"][field] = binding
    with pytest.raises(ValueError):
        await api.compile_workflow("studio", data)


@pytest.mark.asyncio
@pytest.mark.parametrize("change", [
    {"class_type": "absent", "inputs": {}},
    {"class_type": "SaveImage", "inputs": {"images": ["1", -1], "filename_prefix": "z"}},
    {"class_type": "SaveImage", "inputs": {"images": ["1", 5]}},
    {"class_type": "SaveImage", "inputs": {"images": ["0", 0]}},
    {"class_type": "SaveImage", "inputs": {"images": ["1", 0]}},
    {"class_type": "SaveImage", "inputs": {"images": ["1", 0], "bogus": 0}},
    {"class_type": "EmptyImage", "inputs": {}},
])
async def test_entire_prompt_linted_even_with_one_valid_output(change):
    data = recipe()
    data["prompt"]["3"] = copy.deepcopy(change)
    with pytest.raises(ValueError):
        await api.compile_workflow("studio", data)


def grant(file, scope):
    file.write_text(json.dumps({hashlib.sha256(b"fixture").hexdigest(): [scope]}))


@pytest_asyncio.fixture
async def editor(tmp_path):
    keys = tmp_path / "keys"
    grant(keys, "deploy:studio")
    queue = MagicMock()
    queue.get_tasks_remaining.return_value = 0
    app = web.Application()
    api.WorkflowAPI(SimpleNamespace(number=1, prompt_queue=queue), keys, store=tmp_path).register(app)
    async with TestClient(TestServer(app)) as client:
        yield client, keys, queue


@pytest.mark.asyncio
async def test_scoped_invoke_and_rotation(editor, tmp_path):
    client, keys, queue = editor
    header = {"X-API-Key": "fixture"}
    base = api.PREFIX + "/studio"
    assert (await client.post(base, json=recipe())).status == 401
    assert (await client.post(api.PREFIX + "/other", json=recipe(), headers=header)).status == 403
    assert (await client.post(base, data="x", headers=header)).status == 415
    assert (await client.post(base, json={}, headers=header)).status == 422
    first = await client.post(base, json=recipe(), headers=header)
    assert first.status == 201
    release = await first.json()
    assert release == await (await client.post(base, json=recipe(), headers=header)).json()
    path = release["endpoint"]
    assert (await client.get(release["openapi"], headers=header)).status == 403
    grant(keys, "invoke:studio")
    assert (await client.post(base, json=recipe(), headers=header)).status == 403
    assert (await client.get(release["openapi"], headers=header)).status == 200
    for payload in [{}, {"color": True}, {"color": 1, "prompt": {}}]:
        assert (await client.post(path, headers=header, json=payload)).status == 422
    queue.get_tasks_remaining.return_value = 8
    assert (await client.post(path, headers=header, json={"color": 1})).status == 429
    queue.put.assert_not_called()
    queue.get_tasks_remaining.return_value = 0
    queue.get_history.side_effect = lambda prompt_id: {prompt_id: {
        "status": {"completed": True}, "outputs": {"2": {"text": ["ok"]}, "private": {"text": ["hidden"]}}}}
    response = await client.post(path, headers=header, json={"color": 90})
    assert (await response.json())["outputs"] == {"2": {"text": ["ok"]}}
    assert queue.put.call_args.args[0][2]["1"]["inputs"]["color"] == 90
    (tmp_path / (release["version"] + ".json")).write_text("{}")
    assert (await client.get(release["openapi"], headers=header)).status == 409


@pytest.mark.asyncio
async def test_dedicated_worker_routes_and_manifest(tmp_path, monkeypatch):
    payload = await api.compile_workflow("studio", recipe())
    version = api.version(payload)
    path = tmp_path / (version + ".json")
    path.write_bytes(api.canonical(payload))
    keys = tmp_path / "keys"
    grant(keys, "invoke:studio")
    worker = api.WorkflowAPI(None, keys, bundle=path)
    app = web.Application()
    worker.register(app)
    monkeypatch.setenv("RJ_API_VERSION", version)
    async with TestClient(TestServer(app)) as client:
        assert (await client.get("/ready")).status == 200
        for route in ["/prompt", "/api/prompt", api.PREFIX + "/studio"]:
            assert (await client.post(route)).status == 404
    image = "rj@sha256:" + "a" * 64
    secret, deployment, service, hpa = resources(path, image, "keys", "pvc", False, 8)
    assert secret["immutable"] and hpa["spec"]["maxReplicas"] == 8
    assert service["spec"]["selector"] == deployment["spec"]["selector"]["matchLabels"]
    assert deployment["spec"]["template"]["spec"]["containers"][0]["resources"]["limits"]["nvidia.com/gpu"] == "1"
    with pytest.raises(ValueError):
        resources(path, "rj:latest", "keys", None, True, 1)
    path.write_text("{}")
    with pytest.raises(ValueError):
        await worker.startup(app)


def test_output_path_cannot_escape(monkeypatch, tmp_path):
    root = tmp_path / "results"
    root.mkdir()
    monkeypatch.setattr(folder_paths, "output_directory", str(root))
    outside = tmp_path / "secret"
    outside.write_text("outside")
    (root / "link").symlink_to(outside)
    for filename in ("link", "../secret"):
        with pytest.raises(web.HTTPInternalServerError):
            api.result_files({"2": {"images": [{"filename": filename, "type": "output"}]}})
