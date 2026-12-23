from dataclasses import replace

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey
import pytest

from core.hybrid_local_cloud_burst.secure_handoff import (
    Handoff,
    digest,
    missing_nodes,
    open_packet,
    public_bytes,
    seal,
)


@pytest.fixture
def setup():
    signer = Ed25519PrivateKey.generate()
    recipient = X25519PrivateKey.generate()
    artifact = b"synthetic private draft" * 4096
    inventory = {"node-a": digest(b"approved artifact")}
    m = Handoff(
        "tenant-a",
        "workspace-a",
        "job-1",
        "policy-v1",
        digest(public_bytes(recipient.public_key())),
        digest(artifact),
        tuple(inventory.items()),
        False,
    )
    return signer, recipient, artifact, inventory, m


def test_actual_encrypted_transfer(setup):
    signer, recipient, data, inv, m = setup

    def verify(x):
        return x == m

    p = seal(m, data, recipient.public_key(), signer, verify)
    assert data not in p.encrypted
    assert (
        p.encrypted != seal(m, data, recipient.public_key(), signer, verify).encrypted
    )
    assert open_packet(p, recipient, signer.public_key(), verify, inv) == data
    assert missing_nodes(m, {"node-a": "0" * 64}) == m.nodes


def test_no_local_egress_or_wrong_recipient(setup):
    signer, recipient, data, inv, m = setup
    with pytest.raises(PermissionError):
        seal(
            replace(m, keep_local=True),
            data,
            recipient.public_key(),
            signer,
            lambda _: True,
        )
    with pytest.raises(PermissionError):
        seal(m, data, X25519PrivateKey.generate().public_key(), signer, lambda _: True)
    with pytest.raises(PermissionError):
        seal(m, data + b"!", recipient.public_key(), signer, lambda _: True)
    policy = iter([True, False])
    with pytest.raises(PermissionError):
        seal(m, data, recipient.public_key(), signer, lambda _: next(policy))


def test_signature_scope_and_missing_node(setup):
    signer, recipient, data, inv, m = setup
    p = seal(m, data, recipient.public_key(), signer, lambda _: True)
    with pytest.raises(PermissionError):
        open_packet(p, recipient, signer.public_key(), lambda _: False, inv)
    with pytest.raises(PermissionError):
        open_packet(p, recipient, signer.public_key(), lambda _: True, {})
    with pytest.raises(InvalidSignature):
        open_packet(
            replace(p, manifest=replace(m, tenant="tenant-b")),
            recipient,
            signer.public_key(),
            lambda _: True,
            inv,
        )
    with pytest.raises(InvalidSignature):
        open_packet(
            replace(p, encrypted=p.encrypted[:-1] + bytes([p.encrypted[-1] ^ 1])),
            recipient,
            signer.public_key(),
            lambda _: True,
            inv,
        )
    with pytest.raises(InvalidSignature):
        open_packet(
            p, recipient, Ed25519PrivateKey.generate().public_key(), lambda _: True, inv
        )
