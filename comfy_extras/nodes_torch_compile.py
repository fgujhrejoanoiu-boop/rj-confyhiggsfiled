from typing_extensions import override
from comfy.auto_graph import compile_denoiser
from comfy.patcher_extension import WrappersMP
from comfy_api.torch_helpers.torch_compile import COMPILE_KEY, TORCH_COMPILE_KWARGS, apply_torch_compile_factory
from comfy_api.latest import ComfyExtension, io
from comfy_api.torch_helpers import set_torch_compile_wrapper

def skip_torch_compile_dict(guard_entries):
    return [("transformer_options" not in entry.name) for entry in guard_entries]

class TorchCompileModel(io.ComfyNode):
    @classmethod
    def define_schema(cls) -> io.Schema:
        return io.Schema(
            node_id="TorchCompileModel",
            category="experimental",
            inputs=[
                io.Model.Input("model"),
                io.Combo.Input(
                    "backend",
                    options=["inductor", "cudagraphs"],
                    advanced=True,
                ),
            ],
            outputs=[io.Model.Output()],
            is_experimental=True,
        )

    @classmethod
    def execute(cls, model, backend) -> io.NodeOutput:
        m = model.clone(disable_dynamic=True)
        set_torch_compile_wrapper(model=m, backend=backend, options={"guard_filter_fn": skip_torch_compile_dict})
        return io.NodeOutput(m)


class AutoGraphCompiler(io.ComfyNode):
    @classmethod
    def define_schema(cls) -> io.Schema:
        return io.Schema(
            node_id="AutoGraphCompiler",
            display_name="TensorRT / FP8 Auto-Graph Compiler",
            category="model/optimization",
            description="Compile the denoiser on first use. Auto selects TensorRT on NVIDIA GPUs with Torch-TensorRT installed and TorchInductor otherwise. FP8 requires NVIDIA hardware.",
            inputs=[
                io.Model.Input("model"),
                io.Combo.Input("backend", options=["auto", "tensorrt", "inductor"]),
                io.Combo.Input("precision", options=["native", "fp8", "fp8-trtllm"]),
                io.Boolean.Input("cuda_graphs", default=True),
            ],
            outputs=[io.Model.Output()],
        )

    @classmethod
    def execute(cls, model, backend, precision, cuda_graphs) -> io.NodeOutput:
        m = model.clone(disable_dynamic=True)
        compiled = compile_denoiser(m.get_model_object("diffusion_model"), m.load_device, backend, precision, cuda_graphs)
        m.remove_wrappers_with_key(WrappersMP.APPLY_MODEL, COMPILE_KEY)
        m.model_options.pop(TORCH_COMPILE_KWARGS, None)
        m.add_wrapper_with_key(WrappersMP.APPLY_MODEL, COMPILE_KEY, apply_torch_compile_factory({"diffusion_model": compiled}))
        return io.NodeOutput(m)


class TorchCompileExtension(ComfyExtension):
    @override
    async def get_node_list(self) -> list[type[io.ComfyNode]]:
        return [
            TorchCompileModel,
            AutoGraphCompiler,
        ]


async def comfy_entrypoint() -> TorchCompileExtension:
    return TorchCompileExtension()
