import asyncio
import mmap
import os
from concurrent.futures import ThreadPoolExecutor
from unittest.mock import Mock

import pytest
import safetensors.torch as st
from safetensors import SafetensorError
import torch

from comfy.cli_args import args

if not torch.cuda.is_available():
    args.cpu = True

from app.model_mesh import ModelMesh, seal_lora
from comfy.ldm.wan.model import WanModel
from comfy_extras import nodes_model_mesh as nodes


@pytest.fixture
def mesh(tmp_path, monkeypatch):
    local, fabric = tmp_path / "local", tmp_path / "fabric"
    for root in (local, fabric):
        for kind in ("diffusion_models", "checkpoints", "tenants/a/loras", "tenants/b/loras"):
            (root / kind).mkdir(parents=True)
    key = tmp_path / "secret"
    key.write_bytes(os.urandom(32))
    store = ModelMesh([local, fabric], "a", key, capacity=2)
    monkeypatch.setattr(nodes, "mesh", store)
    yield store
    store.close()


def write(path):
    st.save_file({"w": torch.arange(4)}, path)
    return path


def test_local_replica_and_fallback(mesh):
    local, fabric = mesh.roots
    name = "a.safetensors"
    remote = write(fabric / "diffusion_models" / name)
    assert mesh.mount("diffusion_models", name) == remote
    replica = write(local / "diffusion_models" / name)
    assert mesh.names("diffusion_models") == [name]
    assert mesh.mount("diffusion_models", name) == replica
    replica.unlink()
    assert mesh.mount("diffusion_models", name) == remote


def test_warm_and_atomic_refresh(mesh, monkeypatch):
    path = write(mesh.roots[0] / "checkpoints/a.safetensors")
    monkeypatch.setenv("RJ_MESH_WARM", "checkpoints/a.safetensors")
    extension = asyncio.run(nodes.comfy_entrypoint())
    asyncio.run(extension.on_load())
    before = nodes.NVMeCheckpointLoader.fingerprint_inputs(path.name)
    entry = mesh.mounts[path]
    write(path.with_suffix(".new")).replace(path)
    assert nodes.NVMeCheckpointLoader.fingerprint_inputs(path.name) != before
    mesh.mount("checkpoints", path.name)
    assert entry.mapping.closed
    assert mesh.mounts[path].mapping[:] == path.read_bytes()


def test_lru_and_pin_budget(mesh, monkeypatch):
    mesh.capacity = 3
    mesh.pin_bytes = 2 * mmap.PAGESIZE
    monkeypatch.setattr("app.model_mesh._pin", lambda mapping, length: length)
    a, b, c = [write(mesh.roots[0] / "diffusion_models" / f"{k}.safetensors") for k in "abc"]
    for path in (a, b, a, c):
        mesh.mount("diffusion_models", path.name)
    assert list(mesh.mounts) == [a, c]
    assert mesh.pinned == mesh.pin_bytes
    mesh.close()
    assert mesh.pinned == 0 and not mesh.evict_oldest()


def test_concurrent_readers_coalesce(mesh):
    path = write(mesh.roots[0] / "checkpoints/a.safetensors")
    with ThreadPoolExecutor(4) as pool:
        assert list(pool.map(lambda _: mesh.mount("checkpoints", path.name), range(12))) == [path] * 12
    assert list(mesh.mounts) == [path]


@pytest.mark.parametrize("name", ["../bad.safetensors", "foo.safetensors/../../bar", "/outside/x.safetensors",
                                  "foo\\bar.safetensors", "foo.pt", "a.safetensors.enc", "a\0b.safetensors"])
def test_reject_untrusted_paths(mesh, name):
    with pytest.raises(ValueError):
        mesh.mount("checkpoints", name)


def test_symlink_and_invalid_data(mesh, tmp_path):
    path = mesh.roots[0] / "checkpoints/x.safetensors"
    path.symlink_to(write(tmp_path / "outside.safetensors"))
    assert mesh.names("checkpoints") == []
    with pytest.raises(FileNotFoundError):
        mesh.mount("checkpoints", path.name)
    path.unlink()
    path.write_bytes(b"invalid")
    with pytest.raises(SafetensorError):
        mesh.mount("checkpoints", path.name)
    assert not mesh.mounts


