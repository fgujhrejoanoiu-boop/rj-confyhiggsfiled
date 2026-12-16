import asyncio
import os
from contextlib import contextmanager

import pytest
import torch

from comfy.cli_args import args

if not torch.cuda.is_available():
    args.cpu = True

from comfy.auto_graph import ProfiledDenoiser, SignedEngines, _signing_key, compile_denoiser, lower_fp8
from comfy.model_patcher import ModelPatcher
from comfy.patcher_extension import WrapperExecutor, WrappersMP
from comfy_extras.nodes_torch_compile import AutoGraphCompiler, TorchCompileModel, comfy_entrypoint


def test_signed_cache_is_bound_to_runtime_and_graph(tmp_path):
    key = os.urandom(32)
    cache = SignedEngines(tmp_path, key, "sm90")
    assert cache.load("id") is None
    cache.save("id", b"first")
    cache.save("id", b"second")
    assert cache.load("id") == b"second"
    assert SignedEngines(tmp_path, os.urandom(32), "sm90").load("id") is None
    assert SignedEngines(tmp_path, key, "sm89").load("id") is None
    path = next(tmp_path.iterdir())
    cache.save("../other", b"other")
    other = next(f for f in tmp_path.iterdir() if f != path)
    other.write_bytes(path.read_bytes())
    assert cache.load("../other") is None
    path.write_bytes(path.read_bytes()[:-1] + b"!")
    assert cache.load("id") is None
    path.write_bytes(b"truncated")
    assert cache.load("id") is None
    with pytest.raises(ValueError, match="32-byte"):
        SignedEngines(tmp_path, b"", "sm90")


def test_private_key(tmp_path, monkeypatch):
    monkeypatch.delenv("RJ_TRT_CACHE_KEY_HEX", raising=False)
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path))
    key = _signing_key()
    assert len(key) == 32 and key == _signing_key()
    if os.name == "posix":
        next(tmp_path.rglob("*.key")).chmod(0o640)
        with pytest.raises(PermissionError):
            _signing_key()
    new = os.urandom(32)
    monkeypatch.setenv("RJ_TRT_CACHE_KEY_HEX", new.hex())
    assert _signing_key() == new


@pytest.mark.parametrize("backend,precision", [("tensorrt", "native"), ("auto", "fp8"), ("inductor", "fp8-trtllm"), ("xx", "native"), ("auto", "bad")])
def test_unavailable_or_invalid_modes_fail_explicitly(backend, precision):
    with pytest.raises(ValueError):
        compile_denoiser(torch.nn.Identity(), torch.device("cpu"), backend, precision, True)


class GraphRuntime:
    mode = False

    @contextmanager
    def enable_cudagraphs(self, graph):
        old_mode = self.mode
        self.mode = True
        try:
            yield graph
        finally:
            self.mode = old_mode


@pytest.mark.parametrize("capture", [True, False])
def test_profiles_isolate_inputs_and_restore_capture(capture):
    runtime = GraphRuntime()

    def check(x, context):
        assert runtime.mode == capture
        bounds = {r.dim: (r.min, r.max) for r in x._dynamo_dynamic_range}
        assert bounds == {2: (5, 8), 3: (33, 64), 4: (65, 128)}
        assert context._dynamo_weak_dynamic_indices == {1}
        raise RuntimeError("interrupt")

    x, text = torch.empty(2, 16, 7, 62, 80), torch.empty(2, 77, 8)
    with pytest.raises(RuntimeError, match="interrupt"):
        ProfiledDenoiser(check, runtime, capture)(x, context=text)
    assert not runtime.mode
    for tensor in (x, text):
        assert not hasattr(tensor, "_dynamo_weak_dynamic_indices")


def test_real_inductor_denoiser_patcher_and_shape_changes():
    extension = asyncio.run(comfy_entrypoint())
    assert asyncio.run(extension.get_node_list()) == [TorchCompileModel, AutoGraphCompiler]
    assert AutoGraphCompiler.GET_SCHEMA().node_id == "AutoGraphCompiler"
    cpu = torch.device("cpu")
    model = torch.nn.Module()
    original = torch.nn.Sequential(torch.nn.Linear(4, 8), torch.nn.SiLU())
    model.diffusion_model = original
    patcher = ModelPatcher(model, cpu, cpu)
    patched = AutoGraphCompiler.execute(patcher, "auto", "native", True)[0]
    assert not patcher.get_all_wrappers(WrappersMP.APPLY_MODEL)
    wrappers = patched.get_all_wrappers(WrappersMP.APPLY_MODEL)

    def apply(x):
        assert model.diffusion_model is not original
        if x is None:
            raise ValueError("cancelled")
        return model.diffusion_model(x)

    run = WrapperExecutor.new_class_executor(apply, model, wrappers)
    for n in (2, 3, 9):
        x = torch.randn(n, 4)
        torch.testing.assert_close(run.execute(x), original(x))
        assert model.diffusion_model is original
    with pytest.raises(ValueError, match="cancelled"):
        run.execute(None)
    assert model.diffusion_model is original


def test_modelopt_fp8_dynamo_rewrite():
    pytest.importorskip("modelopt.torch.quantization")
    dense = torch.nn.Linear(16, 32, dtype=torch.bfloat16)
    before = dense.weight.detach().clone()
    rewritten = []

    def backend(gm, inputs):
        rewritten.append(lower_fp8(gm, False))
        return gm.forward

    x = torch.randn(3, 6, 16, dtype=torch.bfloat16)
    output = torch.compile(dense, backend=backend, fullgraph=True)(x)
    assert rewritten == [1]
    assert output.shape == (3, 6, 32)
    assert torch.nn.functional.cosine_similarity(output.float().flatten(), dense(x).float().flatten(), dim=0) > 0.98
    torch.testing.assert_close(dense.weight, before)


@pytest.mark.skipif(not torch.cuda.is_available(), reason="NVIDIA integration")
@pytest.mark.parametrize("precision", ["native", "fp8", "fp8-trtllm"])
def test_gpu_compilation(tmp_path, monkeypatch, precision):
    pytest.importorskip("torch_tensorrt")
    if precision == "fp8-trtllm":
        pytest.importorskip("tensorrt_llm")
    if precision == "fp8":
        pytest.importorskip("modelopt.torch.quantization")
    monkeypatch.setenv("XDG_CACHE_HOME", str(tmp_path))
    monkeypatch.setenv("RJ_TRT_CACHE_KEY_HEX", os.urandom(32).hex())
    device = torch.device("cuda:0")
    model = torch.nn.Sequential(torch.nn.Linear(64, 128), torch.nn.SiLU(), torch.nn.Linear(128, 64),
                                torch.nn.SiLU(), torch.nn.Sigmoid(), torch.nn.Tanh()).to(device, torch.bfloat16)
    graph = compile_denoiser(model, device, "tensorrt", precision, True)
    for n in (24, 30, 40, 24):
        x = torch.randn(2, 8, n, 64, device=device, dtype=torch.bfloat16)
        sim = torch.nn.functional.cosine_similarity(graph(x).float().flatten(), model(x).float().flatten(), dim=0)
        assert sim > 0.98
    assert list(tmp_path.rglob("*.engine"))
