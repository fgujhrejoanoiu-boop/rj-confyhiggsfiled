import asyncio
import base64
import hashlib
import json
import io
import os
import shutil
import zipfile
from pathlib import Path
from unittest.mock import AsyncMock

import pytest
import torch
from aiohttp.test_utils import TestClient, TestServer
from aiohttp import ClientTimeout
from PIL import Image
import numpy as np

from app.node_admission import MAX_SOURCE, grant, inspect_pack, prepare, wheel_set
from comfy.cli_args import args
from scripts import node_gate
from scripts.node_worker import unpack

if not torch.cuda.is_available():
    args.cpu = True

import nodes


IMAGE = "sha256:" + "1" * 64
PACK = b"import torch\nNODE_CLASS_MAPPINGS = {}\n"
PAYLOAD = {"pack": "filter", "prompt": {"1": {"class_type": "Tint", "inputs": {}}}}


def sha(data):
    return hashlib.sha256(data).hexdigest()


@pytest.fixture
def catalog(tmp_path):
    pack = tmp_path / "packs" / "studio" / "filter"
    pack.mkdir(parents=True)
    (pack / "__init__.py").write_bytes(PACK)
    digest, _ = inspect_pack(pack)
    principal = {"tenant": "studio", "scopes": ["nodes:run:filter"]}
    policy = {"keys": {sha(b"test"): principal}, "tenants": {"studio": {"filter": digest}}}
    (tmp_path / "policy.json").write_text(json.dumps(policy))
    return tmp_path, pack, policy


def test_admitted_snapshot_has_only_scanned_content(catalog):
    root, pack, policy = catalog
    digest, payload = prepare(root, "test", PAYLOAD)
    assert digest == policy["tenants"]["studio"]["filter"]
    (pack / "__init__.py").write_bytes(b"import math")
    assert base64.b64decode(json.loads(payload)["source"]["__init__.py"]) == PACK
    assert set(json.loads(payload)) == {"source", "prompt", "inputs", "wheels"}
    with pytest.raises(PermissionError):
        prepare(root, "test", PAYLOAD)


@pytest.mark.parametrize("snippet", [
    b"import socket as s", b"from subprocess import run", b"import ctypes", b"from math import *",
    b"op = exec", b"from urllib import request", b"import requests", b"import pickle",
    b"config = globals()", b"data = torch.load('file')", b"import sys", b"broken(",
    b"# coding: latin-1\nimport os", b"class Bad:\n def execute(self):\n  import os",
])
def test_restrict_python_in_all_sources(catalog, snippet):
    _, pack, _ = catalog
    (pack / "sub").mkdir()
    (pack / "sub" / "helpers.py").write_bytes(snippet)
    with pytest.raises(ValueError):
        inspect_pack(pack)


@pytest.mark.parametrize("filename", [
    "__pycache__", "prestartup_script.py", "setup.py", "node.pyc", "native.so", "node.pyd", "site.pth", "web.js", ".git",
])
def test_no_installers_or_native_payloads(catalog, filename):
    _, pack, _ = catalog
    (pack / filename).write_bytes(b"")
    with pytest.raises(ValueError):
        inspect_pack(pack)


@pytest.mark.parametrize("kind", ["directory", "file", "hardlink", "size"])
def test_no_catalog_escape_or_oversize(catalog, kind):
    root, pack, _ = catalog
    file = pack / "file.txt"
    if kind == "directory":
        file.symlink_to(root)
    elif kind == "file":
        file.symlink_to(root / "policy.json")
    elif kind == "size":
        with file.open("wb") as stream:
            stream.truncate(MAX_SOURCE + 1)
    else:
        file.hardlink_to(root / "policy.json")
    with pytest.raises(ValueError):
        inspect_pack(pack)


@pytest.mark.parametrize("change", ["key", "tenant", "scope", "wrong_type", "absent", "path"])
def test_exact_tenant_and_scope(catalog, change):
    _, _, policy = catalog
    subject = policy["keys"][sha(b"test")]
    if change == "tenant":
        subject["tenant"] = "second"
    if change == "scope":
        subject["scopes"] = ["nodes:run:*"]
    if change == "wrong_type":
        subject["scopes"] = "nodes:run:filter"
    if change == "absent":
        policy["tenants"] = {}
    with pytest.raises(PermissionError):
        grant(policy, "ignored" if change == "key" else "test", "../filter" if change == "path" else "filter")


