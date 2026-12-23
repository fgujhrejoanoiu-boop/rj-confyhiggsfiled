from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
import pytest

from core.auto_graph_compiler.verified_artifact import (
    VerifiedArtifact,
    artifact_statement,
)
from core.auto_graph_compiler.tensorrt_fp8_auto_graph_compiler_service import (
    AutoGraphCompilerService,
)
from core.r17_platform.db import R17Batch1Database


def test_profile_bound_artifact_signature(tmp_path):
    service = AutoGraphCompilerService(
        R17Batch1Database.from_sqlite_path(tmp_path / "artifact.db"),
        signing_secret=b"fixture" * 8,
    )
    row, _ = service.create_or_replay(
        tenant_id="a",
        actor_id="alice",
        idempotency_key="profile",
        raw_payload={
            "model_key": "fixture-model",
            "profile_bucket": "128x128",
            "min_profile_bucket": "64x64",
            "max_profile_bucket": "256x256",
        },
    )
    rid = row["id"]
    key = Ed25519PrivateKey.generate()
    enabled = True

    def policy(t, a, r, v, p, producer, g, w, runtime):
        return enabled and (t, a, r, v, p, producer, g, w, runtime) == (
            "a",
            "alice",
            rid,
            1,
            row["payload"]["plan_sha256"],
            "fixture",
            "a" * 64,
            "b" * 64,
            "trt-fixture",
        )

    worker = VerifiedArtifact(
        service.repo,
        service.adapter,
        producer_keys={"fixture": key.public_key()},
        authorize=policy,
    )
    # Synthetic bytes only; no actual TensorRT engine serialization/deserialization.
    kw = dict(
        tenant="a",
        resource=rid,
        version=1,
        producer="fixture",
        graph_sha256="a" * 64,
        weights_sha256="b" * 64,
        runtime_id="trt-fixture",
        engine=b"fixture engine bytes",
    )
    sig = key.sign(artifact_statement(**kw, plan_digest=row["payload"]["plan_sha256"]))
    args = kw | {"actor": "alice", "signature": sig}
    result = worker.verify(**args)
    assert (
        result["artifact_signature_verified"]
        and result["compilation_verified"] is False
    )
    with pytest.raises(InvalidSignature):
        worker.verify(**(args | {"engine": b"modified bytes"}))
    for change in [
        {"tenant": "b"},
        {"actor": "other"},
        {"version": 2},
        {"producer": "other"},
        {"graph_sha256": "c" * 64},
        {"weights_sha256": "c" * 64},
        {"runtime_id": "other"},
    ]:
        with pytest.raises(PermissionError):
            worker.verify(**(args | change))
    enabled = False
    with pytest.raises(PermissionError):
        worker.verify(**args)
    enabled = True
    service.update(
        tenant_id="a",
        actor_id="alice",
        resource_id=rid,
        raw_payload={"expected_version": 1, "status": "cancelled"},
    )
    with pytest.raises(PermissionError):
        worker.verify(**args)
