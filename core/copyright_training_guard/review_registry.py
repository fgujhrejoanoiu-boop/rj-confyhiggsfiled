"""Opt-in durable signed model-review registry; not a legal or execution attestation."""

from __future__ import annotations

from contextlib import contextmanager, closing
from dataclasses import dataclass, asdict
import hashlib
import hmac
import json
import re
import sqlite3
from typing import Callable, Iterable
from urllib.parse import urlsplit

from .enterprise_copyright_training_data_guard_adapter import _source_host

SHA = re.compile(r"^[a-f0-9]{64}$")
MAX_BYTES = 64 * 1024**3


def _canonical(value):
    return json.dumps(
        value, sort_keys=True, separators=(",", ":"), ensure_ascii=True, allow_nan=False
    ).encode()


@dataclass(frozen=True)
class Scope:
    tenant: str
    workspace: str
    actor: str
    workflow: str
    model: str
    region: str
    purpose: str

    def __post_init__(self):
        if any(
            type(x) is not str or not 1 <= len(x) <= 128 for x in asdict(self).values()
        ):
            raise ValueError("invalid review scope")

    def key(self):
        return (
            self.tenant,
            self.workspace,
            self.workflow,
            self.model,
            self.region,
            self.purpose,
        )


@dataclass(frozen=True)
class Grant:
    tenant: str
    workspace: str
    workflow: str
    model: str
    region: str
    purpose: str
    revision: int
    issuer: str
    source: str
    model_sha256: str
    license_revision: str
    license_sha256: str
    provenance_sha256: str
    valid_from: int
    valid_until: int

    def validate(self):
        for value in (
            self.tenant,
            self.workspace,
            self.workflow,
            self.model,
            self.region,
            self.purpose,
            self.issuer,
            self.license_revision,
        ):
            if type(value) is not str or not 1 <= len(value) <= 128:
                raise ValueError("invalid grant identity")
        for digest in (self.model_sha256, self.license_sha256, self.provenance_sha256):
            if type(digest) is not str or not SHA.fullmatch(digest):
                raise ValueError("invalid evidence digest")
        if type(self.revision) is not int or not 1 <= self.revision <= 2**31 - 1:
            raise ValueError("invalid revision")
        if (
            type(self.valid_from) is not int
            or type(self.valid_until) is not int
            or not 0 <= self.valid_from < self.valid_until <= 2**63 - 1
            or self.valid_until - self.valid_from > 90 * 86400
        ):
            raise ValueError("invalid review period")
        if (
            type(self.source) is not str
            or not 8 <= len(self.source) <= 512
            or "%" in self.source
        ):
            raise ValueError("invalid model source")
        _source_host(self.source)
        segments = urlsplit(self.source).path.split("/")[1:]
        if not segments or any(segment in {"", ".", ".."} for segment in segments):
            raise ValueError("unsafe source path")

    def key(self):
        return (
            self.tenant,
            self.workspace,
            self.workflow,
            self.model,
            self.region,
            self.purpose,
        )

    def signing_bytes(self):
        self.validate()
        return b"r17-f63-review-grant-v1\0" + _canonical(asdict(self))


