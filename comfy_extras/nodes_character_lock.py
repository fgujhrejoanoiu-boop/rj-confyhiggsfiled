import hashlib
import json
import math
from dataclasses import dataclass
from pathlib import Path

import safetensors.torch
import torch
import torch.nn.functional as F

import comfy.sd
import comfy.utils
import folder_paths
import nodes
from app.character_consent import pixel_digest, verify
from comfy.ldm.arcface import ArcFace
from comfy.ldm.faceid import apply_faceid
from comfy.ldm.sam3d_body.utils import warp_affine_batched
from comfy.patcher_extension import WrappersMP
from comfy_api.latest import ComfyExtension, io

Character = io.Custom("CHARACTER_LOCK")


def _names(kind):
    return [name for name in folder_paths.get_filename_list(kind) if name.endswith(".safetensors")]


def _weights(kind: str, name: str, digest: str):
    if not name.endswith(".safetensors") or Path(name).is_absolute() or ".." in Path(name).parts:
        raise ValueError("Expected a local safetensors filename")
    path = folder_paths.get_full_path_or_raise(kind, name)
    if not any(folder_paths.is_within_directory(root, path) for root in folder_paths.get_folder_paths(kind)):
        raise ValueError("Weights must stay inside the configured model folder")
    # Deserialize the exact buffer we authenticated, even if the path is replaced.
    data = Path(path).read_bytes()
    if hashlib.sha256(data).hexdigest() != digest:
        raise PermissionError(f"Consent does not cover these {kind} weights")
    return safetensors.torch.load(data)


@dataclass(repr=False)
class CharacterIdentity:
    consent: str
    embedding: torch.Tensor
    arcface: str

    def sample(self, executor, *args, **kwargs):
        verify(self.consent)
        return executor(*args, **kwargs)


class CharacterLock(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="CharacterLock", display_name="Character Lock (Multi-Shot FaceID)",
            category="model/character",
            description="Reuse the same signed identity across Flux or Wan shots. Use aligned RGB face crops in the signed order.",
            inputs=[
                io.Model.Input("model"), io.Image.Input("references"),
                io.String.Input("consent", multiline=True, dynamic_prompts=False),
                io.Combo.Input("arcface", options=_names("arcface")),
                io.Combo.Input("adapter", options=_names("ipadapter")),
                io.Float.Input("strength", default=1.0, min=0, max=5, step=0.01),
                io.Combo.Input("lora", options=["none", *_names("loras")]),
                io.Float.Input("lora_strength", default=1.0, min=-100, max=100, step=0.01),
            ],
            outputs=[io.Model.Output(display_name="locked model"), Character.Output(display_name="character")],
        )

    @classmethod
    def fingerprint_inputs(cls, **kwargs):
        # Consent can expire or be revoked between identical queued prompts.
        return float("nan")

    @classmethod
    def execute(cls, model, references, consent, arcface, adapter, strength, lora, lora_strength):
        approval = verify(consent)
        if bool(approval.lora) != (lora != "none"):
            raise PermissionError("Select the LoRA specified by the consent")
        pixels = references[..., :3].detach().to(device="cpu", dtype=torch.float32)
        if not torch.isfinite(pixels).all():
            raise ValueError("Invalid reference pixels")
        rgb = pixels.clamp(0, 1).mul(255).round().byte()
        if pixel_digest(rgb.numpy()) != approval.references:
            raise PermissionError("Consent does not cover these references")
        encoder = ArcFace.from_weights(_weights("arcface", arcface, approval.arcface))
        embedding = encoder.embed(rgb.float() / 255).mean(0, keepdim=True)
        if embedding.norm() == 0:
            raise ValueError("References have no shared identity")
        embedding = F.normalize(embedding, dim=1)
        identity = CharacterIdentity(consent, embedding, arcface)
        locked = apply_faceid(model, _weights("ipadapter", adapter, approval.adapter), embedding, strength)
        if approval.lora:
            weights = _weights("loras", lora, approval.lora)
            modified, _ = comfy.sd.load_lora_for_models(locked, None, weights, lora_strength, 0)
            if modified.patches_uuid == locked.patches_uuid:
                raise ValueError("Character LoRA has no compatible weights")
            locked = modified
        locked.add_wrapper(WrappersMP.OUTER_SAMPLE, identity.sample)
        return io.NodeOutput(locked, identity)


class CharacterShotControl(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="CharacterShotControl", display_name="Character Shot (OpenPose + Depth)",
            category="model/character",
            description="Stack pose and depth ControlNets for a shot. Use preprocessed maps and compatible control models.",
            inputs=[
                io.Conditioning.Input("positive"), io.Conditioning.Input("negative"),
                io.ControlNet.Input("pose_control"), io.Image.Input("openpose"),
                io.Float.Input("pose_strength", default=0.8, min=0, max=10, step=0.01),
                io.Float.Input("depth_strength", default=0.5, min=0, max=10, step=0.01),
                io.Float.Input("start_percent", default=0.0, min=0, max=1, step=0.01),
                io.Float.Input("end_percent", default=1.0, min=0, max=1, step=0.01),
                io.ControlNet.Input("depth_control", optional=True), io.Image.Input("depth", optional=True),
                io.Vae.Input("vae", optional=True),
            ],
            outputs=[io.Conditioning.Output(display_name="positive"), io.Conditioning.Output(display_name="negative")],
        )

    @classmethod
    def execute(cls, positive, negative, pose_control, openpose, pose_strength, depth_strength,
                start_percent, end_percent, depth_control=None, depth=None, vae=None):
        if (depth is None) != (depth_control is None):
            raise ValueError("Connect both depth and depth_control")
        if not 0 <= start_percent < end_percent <= 1:
            raise ValueError("Choose a nonempty ControlNet interval")
        apply = nodes.ControlNetApplyAdvanced().apply_controlnet
        pos, neg = apply(positive, negative, pose_control, openpose, pose_strength, start_percent, end_percent, vae)
        if depth is not None:
            if depth.shape[0] != openpose.shape[0] and min(depth.shape[0], openpose.shape[0]) != 1:
                raise ValueError("Match shot counts or use one shared control map")
            if depth.shape[1:3] != openpose.shape[1:3]:
                depth = comfy.utils.common_upscale(depth.movedim(-1, 1), openpose.shape[2], openpose.shape[1],
                                                  "bilinear", "disabled").movedim(1, -1)
            pos, neg = apply(pos, neg, depth_control, depth, depth_strength, start_percent, end_percent, vae)
        return io.NodeOutput(pos, neg)


