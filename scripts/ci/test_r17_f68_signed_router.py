"""Native generated-key tests, all region and license evidence synthetic."""

from dataclasses import replace
import hashlib
import hmac
import json

from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
import pytest

from core.regional_model_license_router.signed_router import (
    Catalog,
    Fallback,
    RegionEvidence,
    RoutingScope,
    Rule,
    SignedRouter,
)

SCOPE = RoutingScope("tenant", "workspace", "actor", "workflow", "render")
CATALOG = Catalog(
    "tenant",
    "workspace",
    "render",
    2,
    "issuer",
    100,
    200,
    (
        Rule("requested-v1", "1" * 64, "EU", False, "law-review-v1", "2" * 64),
        Rule("fallback-v1", "3" * 64, "EU", True, "law-review-v2", "4" * 64),
        Rule("requested-v1", "1" * 64, "US", True, "law-review-v1", "2" * 64),
    ),
    (Fallback("requested-v1", "fallback-v1", "EU", "5" * 64, 925),),
)


def fixture():
    key = Ed25519PrivateKey.generate()
    current = [2]
    region = [RegionEvidence("EU", "region-evidence-v2", 180)]
    denied = set()
    now = [150]

    def router():
        return SignedRouter(
            issuers={"issuer": key.public_key()},
            resolve_region=lambda _: region[0],
            current_revision=lambda _: current[0],
            policy=lambda s, a, m: s == SCOPE and m not in denied,
            clock=lambda: now[0],
            receipt_key=b"r" * 32,
            minimum_quality_milli=900,
        )

    return router, key, current, region, denied, now


def test_current_signed_eu_fallback_and_us_direct():
    router, key, current, region, denied, now = fixture()
    signature = key.sign(CATALOG.signed_bytes())
    result = router().route(
        SCOPE,
        catalog=CATALOG,
        signature=signature,
        requested="requested-v1",
        allow_fallback=True,
    )
    assert result["candidate_model"] == "fallback-v1" and result["region"] == "EU"
    assert (
        result["weights_sha256"] == "3" * 64
        and result["fallback"]["reviewed_quality_milli"] == 925
    )
    assert (
        not result["execution_authorized"]
        and not result["license_verified"]
        and not result["quality_independently_verified"]
    )
    mac = result.pop("hmac_sha256")
    assert hmac.compare_digest(
        mac,
        hmac.new(
            b"r" * 32,
            json.dumps(result, sort_keys=True, separators=(",", ":")).encode(),
            hashlib.sha256,
        ).hexdigest(),
    )
    with pytest.raises(PermissionError):
        router().route(
            SCOPE,
            catalog=CATALOG,
            signature=signature,
            requested="requested-v1",
            allow_fallback=False,
        )
    region[0] = RegionEvidence("US", "us-evidence", 180)
    result = router().route(
        SCOPE,
        catalog=CATALOG,
        signature=signature,
        requested="requested-v1",
        allow_fallback=False,
    )
    assert result["candidate_model"] == "requested-v1" and result["fallback"] is None
    current[0] = 3
    with pytest.raises(PermissionError):
        router().route(
            SCOPE,
            catalog=CATALOG,
            signature=signature,
            requested="requested-v1",
            allow_fallback=True,
        )


def test_unknown_blocked_forged_and_stale():
    router, key, current, region, denied, now = fixture()
    signature = key.sign(CATALOG.signed_bytes())
    with pytest.raises(PermissionError):
        router().route(
            SCOPE,
            catalog=CATALOG,
            signature=signature,
            requested="unknown",
            allow_fallback=True,
        )
    with pytest.raises(PermissionError):
        router().route(
            SCOPE,
            catalog=CATALOG,
            signature=b"x" * 64,
            requested="requested-v1",
            allow_fallback=True,
        )
    for catalog in (
        replace(
            CATALOG,
            fallbacks=(replace(CATALOG.fallbacks[0], reviewed_quality_milli=899),),
        ),
        replace(
            CATALOG,
            rules=(
                CATALOG.rules[0],
                replace(CATALOG.rules[1], allowed=False),
                CATALOG.rules[2],
            ),
        ),
    ):
        with pytest.raises(PermissionError):
            router().route(
                SCOPE,
                catalog=catalog,
                signature=key.sign(catalog.signed_bytes()),
                requested="requested-v1",
                allow_fallback=True,
            )
    denied.add("fallback-v1")
    with pytest.raises(PermissionError):
        router().route(
            SCOPE,
            catalog=CATALOG,
            signature=signature,
            requested="requested-v1",
            allow_fallback=True,
        )
    denied.clear()
    now[0] = 185
    with pytest.raises(PermissionError):
        router().route(
            SCOPE,
            catalog=CATALOG,
            signature=signature,
            requested="requested-v1",
            allow_fallback=True,
        )


def test_authority_changes_during_route():
    router, key, current, region, denied, now = fixture()
    instance = router()
    states = iter([RegionEvidence("EU", "v1", 180), RegionEvidence("US", "v2", 180)])
    instance.resolve_region = lambda _: next(states)
    with pytest.raises(PermissionError):
        instance.route(
            SCOPE,
            catalog=CATALOG,
            signature=key.sign(CATALOG.signed_bytes()),
            requested="requested-v1",
            allow_fallback=True,
        )
    with pytest.raises(PermissionError):
        router().route(
            replace(SCOPE, tenant="foreign"),
            catalog=CATALOG,
            signature=key.sign(CATALOG.signed_bytes()),
            requested="requested-v1",
            allow_fallback=True,
        )
