"""Non-dispatching model routing against a signed, current policy catalog."""

from __future__ import annotations

from dataclasses import asdict, dataclass
import hashlib
import hmac
import json
import re
from typing import Callable

SHA = re.compile(r"^[a-f0-9]{64}$")
REGIONS = {"EU", "UK", "KR", "US", "APAC"}


def _json(value):
    return json.dumps(
        value, sort_keys=True, separators=(",", ":"), ensure_ascii=True, allow_nan=False
    ).encode()


def _identifier(value):
    if type(value) is not str or not 1 <= len(value) <= 128:
        raise ValueError("invalid policy identity")


def _digest(value):
    if type(value) is not str or not SHA.fullmatch(value):
        raise ValueError("invalid evidence digest")


@dataclass(frozen=True)
class RoutingScope:
    tenant: str
    workspace: str
    actor: str
    workflow: str
    purpose: str

    def __post_init__(self):
        for field in asdict(self).values():
            _identifier(field)


@dataclass(frozen=True)
class RegionEvidence:
    region: str
    revision: str
    expires_at: int

    def validate(self, now):
        if (
            self.region not in REGIONS
            or type(self.expires_at) is not int
            or self.expires_at <= now
        ):
            raise PermissionError("unrecognized or stale region evidence")
        _identifier(self.revision)


@dataclass(frozen=True)
class Rule:
    model: str
    weights_sha256: str
    region: str
    allowed: bool
    license_revision: str
    license_sha256: str

    def validate(self):
        _identifier(self.model)
        _identifier(self.license_revision)
        _digest(self.weights_sha256)
        _digest(self.license_sha256)
        if self.region not in REGIONS or type(self.allowed) is not bool:
            raise ValueError("invalid regional rule")


@dataclass(frozen=True)
class Fallback:
    source: str
    target: str
    region: str
    quality_evidence_sha256: str
    reviewed_quality_milli: int

    def validate(self):
        _identifier(self.source)
        _identifier(self.target)
        _digest(self.quality_evidence_sha256)
        if (
            self.source == self.target
            or self.region not in REGIONS
            or type(self.reviewed_quality_milli) is not int
            or not 0 <= self.reviewed_quality_milli <= 1000
        ):
            raise ValueError("invalid fallback evidence")


@dataclass(frozen=True)
class Catalog:
    tenant: str
    workspace: str
    purpose: str
    revision: int
    issuer: str
    valid_from: int
    valid_until: int
    rules: tuple[Rule, ...]
    fallbacks: tuple[Fallback, ...]

    def signed_bytes(self):
        for field in (self.tenant, self.workspace, self.purpose, self.issuer):
            _identifier(field)
        if type(self.revision) is not int or not 1 <= self.revision <= 2**31 - 1:
            raise ValueError("invalid catalog revision")
        if (
            type(self.valid_from) is not int
            or type(self.valid_until) is not int
            or not 0 <= self.valid_from < self.valid_until <= 2**63 - 1
            or self.valid_until - self.valid_from > 90 * 86400
        ):
            raise ValueError("invalid catalog validity")
        if (
            type(self.rules) is not tuple
            or not 1 <= len(self.rules) <= 512
            or type(self.fallbacks) is not tuple
            or len(self.fallbacks) > 512
        ):
            raise ValueError("invalid catalog size")
        keys = set()
        for rule in self.rules:
            if type(rule) is not Rule:
                raise ValueError("invalid rule")
            rule.validate()
            identity = (rule.model, rule.region)
            if identity in keys:
                raise ValueError("ambiguous regional rule")
            keys.add(identity)
        seen = set()
        for fallback in self.fallbacks:
            if type(fallback) is not Fallback:
                raise ValueError("invalid fallback")
            fallback.validate()
            identity = (fallback.source, fallback.region)
            if (
                identity in seen
                or identity not in keys
                or (fallback.target, fallback.region) not in keys
            ):
                raise ValueError("ambiguous or unknown fallback")
            seen.add(identity)
        return b"r17-f68-policy-v1\0" + _json(asdict(self))


