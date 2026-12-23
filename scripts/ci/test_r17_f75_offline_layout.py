import gzip
from hashlib import sha256
from io import BytesIO
import json
import tarfile

import pytest

from core.airgapped_sovereign_gpu_appliance.offline_layout import (
    CONFIG,
    LAYER,
    MANIFEST,
    verify_layout,
)


def fixture(path, *, external=False, wrong_diff=False):
    blobs = path / "blobs" / "sha256"
    blobs.mkdir(parents=True)
    (path / "oci-layout").write_text('{"imageLayoutVersion":"1.0.0"}')

    def store(data, media):
        if isinstance(data, dict):
            data = json.dumps(data, separators=(",", ":")).encode()
        digest = sha256(data).hexdigest()
        (blobs / digest).write_bytes(data)
        return {"mediaType": media, "digest": "sha256:" + digest, "size": len(data)}

    b = BytesIO()
    with tarfile.open(fileobj=b, mode="w") as tf:
        content = b"synthetic offline fixture\n"
        member = tarfile.TarInfo("readme.txt")
        member.size = len(content)
        tf.addfile(member, BytesIO(content))
    raw = b.getvalue()
    layer = store(gzip.compress(raw, mtime=0), LAYER + "+gzip")
    if external:
        layer["urls"] = ["https://unavailable.invalid/blob"]
    config = store(
        {
            "os": "linux",
            "architecture": "amd64",
            "config": {"Labels": {"org.atelier.driver-pin": "550.54"}},
            "rootfs": {
                "type": "layers",
                "diff_ids": [
                    "sha256:" + ("0" * 64 if wrong_diff else sha256(raw).hexdigest())
                ],
            },
        },
        CONFIG,
    )
    m = store({"schemaVersion": 2, "config": config, "layers": [layer]}, MANIFEST)
    index = json.dumps({"schemaVersion": 2, "manifests": [m]}).encode()
    (path / "index.json").write_bytes(index)
    return dict(
        tenant="tenant-a",
        cluster="cluster-a",
        expected_index_sha256=sha256(index).hexdigest(),
        expected_manifest_digest=m["digest"],
        expected_driver="550.54",
        authorize=lambda *_: True,
    ), blobs / layer["digest"][7:]


def test_real_gzip_tar_content(tmp_path):
    args, layer = fixture(tmp_path)
    result = verify_layout(tmp_path, **args)
    assert len(result["verified_blobs"]) == 3
    assert result["expanded_layer_bytes"] == 10240
    assert (
        result["verified_blobs"][-1]
        == "sha256:" + sha256(layer.read_bytes()).hexdigest()
    )


def test_tampering_missing_and_symlink(tmp_path):
    args, layer = fixture(tmp_path)
    data = layer.read_bytes()
    layer.write_bytes(bytes([data[0] ^ 1]) + data[1:])
    with pytest.raises(ValueError, match="digest"):
        verify_layout(tmp_path, **args)
    layer.unlink()
    with pytest.raises(FileNotFoundError):
        verify_layout(tmp_path, **args)
    outside = tmp_path / "outside"
    outside.write_bytes(data)
    layer.symlink_to(outside)
    with pytest.raises(OSError):
        verify_layout(tmp_path, **args)


@pytest.mark.parametrize(
    "options,error",
    [({"external": True}, "external descriptor"), ({"wrong_diff": True}, "diff ID")],
)
def test_external_and_invalid_diff(tmp_path, options, error):
    args, _ = fixture(tmp_path, **options)
    with pytest.raises(ValueError, match=error):
        verify_layout(tmp_path, **args)


def test_approval_and_driver(tmp_path):
    args, _ = fixture(tmp_path)
    with pytest.raises(PermissionError):
        verify_layout(tmp_path, **(args | {"authorize": lambda *_: False}))
    with pytest.raises(ValueError, match="driver"):
        verify_layout(tmp_path, **(args | {"expected_driver": "550.55"}))
    with pytest.raises(ValueError, match="index digest"):
        verify_layout(tmp_path, **(args | {"expected_index_sha256": "0" * 64}))
    replies = iter([True, False])
    with pytest.raises(PermissionError):
        verify_layout(tmp_path, **(args | {"authorize": lambda *_: next(replies)}))