def test_encrypted_weights_bound_to_tenant_name_key_and_ciphertext(mesh, tmp_path):
    source = write(tmp_path / "lora.safetensors")
    path = mesh.roots[1] / "tenants/a/loras/cast.safetensors.enc"
    seal_lora(source, path, "a", mesh.key_file)
    original = path.read_bytes()
    assert source.read_bytes() not in original
    assert mesh.names("loras") == [path.name]
    torch.testing.assert_close(mesh.lora(path.name)["w"], torch.arange(4))
    other = mesh.roots[1] / "tenants/b/loras" / path.name
    other.write_bytes(original)
    with pytest.raises(ValueError, match="authentication"):
        ModelMesh(mesh.roots, "b", mesh.key_file).lora(path.name)
    renamed = path.with_name("wrong.safetensors.enc")
    renamed.write_bytes(original)
    with pytest.raises(ValueError, match="authentication"):
        mesh.lora(renamed.name)
    path.write_bytes(original[:-1] + bytes([original[-1] ^ 1]))
    with pytest.raises(ValueError, match="authentication"):
        mesh.lora(path.name)
    path.write_bytes(original)
    before = mesh.lora_version(path.name)
    mesh.key_file.write_bytes(os.urandom(32))
    assert mesh.lora_version(path.name) != before
    with pytest.raises(ValueError, match="authentication"):
        mesh.lora(path.name)
    mesh.key_file.write_bytes(b"bad")
    with pytest.raises(ValueError, match="32-byte"):
        mesh.lora(path.name)


def test_unconfigured_tenant_fails_closed(mesh):
    empty = ModelMesh(mesh.roots)
    assert not empty.names("loras")
    with pytest.raises(PermissionError):
        empty.lora("cast.safetensors.enc")
    with pytest.raises(ValueError):
        ModelMesh(mesh.roots, "../b", mesh.key_file)


def test_oom_evicts_oldest_and_retries_loader_once(mesh, monkeypatch):
    for name in ("a.safetensors", "b.safetensors"):
        write(mesh.roots[0] / "diffusion_models" / name)
    first = mesh.mount("diffusion_models", "a.safetensors")
    loader = Mock(side_effect=[torch.OutOfMemoryError(), "ok"])
    monkeypatch.setattr(nodes.comfy.sd, "load_diffusion_model", loader)
    unload = Mock()
    monkeypatch.setattr(nodes.mm, "unload_all_models", unload)
    assert nodes._load("diffusion_models", "b.safetensors") == ("ok",)
    assert first not in mesh.mounts and loader.call_count == 2
    unload.assert_called_once()
    with pytest.raises(RuntimeError, match="format"):
        nodes._evict_on_oom(Mock(side_effect=RuntimeError("format")))
    assert len(mesh.mounts) == 1
    with pytest.raises(torch.OutOfMemoryError):
        nodes._evict_on_oom(Mock(side_effect=torch.OutOfMemoryError()))
    assert not mesh.mounts


def test_mounted_wan_and_encrypted_low_rank_adapter(mesh, tmp_path):
    wan = WanModel(dim=128, ffn_dim=256, num_heads=1, num_layers=1, dtype=torch.float32, operations=torch.nn)
    path = mesh.roots[0] / "diffusion_models/wan.safetensors"
    sd = wan.state_dict()
    for name, tensor in sd.items():
        if "modulation" in name:
            tensor.zero_()
    st.save_file(sd, path)
    model = nodes.NVMeModelLoader.execute(path.name)[0]
    source = tmp_path / "adapter.safetensors"
    key = "diffusion_model.blocks.0.self_attn.q"
    st.save_file({key + ".lora_up.weight": torch.randn(128, 2), key + ".lora_down.weight": torch.randn(2, 128)}, source)
    encrypted = mesh.roots[1] / "tenants/a/loras/wan.safetensors.enc"
    seal_lora(source, encrypted, "a", mesh.key_file)
    patched = nodes.TenantLoRALoader.execute(model, encrypted.name, 0.3)[0]
    assert key + ".weight" in patched.patches and not model.patches
    assert patched.patches[key + ".weight"][0][0] == 0.3
