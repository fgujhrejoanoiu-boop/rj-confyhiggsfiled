"""Opt-in worker boundary for tenant-bound encrypted LoRA safetensors.

The catalog and KEK lookup are trusted worker dependencies, never HTTP inputs.
"""

from dataclasses import dataclass
import hashlib
import os
from typing import Callable

from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.exceptions import InvalidTag

from core.r17_platform.resilience import canonical_json

MAX_BYTES = 64 * 1024 * 1024


@dataclass(frozen=True)
class LoRAScope:
    tenant: str
    model: str
    resource: str
    version: int
    manifest_sha256: str
    adapter_sha256: str
    kek_id: str

    def aad(self) -> bytes:
        if (
            not all(
                isinstance(v, str) and 0 < len(v) <= 128
                for v in (self.tenant, self.model, self.resource, self.kek_id)
            )
            or type(self.version) is not int
            or self.version < 1
            or any(
                len(d) != 64 or any(c not in "0123456789abcdef" for c in d)
                for d in (self.manifest_sha256, self.adapter_sha256)
            )
        ):
            raise ValueError("Invalid LoRA scope")
        return canonical_json({"purpose": "r17-f42-lora-v1", **vars(self)}).encode()


@dataclass(frozen=True)
class Envelope:
    wrapped_key: bytes
    wrap_nonce: bytes
    nonce: bytes
    ciphertext: bytes


def seal(scope: LoRAScope, plaintext: bytes, kek: bytes) -> Envelope:
    aad = scope.aad()
    if len(kek) != 32 or not 0 < len(plaintext) <= MAX_BYTES:
        raise ValueError("Invalid key or adapter size")
    if hashlib.sha256(plaintext).hexdigest() != scope.adapter_sha256:
        raise ValueError("Adapter digest mismatch")
    dek, wrap_nonce, nonce = (
        AESGCM.generate_key(bit_length=256),
        os.urandom(12),
        os.urandom(12),
    )
    return Envelope(
        AESGCM(kek).encrypt(wrap_nonce, dek, b"wrap:" + aad),
        wrap_nonce,
        nonce,
        AESGCM(dek).encrypt(nonce, plaintext, b"data:" + aad),
    )


def open_verified(
    scope: LoRAScope,
    envelope: Envelope,
    *,
    actor: str,
    authorize: Callable[[LoRAScope, str], bool],
    lookup_kek: Callable[[str, str], bytes],
):
    """Return parsed CPU tensors only after exact catalog and key authorization.

    authorize must check current tenant, actor, resource/version, manifest, digest,
    cancellation and adapter applicability; no path, URL, or caller key is opened.
    """
    from safetensors.numpy import load

    aad = scope.aad()
    if not actor or authorize(scope, actor) is not True:
        raise PermissionError("Adapter denied")
    if (
        len(envelope.wrap_nonce) != 12
        or len(envelope.nonce) != 12
        or len(envelope.wrapped_key) != 48
        or not 16 < len(envelope.ciphertext) <= MAX_BYTES + 16
    ):
        raise ValueError("Invalid envelope")
    kek = lookup_kek(scope.tenant, scope.kek_id)
    if len(kek) != 32:
        raise ValueError("Invalid KEK")
    try:
        dek = AESGCM(kek).decrypt(
            envelope.wrap_nonce, envelope.wrapped_key, b"wrap:" + aad
        )
        plaintext = AESGCM(dek).decrypt(
            envelope.nonce, envelope.ciphertext, b"data:" + aad
        )
    except InvalidTag:
        raise ValueError("Invalid authenticated envelope") from None
    if hashlib.sha256(plaintext).hexdigest() != scope.adapter_sha256:
        raise ValueError("Adapter digest mismatch")
    tensors = load(plaintext)
    if not tensors or authorize(scope, actor) is not True:
        raise PermissionError("Adapter denied or empty")
    return tensors
