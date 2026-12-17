"""Content-addressed render records and frame-by-frame replay checks."""
import hashlib
import itertools
import json
import re
import stat
from pathlib import Path

import av
import numpy as np
from PIL import Image, ImageSequence
from scipy.ndimage import gaussian_filter


FORMAT = "r17.render-lock.v1"
MIN_SSIM = 0.999


def canonical(data) -> bytes:
    return json.dumps(data, sort_keys=True, separators=(",", ":"), allow_nan=False).encode()


def digest(data) -> str:
    return hashlib.sha256(canonical(data)).hexdigest()


def _file_hash(path: Path) -> str:
    sha = hashlib.sha256()
    with path.open("rb") as source:
        for block in iter(lambda: source.read(4 << 20), b""):
            sha.update(block)
    return sha.hexdigest()


def inventory(root: Path) -> dict[str, str]:
    if root.is_symlink() or not root.is_dir():
        raise ValueError(f"Expected an asset directory: {root}")
    files = {}
    for path in sorted(root.iterdir()):
        mode = path.lstat().st_mode
        if stat.S_ISDIR(mode):
            files.update({path.name + "/" + name: val for name, val in inventory(path).items()})
        elif stat.S_ISREG(mode):
            files[path.name] = _file_hash(path)
        else:
            raise ValueError(f"Cannot pin a link or special file: {path}")
    return files


def describe(prompt, seed: int, image: str, assets: Path):
    if not re.fullmatch("sha256:[0-9a-f]{64}", image):
        raise ValueError("Supply the worker's immutable OCI sha256 digest")
    if not isinstance(prompt, dict) or not prompt:
        raise ValueError("Supply a nonempty API-format workflow")
    seeds = {"global": seed}
    graph = {}
    for key, node in prompt.items():
        if not isinstance(node, dict) or not isinstance(node.get("class_type"), str) or not isinstance(node.get("inputs"), dict):
            raise ValueError(f"Invalid API node {key}")
        inputs = node["inputs"]
        for field in ("seed", "noise_seed"):
            if field in inputs:
                seeds[f"{key}.{field}"] = inputs[field]
        # UI labels and canvas coordinates do not affect sampling.
        graph[key] = {"class_type": node["class_type"], "inputs": inputs}
    for label, value in seeds.items():
        if type(value) is not int or not 0 <= value < 2**64:
            raise ValueError(f"Pin {label} to a literal unsigned 64-bit seed")
    graph = json.loads(canonical(graph))
    return {"format": FORMAT, "prompt": graph, "dag_sha256": digest(graph), "seeds": seeds, "oci": image,
            "assets": {name: inventory(assets / name) for name in ("models", "input")}}


def read_record(root: Path, audit: str):
    if not re.fullmatch("[0-9a-f]{64}", audit):
        raise ValueError("Expected the original audit hash")
    manifest = json.loads((root / "lock.json").read_bytes())
    if digest(manifest) != audit or manifest["plan"]["format"] != FORMAT:
        raise ValueError("Render lock authentication failed")
    if manifest["files"] != inventory(root / "output"):
        raise ValueError("Reference outputs changed")
    return manifest


def require_match(recorded, actual):
    for name in sorted(recorded.keys() | actual.keys()):
        if name not in recorded or name not in actual or recorded[name] != actual[name]:
            raise ValueError(f"Replay refused. Changed {name}")


def ssim(reference: np.ndarray, replay: np.ndarray) -> float:
    """Wang et al. Gaussian window, 11x11 and sigma 1.5 for 8-bit channels."""
    if reference.shape != replay.shape or reference.ndim != 3:
        return 0.0

    def weight(x):
        return gaussian_filter(x, sigma=1.5, truncate=3.5)

    scores = []
    for a, b in zip(reference.transpose(2, 0, 1), replay.transpose(2, 0, 1)):
        x, y = a.astype(np.float64), b.astype(np.float64)
        mx, my = weight(x), weight(y)
        vx, vy = weight(x * x) - mx * mx, weight(y * y) - my * my
        covariance = weight(x * y) - mx * my
        c1, c2 = (0.01 * 255) ** 2, (0.03 * 255) ** 2
        values = ((2 * mx * my + c1) * (2 * covariance + c2)) / ((mx**2 + my**2 + c1) * (vx + vy + c2))
        if min(x.shape) > 10:
            values = values[5:-5, 5:-5]
        scores.append(values.mean())
    return float(np.mean(scores))


def _frames(path):
    if path.suffix.lower() in (".mp4", ".webm", ".mkv", ".mov", ".avi"):
        with av.open(str(path)) as container:
            for frame in container.decode(video=0):
                yield frame.to_ndarray(format="rgb24")
    else:
        with Image.open(path) as source:
            for image in ImageSequence.Iterator(source):
                yield np.asarray(image.convert("RGBA" if "A" in image.getbands() else "RGB"))


def compare(reference: Path, recorded: dict, output: Path, generated: dict):
    scores = {}
    identical = recorded == generated
    if recorded.keys() != generated.keys():
        raise ValueError("Replay output set changed")
    for name in recorded:
        if recorded[name] == generated[name]:
            continue
        path = reference / name
        if path.suffix.lower() not in (".png", ".jpg", ".jpeg", ".webp", ".gif", ".mp4", ".webm", ".mkv", ".mov", ".avi"):
            continue
        pairs = itertools.zip_longest(_frames(path), _frames(output / name))
        scores[name] = min((ssim(a, b) if a is not None and b is not None else 0.0 for a, b in pairs), default=0.0)
    changed = [name for name, sha in recorded.items() if generated[name] != sha]
    return {"bit_exact": identical, "changed": changed, "minimum_ssim": scores,
            "meets_target": all(scores.get(name, 0) >= MIN_SSIM for name in changed)}
