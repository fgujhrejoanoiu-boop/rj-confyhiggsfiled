"""IP-Adapter FaceID projections and decoupled image attention for Flux and Wan."""
import re

import torch
import torch.nn.functional as F

from comfy.ldm.flux.model import Flux
from comfy.ldm.modules.attention import AttentionTensorContainer, ComfyAttention, optimized_attention
from comfy.ldm.wan.model import WanModel


def _project(weights, embedding):
    def linear(x, prefix):
        return F.linear(x, weights[prefix + ".weight"].float(), weights[prefix + ".bias"].float())

    hidden = F.gelu(linear(embedding, "image_proj.proj.0"))
    tokens = linear(hidden, "image_proj.proj.2")
    norm = weights["image_proj.norm.weight"].float()
    return F.layer_norm(tokens.reshape(1, -1, norm.numel()), norm.shape, norm, weights["image_proj.norm.bias"].float())


def _projections(weights, embedding, width, counts):
    blocks = sorted(int(m[1]) for key in weights if (m := re.fullmatch(r"ip_adapter\.(\d+)\.to_k_ip\.weight", key)))
    if not blocks or len(blocks) not in counts:
        raise ValueError(f"FaceID block count must be {' or '.join(map(str, sorted(counts)))}, got {len(blocks)}")
    tokens = _project(weights, embedding)
    result = []
    for index in blocks:
        pair = []
        for name in ("to_k_ip", "to_v_ip"):
            prefix = f"ip_adapter.{index}.{name}"
            weight = weights[prefix + ".weight"]
            if weight.shape != (width, tokens.shape[-1]):
                raise ValueError(f"FaceID projection {prefix} does not match the denoiser and token width")
            pair.append(F.linear(tokens.to(weight), weight, weights.get(prefix + ".bias")))
        result.append(torch.stack(pair))
    return torch.stack(result)


class FaceIDAttention:
    """Keep just the projected K/V tokens with the patch, never the full adapter."""

    def __init__(self, kv, strength, double_blocks):
        self.kv = kv
        self.strength = strength
        self.double_blocks = double_blocks
        self.comfy_attention = ComfyAttention()
        self.residual_key = f"faceid_{id(self)}"

    def to(self, device):
        if not isinstance(device, torch.dtype) or device in (torch.float16, torch.float32, torch.bfloat16):
            self.kv = self.kv.to(device)
        return self

    def residual(self, q, block, options):
        batch, heads, _, dim = q.shape
        k, v = self.kv[block].to(q).unbind(0)

        def split_heads(x):
            return AttentionTensorContainer(x.view(1, -1, heads, dim).transpose(1, 2).expand(batch, -1, -1, -1))

        delta = optimized_attention(AttentionTensorContainer(q), split_heads(k), split_heads(v), heads,
                                    skip_reshape=True, preferred_attention=self.comfy_attention,
                                    transformer_options=options)
        groups = options.get("cond_or_uncond")
        if groups and 1 in groups:
            # Classifier-free guidance packs whole batches, one per condition.
            enabled = delta.new_tensor([flag != 1 for flag in groups]).repeat_interleave(batch // len(groups))
            delta = delta * enabled.view(batch, 1, 1)
        return delta * self.strength

    def __call__(self, q, k=None, v=None, *, extra_options=None, **kwargs):
        if isinstance(q, dict):  # Wan passes post-attention states and [B, S, H, D] queries.
            options = q["transformer_options"]
            return q["x"] + self.residual(q["q"].transpose(1, 2), options["block_index"], options)

        index = extra_options["block_index"]
        if extra_options["block_type"] == "single":
            index += self.double_blocks
        if index < len(self.kv):
            start, end = extra_options["img_slice"]
            # Flux passes the same block-local options to its paired output patch.
            extra_options[self.residual_key] = self.residual(q[:, :, start:end], index, extra_options)
        return {}

    def flux_output(self, attention, options):
        delta = options.pop(self.residual_key, None)
        if delta is None:
            return attention
        start, end = options["img_slice"]
        return torch.cat((attention[:, :start], attention[:, start:end] + delta, attention[:, end:]), dim=1)


def apply_faceid(model, weights, embedding, strength):
    denoiser = model.get_model_object("diffusion_model")
    if isinstance(denoiser, Flux):
        count = len(denoiser.double_blocks)
        width = denoiser.hidden_size
        counts = {count, count + len(denoiser.single_blocks)}
    elif isinstance(denoiser, WanModel):
        count = len(denoiser.blocks)
        width = denoiser.dim
        counts = {count}
    else:
        raise ValueError("Character Lock requires a Flux or Wan denoiser")
    kv = _projections(weights, embedding, width, counts)
    patch = FaceIDAttention(kv, strength, count)
    patched = model.clone()
    patched.set_model_attn1_patch(patch)
    if isinstance(denoiser, Flux):
        patched.set_model_attn1_output_patch(patch.flux_output)
    return patched