@pytest.mark.parametrize("request_data", [
    {"tenant": "override"}, {"wheels": {}}, {"image": "another"}, {"prompt": []}, {"inputs": {"../x": ""}},
    {"inputs": {"foo": "bad"}}, {"inputs": {"a.png": True}}, {"inputs": {"/a": "eA=="}},
])
def test_no_user_control_over_runtime_or_host_paths(catalog, request_data):
    root, _, _ = catalog
    with pytest.raises(ValueError):
        prepare(root, "test", {**PAYLOAD, **request_data})


def test_mirror_exact_wheel_and_hash(tmp_path):
    filename = "demo-1.0-py3-none-any.whl"
    wheel = tmp_path / filename
    wheel.write_bytes(b"trusted")
    entry = {"file": filename, "sha256": sha(b"trusted")}
    catalog = {"demo==1.0": entry}
    assert wheel_set(tmp_path, catalog, b"# versions\nDemo==1.0") == {filename: b"trusted"}
    wheel.write_bytes(b"changed")
    with pytest.raises(ValueError, match="checksum"):
        wheel_set(tmp_path, catalog, b"demo==1.0")
    for name in ("../demo.whl", "demo-2.0-py3-none-any.whl", "wrong-1.0-py3-none-any.whl", "demo.tar.gz"):
        entry["file"] = name
        with pytest.raises(ValueError):
            wheel_set(tmp_path, catalog, b"demo==1.0")


@pytest.mark.parametrize("bad", [b"demo", b"demo>=1.0", b"demo==1.0", b"-r local", b"git+https://example.invalid", b"-e ."])
def test_no_unapproved_dependencies(tmp_path, bad):
    with pytest.raises(ValueError):
        wheel_set(tmp_path, {}, bad)


def test_worker_configuration_isolated():
    command = node_gate.worker_args(IMAGE, "test")
    for required in ("--runtime=runsc", "--network=none", "--pull=never", "--user=10001:10001", "--read-only",
                     "--security-opt=no-new-privileges", "--pids-limit=128", "--memory=4g", "--cap-drop=ALL", "--rm"):
        assert required in command
    assert not any(arg.startswith(("--mount", "--volume", "--privileged", "--device")) for arg in command)
    with pytest.raises(ValueError):
        node_gate.worker_args("floating:latest", "test")


@pytest.mark.parametrize("bad", [b"garbage", b'{"outputs":null,"files":{}}', b'{"outputs":{},"files":{"../bad":"YQ=="}}',
                                 b'{"outputs":{},"files":{"bad":"?"}}', b'{"outputs":{"v":NaN},"files":{}}'])
def test_reject_malformed_worker_result(bad):
    with pytest.raises(node_gate.WorkerError):
        node_gate.parse_result(bad)


def test_worker_staging_rejects_escape(tmp_path: Path):
    with pytest.raises(ValueError):
        unpack({"../data": "YQ=="}, tmp_path / "work")
    assert not (tmp_path / "data").exists()


@pytest.mark.asyncio
async def test_host_refuses_even_direct_import(catalog, monkeypatch):
    _, pack, _ = catalog
    monkeypatch.setenv("RJ_REQUIRE_NODE_SANDBOX", "1")
    assert not await nodes.load_custom_node(str(pack))


@pytest.mark.asyncio
async def test_gateway_scoping_rotation_and_failure(catalog, monkeypatch):
    root, _, _ = catalog
    app = node_gate.application(root, IMAGE, "docker")
    run = AsyncMock(return_value=b'{"outputs":{},"files":{}}')
    monkeypatch.setattr(node_gate, "execute", run)
    url = "/api/r17/v1/node-runs"
    headers = {"X-API-Key": "test"}
    async with TestClient(TestServer(app)) as client:
        assert (await client.post(url, json=PAYLOAD)).status == 401
        assert (await client.post(url, headers={"X-API-Key": "second"}, json=PAYLOAD)).status == 403
        assert (await client.post(url, headers=headers, json={**PAYLOAD, "pack": "other"})).status == 403
        assert (await client.post(url, headers=headers, json={**PAYLOAD, "source": "extra"})).status == 422
        run.assert_not_awaited()
        response = await client.post(url, headers=headers, json=PAYLOAD)
        assert response.status == 200 and response.headers["Cache-Control"] == "no-store"
        assert "pack_sha256" in await response.json()
        run.side_effect = node_gate.WorkerError("private diagnostics")
        failure = await client.post(url, headers=headers, json=PAYLOAD)
        assert failure.status == 502 and "private" not in await failure.text()
        run.side_effect = asyncio.TimeoutError()
        assert (await client.post(url, headers=headers, json=PAYLOAD)).status == 504
        (root / "policy.json").write_text('{"keys":{}}')
        assert (await client.post(url, headers=headers, json=PAYLOAD)).status == 403