class SignedRouter:
    """Operator-supplied callbacks must authenticate current region and catalog.

    Rules and quality evidence are operator review statements, not independently
    proven legal or quality assertions. This returns only a route candidate.
    """

    def __init__(
        self,
        *,
        issuers: dict,
        resolve_region: Callable,
        current_revision: Callable,
        policy: Callable,
        clock: Callable,
        receipt_key: bytes,
        minimum_quality_milli: int,
    ):
        if type(receipt_key) is not bytes or len(receipt_key) < 32:
            raise ValueError("weak routing receipt key")
        if (
            type(minimum_quality_milli) is not int
            or not 0 <= minimum_quality_milli <= 1000
        ):
            raise ValueError("invalid quality threshold")
        self.issuers = dict(issuers)
        self.resolve_region, self.current_revision, self.policy, self.clock = (
            resolve_region,
            current_revision,
            policy,
            clock,
        )
        self.receipt_key, self.minimum_quality = receipt_key, minimum_quality_milli

    def _current(self, scope, catalog):
        now = self.clock()
        if type(now) is not int or not catalog.valid_from <= now < catalog.valid_until:
            raise PermissionError("policy catalog expired")
        revision = self.current_revision(scope)
        if type(revision) is not int or revision != catalog.revision:
            raise PermissionError("stale or revoked catalog")
        region = self.resolve_region(scope)
        if type(region) is not RegionEvidence:
            raise PermissionError("missing authoritative region")
        region.validate(now)
        return region

    def route(
        self,
        scope: RoutingScope,
        *,
        catalog: Catalog,
        signature: bytes,
        requested: str,
        allow_fallback: bool,
    ):
        from cryptography.exceptions import InvalidSignature
        from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey

        _identifier(requested)
        if (
            type(allow_fallback) is not bool
            or self.policy(scope, "request", requested) is not True
        ):
            raise PermissionError("route request denied")
        if (catalog.tenant, catalog.workspace, catalog.purpose) != (
            scope.tenant,
            scope.workspace,
            scope.purpose,
        ):
            raise PermissionError("foreign policy catalog")
        key = self.issuers.get(catalog.issuer)
        if (
            not isinstance(key, Ed25519PublicKey)
            or type(signature) is not bytes
            or len(signature) != 64
        ):
            raise PermissionError("unknown policy issuer")
        material = catalog.signed_bytes()
        try:
            key.verify(signature, material)
        except InvalidSignature:
            raise PermissionError("invalid catalog signature") from None
        region = self._current(scope, catalog)
        rules = {(rule.model, rule.region): rule for rule in catalog.rules}
        chosen = rules.get((requested, region.region))
        if chosen is None:
            raise PermissionError("no explicit requested-model rule")
        fallback = None
        if not chosen.allowed:
            if not allow_fallback:
                raise PermissionError("requested model blocked")
            fallback = next(
                (
                    item
                    for item in catalog.fallbacks
                    if item.source == requested and item.region == region.region
                ),
                None,
            )
            if (
                fallback is None
                or fallback.reviewed_quality_milli < self.minimum_quality
            ):
                raise PermissionError("no qualifying approved fallback")
            chosen = rules.get((fallback.target, region.region))
            if chosen is None or not chosen.allowed:
                raise PermissionError("fallback blocked")
        if self.policy(scope, "candidate", chosen.model) is not True:
            raise PermissionError("candidate policy denied")
        if (
            self._current(scope, catalog) != region
            or self.policy(scope, "request", requested) is not True
            or self.policy(scope, "candidate", chosen.model) is not True
        ):
            raise PermissionError("routing authority changed")
        result = {
            "scope": asdict(scope),
            "region": region.region,
            "region_revision": region.revision,
            "catalog_revision": catalog.revision,
            "catalog_sha256": hashlib.sha256(material).hexdigest(),
            "requested_model": requested,
            "candidate_model": chosen.model,
            "weights_sha256": chosen.weights_sha256,
            "license_revision": chosen.license_revision,
            "license_sha256": chosen.license_sha256,
            "fallback": asdict(fallback) if fallback else None,
            "execution_authorized": False,
            "license_verified": False,
            "quality_independently_verified": False,
        }
        result["hmac_sha256"] = hmac.new(
            self.receipt_key, _json(result), hashlib.sha256
        ).hexdigest()
        return result
