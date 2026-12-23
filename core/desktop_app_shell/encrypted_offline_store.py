"""Native Python/SQLite encrypted local draft store; no network or IPC server."""

from __future__ import annotations

import hashlib
import hmac
import json
import re
import secrets
import sqlite3
from pathlib import Path
from contextlib import contextmanager

from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from core.r17_platform.resilience import canonical_json

LABEL = re.compile(r"^[A-Za-z0-9_.:-]{1,128}$")


def label(value):
    if not isinstance(value, str) or not LABEL.fullmatch(value):
        raise ValueError("Invalid scoped identifier")
    return value


class Conflict(ValueError):
    pass


class EncryptedOfflineStore:
    def __init__(self, path: Path, *, tenant: str, actor: str, device: str, key: bytes):
        if not isinstance(key, bytes) or len(key) != 32:
            raise ValueError("AES-256 key required")
        self.path = path
        self.scope = tuple(label(x) for x in (tenant, actor, device))
        self.cipher = AESGCM(key)
        self.mac_key = hmac.new(
            key, b"r17-f39-request-fingerprint-v1", hashlib.sha256
        ).digest()
        with self._connect() as conn:
            conn.executescript("""
            CREATE TABLE IF NOT EXISTS local_key_checks (
              tenant TEXT, actor TEXT, device TEXT, verifier TEXT NOT NULL,
              PRIMARY KEY(tenant,actor,device)
            );
            CREATE TABLE IF NOT EXISTS local_drafts (
              tenant TEXT, actor TEXT, device TEXT, doc TEXT, ver INTEGER NOT NULL,
              nonce BLOB NOT NULL, cipher BLOB NOT NULL,
              PRIMARY KEY(tenant,actor,device,doc)
            );
            CREATE TABLE IF NOT EXISTS local_deltas (
              tenant TEXT, actor TEXT, device TEXT, mutation TEXT, doc TEXT,
              ver INTEGER NOT NULL, seq INTEGER NOT NULL, fingerprint TEXT NOT NULL,
              nonce BLOB NOT NULL, cipher BLOB NOT NULL,
              PRIMARY KEY(tenant,actor,device,mutation),
              UNIQUE(tenant,actor,device,seq)
            );
            """)
            verifier = hmac.new(
                self.mac_key,
                canonical_json(["key-check", *self.scope]).encode(),
                hashlib.sha256,
            ).hexdigest()
            conn.execute("BEGIN IMMEDIATE")
            prior = conn.execute(
                "SELECT verifier FROM local_key_checks WHERE tenant=? AND actor=? AND device=?",
                self.scope,
            ).fetchone()
            if prior is None:
                conn.execute(
                    "INSERT INTO local_key_checks VALUES (?,?,?,?)",
                    (*self.scope, verifier),
                )
            elif not hmac.compare_digest(prior[0], verifier):
                raise ValueError("Offline scope key mismatch")

    @contextmanager
    def _connect(self):
        c = sqlite3.connect(self.path, timeout=5, isolation_level=None)
        c.execute("PRAGMA journal_mode=WAL")
        c.execute("PRAGMA synchronous=FULL")
        try:
            with c:
                yield c
        finally:
            c.close()

    def _aad(self, kind, identity, version):
        return canonical_json(
            ["r17-f39-v1", kind, *self.scope, identity, version]
        ).encode()

    def _seal(self, kind, identity, version, value):
        nonce = secrets.token_bytes(12)
        return nonce, self.cipher.encrypt(
            nonce, canonical_json(value).encode(), self._aad(kind, identity, version)
        )

    def _open(self, kind, identity, version, nonce, cipher):
        return json.loads(
            self.cipher.decrypt(nonce, cipher, self._aad(kind, identity, version))
        )

    def get(self, doc):
        label(doc)
        with self._connect() as conn:
            row = conn.execute(
                "SELECT ver,nonce,cipher FROM local_drafts WHERE tenant=? AND actor=? AND device=? AND doc=?",
                (*self.scope, doc),
            ).fetchone()
        if row is None:
            return None
        ver, nonce, cipher = row
        return self._open("draft", doc, ver, nonce, cipher) | {"version": ver}

    def apply(
        self, *, mutation: str, doc: str, expected_version: int, title: str | None
    ):
        label(mutation)
        label(doc)
        if type(expected_version) is not int or not 0 <= expected_version < 2**31 - 1:
            raise ValueError("Invalid version")
        if title is not None and (
            not isinstance(title, str) or not title.strip() or len(title) > 1024
        ):
            raise ValueError("Invalid title")
        request = {
            "mutation": mutation,
            "doc": doc,
            "expected_version": expected_version,
            "title": title,
        }
        fingerprint = hmac.new(
            self.mac_key, canonical_json(request).encode(), hashlib.sha256
        ).hexdigest()
        with self._connect() as conn:
            conn.execute("BEGIN IMMEDIATE")
            prior = conn.execute(
                "SELECT ver,seq,fingerprint,nonce,cipher FROM local_deltas WHERE tenant=? AND actor=? AND device=? AND mutation=?",
                (*self.scope, mutation),
            ).fetchone()
            if prior:
                ver, seq, stored, n, c = prior
                if not hmac.compare_digest(stored, fingerprint):
                    raise Conflict("Mutation identifier already used")
                value = self._open("delta", mutation, ver, n, c)
                if value["sequence"] != seq or value["request"] != request:
                    raise Conflict("Stored delta mismatch")
                return value | {"replay": True}
            current = conn.execute(
                "SELECT ver,nonce,cipher FROM local_drafts WHERE tenant=? AND actor=? AND device=? AND doc=?",
                (*self.scope, doc),
            ).fetchone()
            if (0 if current is None else current[0]) != expected_version:
                raise Conflict("Stale document version")
            if current:
                self._open("draft", doc, *current)
            if current is None and title is None:
                raise ValueError("Cannot delete missing draft")
            count, seq = conn.execute(
                "SELECT COUNT(*),COALESCE(MAX(seq),0) FROM local_deltas WHERE tenant=? AND actor=? AND device=?",
                self.scope,
            ).fetchone()
            if count >= 10000:
                raise ValueError("Local delta history limit; retention required")
            ver = expected_version + 1
            value = {"request": request, "sequence": seq + 1, "version": ver}
            n, c = self._seal(
                "draft", doc, ver, {"title": title, "deleted": title is None}
            )
            dn, dc = self._seal("delta", mutation, ver, value)
            conn.execute(
                "INSERT INTO local_drafts VALUES (?,?,?,?,?,?,?) ON CONFLICT(tenant,actor,device,doc) DO UPDATE SET ver=excluded.ver,nonce=excluded.nonce,cipher=excluded.cipher",
                (*self.scope, doc, ver, n, c),
            )
            conn.execute(
                "INSERT INTO local_deltas(tenant,actor,device,mutation,doc,ver,seq,fingerprint,nonce,cipher) VALUES (?,?,?,?,?,?,?,?,?,?)",
                (*self.scope, mutation, doc, ver, seq + 1, fingerprint, dn, dc),
            )
            return value | {"replay": False}

    def pending(self):
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT mutation,ver,seq,nonce,cipher FROM local_deltas WHERE tenant=? AND actor=? AND device=? ORDER BY seq",
                self.scope,
            ).fetchall()
        result = []
        for mutation, ver, seq, nonce, cipher in rows:
            value = self._open("delta", mutation, ver, nonce, cipher)
            if value["sequence"] != seq or value["request"]["mutation"] != mutation:
                raise Conflict("Stored delta mismatch")
            result.append(value)
        return result
