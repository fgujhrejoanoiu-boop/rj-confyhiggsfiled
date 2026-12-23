from dataclasses import replace
from hashlib import sha256
from io import BytesIO

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from PIL import Image
import pytest

from core.nsfw_brand_safety_gate.verified_release import (
    Assessment,
    Policy,
    Review,
    release_checked,
)


@pytest.fixture
def setup():
    b = BytesIO()
    Image.new("RGB", (32, 32), (23, 91, 180)).save(b, format="PNG")
    asset = b.getvalue()
    digest = sha256(asset).hexdigest()
    model = sha256(b"synthetic classifier identity (not a classifier)").hexdigest()
    a = Assessment("a", digest, model, "p1", "clean", 100, 50, 1000, 1300)
    return (
        asset,
        a,
        Policy("p1", model, 1000, 1000),
        Ed25519PrivateKey.generate(),
        Ed25519PrivateKey.generate(),
    )


def checked(setup, *, assessment=None, review_changes=None, **kwargs):
    asset, a, policy, ck, rk = setup
    a = assessment or a
    sig = ck.sign(a.message())
    r = Review(
        "a",
        sha256(asset).hexdigest(),
        sha256(a.message() + sig).hexdigest(),
        "p1",
        "approve",
        1010,
        1300,
    )
    r = replace(r, **(review_changes or {}))
    opts = dict(
        tenant="a",
        asset=asset,
        assessment=a,
        assessment_signature=sig,
        review=r,
        review_signature=rk.sign(r.message()),
        classifier_key=ck.public_key(),
        reviewer_key=rk.public_key(),
        now=1050,
        current_policy=lambda *_: policy,
    )
    return release_checked(**(opts | kwargs))


def test_actual_byte_boundary(setup):
    assert checked(setup) == setup[0]
    with pytest.raises(PermissionError):
        checked(setup, asset=setup[0] + b"!")
    with pytest.raises(PermissionError):
        checked(setup, tenant="b")
    with pytest.raises(InvalidSignature):
        checked(setup, assessment_signature=b"0" * 64)
    with pytest.raises(PermissionError):
        checked(setup, review_changes={"assessment_sha256": "0" * 64})


@pytest.mark.parametrize(
    "category", ["csam", "ncii", "violence", "brand_trademark", "unknown"]
)
def test_hard_or_unknown_category_never_released(setup, category):
    with pytest.raises(PermissionError):
        checked(setup, assessment=replace(setup[1], category=category))


def test_threshold_expiry_and_revocation(setup):
    with pytest.raises(PermissionError):
        checked(setup, assessment=replace(setup[1], nsfw_bp=1000))
    with pytest.raises(PermissionError):
        checked(setup, now=1300)
    with pytest.raises(PermissionError):
        checked(setup, reviewer_key=setup[3].public_key())
    with pytest.raises(PermissionError):
        checked(
            setup, current_policy=lambda *_: replace(setup[2], nsfw_ceiling_bp=3000)
        )
    replies = iter([setup[2], None])
    with pytest.raises(PermissionError):
        checked(setup, current_policy=lambda *_: next(replies))
