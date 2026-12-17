import json
from pathlib import Path

import numpy as np
import pytest
from PIL import Image

from app import render_lock as lock

IMAGE = "sha256:" + "f" * 64


@pytest.fixture
def assets(tmp_path):
    (tmp_path / "input").mkdir()
    (tmp_path / "models/diffusion_models").mkdir(parents=True)
    (tmp_path / "models/diffusion_models/model.safetensors").write_bytes(b"weights")
    (tmp_path / "input/photo").write_bytes(b"input")
    return tmp_path


@pytest.fixture
def graph():
    return {"1": {"class_type": "ImageAddNoise", "inputs": {"image": ["0", 0], "strength": 0.2, "seed": 2**64 - 1}},
            "0": {"class_type": "LoadImage", "inputs": {"image": "photo"}}}


def test_hash_includes_values_and_links_ignores_canvas(graph, assets):
    original = lock.describe(graph, 37, IMAGE, assets)
    assert original["seeds"] == {"global": 37, "1.seed": 2**64 - 1}
    graph["1"]["_meta"] = {"title": "Noise"}
    assert lock.describe(dict(reversed(graph.items())), 37, IMAGE, assets) == original
    for field, value in [("image", ["0", 1]), ("strength", 0.1), ("seed", 2)]:
        altered = json.loads(json.dumps(graph))
        altered["1"]["inputs"][field] = value
        assert lock.describe(altered, 37, IMAGE, assets)["dag_sha256"] != original["dag_sha256"]


@pytest.mark.parametrize("value", [-1, 2**64, True, None, [1, 0], 1.25, "123"])
def test_literal_seeds_only(graph, assets, value):
    graph["0"]["inputs"]["noise_seed"] = value
    with pytest.raises(ValueError, match="0.noise_seed"):
        lock.describe(graph, 0, IMAGE, assets)


@pytest.mark.parametrize("image", ["", "latest", "sha256:abc", "sha256:" + "x" * 64])
def test_oci_digest_required(graph, assets, image):
    with pytest.raises(ValueError):
        lock.describe(graph, 0, image, assets)


@pytest.mark.parametrize("change", ["oci", "seeds", "models", "input"])
def test_refuse_drift(graph, assets, change):
    plan = lock.describe(graph, 0, IMAGE, assets)
    if change in ("models", "input"):
        (assets / change / "unexpected").write_bytes(b"changed")
    after = lock.describe(graph, int(change == "seeds"), IMAGE.replace("f", "e") if change == "oci" else IMAGE, assets)
    with pytest.raises(ValueError, match="assets" if change in ("models", "input") else change):
        lock.require_match(plan, after)


def test_no_symlink_assets(assets):
    (assets / "models/link").symlink_to(assets / "input")
    with pytest.raises(ValueError, match="link"):
        lock.inventory(assets)


@pytest.mark.parametrize("tamper", ["reference", "graph", "digest", "runtime"])
def test_external_audit_anchor(assets, graph, tamper):
    (assets / "output").mkdir()
    file = assets / "output/result.png"
    file.write_bytes(b"image")
    record = {"plan": lock.describe(graph, 0, IMAGE, assets), "files": lock.inventory(file.parent), "runtime": {"device": "cpu"}}
    audit = lock.digest(record)
    path = assets / "lock.json"
    path.write_bytes(lock.canonical(record))
    assert lock.read_record(assets, audit) == record
    if tamper == "reference":
        file.write_bytes(b"replaced")
    elif tamper == "graph":
        record["plan"]["prompt"]["1"]["inputs"]["seed"] = 10
    elif tamper == "runtime":
        record["runtime"]["device"] = "cuda"
    else:
        audit = "0" * 64
    path.write_bytes(lock.canonical(record))
    with pytest.raises(ValueError):
        lock.read_record(assets, audit)


def test_ssim_accepts_minor_delta_and_rejects_difference():
    x = np.full((30, 45, 3), 100, dtype=np.uint8)
    assert lock.ssim(x, x) == pytest.approx(1)
    assert 0.999 < lock.ssim(x, x + 1) < 1
    assert lock.ssim(x, x * 2) < 0.9
    assert lock.ssim(x, x[:2]) == 0


def test_compare_all_frames_and_unexpected_outputs(tmp_path):
    a, b = tmp_path / "reference", tmp_path / "replay"
    a.mkdir()
    b.mkdir()
    red = Image.new("RGB", (16, 16), "red")
    blue = Image.new("RGB", (16, 16), "blue")

    def report():
        return lock.compare(a, lock.inventory(a), b, lock.inventory(b))

    red.save(a / "test.gif", save_all=True, append_images=[blue])
    with pytest.raises(ValueError, match="set"):
        report()
    red.save(b / "test.gif")
    assert not report()["meets_target"]
    assert report()["minimum_ssim"] == {"test.gif": 0.0}
    (b / "test.gif").write_bytes((a / "test.gif").read_bytes())
    assert report()["bit_exact"] and report()["meets_target"]
    for path in [a, b]:
        (path / "weights.latent").write_text(path.name)
    assert not report()["bit_exact"] and not report()["meets_target"]


def test_matching_pixels_different_container(tmp_path: Path):
    old, new = tmp_path / "old", tmp_path / "new"
    old.mkdir()
    new.mkdir()
    for level, directory in enumerate((old, new)):
        Image.new("RGB", (16, 16), "green").save(directory / "a.png", compress_level=level)
    result = lock.compare(old, lock.inventory(old), new, lock.inventory(new))
    assert result["meets_target"] and not result["bit_exact"]
    assert result["minimum_ssim"]["a.png"] == pytest.approx(1)
