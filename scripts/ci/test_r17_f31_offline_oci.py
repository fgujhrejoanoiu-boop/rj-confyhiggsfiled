"""Offline byte-level OCI and detached signature fixture tests."""

import gzip
import io
import json
import tarfile

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
import pytest

from core.deploy_sovereign.offline_oci import (
    CONFIG,
    INDEX,
    MANIFEST,
    OfflineOciVerifier,
    digest,
    release_statement,
)
from core.deploy_sovereign.air_gapped_sovereign_docker_helm_bundle_service import (
    SovereignBundleService,
)
from core.r17_platform.db import R17Batch1Database


def test_signed_offline_oci(tmp_path):
    def tar(name, body):
        f = io.BytesIO()
        with tarfile.open(fileobj=f, mode="w") as t:
            info = tarfile.TarInfo(name)
            info.size = len(body)
            t.addfile(info, io.BytesIO(body))
        return f.getvalue()

    layer = tar("hello.txt", b"hello")
    zipped = gzip.compress(layer, mtime=0)
    blobs = {}

    def desc(data, kind):
        key = digest(data)
        blobs[key] = data
        return {"mediaType": kind, "digest": key, "size": len(data)}

    def encode(value):
        return json.dumps(value, sort_keys=True, separators=(",", ":")).encode()

    config = desc(
        encode(
            {
                "architecture": "amd64",
                "os": "linux",
                "rootfs": {"type": "layers", "diff_ids": [digest(layer)]},
            }
        ),
        CONFIG,
    )
    manifest = desc(
        encode(
            {
                "schemaVersion": 2,
                "mediaType": MANIFEST,
                "config": config,
                "layers": [desc(zipped, "application/vnd.oci.image.layer.v1.tar+gzip")],
            }
        ),
        MANIFEST,
    )
    index = encode({"schemaVersion": 2, "mediaType": INDEX, "manifests": [manifest]})
    chart = gzip.compress(
        tar("fixture/Chart.yaml", b"apiVersion: v2\nname: fixture\nversion: 1.0.0\n"),
        mtime=0,
    )
    key = Ed25519PrivateKey.generate()
    db = R17Batch1Database.from_sqlite_path(tmp_path / "release.db")
    service = SovereignBundleService(db, signing_secret=b"fixture" * 8)
    row, _ = service.create_or_replay(
        tenant_id="a",
        actor_id="alice",
        idempotency_key="release",
        raw_payload={
            "release_tag": "v1",
            "chart_version": "1.0",
            "image_digests": [manifest["digest"]],
            "gitops_revision": "abc",
        },
    )
    release = row["id"]
    enabled = True

    def policy(t, a, r, v):
        return enabled and (t, a, r, v) == ("a", "alice", release, 1)

    worker = OfflineOciVerifier(
        service.repo, public_key=key.public_key(), authorize=policy
    )
    sig = key.sign(
        release_statement(
            tenant="a",
            release=release,
            version=1,
            metadata_digest=row["payload"]["manifest_digest"],
            index=index,
            chart=chart,
        )
    )
    args = dict(
        tenant="a",
        actor="alice",
        release=release,
        version=1,
        index=index,
        chart=chart,
        blobs=blobs,
        signature=sig,
    )
    actual = worker.verify(**args)
    assert actual["verified_blob_count"] == 3 and actual["chart_digest"] == digest(
        chart
    )
    assert actual["image_digests"] == [manifest["digest"]]
    assert (
        service.get(tenant_id="a", resource_id=release)["payload"]["cluster_verified"]
        is False
    )
    with pytest.raises(InvalidSignature):
        worker.verify(**(args | {"chart": chart + b"x"}))
    for b in (
        {k: v for k, v in blobs.items() if k != digest(zipped)},
        blobs | {digest(zipped): b"wrong"},
        blobs | {digest(b"extra"): b"extra"},
    ):
        with pytest.raises(ValueError):
            worker.verify(**(args | {"blobs": b}))
    for change in ({"tenant": "b"}, {"actor": "mallory"}, {"version": 2}):
        with pytest.raises(PermissionError):
            worker.verify(**(args | change))
    # Even correctly signed external descriptors are refused.
    bad = encode(
        {
            "schemaVersion": 2,
            "mediaType": INDEX,
            "manifests": [manifest | {"urls": ["https://invalid.example/blob"]}],
        }
    )
    bad_sig = key.sign(
        release_statement(
            tenant="a",
            release=release,
            version=1,
            metadata_digest=row["payload"]["manifest_digest"],
            index=bad,
            chart=chart,
        )
    )
    with pytest.raises(ValueError, match="external"):
        worker.verify(**(args | {"index": bad, "signature": bad_sig}))
    enabled = False
    with pytest.raises(PermissionError):
        worker.verify(**args)
    enabled = True
    service.update(
        tenant_id="a",
        actor_id="alice",
        resource_id=release,
        raw_payload={"expected_version": 1, "status": "archived"},
    )
    with pytest.raises(PermissionError):
        worker.verify(**args)
