import asyncio
import json
import time
from dataclasses import replace

import pytest
import safetensors.torch as st
import torch
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

from comfy.cli_args import args

if not torch.cuda.is_available():
    args.cpu = True

import comfy.sd
import folder_paths
from app.character_consent import Consent, file_digest, pixel_digest, verify
from comfy.controlnet import ControlNet
from comfy.ldm.arcface import ArcFace
from comfy.ldm.faceid import apply_faceid
from comfy.ldm.flux.model import Flux
from comfy.ldm.wan.model import WanModel
from comfy.patcher_extension import WrappersMP
from comfy_extras.nodes_character_lock import CharacterConsistency, CharacterLock, CharacterShotControl, _weights, align_shots, comfy_entrypoint
from scripts.convert_character_weights import convert
from scripts.sign_character_consent import sign


def adapter(blocks=1):
    params = {
        "image_proj.proj.0.weight": torch.randn(32, 512) * 0.1,
        "image_proj.proj.0.bias": torch.zeros(32),
        "image_proj.proj.2.weight": torch.randn(64, 32) * 0.1,
        "image_proj.proj.2.bias": torch.zeros(64),
        "image_proj.norm.weight": torch.ones(16),
        "image_proj.norm.bias": torch.zeros(16),
    }
    for block in range(blocks):
        for projection in ("to_k_ip", "to_v_ip"):
            params[f"ip_adapter.{2 * block + 1}.{projection}.weight"] = torch.randn(128, 16) * 0.1
    return params


def tiny_model(kind):
    if kind == "wan":
        module = WanModel(dim=128, ffn_dim=256, num_heads=1, num_layers=1,
                          dtype=torch.float32, operations=torch.nn)
    else:
        module = Flux(in_channels=16, out_channels=16, vec_in_dim=None, context_in_dim=32, hidden_size=128,
                      num_heads=1, depth=1, depth_single_blocks=1, axes_dim=[16, 56, 56], theta=10000,
                      mlp_ratio=4, patch_size=2, qkv_bias=True, guidance_embed=False, txt_ids_dims=[],
                      dtype=torch.float32, operations=torch.nn)
    sd = module.state_dict()
    for name, tensor in sd.items():
        if "modulation" in name and not name.endswith(("bias", "weight")):
            tensor.zero_()
    return comfy.sd.load_diffusion_model_state_dict(sd, disable_dynamic=True)


@pytest.fixture
def authority(monkeypatch):
    key = Ed25519PrivateKey.generate()
    monkeypatch.setenv("RJ_CHARACTER_PROJECT", "studio")
    monkeypatch.setenv("RJ_CHARACTER_PUBLIC_KEY", key.public_key().public_bytes_raw().hex())
    return key


@pytest.fixture
def approval():
    return Consent("studio", "cast-a", int(time.time()) + 3600, "ref", "face", "ip", None)


def test_schema_and_stale_prompt_recheck():
    extension = asyncio.run(comfy_entrypoint())
    assert [node.GET_SCHEMA().node_id for node in asyncio.run(extension.get_node_list())] == [
        "CharacterLock", "CharacterShotControl", "CharacterConsistency"]
    assert CharacterLock.fingerprint_inputs() != CharacterLock.fingerprint_inputs()


@pytest.mark.parametrize("field", ["arcface", "adapter", "references", "character", "project", "expires", "lora"])
def test_substitution_is_denied(authority, approval, field):
    token = sign(approval, authority)
    assert verify(token) == approval
    payload = json.loads(token)
    payload[field] = "swapped"
    with pytest.raises(PermissionError):
        verify(json.dumps(payload))


def test_reject_expired_or_foreign_approvals(authority, approval, monkeypatch):
    for invalid in (replace(approval, project="other"), replace(approval, expires=1),
                    replace(approval, expires=True), replace(approval, character="")):
        with pytest.raises(PermissionError):
            verify(sign(invalid, authority))
    with pytest.raises(PermissionError):
        verify(sign(approval, Ed25519PrivateKey.generate()))
    for token in ("", "{}", "[]", '{"signature":"%"}', "null"):
        with pytest.raises(PermissionError):
            verify(token)
    monkeypatch.delenv("RJ_CHARACTER_PUBLIC_KEY")
    with pytest.raises(PermissionError):
        verify(sign(approval, authority))


