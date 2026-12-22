"""Locally signed TensorRT/FP8 shape profile proposal, not a compiled engine."""

from __future__ import annotations

import hmac
import re
from typing import Any, Callable

from core.auto_graph_compiler.tensorrt_fp8_auto_graph_compiler_schema import (
    AutoGraphCompileCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    hmac_sha256_hex,
    sha256_hex,
)


def validate_profile_bucket(bucket: str) -> str:
    if not re.fullmatch(r"[0-9]{1,4}[xX][0-9]{1,4}", bucket):
        raise ValueError("Expected ASCII WIDTHxHEIGHT profile bucket.")
    w, h = map(int, bucket.lower().split("x"))
    if not (64 <= w <= 8192 and 64 <= h <= 8192):
        raise ValueError("Profile bucket dimensions must be within 64..8192.")
    return f"{w}x{h}"


def _dims(bucket: str) -> list[int]:
    return list(map(int, validate_profile_bucket(bucket).split("x")))


class AutoGraphCompilerAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
        circuit_breaker: TenantCircuitBreaker | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        # Retain legacy constructor arguments; no unmanaged compile dispatch.

    def compile_engine(
        self, *, tenant_id: str, req: AutoGraphCompileCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        opt = _dims(req.profile_bucket)
        minimum = _dims(req.min_profile_bucket or req.profile_bucket)
        maximum = _dims(req.max_profile_bucket or req.profile_bucket)
        if not all(a <= b <= c for a, b, c in zip(minimum, opt, maximum)):
            raise ValueError("Each shape axis must satisfy min <= opt <= max.")
        profile = {"min": minimum, "opt": opt, "max": maximum}
        spec = {
            "plan_version": 1,
            "tenant_id": tenant_id,
            "model_key": req.model_key,
            "precision_mode": req.precision_mode,
            "profile_bucket": validate_profile_bucket(req.profile_bucket),
            "shape_profile": profile,
            "target_gpu": req.target_gpu,
            "enable_cuda_graphs": req.enable_cuda_graphs,
            "compilation_verified": False,
            "estimated_speedup_x": None,
        }
        digest = sha256_hex(canonical_json(spec))
        return (
            {
                **spec,
                "status": "planned",
                "signed_profile": spec,
                "plan_sha256": digest,
                "profile_signature": hmac_sha256_hex(
                    self._signing_secret, f"r17-f41-profile-v1:{digest}"
                ),
                "metadata": dict(req.metadata),
            },
            False,
            None,
        )

    def verify_profile(self, payload: dict[str, Any], tenant_id: str) -> bool:
        spec = payload.get("signed_profile")
        sig = payload.get("profile_signature")
        if (
            not isinstance(spec, dict)
            or spec.get("plan_version") != 1
            or spec.get("tenant_id") != tenant_id
        ):
            return False
        if not isinstance(sig, str) or not sig.isascii():
            return False
        digest = sha256_hex(canonical_json(spec))
        return (
            all(payload.get(key) == value for key, value in spec.items())
            and payload.get("plan_sha256") == digest
            and hmac.compare_digest(
                sig,
                hmac_sha256_hex(self._signing_secret, f"r17-f41-profile-v1:{digest}"),
            )
        )
