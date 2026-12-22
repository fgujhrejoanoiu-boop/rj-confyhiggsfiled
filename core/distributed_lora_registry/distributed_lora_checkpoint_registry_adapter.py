"""Bounded local chunk-integrity review; no model is loaded or published."""

from __future__ import annotations

import hashlib
import hmac
from typing import Any, Callable

from core.distributed_lora_registry.distributed_lora_checkpoint_registry_schema import (
    DistributedLoraRegistryCreateRequest,
)
from core.r17_platform.resilience import canonical_json, sha256_hex


class DistributedLoraRegistryAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        pass

    def evaluate(
        self, *, tenant_id: str, req: DistributedLoraRegistryCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        chunks = []
        for index, chunk_hex in enumerate(req.chunk_payloads_hex):
            raw = bytes.fromhex(chunk_hex)
            digest = hashlib.blake2b(raw, digest_size=32).hexdigest()
            chunks.append(
                {"index": index, "size_bytes": len(raw), "blake2b_256": digest}
            )
        if req.expected_chunk_blake2b:
            for chunk, expected in zip(chunks, req.expected_chunk_blake2b, strict=True):
                if not hmac.compare_digest(chunk["blake2b_256"], expected):
                    raise ValueError(
                        f"Chunk {chunk['index']} does not match the supplied digest."
                    )
        manifest = {
            "format": "r17-local-chunk-manifest-v1",
            "tenant_id": tenant_id,
            "artifact_name": req.artifact_name,
            "artifact_kind": req.artifact_kind,
            "chunks": chunks,
        }
        return (
            {
                "status": "manifest_draft",
                "artifact_name": req.artifact_name,
                "artifact_kind": req.artifact_kind,
                "chunks": chunks,
                "total_bytes": sum(chunk["size_bytes"] for chunk in chunks),
                "manifest_sha256": sha256_hex(canonical_json(manifest)),
                "matched_expected_chunks": bool(req.expected_chunk_blake2b),
                "publish_authorized": False,
            },
            False,
            None,
        )