@pytest.mark.asyncio
async def test_timeout_destroys_only_the_disposable_worker(monkeypatch):
    proc = AsyncMock()
    proc.returncode = None
    proc.kill = lambda: setattr(proc, "killed", True)
    proc.killed = False
    cleanup = AsyncMock()
    launch = AsyncMock(side_effect=[proc, cleanup])
    monkeypatch.setattr(asyncio, "create_subprocess_exec", launch)
    monkeypatch.setattr(node_gate, "_exchange", AsyncMock(side_effect=asyncio.TimeoutError))
    with pytest.raises(asyncio.TimeoutError):
        await node_gate.execute("docker", IMAGE, b"{}", 0.1)
    first, second = launch.await_args_list
    name = first.args[first.args.index("--name") + 1]
    assert name.startswith("r17-") and second.args == ("docker", "rm", "-f", name)
    assert proc.killed
    cleanup.wait.assert_awaited_once()
    proc.communicate.assert_awaited_once()


@pytest.mark.asyncio
async def test_limit_untrusted_worker_stream(monkeypatch):
    monkeypatch.setattr(node_gate, "MAX_RESPONSE", 8)
    reader = asyncio.StreamReader()
    reader.feed_data(b"123456789")
    reader.feed_eof()

    class Channel:
        stdin: "Channel"
        stdout = reader

        @staticmethod
        def write(data):
            assert data == b"job"

        @staticmethod
        async def drain():
            return None

        @staticmethod
        def close():
            return None

    channel = Channel()
    channel.stdin = channel
    with pytest.raises(node_gate.WorkerError, match="too large"):
        await node_gate._exchange(channel, b"job")


@pytest.mark.skipif(not os.getenv("RJ_TEST_SANDBOX_IMAGE"), reason="Requires a local gVisor worker image")
@pytest.mark.asyncio
async def test_isolated_render_with_mirrored_dependency(catalog):
    root, pack, policy = catalog
    mirror = root / "wheels"
    mirror.mkdir()
    wheel = mirror / "studio_ink-1.0-py3-none-any.whl"
    info = "studio_ink-1.0.dist-info/"
    with zipfile.ZipFile(wheel, "w") as archive:
        archive.writestr("studio_ink.py", "def invert(image): return 1.0 - image\n")
        archive.writestr(info + "METADATA", "Metadata-Version: 2.1\nName: studio-ink\nVersion: 1.0\n")
        archive.writestr(info + "WHEEL", "Wheel-Version: 1.0\nRoot-Is-Purelib: true\nTag: py3-none-any\n")
        archive.writestr(info + "RECORD", "studio_ink.py,,\n")
    (pack / "requirements.txt").write_text("studio-ink==1.0\n")
    (pack / "__init__.py").write_text("""
from studio_ink import invert

class Tint:
    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {"image": ("IMAGE",)}}
    RETURN_TYPES = ("IMAGE",)
    FUNCTION = "apply"

    def apply(self, image):
        return (invert(image),)

NODE_CLASS_MAPPINGS = {"StudioTint": Tint}
""")
    digest, _ = inspect_pack(pack)
    policy["tenants"]["studio"]["filter"] = digest
    policy["wheels"] = {"studio-ink==1.0": {"file": wheel.name, "sha256": sha(wheel.read_bytes())}}
    (root / "policy.json").write_text(json.dumps(policy))
    graph = {
        "1": {"class_type": "EmptyImage", "inputs": {"width": 16, "height": 16, "color": 0xCC8024, "batch_size": 1}},
        "2": {"class_type": "StudioTint", "inputs": {"image": ["1", 0]}},
        "3": {"class_type": "SaveImage", "inputs": {"images": ["2", 0], "filename_prefix": "test"}},
    }
    docker = shutil.which("docker")
    assert docker is not None
    app = node_gate.application(root, os.environ["RJ_TEST_SANDBOX_IMAGE"], docker)
    async with TestClient(TestServer(app), timeout=ClientTimeout(total=360)) as client:
        response = await client.post("/api/r17/v1/node-runs", headers={"X-API-Key": "test"},
                                     json={"pack": "filter", "prompt": graph})
        assert response.status == 200, await response.text()
        result = await response.json()
    assert result["pack_sha256"] == digest
    encoded, = result["files"].values()
    # SaveImage truncates normalized float32 channels to uint8, including values just below an integer.
    color = np.array([0xcc, 0x80, 0x24], dtype=np.float32) / 255
    expected = np.broadcast_to(((1 - color) * 255).astype(np.uint8), (16, 16, 3))
    with Image.open(io.BytesIO(base64.b64decode(encoded))) as image:
        np.testing.assert_array_equal(np.asarray(image), expected)
    assert "StudioTint" not in nodes.NODE_CLASS_MAPPINGS