def test_ordered_pixels_and_lora_bound_before_inference(authority, approval):
    rgb = torch.randint(256, (2, 16, 16, 3), dtype=torch.uint8)
    consent = replace(approval, references=pixel_digest(rgb.numpy()))
    token = sign(consent, authority)
    with pytest.raises(PermissionError, match="references"):
        CharacterLock.execute(None, rgb.flip(0) / 255, token, "", "", 1, "none", 0)
    with pytest.raises(PermissionError, match="LoRA"):
        CharacterLock.execute(None, rgb / 255, token, "", "", 1, "some.safetensors", 1)


@pytest.fixture
def folders(tmp_path, monkeypatch):
    for name in ("arcface", "ipadapter", "loras"):
        root = tmp_path / name
        root.mkdir()
        monkeypatch.setitem(folder_paths.folder_names_and_paths, name, ([str(root)], {".safetensors"}))
    return tmp_path


def test_asset_authentication_and_containment(folders):
    model = folders / "arcface/weights.safetensors"
    st.save_file({"w": torch.ones(1)}, model)
    with pytest.raises(PermissionError, match="weights"):
        _weights("arcface", model.name, "incorrect")
    for bad in ("../weights.safetensors", str(model), "foo.pt"):
        with pytest.raises(ValueError):
            _weights("arcface", bad, "")
    outside = folders / "other.safetensors"
    model.rename(outside)
    model.symlink_to(outside)
    with pytest.raises(ValueError, match="inside"):
        _weights("arcface", model.name, file_digest(outside))


@pytest.mark.parametrize("kind,count", [("flux", 2), ("flux", 1), ("wan", 1)])
def test_native_attention_changes_only_conditional_shots(kind, count):
    model = tiny_model(kind)
    weights = adapter(count)
    lock = apply_faceid(model, weights, torch.randn(1, 512), 0.8)
    assert "patches" not in model.model_options["transformer_options"]
    denoiser = model.get_model_object("diffusion_model")
    args = (torch.randn(2, 16, 2, 4, 4), torch.ones(2), torch.randn(2, 4, 4096)) if kind == "wan" else (
        torch.randn(2, 16, 4, 4), torch.ones(2), torch.randn(2, 4, 32))
    normal = denoiser(*args, transformer_options={})
    opts = dict(lock.model_options["transformer_options"], cond_or_uncond=[0, 1])
    changed = denoiser(*args, transformer_options=opts)
    assert changed.isfinite().all() and not torch.allclose(changed[0], normal[0])
    torch.testing.assert_close(changed[1], normal[1])
    torch.testing.assert_close(denoiser(*args, transformer_options=opts), changed)
    torch.testing.assert_close(denoiser(*args, transformer_options={}), normal)


def test_mismatched_adapter_is_rejected():
    model = tiny_model("wan")
    with pytest.raises(ValueError, match="block count"):
        apply_faceid(model, adapter(2), torch.randn(1, 512), 1)
    weights = adapter()
    weights["ip_adapter.1.to_v_ip.weight"] = torch.empty(64, 16)
    with pytest.raises(ValueError, match="width"):
        apply_faceid(model, weights, torch.randn(1, 512), 1)


def test_depth_and_pose_preserve_upstream_controls():
    pose = ControlNet(torch.nn.Identity())
    depth = ControlNet(torch.nn.Identity())
    first = ControlNet(torch.nn.Identity())
    cond = [[torch.zeros(1), {"control": first}]]
    hint = torch.randn(10, 16, 16, 3)
    pos, neg = CharacterShotControl.execute(cond, cond, pose, hint, 0.7, 0.4, 0.1, 0.9,
                                             depth, torch.randn(1, 8, 8, 3)).result
    c = pos[0][1]["control"]
    assert neg[0][1]["control"] is c
    assert c.strength == 0.4 and c.cond_hint_original.shape == (1, 3, 16, 16)
    assert c.previous_controlnet.strength == 0.7 and c.previous_controlnet.timestep_percent_range == (0.1, 0.9)
    assert c.previous_controlnet.previous_controlnet is first
    assert cond[0][1]["control"] is first and pose.cond_hint_original is depth.cond_hint_original is None
    with pytest.raises(ValueError, match="Connect both"):
        CharacterShotControl.execute(cond, cond, pose, hint, 1, 1, 0, 1, depth)
    with pytest.raises(ValueError, match="shot counts"):
        CharacterShotControl.execute(cond, cond, pose, hint, 1, 1, 0, 1, depth, hint[:2])


