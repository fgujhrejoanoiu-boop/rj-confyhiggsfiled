from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
from hashlib import sha256
import sqlite3

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
import pytest

from core.autonomous_nl_ai_execution.approved_queue import Batch, ApprovedQueue


@pytest.fixture
def setup(tmp_path):
    signer = Ed25519PrivateKey.generate()
    b = Batch("a", "batch", "a" * 64, "v1", (42, 43), 1, 1000, 3000, 2000)
    now = [1000]
    path = tmp_path / "db"

    def policy(batch, action):
        return batch == b

    q = ApprovedQueue(path, signer.public_key(), policy, lambda: now[0])
    return q, b, signer, now, path, policy


def test_concurrent_reservation_restart_and_fence(setup):
    q, b, signer, now, path, policy = setup
    sig = signer.sign(b.message())
    assert not q.enqueue(b, sig)
    assert q.enqueue(b, sig)

    def claim(_):
        try:
            return q.claim(b, 0, lease_seconds=10)
        except PermissionError:
            return None

    with ThreadPoolExecutor(3) as ex:
        result = list(ex.map(claim, range(3)))
    assert sum(x is not None for x in result) == 1
    old = next(x for x in result if x)
    now[0] += 11
    q = ApprovedQueue(path, signer.public_key(), policy, lambda: now[0])
    new = q.claim(b, 0)
    with pytest.raises(PermissionError):
        q.checkpoint(b, 0, old, b"stale")
    output = b"synthetic completed shot bytes"
    assert q.checkpoint(b, 0, new, output) == sha256(output).hexdigest()
    assert q.checkpoint(b, 0, new, output) == sha256(output).hexdigest()
    with pytest.raises(ValueError):
        q.checkpoint(b, 0, new, b"changed")
    q.claim(b, 1, lease_seconds=1)
    now[0] += 2
    with pytest.raises(PermissionError):
        q.claim(b, 1)
    with sqlite3.connect(path) as db:
        assert db.execute("SELECT reserved FROM batches").fetchone()[0] == 3000


def test_safety_policy_approval_and_cancel(setup):
    q, b, signer, now, path, policy = setup
    with pytest.raises(InvalidSignature):
        q.enqueue(b, b"0" * 64)
    q.enqueue(b, signer.sign(b.message()))
    with pytest.raises(PermissionError):
        q.claim(replace(b, tenant="b"), 0)
    fence = q.claim(b, 0)
    q.cancel(b)
    with pytest.raises(PermissionError):
        q.checkpoint(b, 0, fence, b"cancelled")
    with pytest.raises(PermissionError):
        q.claim(b, 1)


def test_retry_bound_and_expiry(setup):
    q, b, signer, now, path, policy = setup
    q.enqueue(b, signer.sign(b.message()))
    q.claim(b, 0, lease_seconds=1)
    now[0] += 2
    q.claim(b, 0, lease_seconds=1)
    now[0] += 2
    with pytest.raises(PermissionError):
        q.claim(b, 0)
    now[0] = 2000
    with pytest.raises(PermissionError):
        q.claim(b, 1)
