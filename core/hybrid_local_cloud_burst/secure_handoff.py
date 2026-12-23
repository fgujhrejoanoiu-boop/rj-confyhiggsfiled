"""Opt-in desktop-to-worker handoff packet; no network or installation side effects."""

from __future__ import annotations

from dataclasses import asdict, dataclass
from hashlib import sha256
import json
import os
from typing import Callable

from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import (
    Ed25519PrivateKey,
    Ed25519PublicKey,
)
from cryptography.hazmat.primitives.asymmetric.x25519 import (
    X25519PrivateKey,
    X25519PublicKey,
)
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF

MAX_BYTES = 8 * 1024 * 1024


def digest(data: bytes) -> str:
    return sha256(data).hexdigest()


def public_bytes(key: X25519PublicKey) -> bytes:
    return key.public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw)


@dataclass(frozen=True)
class Handoff:
    tenant: str
    workspace: str
    job: str
    policy_revision: str
    recipient_sha256: str
    artifact_sha256: str
    nodes: tuple[tuple[str, str], ...]
    keep_local: bool

    def canonical(self) -> bytes:
        if not all(
            0 < len(x) <= 128
            for x in (self.tenant, self.workspace, self.job, self.policy_revision)
        ):
            raise ValueError("invalid handoff scope")
        hashes = [
            self.recipient_sha256,
            self.artifact_sha256,
            *(h for _, h in self.nodes),
        ]
        if any(
            len(h) != 64 or any(c not in "0123456789abcdef" for c in h) for h in hashes
        ):
            raise ValueError("invalid digest")
        if (
            not 1 <= len(self.nodes) <= 64
            or len({n for n, _ in self.nodes}) != len(self.nodes)
            or any(not n or len(n) > 128 for n, _ in self.nodes)
        ):
            raise ValueError("invalid node manifest")
        return json.dumps(asdict(self), sort_keys=True, separators=(",", ":")).encode()


@dataclass(frozen=True)
class Packet:
    manifest: Handoff
    ephemeral_public: bytes
    nonce: bytes
    encrypted: bytes
    signature: bytes


def _key(private: X25519PrivateKey, peer: X25519PublicKey, aad: bytes) -> bytes:
    return HKDF(
        algorithm=hashes.SHA256(),
        length=32,
        salt=sha256(aad).digest(),
        info=b"r17-f72-handoff-v1",
    ).derive(private.exchange(peer))


def _signed(aad: bytes, pub: bytes, nonce: bytes, encrypted: bytes) -> bytes:
    return (
        b"r17-f72\x00" + sha256(aad).digest() + pub + nonce + sha256(encrypted).digest()
    )


def missing_nodes(
    manifest: Handoff, trusted_inventory: dict[str, str]
) -> tuple[tuple[str, str], ...]:
    manifest.canonical()
    return tuple(
        (name, version)
        for name, version in manifest.nodes
        if trusted_inventory.get(name) != version
    )


def seal(
    manifest: Handoff,
    artifact: bytes,
    recipient: X25519PublicKey,
    signer: Ed25519PrivateKey,
    authorize: Callable[[Handoff], bool],
) -> Packet:
    aad = manifest.canonical()
    if (
        manifest.keep_local
        or not 1 <= len(artifact) <= MAX_BYTES
        or digest(artifact) != manifest.artifact_sha256
        or digest(public_bytes(recipient)) != manifest.recipient_sha256
        or not authorize(manifest)
    ):
        raise PermissionError("handoff is not authorized")
    ephemeral = X25519PrivateKey.generate()
    pub = public_bytes(ephemeral.public_key())
    nonce = os.urandom(12)
    encrypted = AESGCM(_key(ephemeral, recipient, aad)).encrypt(nonce, artifact, aad)
    if not authorize(manifest):
        raise PermissionError("handoff authorization changed")
    return Packet(
        manifest,
        pub,
        nonce,
        encrypted,
        signer.sign(_signed(aad, pub, nonce, encrypted)),
    )


def open_packet(
    packet: Packet,
    recipient: X25519PrivateKey,
    trusted_signer: Ed25519PublicKey,
    authorize: Callable[[Handoff], bool],
    trusted_inventory: dict[str, str],
) -> bytes:
    """Verify against current policy and worker inventory before releasing plaintext.

    This is preparation for dispatch, not dispatch. Callers must deduplicate jobs.
    """
    m = packet.manifest
    aad = m.canonical()
    if (
        m.keep_local
        or len(packet.ephemeral_public) != 32
        or len(packet.nonce) != 12
        or not 17 <= len(packet.encrypted) <= MAX_BYTES + 16
        or digest(public_bytes(recipient.public_key())) != m.recipient_sha256
        or not authorize(m)
        or missing_nodes(m, trusted_inventory)
    ):
        raise PermissionError("worker cannot accept handoff")
    trusted_signer.verify(
        packet.signature,
        _signed(aad, packet.ephemeral_public, packet.nonce, packet.encrypted),
    )
    data = AESGCM(
        _key(recipient, X25519PublicKey.from_public_bytes(packet.ephemeral_public), aad)
    ).decrypt(packet.nonce, packet.encrypted, aad)
    if digest(data) != m.artifact_sha256 or not authorize(m):
        raise PermissionError("handoff changed")
    return data
