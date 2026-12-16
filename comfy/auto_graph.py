"""Dynamo denoiser compilation and authenticated TensorRT engine storage."""
from __future__ import annotations

import hashlib
import hmac
import logging
import os
import secrets
import tempfile
from pathlib import Path
from threading import RLock
from typing import Any, Callable

import torch


class SignedEngines:
    """Storage for Torch-TensorRT's refittable engine cache.

    The blob includes pickled metadata. Authenticate the bytes and their intended
    key *before* handing them back to BaseEngineCache.check for deserialization.
    """

    def __init__(self, directory: Path, key: bytes, runtime: str):
        if len(key) != 32:
            raise ValueError("Use a 32-byte engine signing key")
        self.directory = directory
        directory.mkdir(mode=0o700, parents=True, exist_ok=True)
        self.key = key
        self.runtime = runtime

    def _path(self, name: str) -> Path:
        digest = hashlib.sha256(f"v1\0{self.runtime}\0{name}".encode()).hexdigest()
        return self.directory / f"{digest}.engine"

    def _signature(self, path: Path, blob: bytes) -> bytes:
        mac = hmac.new(self.key, path.name.encode(), "sha256")
        mac.update(blob)
        return mac.digest()

    def save(self, hash: str, blob: bytes, *args, **kwargs) -> None:
        path = self._path(hash)
        with tempfile.NamedTemporaryFile(dir=self.directory, delete=False) as f:
            try:
                f.write(self._signature(path, blob))
                f.write(blob)
                f.close()
                os.replace(f.name, path)
            finally:
                Path(f.name).unlink(missing_ok=True)

    def load(self, hash: str, *args, **kwargs) -> bytes | None:
        path = self._path(hash)
        try:
            with path.open("rb") as f:
                tag = f.read(32)
                blob = f.read()
        except FileNotFoundError:
            return None
        if not hmac.compare_digest(tag, self._signature(path, blob)):
            logging.warning("Rejected unauthenticated TensorRT engine %s", path.name)
            return None
        return blob


def _signing_key() -> bytes:
    if "RJ_TRT_CACHE_KEY_HEX" in os.environ:
        return bytes.fromhex(os.environ["RJ_TRT_CACHE_KEY_HEX"])
    # Keep the secret outside the cache, user data, model and output directories.
    root = Path(os.environ.get("XDG_CONFIG_HOME", Path.home() / ".config")) / "rj-confyhiggsfiled"
    root.mkdir(mode=0o700, parents=True, exist_ok=True)
    path = root / "engine.key"
    if not path.exists():
        with tempfile.NamedTemporaryFile(dir=root) as f:
            f.write(secrets.token_bytes(32))
            f.flush()
            try:
                os.link(f.name, path)
            except FileExistsError:
                pass  # A concurrent worker created the key.
    if path.is_symlink() or not path.is_file() or (os.name == "posix" and path.stat().st_mode & 0o077):
        raise PermissionError("The engine key must be a private regular file (chmod 600)")
    return path.read_bytes()


def _llm_linear(x, weight, bias):
    # TRT-LLM accepts [tokens, K] and [N, K] with one scale per row.
    quantize = torch.ops.tensorrt_llm.vectorized_per_token_fp8_quant
    a, sa = quantize(x.reshape(-1, x.shape[-1]).contiguous())
    b, sb = quantize(weight.contiguous())
    out = torch.ops.trtllm.fp8_rowwise_gemm(a, b, sa.float(), sb.float().reshape(-1), x.dtype)
    out = out.reshape(*x.shape[:-1], weight.shape[0])
    return out if bias is None else out + bias


def lower_fp8(gm: torch.fx.GraphModule, llm: bool) -> int:
    """Lower aligned linear projections only. Preserve graph inputs and parameters."""
    graph = gm.graph
    count = 0
    for node in list(graph.nodes):
        if node.op != "call_function" or node.target not in (torch.nn.functional.linear, torch.ops.aten.linear.default):
            continue
        operands = dict(zip(("input", "weight", "bias"), node.args))
        operands.update(node.kwargs)
        x, weight, bias = operands.get("input"), operands.get("weight"), operands.get("bias")
        if not isinstance(x, torch.fx.Node) or not isinstance(weight, torch.fx.Node):
            continue
        w = weight.meta.get("example_value")
        a = x.meta.get("example_value")
        if w is None or a is None or w.ndim != 2 or w.dtype != a.dtype:
            continue
        if w.dtype not in (torch.bfloat16, torch.float16) or any(d % 16 for d in w.shape):
            continue
        with graph.inserting_before(node):
            if llm:
                result = graph.call_function(_llm_linear, (x, weight, bias))
            else:
                quantized = []
                for operand in (x, weight):
                    scale = graph.call_function(torch.amax, (graph.call_function(torch.abs, (operand,)),))
                    quantized.append(graph.call_function(torch.ops.tensorrt.quantize_op.default,
                                                         (operand, scale, 8, 4, False, False)))
                result = graph.call_function(torch.nn.functional.linear, (*quantized, bias))
            result.meta = node.meta.copy()
        node.replace_all_uses_with(result)
        graph.erase_node(node)
        count += 1
    if count:
        graph.lint()
        gm.recompile()
    return count