def test_signed_lock_lora_ten_shot_gate_and_expiry(folders, authority, approval, monkeypatch):
    arc = folders / "arcface/id.safetensors"
    ip = folders / "ipadapter/wan.safetensors"
    lora = folders / "loras/cast.safetensors"
    encoder = ArcFace((1, 1, 1, 1), torch.nn).eval()
    st.save_file(encoder.state_dict(), arc)
    st.save_file(adapter(), ip)
    name = "diffusion_model.blocks.0.self_attn.q"
    st.save_file({name + ".lora_up.weight": torch.randn(128, 2), name + ".lora_down.weight": torch.randn(2, 128)}, lora)
    rgb = torch.randint(256, (1, 112, 112, 3), dtype=torch.uint8)
    image = rgb / 255
    consent = replace(approval, references=pixel_digest(rgb.numpy()), arcface=file_digest(arc),
                      adapter=file_digest(ip), lora=file_digest(lora))
    model = tiny_model("wan")
    locked, cast = CharacterLock.execute(model, image, sign(consent, authority), arc.name, ip.name,
                                         0.9, lora.name, 0.4).result
    assert name + ".weight" in locked.patches and not model.patches
    torch.testing.assert_close(encoder.embed(image), cast.embedding)
    low, ok, report, passing = CharacterConsistency.execute(cast, image.expand(10, -1, -1, -1), 0.9, True).result
    assert len(passing) == 10
    assert low > 0.999 and ok and len(json.loads(report)["similarity"]) == 10
    assert "embedding" not in report and "signature" not in report
    _, ok, report, passing = CharacterConsistency.execute(cast, torch.cat([image, 1 - image]), 0.9999, False).result
    torch.testing.assert_close(passing, image)
    assert not ok and json.loads(report)["failed_shots"] == [2]
    with pytest.raises(ValueError, match="shots"):
        CharacterConsistency.execute(cast, 1 - image, 0.9999, True)
    wrapper, = locked.get_all_wrappers(WrappersMP.OUTER_SAMPLE)
    assert wrapper(lambda: "ok") == "ok"
    monkeypatch.setattr("app.character_consent.time.time", lambda: approval.expires)
    with pytest.raises(PermissionError, match="expired"):
        wrapper(lambda: pytest.fail("Sampled without valid consent"))
    with pytest.raises(PermissionError, match="expired"):
        CharacterConsistency.execute(cast, image, 0.9, False)


def test_openpose_alignment_and_missing_face():
    points = torch.zeros(70, 3)
    points[36:42, :2] = torch.tensor([38.2946, 51.6963])
    points[42:48, :2] = torch.tensor([73.5318, 51.5014])
    points[30, :2] = torch.tensor([56.0252, 71.7366])
    points[48, :2] = torch.tensor([41.5493, 92.3655])
    points[54, :2] = torch.tensor([70.7299, 92.2041])
    points[:, 2] = 1
    points[:, 0] += 10
    frame = {"canvas_width": 132, "canvas_height": 112, "people": [{"face_keypoints_2d": points.flatten().tolist()}]}
    shots = torch.rand(2, 112, 132, 3)
    aligned = align_shots(shots, [frame, frame])
    torch.testing.assert_close(aligned, shots[:, :, 10:122], atol=3e-5, rtol=0)
    with pytest.raises(ValueError, match="per shot"):
        align_shots(shots, [frame])
    with pytest.raises(ValueError, match="tracked face"):
        align_shots(shots, [frame, dict(frame, people=[])])
    with pytest.raises(ValueError, match="landmarks"):
        align_shots(shots, [frame, dict(frame, people=[{"face_keypoints_2d": []}])])


def test_convert_nested_or_data_parallel_weights(tmp_path):
    source = tmp_path / "weights.pt"
    dest = tmp_path / "ip.safetensors"
    reference = adapter()
    nested = {group: {k.split(".", 1)[1]: v for k, v in reference.items() if k.startswith(group + ".")}
              for group in ("image_proj", "ip_adapter")}
    torch.save(nested, source)
    convert(source, dest)
    torch.testing.assert_close(st.load_file(dest), reference)
    with pytest.raises(FileExistsError):
        convert(source, dest)
    torch.save({"state_dict": {"module.w": torch.ones(1)}}, source)
    convert(source, tmp_path / "face.safetensors")
    assert list(st.load_file(tmp_path / "face.safetensors")) == ["w"]
