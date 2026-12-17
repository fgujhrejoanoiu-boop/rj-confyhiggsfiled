"""One offline prompt per process. The launcher fixes environment and CLI flags before import."""
import asyncio
import os
import platform
import random

import main
import numpy as np
import torch

import comfyui_version
import execution
import nodes
import server
from app.assets.manager import NoAssets
from app.render_lock import require_match


def configure(seed: int, cpu: bool) -> dict:
    if not cpu and (not torch.cuda.is_available() or torch.version.cuda is None):
        raise RuntimeError("A CUDA worker is required. Use --cpu to record and replay on CPU.")
    random.seed(seed)
    np.random.seed(seed % (2**32))
    torch.manual_seed(seed)
    torch.set_num_threads(1)
    torch.use_deterministic_algorithms(True, warn_only=False)
    torch.backends.cudnn.benchmark = False
    torch.backends.cudnn.deterministic = True
    torch.backends.cudnn.allow_tf32 = False
    torch.backends.cuda.matmul.allow_tf32 = False
    torch.backends.cuda.enable_flash_sdp(False)
    torch.backends.cuda.enable_mem_efficient_sdp(False)
    torch.backends.cuda.enable_cudnn_sdp(False)
    torch.backends.cuda.enable_math_sdp(True)
    device: dict = {"type": "cpu", "architecture": platform.machine(), "isa": torch.backends.cpu.get_cpu_capability()}
    if not cpu:
        torch.cuda.manual_seed_all(seed)
        device = {"type": "cuda", "name": torch.cuda.get_device_name(), "sm": list(torch.cuda.get_device_capability()),
                  "cuda": torch.version.cuda, "cudnn": torch.backends.cudnn.version()}
    return {"python": platform.python_version(), "torch": str(torch.__version__), "numpy": np.__version__,
            "comfy": comfyui_version.__version__, "device": device, "threads": torch.get_num_threads(),
            "algorithms": torch.are_deterministic_algorithms_enabled(), "cudnn_deterministic": torch.backends.cudnn.deterministic,
            "benchmark": torch.backends.cudnn.benchmark, "attention": "math", "tf32": False,
            "cublas": os.environ["CUBLAS_WORKSPACE_CONFIG"], "hash_seed": os.environ["PYTHONHASHSEED"]}


async def render(plan, previous):
    worker = server.PromptServer(asyncio.get_running_loop(), NoAssets(main.args))
    await nodes.init_extra_nodes(init_custom_nodes=False, init_api_nodes=False)
    seed = plan["seeds"]["global"]
    runtime = configure(seed, main.args.cpu)
    if previous is not None:
        require_match(previous, runtime)
    prompt_id, graph = plan["dag_sha256"][:32], plan["prompt"]
    ok, error, outputs, errors = await execution.validate_prompt(prompt_id, graph, None)
    if not ok or errors:
        raise ValueError(f"Invalid graph: {error or sorted(errors)}")
    executor = execution.PromptExecutor(worker, cache_type=execution.CacheType.NONE, cache_args={"ram": 0, "ram_inactive": 0})
    await executor.execute_async(graph, prompt_id, execute_outputs=sorted(outputs))
    if not executor.success:
        raise RuntimeError("Render failed. Inspect the node error on stderr.")
    if (not torch.are_deterministic_algorithms_enabled() or torch.is_deterministic_algorithms_warn_only_enabled()
            or torch.backends.cudnn.benchmark or not torch.backends.cudnn.deterministic):
        raise RuntimeError("A node changed deterministic execution flags")
    return runtime
