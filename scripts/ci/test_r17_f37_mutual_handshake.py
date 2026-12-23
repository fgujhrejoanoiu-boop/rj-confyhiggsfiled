from concurrent.futures import ThreadPoolExecutor
import time

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
import pytest

from core.federation.mutual_handshake import MutualHandshake, statement
from core.federation.cross_org_federated_sharing_data_marketplace_service import (
    CrossOrgFederationService,
)
from core.r17_platform.db import R17Batch1Database


def test_mutual_signatures_one_use_and_scope(tmp_path):
    path = tmp_path / "mutual.db"
    db = R17Batch1Database.from_sqlite_path(path)
    svc = CrossOrgFederationService(db, signing_secret=b"fixture" * 8)
    row, _ = svc.create_or_replay(
        tenant_id="a",
        actor_id="alice",
        idempotency_key="link",
        raw_payload={
            "partner_org_id": "partner",
            "shared_capabilities": ["read.meta", "read.preview"],
            "dataset_scope": "fixture-dataset",
            "trust_edges": [],
        },
    )
    link = row["id"]
    a, b = Ed25519PrivateKey.generate(), Ed25519PrivateKey.generate()
    enabled = True

    def policy(t, actor, l, v, p, d, c):
        return enabled and (t, actor, l, v, p, d, c) == (
            "a",
            "alice",
            link,
            1,
            "partner",
            "fixture-dataset",
            ("read.meta",),
        )

    keys = dict(
        tenant_keys={"a": a.public_key()},
        partner_keys={"partner": b.public_key()},
        authorize=policy,
    )
    worker = MutualHandshake(svc.repo, **keys)
    now = int(time.time())

    def args(nonce):
        core = dict(
            tenant="a",
            link=link,
            version=1,
            nonce=nonce,
            local_caps=["read.meta", "read.preview"],
            partner_caps=["read.meta"],
            issued_at=now,
            expires_at=now + 60,
        )
        raw = statement(
            **core,
            partner="partner",
            preview_digest=row["payload"]["handshake_digest"],
            dataset="fixture-dataset",
        )
        return core | {
            "actor": "alice",
            "local_signature": a.sign(raw),
            "partner_signature": b.sign(raw),
        }

    kw = args("1" * 64)
    with pytest.raises(InvalidSignature):
        worker.verify(**(kw | {"partner_signature": kw["local_signature"]}))
    for patch in [
        {"tenant": "b"},
        {"actor": "mallory"},
        {"version": 2},
        {"partner_caps": ["write"]},
    ]:
        with pytest.raises((PermissionError, ValueError)):
            worker.verify(**(kw | patch))
    with pytest.raises(ValueError):
        worker.verify(**(kw | {"expires_at": now - 1}))

    def attempt(_):
        try:
            return worker.verify(**kw)
        except ValueError as exc:
            assert "replay" in str(exc)
            return None

    with ThreadPoolExecutor(2) as pool:
        values = list(pool.map(attempt, range(2)))
    [result] = [x for x in values if x is not None]
    assert result["capabilities"] == ["read.meta"] and result["access_granted"] is False
    print("Mutual signature fixture ms:", result["elapsed_ms"])  # noqa: T201
    reopened = CrossOrgFederationService(
        R17Batch1Database.from_sqlite_path(path), signing_secret=b"fixture" * 8
    )
    with pytest.raises(ValueError, match="replay"):
        MutualHandshake(reopened.repo, **keys).verify(**kw)
    assert (
        svc.get(tenant_id="a", resource_id=link)["payload"]["access_granted"] is False
    )
    enabled = False
    with pytest.raises(PermissionError):
        worker.verify(**args("2" * 64))
    enabled = True
    svc.update(
        tenant_id="a",
        actor_id="alice",
        resource_id=link,
        raw_payload={"expected_version": 1, "status": "suspended"},
    )
    with pytest.raises(PermissionError):
        worker.verify(**args("3" * 64))