def align_shots(shots, keypoints):
    """Fit a similarity transform from OpenPose facial landmarks to the ArcFace template."""
    if len(keypoints) != len(shots):
        raise ValueError("Provide one OpenPose frame per shot")
    target = torch.tensor([[38.2946, 51.6963], [73.5318, 51.5014], [56.0252, 71.7366],
                           [41.5493, 92.3655], [70.7299, 92.2041]], dtype=torch.float64)
    transforms = []
    for i, frame in enumerate(keypoints, 1):
        if len(frame["people"]) != 1:
            raise ValueError(f"Provide a single tracked face in shot {i}")
        if frame["canvas_width"] <= 0 or frame["canvas_height"] <= 0:
            raise ValueError(f"Invalid OpenPose canvas in shot {i}")
        values = frame["people"][0].get("face_keypoints_2d", [])
        if len(values) < 55 * 3 or len(values) % 3:
            raise ValueError(f"Missing facial landmarks in shot {i}")
        landmarks = torch.as_tensor(values, dtype=target.dtype).reshape(-1, 3)
        points = torch.stack([landmarks[36:42].mean(0), landmarks[42:48].mean(0), landmarks[30],
                              landmarks[48], landmarks[54]])
        if not points.isfinite().all() or (points[:, 2] <= 0).any():
            raise ValueError(f"Missing facial landmarks in shot {i}")
        source = points[:, :2] * points.new_tensor([shots.shape[2] / frame["canvas_width"],
                                                    shots.shape[1] / frame["canvas_height"]])
        x, y = source.unbind(1)
        zeros, ones = torch.zeros_like(x), torch.ones_like(x)
        design = torch.cat([torch.stack([x, -y, ones, zeros], 1), torch.stack([y, x, zeros, ones], 1)])
        fit = torch.linalg.lstsq(design, target.T.flatten())
        a, b, tx, ty = fit.solution.tolist()
        if fit.rank < 4 or a * a + b * b < 1e-12:
            raise ValueError(f"Degenerate face geometry in shot {i}")
        transforms.append([[a, -b, tx], [b, a, ty]])
    faces = warp_affine_batched(shots[..., :3].movedim(-1, 1).float(), torch.tensor(transforms), (112, 112))
    return faces.movedim(1, -1)


class CharacterConsistency(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="CharacterConsistency", display_name="Character Consistency (ArcFace)",
            category="model/character",
            description="Check aligned crops or frames with OpenPose face landmarks in shot order. Strict mode stops the graph when any score misses the threshold.",
            inputs=[
                Character.Input("character"), io.Image.Input("shots"),
                io.Float.Input("threshold", default=0.90, min=-1, max=1, step=0.01),
                io.Boolean.Input("strict", default=False),
                io.Custom("POSE_KEYPOINT").Input("keypoints", optional=True),
            ],
            outputs=[io.Float.Output(display_name="minimum similarity"), io.Boolean.Output(display_name="passed"),
                     io.String.Output(display_name="shot report"), io.Image.Output(display_name="passing shots")],
        )

    @classmethod
    def execute(cls, character, shots, threshold, strict, keypoints=None):
        approval = verify(character.consent)
        if not math.isfinite(threshold) or not -1 <= threshold <= 1:
            raise ValueError("Use a cosine threshold between -1 and 1")
        if not len(shots):
            raise ValueError("Supply at least one shot")
        faces = align_shots(shots, keypoints) if keypoints is not None else shots
        encoder = ArcFace.from_weights(_weights("arcface", character.arcface, approval.arcface))
        scores = (encoder.embed(faces) @ character.embedding.T).flatten().clamp(-1, 1).tolist()
        failed = [i for i, score in enumerate(scores, 1) if score <= threshold]
        if strict and failed:
            raise ValueError(f"Character similarity missed the threshold on shots {failed}")
        report = {"schema": "r17.character.v1", "project": approval.project, "character": approval.character,
                  "similarity": scores, "threshold": threshold, "failed_shots": failed}
        passing = shots if not failed else shots[[i for i, score in enumerate(scores) if score > threshold]]
        return io.NodeOutput(min(scores), not failed, json.dumps(report, allow_nan=False), passing)


class CharacterExtension(ComfyExtension):
    async def get_node_list(self):
        return [CharacterLock, CharacterShotControl, CharacterConsistency]


async def comfy_entrypoint() -> CharacterExtension:
    return CharacterExtension()