def _trt_backend(device: torch.device, precision: str) -> tuple[Any, Any]:
    try:
        if precision == "fp8":
            import modelopt.torch.quantization  # noqa: F401
        elif precision == "fp8-trtllm":
            import tensorrt_llm  # noqa: F401
            if not (hasattr(torch.ops.trtllm, "fp8_rowwise_gemm") and
                    hasattr(torch.ops.tensorrt_llm, "vectorized_per_token_fp8_quant")):
                raise RuntimeError("Install TensorRT-LLM with rowwise FP8 kernels")
        import tensorrt
        import torch_tensorrt
        from torch_tensorrt.dynamo.backend import torch_tensorrt_backend
        from torch_tensorrt.dynamo._engine_cache import BaseEngineCache
    except ImportError as e:
        raise ImportError(f"Missing TensorRT component for {precision}. See docs/auto-graph.md") from e

    class EngineCache(SignedEngines, BaseEngineCache):
        pass

    hardware = (torch.cuda.get_device_name(device), torch.cuda.get_device_capability(device))
    runtime = (torch.__version__, torch.version.cuda, torch_tensorrt.__version__, tensorrt.__version__, hardware, precision)
    directory = Path(os.environ.get("XDG_CACHE_HOME", Path.home() / ".cache")) / "rj-confyhiggsfiled" / "engines"
    cache = EngineCache(directory, _signing_key(), repr(runtime))
    options = dict(device=device, immutable_weights=False, custom_engine_cache=cache,
                   cache_built_engines=True, reuse_cached_engines=True, pass_through_build_failures=True,
                   timing_cache_path=str(directory / "timing.bin"))

    def compile_partition(gm: torch.fx.GraphModule, inputs: list[torch.Tensor]):
        if precision != "native":
            logging.debug("Lowered %s FP8 projections", lower_fp8(gm, precision == "fp8-trtllm"))
        return torch_tensorrt_backend(gm, inputs, options=options)

    return compile_partition, torch_tensorrt.runtime


def profile_input(x: torch.Tensor, dimensions) -> torch.Tensor:
    # Dynamo consumes these ranges when constructing TensorRT optimization
    # profiles. Keep marks off caller-owned latents shared with other samplers.
    view = x.view_as(x)
    for dim in dimensions:
        size = x.shape[dim]
        if size > 2:
            upper = 1 << (size - 1).bit_length()
            torch._dynamo.maybe_mark_dynamic(view, dim, min=upper // 2 + 1, max=upper)
    return view


_graph_lock = RLock()  # Torch-TensorRT's CUDA graph mode is process-wide.


class ProfiledDenoiser(torch.nn.Module):
    def __init__(self, compiled, runtime, cuda_graphs):
        super().__init__()
        self.compiled = compiled
        self.runtime = runtime
        self.cuda_graphs = cuda_graphs

    @property
    def dtype(self):
        return self.compiled.dtype

    def forward(self, x, *args, **kwargs):
        if isinstance(x, torch.Tensor):
            x = profile_input(x, (0, *range(2, x.ndim)))
        context = kwargs.get("context")
        if isinstance(context, torch.Tensor) and context.ndim == 3:
            kwargs["context"] = profile_input(context, (0, 1))
        with _graph_lock:
            if not self.cuda_graphs:
                return self.compiled(x, *args, **kwargs)
            with self.runtime.enable_cudagraphs(self.compiled) as graph:
                return graph(x, *args, **kwargs)


def compile_denoiser(module: torch.nn.Module, device: torch.device, backend: str, precision: str, cuda_graphs: bool) -> Callable:
    if backend not in ("auto", "tensorrt", "inductor") or precision not in ("native", "fp8", "fp8-trtllm"):
        raise ValueError("Unknown compiler or precision")
    cuda = device.type == "cuda" and torch.version.cuda is not None
    if precision != "native":
        if backend == "inductor" or not cuda or torch.cuda.get_device_capability(device) < (8, 9):
            raise ValueError("FP8 requires TensorRT on NVIDIA SM 8.9 or newer")
        if precision == "fp8-trtllm" and torch.cuda.get_device_capability(device) < (9, 0):
            raise ValueError("Rowwise FP8 requires SM 9.0 or newer")
    if backend == "tensorrt" and not cuda:
        raise ValueError("TensorRT requires an NVIDIA CUDA device")
    if cuda and backend != "inductor":
        try:
            compiler, runtime = _trt_backend(device, precision)
        except ImportError:
            if backend != "auto" or precision != "native":
                raise
            logging.info("TensorRT unavailable, using TorchInductor")
        else:
            return ProfiledDenoiser(torch.compile(module, backend=compiler), runtime, cuda_graphs)
    return torch.compile(module, backend="inductor", dynamic=True,
                         options={"triton.cudagraphs": cuda and cuda_graphs})
