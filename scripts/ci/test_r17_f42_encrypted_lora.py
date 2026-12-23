import hashlib
from dataclasses import replace

import numpy as np
import pytest
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from safetensors.numpy import save

from core.nvme_model_mesh.encrypted_lora import LoRAScope, seal, open_verified


def test_exact_scope_and_real_tensor_parser():
    plain = save({"lora_up.weight": np.array([[1, 2]], dtype=np.float32)})
    scope = LoRAScope(
        "tenant-a",
        "model",
        "mesh-1",
        1,
        "a" * 64,
        hashlib.sha256(plain).hexdigest(),
        "key-1",
    )
    key = AESGCM.generate_key(bit_length=256)
    envelope = seal(scope, plain, key)
    assert plain not in envelope.ciphertext
    assert seal(scope, plain, key) != envelope
    calls = []

    def lookup(tenant, kid):
        calls.append((tenant, kid))
        return key

    def open_it(
        s=scope,
        e=envelope,
        actor="alice",
        policy=lambda s, a: s == scope and a == "alice",
    ):
        return open_verified(s, e, actor=actor, authorize=policy, lookup_kek=lookup)

    assert np.array_equal(open_it()["lora_up.weight"], [[1, 2]])
    with pytest.raises(PermissionError):
        open_it(actor="bob")
    for changed in (
        replace(scope, tenant="tenant-b"),
        replace(scope, version=2),
        replace(scope, model="other"),
        replace(scope, kek_id="key-2"),
    ):
        with pytest.raises(PermissionError):
            open_it(changed)
        with pytest.raises(ValueError):
            open_it(changed, policy=lambda *_: True)
    assert calls[0] == ("tenant-a", "key-1")
    with pytest.raises(ValueError):
        open_it(
            e=replace(
                envelope,
                ciphertext=envelope.ciphertext[:-1]
                + bytes([envelope.ciphertext[-1] ^ 1]),
            )
        )
    decisions = iter([True, False])
    with pytest.raises(PermissionError):
        open_it(policy=lambda *_: next(decisions))
    with pytest.raises(ValueError):
        seal(scope, b"wrong", key)


def test_wrong_key_and_invalid_safetensors():
    plain = b"not safetensors"
    scope = LoRAScope(
        "a", "model", "mesh", 1, "b" * 64, hashlib.sha256(plain).hexdigest(), "key"
    )
    key = AESGCM.generate_key(bit_length=256)
    envelope = seal(scope, plain, key)
    with pytest.raises(ValueError):
        open_verified(
            scope,
            envelope,
            actor="a",
            authorize=lambda *_: True,
            lookup_kek=lambda *_: AESGCM.generate_key(bit_length=256),
        )
    from safetensors import SafetensorError

    with pytest.raises(SafetensorError):
        open_verified(
            scope,
            envelope,
            actor="a",
            authorize=lambda *_: True,
            lookup_kek=lambda *_: key,
        )
