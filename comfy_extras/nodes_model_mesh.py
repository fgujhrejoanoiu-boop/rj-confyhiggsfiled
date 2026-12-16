import atexit
import os
from pathlib import Path

import comfy.model_management as mm
import comfy.sd
import folder_paths
from app.model_mesh import ModelMesh, revision
from comfy.patcher_extension import WrappersMP
from comfy_api.latest import ComfyExtension, io


def _evict_on_oom(executor, *args, **kwargs):
    try:
        return executor(*args, **kwargs)
    except RuntimeError as error:
        if mm.is_oom(error):
            mesh.evict_oldest()
        raise


def _load(kind, name):
    path = mesh.mount(kind, name)

    def load():
        if kind == "diffusion_models":
            return (comfy.sd.load_diffusion_model(str(path)),)
        return comfy.sd.load_checkpoint_guess_config(
            str(path), embedding_directory=folder_paths.get_folder_paths("embeddings"))[:3]

    try:
        result = load()
    except RuntimeError as error:
        if not mm.is_oom(error) or not mesh.evict_oldest():
            raise
    else:
        return result
    # Release the traceback (and failed allocations) before the one loader retry.
    mm.unload_all_models()
    return load()


def _model_outputs(kind, name):
    outputs = _load(kind, name)
    outputs[0].add_wrapper_with_key(WrappersMP.OUTER_SAMPLE, "mesh", _evict_on_oom)
    return io.NodeOutput(*outputs)


class NVMeModelLoader(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="NVMeModelLoader", display_name="NVMe Mesh Diffusion Model",
            category="model/loaders",
            inputs=[io.Combo.Input("model_name", options=mesh.names("diffusion_models"))],
            outputs=[io.Model.Output()],
        )

    @classmethod
    def fingerprint_inputs(cls, model_name):
        return revision(mesh.resolve("diffusion_models", model_name))

    @classmethod
    def execute(cls, model_name):
        return _model_outputs("diffusion_models", model_name)


class NVMeCheckpointLoader(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="NVMeCheckpointLoader", display_name="NVMe Mesh Checkpoint",
            category="model/loaders",
            inputs=[io.Combo.Input("checkpoint", options=mesh.names("checkpoints"))],
            outputs=[io.Model.Output(), io.Clip.Output(), io.Vae.Output()],
        )

    @classmethod
    def fingerprint_inputs(cls, checkpoint):
        return revision(mesh.resolve("checkpoints", checkpoint))

    @classmethod
    def execute(cls, checkpoint):
        return _model_outputs("checkpoints", checkpoint)


class TenantLoRALoader(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="TenantLoRALoader", display_name="NVMe Mesh Encrypted LoRA",
            category="model/loaders",
            inputs=[io.Model.Input("model"), io.Combo.Input("lora_name", options=mesh.names("loras")),
                    io.Float.Input("strength_model", default=1.0, min=-100, max=100, step=0.01),
                    io.Clip.Input("clip", optional=True),
                    io.Float.Input("strength_clip", default=1.0, min=-100, max=100, step=0.01, optional=True)],
            outputs=[io.Model.Output(), io.Clip.Output()],
        )

    @classmethod
    def fingerprint_inputs(cls, lora_name, **kwargs):
        return mesh.lora_version(lora_name)

    @classmethod
    def execute(cls, model, lora_name, strength_model, clip=None, strength_clip=1.0):
        result = comfy.sd.load_lora_for_models(model, clip, mesh.lora(lora_name), strength_model, strength_clip)
        return io.NodeOutput(*result)


class MeshExtension(ComfyExtension):
    async def on_load(self):
        atexit.register(mesh.close)
        for entry in os.environ.get("RJ_MESH_WARM", "").split(","):
            if entry:
                kind, name = entry.split("/", 1)
                mesh.mount(kind, name, warm=True)

    async def get_node_list(self):
        return [NVMeModelLoader, NVMeCheckpointLoader, TenantLoRALoader]


mesh = ModelMesh.from_env(Path(folder_paths.models_dir) / "mesh")


async def comfy_entrypoint() -> MeshExtension:
    return MeshExtension()
