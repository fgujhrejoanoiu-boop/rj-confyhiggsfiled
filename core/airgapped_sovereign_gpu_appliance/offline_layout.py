"""Strict, bounded, read-only OCI layout verification; never pulls or executes."""

from __future__ import annotations

import gzip
from hashlib import sha256
from io import BytesIO
import json
import os
from pathlib import Path
import re
import stat
from typing import Callable

DIGEST = re.compile(r"sha256:[0-9a-f]{64}")
MANIFEST = "application/vnd.oci.image.manifest.v1+json"
CONFIG = "application/vnd.oci.image.config.v1+json"
LAYER = "application/vnd.oci.image.layer.v1.tar"
MAX_BLOB = 32 * 1024 * 1024
MAX_TOTAL = 64 * 1024 * 1024


def _json(data: bytes) -> dict:
    def unique(pairs):
        d = {}
        for k, v in pairs:
            if k in d:
                raise ValueError("duplicate JSON key")
            d[k] = v
        return d

    if len(data) > 1024 * 1024:
        raise ValueError("JSON metadata too large")
    value = json.loads(data, object_pairs_hook=unique)
    if not isinstance(value, dict):
        raise ValueError("JSON object required")
    return value


def _read(parent: int, name: str, limit: int) -> bytes:
    fd = os.open(name, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=parent)
    try:
        info = os.fstat(fd)
        if not stat.S_ISREG(info.st_mode) or info.st_size > limit:
            raise ValueError("not a bounded regular file")
        with os.fdopen(fd, "rb", closefd=False) as stream:
            data = stream.read(limit + 1)
        if len(data) != info.st_size or len(data) > limit:
            raise ValueError("file size changed")
        return data
    finally:
        os.close(fd)


def verify_layout(
    path: Path,
    *,
    tenant: str,
    cluster: str,
    expected_index_sha256: str,
    expected_manifest_digest: str,
    expected_driver: str,
    authorize: Callable[[str, str, str, str, str], bool],
) -> dict[str, object]:
    """Check one Linux amd64 image and all local referenced blobs, no extraction.

    The caller must provide a trusted root path and independently approved digests.
    """
    if (
        not tenant
        or not cluster
        or not re.fullmatch(r"[0-9a-f]{64}", expected_index_sha256)
        or not DIGEST.fullmatch(expected_manifest_digest)
        or not re.fullmatch(r"[0-9]+\.[0-9]+(?:\.[0-9]+)?", expected_driver)
        or not authorize(
            tenant,
            cluster,
            expected_index_sha256,
            expected_manifest_digest,
            expected_driver,
        )
    ):
        raise PermissionError("layout not approved")
    flags = os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW
    root = os.open(path, flags)
    try:
        if _json(_read(root, "oci-layout", 1024)) != {"imageLayoutVersion": "1.0.0"}:
            raise ValueError("unsupported layout")
        index_bytes = _read(root, "index.json", 1024 * 1024)
        if sha256(index_bytes).hexdigest() != expected_index_sha256:
            raise ValueError("index digest mismatch")
        index = _json(index_bytes)
        manifests = index.get("manifests")
        if (
            index.get("schemaVersion") != 2
            or not isinstance(manifests, list)
            or len(manifests) != 1
        ):
            raise ValueError("one OCI image required")
        descriptor = manifests[0]
        if (
            not isinstance(descriptor, dict)
            or descriptor.get("digest") != expected_manifest_digest
        ):
            raise ValueError("unexpected image manifest")
        blobs_root = os.open("blobs", flags, dir_fd=root)
        try:
            blobs = os.open("sha256", flags, dir_fd=blobs_root)
            try:
                total = 0
                expanded_total = 0
                verified = []

                def read_blob(desc, media_types, limit):
                    nonlocal total
                    if (
                        not isinstance(desc, dict)
                        or desc.get("mediaType") not in media_types
                        or "urls" in desc
                        or "data" in desc
                        or not isinstance(desc.get("digest"), str)
                        or not DIGEST.fullmatch(desc["digest"])
                        or type(desc.get("size")) is not int
                        or not 1 <= desc["size"] <= limit
                    ):
                        raise ValueError("unsupported or external descriptor")
                    total += desc["size"]
                    if total > MAX_TOTAL:
                        raise ValueError("layout byte cap exceeded")
                    value = _read(blobs, desc["digest"][7:], desc["size"])
                    if (
                        len(value) != desc["size"]
                        or "sha256:" + sha256(value).hexdigest() != desc["digest"]
                    ):
                        raise ValueError("blob digest/size mismatch")
                    verified.append(desc["digest"])
                    return value

                manifest = _json(read_blob(descriptor, {MANIFEST}, 1024 * 1024))
                if (
                    manifest.get("schemaVersion") != 2
                    or manifest.get("subject") is not None
                ):
                    raise ValueError("unsupported manifest")
                config = _json(read_blob(manifest.get("config"), {CONFIG}, 1024 * 1024))
                if config.get("os") != "linux" or config.get("architecture") != "amd64":
                    raise ValueError("unsupported platform")
                labels = config.get("config", {}).get("Labels", {})
                if labels.get("org.atelier.driver-pin") != expected_driver:
                    raise ValueError("declared driver pin mismatch")
                layers = manifest.get("layers")
                rootfs = config.get("rootfs", {})
                diff_ids = rootfs.get("diff_ids")
                if (
                    not isinstance(layers, list)
                    or not 1 <= len(layers) <= 32
                    or rootfs.get("type") != "layers"
                    or not isinstance(diff_ids, list)
                    or len(diff_ids) != len(layers)
                ):
                    raise ValueError("invalid layer inventory")
                for desc, diff_id in zip(layers, diff_ids, strict=True):
                    data = read_blob(desc, {LAYER, LAYER + "+gzip"}, MAX_BLOB)
                    if desc["mediaType"].endswith("+gzip"):
                        with gzip.GzipFile(fileobj=BytesIO(data)) as stream:
                            raw = stream.read(MAX_BLOB + 1)
                    else:
                        raw = data
                    expanded_total += len(raw)
                    if len(raw) > MAX_BLOB or expanded_total > MAX_TOTAL:
                        raise ValueError("expanded layer cap exceeded")
                    if "sha256:" + sha256(raw).hexdigest() != diff_id:
                        raise ValueError("layer diff ID mismatch")
            finally:
                os.close(blobs)
        finally:
            os.close(blobs_root)
    finally:
        os.close(root)
    if not authorize(
        tenant,
        cluster,
        expected_index_sha256,
        expected_manifest_digest,
        expected_driver,
    ):
        raise PermissionError("layout approval changed")
    return {
        "index_sha256": expected_index_sha256,
        "manifest_digest": expected_manifest_digest,
        "verified_blobs": verified,
        "compressed_bytes": total,
        "expanded_layer_bytes": expanded_total,
        "declared_driver_pin": expected_driver,
        "scope": "local-oci-content-verification",
    }
