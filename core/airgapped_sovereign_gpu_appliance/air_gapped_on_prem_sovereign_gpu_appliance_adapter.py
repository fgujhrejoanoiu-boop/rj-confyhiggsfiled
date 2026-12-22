"""Static OCI manifest intake; not evidence of an air-gapped deployment."""

from __future__ import annotations

import hashlib
import hmac
import ipaddress
import re
from typing import Any, Callable
from urllib.parse import urlparse

from core.airgapped_sovereign_gpu_appliance.air_gapped_on_prem_sovereign_gpu_appliance_schema import (
    AirgappedSovereignGpuApplianceCreateRequest,
)
from core.r17_platform.resilience import (
    TenantCircuitBreaker,
    canonical_json,
    sha256_hex,
)

SHA256_DIGEST_RE = re.compile(r"^sha256:[0-9a-f]{64}$")
INTERNAL_SUFFIXES = (".internal", ".local", ".corp", ".airgap", ".lan")


# Deliberately exclude documentation, link-local, multicast and reserved ranges.
PRIVATE_NETWORKS = tuple(
    ipaddress.ip_network(value)
    for value in (
        "10.0.0.0/8",
        "172.16.0.0/12",
        "192.168.0.0/16",
        "127.0.0.0/8",
        "fc00::/7",
        "::1/128",
    )
)
DNS_LABEL = re.compile(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?")


def _internal_network(net: Any) -> bool:
    return any(
        net.version == allowed.version and net.subnet_of(allowed)
        for allowed in PRIVATE_NETWORKS
    )


def _validate_hub_uri(uri: str, networks: list[Any]) -> None:
    if (
        not uri.isascii()
        or any(ord(char) <= 32 or ord(char) == 127 for char in uri)
        or "\\" in uri
        or "%" in uri
    ):
        raise ValueError("Invalid offline hub URI.")
    parsed = urlparse(uri)
    if parsed.scheme not in {"oci", "file", "http", "https"}:
        raise ValueError("Unsupported offline model hub scheme.")
    if (
        parsed.username is not None
        or parsed.password is not None
        or "?" in uri
        or "#" in uri
    ):
        raise ValueError(
            "Offline hub credentials, queries and fragments are prohibited."
        )
    if parsed.scheme == "file":
        if (
            parsed.netloc
            or not parsed.path.startswith("/")
            or parsed.path.startswith("//")
        ):
            raise ValueError("File hub must be an absolute local path without a host.")
        return
    host = parsed.hostname or ""
    port = parsed.port  # Validate malformed or out-of-range ports.
    if port == 0 or not host:
        raise ValueError("Invalid offline hub authority.")
    try:
        addr = ipaddress.ip_address(host)
    except ValueError:
        if not (
            host == "localhost"
            or (
                host.endswith(INTERNAL_SUFFIXES)
                and all(DNS_LABEL.fullmatch(label) for label in host.split("."))
            )
        ):
            raise ValueError(
                "Offline hub must use an internal hostname or allowed internal address."
            )
    else:
        if not any(addr.version == net.version and addr in net for net in networks):
            raise ValueError(
                "Offline hub address is outside declared internal networks."
            )


class AirgappedSovereignGpuApplianceAdapter:
    def __init__(
        self,
        *,
        signing_secret: bytes,
        pool_fn: Callable[[dict[str, Any]], dict[str, Any]] | None = None,
    ) -> None:
        self._signing_secret = signing_secret
        self._pool_fn = pool_fn
        self.breaker = TenantCircuitBreaker(failure_threshold=5, open_window_sec=30.0)

    def sign_bundle(self, bundle_body: dict[str, Any]) -> str:
        return hmac.new(
            self._signing_secret,
            canonical_json(bundle_body).encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

    def verify_bundle_signature(
        self, bundle_body: dict[str, Any], signature: str
    ) -> bool:
        expected = self.sign_bundle(bundle_body)
        return hmac.compare_digest(expected, signature)

    def _validate_sovereign_constraints(
        self, req: AirgappedSovereignGpuApplianceCreateRequest
    ) -> None:
        if not SHA256_DIGEST_RE.fullmatch(req.cuda_container_digest.lower()):
            raise ValueError("CUDA digest must match sha256:<64-hex>.")
        if not re.fullmatch(r"[0-9]+\.[0-9]+(?:\.[0-9]+)?", req.pinned_driver_version):
            raise ValueError("Driver version must be a numeric release pin.")
        networks = []
        for cidr in req.allowed_internal_cidrs:
            try:
                net = ipaddress.ip_network(cidr, strict=True)
            except ValueError as exc:
                raise ValueError("Invalid canonical internal CIDR.") from exc
            if not _internal_network(net):
                raise ValueError("Only RFC1918, ULA and loopback networks are allowed.")
            networks.append(net)
        _validate_hub_uri(req.offline_model_hub_uri, networks)

    def evaluate(
        self, *, tenant_id: str, req: AirgappedSovereignGpuApplianceCreateRequest
    ) -> tuple[dict[str, Any], bool, dict[str, Any] | None]:
        self._validate_sovereign_constraints(req)

        helm_manifest = {
            "tenant_id": tenant_id,
            "appliance_cluster_id": req.appliance_cluster_id,
            "cuda_container_digest": req.cuda_container_digest.lower(),
            "offline_model_hub_uri": req.offline_model_hub_uri,
            "egress_policy": req.egress_policy,
            "allowed_internal_cidrs": list(req.allowed_internal_cidrs),
            "pinned_driver_version": req.pinned_driver_version,
        }
        manifest_sha256 = sha256_hex(canonical_json(helm_manifest))
        manifest_signature = self.sign_bundle(
            {
                "scope": "manifest_review_v1",
                "manifest_sha256": manifest_sha256,
                **helm_manifest,
            }
        )

        result: dict[str, Any] = {
            "status": "manifest_review",
            "manifest_format_validated": True,
            "verification_scope": "manifest_review_v1",
            "deployment_authorized": False,
            "appliance_cluster_id": req.appliance_cluster_id,
            "cuda_container_digest": req.cuda_container_digest.lower(),
            "offline_model_hub_uri": req.offline_model_hub_uri,
            "egress_policy": req.egress_policy,
            "allowed_internal_cidrs": list(req.allowed_internal_cidrs),
            "pinned_driver_version": req.pinned_driver_version,
            "zero_internet_egress_verified": False,
            "driver_drift_blocked": False,
            "offline_parity_pct": None,
            "helm_pack_sha256": None,
            "manifest_sha256": manifest_sha256,
            "attestation_signature": None,
            "manifest_signature": manifest_signature,
            "manifest": helm_manifest,
            "metadata": dict(req.metadata),
        }

        return result, False, None
