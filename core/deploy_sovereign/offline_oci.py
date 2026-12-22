"""Verify a bounded offline OCI image set and a detached release signature."""

from __future__ import annotations

import gzip
import io
import hashlib
import json
import re
from collections.abc import Callable, Mapping
from typing import Any

from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey

from core.r17_platform.db import R17FeatureRepository
from core.r17_platform.resilience import canonical_json

INDEX = "application/vnd.oci.image.index.v1+json"
MANIFEST = "application/vnd.oci.image.manifest.v1+json"
CONFIG = "application/vnd.oci.image.config.v1+json"
LAYER = {
    "application/vnd.oci.image.layer.v1.tar",
    "application/vnd.oci.image.layer.v1.tar+gzip",
}
DIGEST = re.compile(r"sha256:[a-f0-9]{64}")
MAX_TOTAL = 128 * 1024 * 1024


def digest(data: bytes) -> str:
    return "sha256:" + hashlib.sha256(data).hexdigest()


def _json(data: bytes) -> dict[str, Any]:
    if len(data) > 2_000_000:
        raise ValueError("OCI metadata size")

    def pairs(items):
        value = {}
        for key, val in items:
            if key in value:
                raise ValueError("duplicate OCI JSON field")
            value[key] = val
        return value

    value = json.loads(data, object_pairs_hook=pairs)
    if not isinstance(value, dict):
        raise ValueError("OCI metadata object")
    return value


def release_statement(
    *,
    tenant: str,
    release: str,
    version: int,
    metadata_digest: str,
    index: bytes,
    chart: bytes,
) -> bytes:
    return canonical_json(
        {
            "type": "r17-f31-offline-release-v1",
            "tenant": tenant,
            "release": release,
            "version": version,
            "metadata_digest": metadata_digest,
            "index": digest(index),
            "chart": digest(chart),
        }
    ).encode()


class OfflineOciVerifier:
    def __init__(
        self,
        repo: R17FeatureRepository,
        *,
        public_key: Ed25519PublicKey,
        authorize: Callable[[str, str, str, int], bool],
    ):
        self.repo = repo
        self.public_key = public_key
        self.authorize = authorize

    def verify(
        self,
        *,
        tenant: str,
        actor: str,
        release: str,
        version: int,
        index: bytes,
        chart: bytes,
        blobs: Mapping[str, bytes],
        signature: bytes,
    ) -> dict[str, Any]:
        def current():
            rec = self.repo.get_by_id(tenant_id=tenant, resource_id=release)
            if (
                rec is None
                or rec.status != "pending"
                or rec.version != version
                or rec.payload.get("air_gapped_mode") is not True
                or not self.authorize(tenant, actor, release, version)
            ):
                raise PermissionError("offline release scope denied")
            return rec

        rec = current()
        if (
            not isinstance(index, bytes)
            or not isinstance(chart, bytes)
            or not 0 < len(chart) <= 8 * 1024 * 1024
            or len(index) > 2_000_000
            or len(blobs) > 500
            or any(not isinstance(v, bytes) for v in blobs.values())
            or sum(map(len, blobs.values())) > MAX_TOTAL
        ):
            raise ValueError("offline bundle bounds")
        blobs = dict(blobs)
        statement = release_statement(
            tenant=tenant,
            release=release,
            version=version,
            metadata_digest=rec.payload["manifest_digest"],
            index=index,
            chart=chart,
        )
        self.public_key.verify(signature, statement)
        seen = set()

        def get(desc: dict, kinds: set[str]) -> bytes:
            if (
                not isinstance(desc, dict)
                or desc.get("mediaType") not in kinds
                or "urls" in desc
                or "data" in desc
                or not isinstance(desc.get("digest"), str)
                or not DIGEST.fullmatch(desc["digest"])
                or type(desc.get("size")) is not int
                or desc["size"] < 0
            ):
                raise ValueError("invalid or external OCI descriptor")
            key = desc["digest"]
            raw = blobs.get(key)
            if raw is None or len(raw) != desc["size"] or digest(raw) != key:
                raise ValueError("missing or corrupt OCI blob")
            seen.add(key)
            return raw

        doc = _json(index)
        manifests = doc.get("manifests")
        if (
            doc.get("schemaVersion") != 2
            or doc.get("mediaType") != INDEX
            or not isinstance(manifests, list)
            or not 1 <= len(manifests) <= 50
        ):
            raise ValueError("unsupported OCI index")
        roots = []
        expanded = 0
        for item in manifests:
            manifest = _json(get(item, {MANIFEST}))
            roots.append(item["digest"])
            layers = manifest.get("layers")
            if (
                manifest.get("schemaVersion") != 2
                or manifest.get("mediaType") != MANIFEST
                or not isinstance(layers, list)
                or len(layers) > 100
            ):
                raise ValueError("unsupported OCI manifest")
            config = _json(get(manifest.get("config"), {CONFIG}))
            if not isinstance(config.get("architecture"), str) or not isinstance(
                config.get("os"), str
            ):
                raise ValueError("invalid OCI config")
            rootfs = config.get("rootfs")
            if not isinstance(rootfs, dict) or rootfs.get("type") != "layers":
                raise ValueError("invalid rootfs")
            diff_ids = rootfs.get("diff_ids")
            if not isinstance(diff_ids, list) or len(diff_ids) != len(layers):
                raise ValueError("rootfs layer count")
            for layer, expected in zip(layers, diff_ids, strict=True):
                raw = get(layer, LAYER)
                stream = io.BytesIO(raw)
                if layer["mediaType"].endswith("+gzip"):
                    stream = gzip.GzipFile(fileobj=stream)
                with stream:
                    hasher = hashlib.sha256()
                    while chunk := stream.read(1024 * 1024):
                        expanded += len(chunk)
                        if expanded > MAX_TOTAL:
                            raise ValueError("expanded layer budget")
                        hasher.update(chunk)
                if expected != "sha256:" + hasher.hexdigest():
                    raise ValueError("rootfs diff ID mismatch")
        if (
            len(roots) != len(set(roots))
            or sorted(roots) != rec.payload["image_digests"]
        ):
            raise ValueError("image set does not match release")
        if set(blobs) != seen:
            raise ValueError("unreferenced blobs")
        if current().audit_checksum != rec.audit_checksum:
            raise PermissionError("release changed")
        return {
            "release": release,
            "version": version,
            "index_digest": digest(index),
            "chart_digest": digest(chart),
            "verified_blob_count": len(seen),
            "image_digests": sorted(roots),
            "signature_verified": True,
        }