class ReviewRegistry:
    def __init__(
        self,
        path,
        *,
        issuer_keys: dict,
        policy: Callable,
        clock: Callable,
        receipt_key: bytes,
    ):
        if type(receipt_key) is not bytes or len(receipt_key) < 32:
            raise ValueError("weak receipt key")
        self.path, self.issuer_keys, self.policy, self.clock, self.receipt_key = (
            path,
            dict(issuer_keys),
            policy,
            clock,
            receipt_key,
        )
        with self._db() as db:
            db.execute("""CREATE TABLE IF NOT EXISTS f63_grants(
                tenant TEXT, workspace TEXT, workflow TEXT, model TEXT, region TEXT, purpose TEXT,
                revision INTEGER NOT NULL, grant_json TEXT NOT NULL, signature BLOB NOT NULL, revoked INTEGER NOT NULL,
                PRIMARY KEY(tenant,workspace,workflow,model,region,purpose))""")
            db.execute("""CREATE TABLE IF NOT EXISTS f63_reviews(
                receipt_id TEXT PRIMARY KEY, receipt_json TEXT NOT NULL)""")

    @contextmanager
    def _db(self):
        with closing(sqlite3.connect(self.path, timeout=5)) as db, db:
            yield db

    def _allow(self, scope, action):
        if self.policy(scope, action) is not True:
            raise PermissionError("model review policy denied")

    def _time(self):
        now = self.clock()
        if type(now) is not int or now < 0:
            raise ValueError("invalid trusted clock")
        return now

    def _verify(self, grant, signature, scope):
        from cryptography.exceptions import InvalidSignature
        from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey

        if grant.key() != scope.key():
            raise PermissionError("model review scope mismatch")
        key = self.issuer_keys.get(grant.issuer)
        if (
            not isinstance(key, Ed25519PublicKey)
            or type(signature) is not bytes
            or len(signature) != 64
        ):
            raise PermissionError("untrusted review signature")
        try:
            key.verify(signature, grant.signing_bytes())
        except InvalidSignature:
            raise PermissionError("invalid review signature") from None
        now = self._time()
        if not grant.valid_from <= now < grant.valid_until:
            raise PermissionError("review expired or not active")

    @staticmethod
    def _row(db, scope):
        return db.execute(
            """SELECT revision,grant_json,signature,revoked FROM f63_grants WHERE
                 tenant=? AND workspace=? AND workflow=? AND model=? AND region=? AND purpose=?""",
            scope.key(),
        ).fetchone()

    def install(self, scope: Scope, grant: Grant, signature: bytes):
        self._allow(scope, "register")
        self._verify(grant, signature, scope)
        encoded = _canonical(asdict(grant)).decode()
        with self._db() as db:
            db.execute("BEGIN IMMEDIATE")
            prior = self._row(db, scope)
            if prior and grant.revision <= prior[0]:
                if prior == (grant.revision, encoded, signature, 0):
                    return
                raise ValueError("stale, revoked or conflicting review revision")
            self._allow(scope, "register")
            self._verify(grant, signature, scope)
            db.execute(
                """INSERT INTO f63_grants VALUES (?,?,?,?,?,?,?,?,?,0)
                ON CONFLICT(tenant,workspace,workflow,model,region,purpose) DO UPDATE SET
                revision=excluded.revision, grant_json=excluded.grant_json, signature=excluded.signature, revoked=0""",
                (*scope.key(), grant.revision, encoded, signature),
            )

    def revoke(self, scope: Scope, revision: int):
        self._allow(scope, "revoke")
        if type(revision) is not int or revision < 1:
            raise ValueError("invalid review revision")
        with self._db() as db:
            db.execute("BEGIN IMMEDIATE")
            self._allow(scope, "revoke")
            changed = db.execute(
                """UPDATE f63_grants SET revoked=1 WHERE tenant=? AND workspace=? AND
                workflow=? AND model=? AND region=? AND purpose=? AND revision=? AND revoked=0""",
                (*scope.key(), revision),
            ).rowcount
            return changed == 1

    def review(
        self, scope: Scope, *, source: str, chunks: Iterable[bytes], run_id: str
    ):
        """Review actual supplied bytes. It does not load or execute a model."""
        self._allow(scope, "review")
        if type(run_id) is not str or not 1 <= len(run_id) <= 128:
            raise ValueError("invalid run")
        with self._db() as db:
            row = self._row(db, scope)
        if row is None or row[3]:
            raise PermissionError("no active review")
        grant = Grant(**json.loads(row[1]))
        if row[0] != grant.revision or source != grant.source:
            raise PermissionError("model identity mismatch")
        self._verify(grant, row[2], scope)
        digest = hashlib.sha256()
        total = 0
        for chunk in chunks:
            if type(chunk) is not bytes or not 1 <= len(chunk) <= 8 * 1024**2:
                raise ValueError("invalid review chunk")
            total += len(chunk)
            if total > MAX_BYTES:
                raise ValueError("model exceeds review budget")
            digest.update(chunk)
        if not total or not hmac.compare_digest(digest.hexdigest(), grant.model_sha256):
            raise PermissionError("model bytes do not match reviewed digest")
        # Check the exact current row again after the stream, before receipt commit.
        with self._db() as db:
            db.execute("BEGIN IMMEDIATE")
            if self._row(db, scope) != row:
                raise PermissionError("review changed during verification")
            self._allow(scope, "review")
            self._verify(grant, row[2], scope)
            evidence = {
                "scope": asdict(scope),
                "run_id": run_id,
                "grant_revision": grant.revision,
                "grant_sha256": hashlib.sha256(grant.signing_bytes()).hexdigest(),
                "model_sha256": grant.model_sha256,
                "license_revision": grant.license_revision,
                "license_sha256": grant.license_sha256,
                "provenance_sha256": grant.provenance_sha256,
                "bytes_checked": total,
                "reviewed_at": self._time(),
                "scope_match": True,
                "execution_authorized": False,
                "legal_certification": False,
            }
            receipt_id = hashlib.sha256(_canonical(evidence)).hexdigest()
            evidence["receipt_id"] = receipt_id
            evidence["hmac_sha256"] = hmac.new(
                self.receipt_key, _canonical(evidence), hashlib.sha256
            ).hexdigest()
            db.execute(
                "INSERT OR IGNORE INTO f63_reviews VALUES(?,?)",
                (receipt_id, _canonical(evidence).decode()),
            )
        return evidence
