"""Durable local CloudEvents fan-out; no external dispatch or GPU fallback."""

from __future__ import annotations

from dataclasses import asdict, dataclass
from hashlib import sha256
import hmac
import json
from pathlib import Path
import re
import sqlite3
from typing import Callable

TARGETS = frozenset({"R09", "R23", "R02", "R12"})


@dataclass(frozen=True)
class AssetEvent:
    tenant: str
    pipeline: str
    event_id: str
    asset_sha256: str
    provenance_sha256: str
    targets: tuple[str, ...]
    policy_revision: str
    local_only: bool

    def canonical(self) -> bytes:
        if not all(
            0 < len(x) <= 128
            for x in (self.tenant, self.pipeline, self.event_id, self.policy_revision)
        ):
            raise ValueError("invalid event scope")
        if any(
            not re.fullmatch(r"[0-9a-f]{64}", x)
            for x in (self.asset_sha256, self.provenance_sha256)
        ):
            raise ValueError("invalid digest")
        if (
            not self.targets
            or len(set(self.targets)) != len(self.targets)
            or not set(self.targets) <= TARGETS
        ):
            raise ValueError("invalid target inventory")
        return json.dumps(asdict(self), sort_keys=True, separators=(",", ":")).encode()

    def wire(self, target: str) -> bytes:
        self.canonical()
        if target not in self.targets:
            raise PermissionError("target not approved")
        return json.dumps(
            {
                "specversion": "1.0",
                "id": self.event_id,
                "source": "urn:atelier:r17:" + sha256(self.tenant.encode()).hexdigest(),
                "type": "com.atelier.r17.asset.v1",
                "datacontenttype": "application/json",
                "data": {
                    "tenant": self.tenant,
                    "pipeline": self.pipeline,
                    "target": target,
                    "asset_sha256": self.asset_sha256,
                    "provenance_sha256": self.provenance_sha256,
                    "policy_revision": self.policy_revision,
                    "local_only": self.local_only,
                },
            },
            sort_keys=True,
            separators=(",", ":"),
        ).encode()


class LocalFanout:
    def __init__(
        self,
        path: Path,
        producer_key: bytes,
        authorize: Callable[[AssetEvent, str, str], bool],
    ):
        if len(producer_key) < 32:
            raise ValueError("strong producer key required")
        self.path = path
        self.key = producer_key
        self.authorize = authorize
        with sqlite3.connect(path) as db:
            db.execute("""CREATE TABLE IF NOT EXISTS asset_events(
                tenant TEXT,event_id TEXT,body BLOB NOT NULL,signature BLOB NOT NULL,
                PRIMARY KEY(tenant,event_id))""")
            db.execute("""CREATE TABLE IF NOT EXISTS local_inbox(
                tenant TEXT,event_id TEXT,target TEXT,wire BLOB NOT NULL,acked INTEGER NOT NULL DEFAULT 0,
                PRIMARY KEY(tenant,event_id,target))""")

    def _verify(self, event, signature):
        body = event.canonical()
        actual = hmac.digest(self.key, b"r17-f78-event-v1\x00" + body, "sha256")
        if not hmac.compare_digest(actual, signature):
            raise PermissionError("producer signature invalid")
        return body

    def publish(self, event: AssetEvent, signature: bytes) -> bool:
        """Atomically enqueue all locally authorized target references."""
        body = self._verify(event, signature)
        if not all(self.authorize(event, t, "publish") for t in event.targets):
            raise PermissionError("target policy or provenance denied")
        with sqlite3.connect(self.path, timeout=30) as db:
            db.execute("BEGIN IMMEDIATE")
            row = db.execute(
                "SELECT body,signature FROM asset_events WHERE tenant=? AND event_id=?",
                (event.tenant, event.event_id),
            ).fetchone()
            if row and row != (body, signature):
                raise ValueError("event identity conflict")
            if not all(self.authorize(event, t, "publish") for t in event.targets):
                raise PermissionError("target policy changed")
            if row:
                return True
            db.execute(
                "INSERT INTO asset_events VALUES (?,?,?,?)",
                (event.tenant, event.event_id, body, signature),
            )
            db.executemany(
                "INSERT INTO local_inbox(tenant,event_id,target,wire) VALUES (?,?,?,?)",
                [
                    (event.tenant, event.event_id, t, event.wire(t))
                    for t in event.targets
                ],
            )
            return False

    def _read(self, db, event, target, action):
        if target not in event.targets or not self.authorize(event, target, action):
            raise PermissionError("consumer policy denied")
        row = db.execute(
            """SELECT e.body,e.signature,i.wire,i.acked FROM asset_events e
                          JOIN local_inbox i ON i.tenant=e.tenant AND i.event_id=e.event_id
                          WHERE e.tenant=? AND e.event_id=? AND i.target=?""",
            (event.tenant, event.event_id, target),
        ).fetchone()
        if (
            not row
            or self._verify(event, row[1]) != row[0]
            or event.wire(target) != row[2]
        ):
            raise ValueError("event missing or content changed")
        return row[2], bool(row[3])

    def receive(self, event: AssetEvent, target: str) -> bytes | None:
        with sqlite3.connect(self.path) as db:
            wire, acked = self._read(db, event, target, "receive")
            if not self.authorize(event, target, "receive"):
                raise PermissionError("consumer policy changed")
            return None if acked else wire

    def acknowledge(self, event: AssetEvent, target: str, wire_sha256: str) -> bool:
        """Idempotent acknowledgment only after the consumer actually handles bytes."""
        with sqlite3.connect(self.path, timeout=30) as db:
            db.execute("BEGIN IMMEDIATE")
            wire, acked = self._read(db, event, target, "ack")
            if sha256(wire).hexdigest() != wire_sha256:
                raise ValueError("acknowledgment digest mismatch")
            if not self.authorize(event, target, "ack"):
                raise PermissionError("consumer policy changed")
            if acked:
                return True
            db.execute(
                "UPDATE local_inbox SET acked=1 WHERE tenant=? AND event_id=? AND target=?",
                (event.tenant, event.event_id, target),
            )
            return False
