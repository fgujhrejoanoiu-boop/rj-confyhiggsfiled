"""Local durable approved shot reservation/checkpoint queue, no dispatch."""

from __future__ import annotations

from dataclasses import asdict, dataclass
from hashlib import sha256
import json
from pathlib import Path
import re
import secrets
import sqlite3
from typing import Callable

from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey


@dataclass(frozen=True)
class Batch:
    tenant: str
    batch_id: str
    plan_sha256: str
    policy_revision: str
    seeds: tuple[int, ...]
    max_retries: int
    per_attempt_microusd: int
    max_microusd: int
    approved_until: int

    def message(self) -> bytes:
        if (
            not all(
                0 < len(x) <= 128
                for x in (self.tenant, self.batch_id, self.policy_revision)
            )
            or not re.fullmatch(r"[0-9a-f]{64}", self.plan_sha256)
            or not 1 <= len(self.seeds) <= 100
            or len(set(self.seeds)) != len(self.seeds)
            or any(type(s) is not int or not 0 <= s < 2**32 for s in self.seeds)
            or type(self.max_retries) is not int
            or not 0 <= self.max_retries <= 3
            or type(self.per_attempt_microusd) is not int
            or not 1 <= self.per_attempt_microusd <= 10**9
            or type(self.max_microusd) is not int
            or not self.per_attempt_microusd <= self.max_microusd <= 10**12
            or type(self.approved_until) is not int
        ):
            raise ValueError("invalid approved batch")
        return (
            b"r17-f80-batch-v1\x00"
            + json.dumps(asdict(self), sort_keys=True, separators=(",", ":")).encode()
        )


class ApprovedQueue:
    def __init__(
        self,
        path: Path,
        reviewer: Ed25519PublicKey,
        authorize: Callable[[Batch, str], bool],
        clock: Callable[[], int],
    ):
        self.path = path
        self.reviewer = reviewer
        self.authorize = authorize
        self.clock = clock
        with sqlite3.connect(path) as db:
            db.execute("""CREATE TABLE IF NOT EXISTS batches(
                tenant TEXT,batch TEXT,descriptor BLOB NOT NULL,signature BLOB NOT NULL,
                reserved INTEGER NOT NULL DEFAULT 0,cancelled INTEGER NOT NULL DEFAULT 0,
                PRIMARY KEY(tenant,batch))""")
            db.execute("""CREATE TABLE IF NOT EXISTS shots(
                tenant TEXT,batch TEXT,idx INTEGER,seed INTEGER,state TEXT NOT NULL DEFAULT 'pending',
                attempts INTEGER NOT NULL DEFAULT 0,fence TEXT,lease_until INTEGER,output_sha256 TEXT,
                PRIMARY KEY(tenant,batch,idx))""")

    def _approved(self, b, s, action):
        self.reviewer.verify(s, b.message())
        if self.clock() >= b.approved_until or not self.authorize(b, action):
            raise PermissionError("approval expired or revoked")

    def enqueue(self, b: Batch, signature: bytes) -> bool:
        self._approved(b, signature, "enqueue")
        with sqlite3.connect(self.path, timeout=30) as db:
            db.execute("BEGIN IMMEDIATE")
            row = db.execute(
                "SELECT descriptor,signature FROM batches WHERE tenant=? AND batch=?",
                (b.tenant, b.batch_id),
            ).fetchone()
            if row and row != (b.message(), signature):
                raise ValueError("batch id conflict")
            self._approved(b, signature, "enqueue")
            if row:
                return True
            db.execute(
                "INSERT INTO batches(tenant,batch,descriptor,signature) VALUES (?,?,?,?)",
                (b.tenant, b.batch_id, b.message(), signature),
            )
            db.executemany(
                "INSERT INTO shots(tenant,batch,idx,seed) VALUES (?,?,?,?)",
                [(b.tenant, b.batch_id, i, s) for i, s in enumerate(b.seeds)],
            )
            return False

    def _batch(self, db, b, action):
        row = db.execute(
            "SELECT descriptor,signature,reserved,cancelled FROM batches WHERE tenant=? AND batch=?",
            (b.tenant, b.batch_id),
        ).fetchone()
        if not row or row[0] != b.message() or row[3]:
            raise PermissionError("batch unavailable")
        self._approved(b, row[1], action)
        return row[2]

    def claim(self, b: Batch, idx: int, *, lease_seconds: int = 60) -> str:
        if (
            type(idx) is not int
            or not 0 <= idx < len(b.seeds)
            or not 1 <= lease_seconds <= 300
        ):
            raise ValueError("invalid claim")
        with sqlite3.connect(self.path, timeout=30) as db:
            db.execute("BEGIN IMMEDIATE")
            reserved = self._batch(db, b, "claim")
            row = db.execute(
                "SELECT state,attempts,lease_until FROM shots WHERE tenant=? AND batch=? AND idx=?",
                (b.tenant, b.batch_id, idx),
            ).fetchone()
            state, attempts, until = row
            now = self.clock()
            if (
                state == "complete"
                or state == "leased"
                and until > now
                or attempts >= 1 + b.max_retries
                or reserved + b.per_attempt_microusd > b.max_microusd
            ):
                raise PermissionError("shot unavailable or reservation cap reached")
            fence = secrets.token_hex(32)
            db.execute(
                "UPDATE batches SET reserved=reserved+? WHERE tenant=? AND batch=?",
                (b.per_attempt_microusd, b.tenant, b.batch_id),
            )
            db.execute(
                "UPDATE shots SET state='leased',attempts=attempts+1,fence=?,lease_until=? WHERE tenant=? AND batch=? AND idx=?",
                (
                    fence,
                    min(now + lease_seconds, b.approved_until),
                    b.tenant,
                    b.batch_id,
                    idx,
                ),
            )
            return fence

    def checkpoint(self, b: Batch, idx: int, fence: str, output: bytes) -> str:
        if not 1 <= len(output) <= 16 * 1024 * 1024:
            raise ValueError("invalid checkpoint bytes")
        digest = sha256(output).hexdigest()
        with sqlite3.connect(self.path, timeout=30) as db:
            db.execute("BEGIN IMMEDIATE")
            self._batch(db, b, "checkpoint")
            row = db.execute(
                "SELECT state,fence,lease_until,output_sha256 FROM shots WHERE tenant=? AND batch=? AND idx=?",
                (b.tenant, b.batch_id, idx),
            ).fetchone()
            if not row or row[1] != fence:
                raise PermissionError("stale worker fence")
            if row[0] == "complete":
                if row[3] != digest:
                    raise ValueError("checkpoint replay conflicts")
                return digest
            if row[0] != "leased" or row[2] <= self.clock():
                raise PermissionError("lease expired")
            db.execute(
                "UPDATE shots SET state='complete',output_sha256=? WHERE tenant=? AND batch=? AND idx=?",
                (digest, b.tenant, b.batch_id, idx),
            )
            return digest

    def cancel(self, b: Batch) -> None:
        with sqlite3.connect(self.path, timeout=30) as db:
            db.execute("BEGIN IMMEDIATE")
            row = db.execute(
                "SELECT descriptor FROM batches WHERE tenant=? AND batch=?",
                (b.tenant, b.batch_id),
            ).fetchone()
            if not row or row[0] != b.message() or not self.authorize(b, "cancel"):
                raise PermissionError("cancellation not authorized")
            db.execute(
                "UPDATE batches SET cancelled=1 WHERE tenant=? AND batch=?",
                (b.tenant, b.batch_id),
            )
