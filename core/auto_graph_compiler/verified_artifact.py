"""Bind reviewed profile and trusted producer identity to exact engine bytes.

No engine loading/deserialization: success proves authenticated bytes only.
"""

from __future__ import annotations

import hashlib
import re
from collections.abc import Callable, Mapping
from typing import Any

from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey

from core.auto_graph_compiler.tensorrt_fp8_auto_graph_compiler_adapter import (
    AutoGraphCompilerAdapter,
)
from core.r17_platform.db import R17FeatureRepository
from core.r17_platform.resilience import canonical_json

HASH = re.compile(r"^[a-f0-9]{64}$")
LABEL = re.compile(r"^[A-Za-z0-9_.:+-]{1,128}$")


def artifact_statement(
    *,
    tenant: str,
    resource: str,
    version: int,
    plan_digest: str,
    producer: str,
    graph_sha256: str,
    weights_sha256: str,
    runtime_id: str,
    engine: bytes,
) -> bytes:
    return canonical_json(
        {
            "type": "r17-f41-engine-bytes-v1",
            "tenant": tenant,
            "resource": resource,
            "version": version,
            "plan_digest": plan_digest,
            "producer": producer,
            "graph_sha256": graph_sha256,
            "weights_sha256": weights_sha256,
            "runtime_id": runtime_id,
            "engine_sha256": hashlib.sha256(engine).hexdigest(),
            "engine_size": len(engine),
        }
    ).encode()


class VerifiedArtifact:
    def __init__(
        self,
        repo: R17FeatureRepository,
        profile: AutoGraphCompilerAdapter,
        *,
        producer_keys: Mapping[str, Ed25519PublicKey],
        authorize: Callable[[str, str, str, int, str, str, str, str, str], bool],
    ):
        self.repo = repo
        self.profile = profile
        self.keys = dict(producer_keys)
        self.authorize = authorize

    def verify(
        self,
        *,
        tenant: str,
        actor: str,
        resource: str,
        version: int,
        producer: str,
        graph_sha256: str,
        weights_sha256: str,
        runtime_id: str,
        engine: bytes,
        signature: bytes,
    ) -> dict[str, Any]:
        if (
            not isinstance(engine, bytes)
            or not 0 < len(engine) <= 64 * 1024 * 1024
            or not all(
                isinstance(x, str) and HASH.fullmatch(x)
                for x in (graph_sha256, weights_sha256)
            )
            or not all(
                isinstance(x, str) and LABEL.fullmatch(x)
                for x in (producer, runtime_id)
            )
        ):
            raise ValueError("Invalid artifact bounds or identity")

        def current():
            record = self.repo.get_by_id(tenant_id=tenant, resource_id=resource)
            if (
                record is None
                or record.status != "planned"
                or record.version != version
                or not self.profile.verify_profile(record.payload, tenant)
                or not self.authorize(
                    tenant,
                    actor,
                    resource,
                    version,
                    record.payload["plan_sha256"],
                    producer,
                    graph_sha256,
                    weights_sha256,
                    runtime_id,
                )
            ):
                raise PermissionError("Artifact scope denied")
            return record

        record = current()
        key = self.keys.get(producer)
        if key is None:
            raise PermissionError("Unknown artifact producer")
        raw = artifact_statement(
            tenant=tenant,
            resource=resource,
            version=version,
            plan_digest=record.payload["plan_sha256"],
            producer=producer,
            graph_sha256=graph_sha256,
            weights_sha256=weights_sha256,
            runtime_id=runtime_id,
            engine=engine,
        )
        key.verify(signature, raw)
        if current().audit_checksum != record.audit_checksum:
            raise PermissionError("Profile changed")
        return {
            "resource": resource,
            "version": version,
            "plan_digest": record.payload["plan_sha256"],
            "engine_sha256": hashlib.sha256(engine).hexdigest(),
            "engine_size": len(engine),
            "producer": producer,
            "graph_sha256": graph_sha256,
            "weights_sha256": weights_sha256,
            "runtime_id": runtime_id,
            "artifact_signature_verified": True,
            "compilation_verified": False,
        }
