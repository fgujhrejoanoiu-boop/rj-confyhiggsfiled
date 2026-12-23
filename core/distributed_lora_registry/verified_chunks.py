"""Local, bounded, content-addressed transfer for trusted manifest revisions."""

from __future__ import annotations

from dataclasses import dataclass
from hashlib import sha256
import json
from pathlib import Path
import sqlite3
from typing import Callable

from blake3 import blake3

MAX_CHUNK = 1024 * 1024
MAX_ARTIFACT = 64 * MAX_CHUNK


def valid_digest(value: str) -> bool:
    return len(value) == 64 and all(c in "0123456789abcdef" for c in value)


@dataclass(frozen=True)
class Manifest:
    tenant: str
    artifact: str
    revision: str
    sha256: str
    chunks: tuple[tuple[int, str], ...]

    def __post_init__(self):
        if not all(
            0 < len(x) <= 128 for x in (self.tenant, self.artifact, self.revision)
        ):
            raise ValueError("invalid manifest scope")
        if not valid_digest(self.sha256) or not 1 <= len(self.chunks) <= 4096:
            raise ValueError("invalid manifest")
        if any(not 1 <= n <= MAX_CHUNK or not valid_digest(h) for n, h in self.chunks):
            raise ValueError("invalid chunk descriptor")
        if sum(n for n, _ in self.chunks) > MAX_ARTIFACT:
            raise ValueError("artifact exceeds local transfer cap")

    @property
    def key(self) -> str:
        return sha256(
            json.dumps(
                [self.tenant, self.artifact, self.revision, self.sha256, self.chunks],
                separators=(",", ":"),
            ).encode()
        ).hexdigest()


class VerifiedChunkStore:
    """The resolver must implement current read/write policy and trusted manifest lookup.

    Manifest expectations are resolved server-side, never supplied by upload clients.
    No model deserialization or execution takes place.
    """

    def __init__(
        self,
        path: Path,
        resolve: Callable[[str, str, str, str], Manifest | None],
        *,
        tenant_quota: int = 128 * MAX_CHUNK,
    ):
        if not 1 <= tenant_quota <= 256 * MAX_CHUNK:
            raise ValueError("invalid tenant quota")
        self.path = path
        self.resolve = resolve
        self.quota = tenant_quota
        with sqlite3.connect(path) as db:
            db.execute("""CREATE TABLE IF NOT EXISTS verified_chunks (
                tenant TEXT NOT NULL, key TEXT NOT NULL, idx INTEGER NOT NULL,
                bytes BLOB NOT NULL, PRIMARY KEY(tenant,key,idx))""")

    def _manifest(
        self, tenant: str, artifact: str, revision: str, action: str
    ) -> Manifest:
        manifest = self.resolve(tenant, artifact, revision, action)
        if not isinstance(manifest, Manifest) or (
            manifest.tenant,
            manifest.artifact,
            manifest.revision,
        ) != (tenant, artifact, revision):
            raise PermissionError("manifest unavailable")
        return manifest

    def put(
        self, tenant: str, artifact: str, revision: str, index: int, data: bytes
    ) -> bool:
        """Return True if an identical existing chunk was replayed."""
        m = self._manifest(tenant, artifact, revision, "publish")
        if type(index) is not int or not 0 <= index < len(m.chunks):
            raise ValueError("invalid chunk index")
        size, digest = m.chunks[index]
        if len(data) != size or blake3(data).hexdigest() != digest:
            raise ValueError("chunk verification failed")
        with sqlite3.connect(self.path, timeout=30) as db:
            db.execute("BEGIN IMMEDIATE")
            row = db.execute(
                "SELECT bytes FROM verified_chunks WHERE tenant=? AND key=? AND idx=?",
                (tenant, m.key, index),
            ).fetchone()
            if row and row[0] != data:
                raise ValueError("stored chunk corruption")
            if self._manifest(tenant, artifact, revision, "publish") != m:
                raise PermissionError("manifest changed")
            if row:
                return True
            used = db.execute(
                "SELECT COALESCE(SUM(length(bytes)),0) FROM verified_chunks WHERE tenant=?",
                (tenant,),
            ).fetchone()[0]
            if used + len(data) > self.quota:
                raise ValueError("tenant quota exceeded")
            db.execute(
                "INSERT INTO verified_chunks VALUES (?,?,?,?)",
                (tenant, m.key, index, data),
            )
            return False

    def read_verified(self, tenant: str, artifact: str, revision: str) -> bytes:
        """Only release complete bytes matching every ordered BLAKE3 and whole SHA-256."""
        m = self._manifest(tenant, artifact, revision, "read")
        with sqlite3.connect(self.path, timeout=30) as db:
            db.execute("BEGIN")
            rows = db.execute(
                "SELECT idx,bytes FROM verified_chunks WHERE tenant=? AND key=? ORDER BY idx",
                (tenant, m.key),
            ).fetchall()
            if len(rows) != len(m.chunks):
                raise ValueError("incomplete artifact")
            for index, ((actual_index, data), (size, digest)) in enumerate(
                zip(rows, m.chunks, strict=True)
            ):
                if (
                    index != actual_index
                    or len(data) != size
                    or blake3(data).hexdigest() != digest
                ):
                    raise ValueError("stored chunk verification failed")
            result = b"".join(data for _, data in rows)
            if sha256(result).hexdigest() != m.sha256:
                raise ValueError("artifact digest mismatch")
            if self._manifest(tenant, artifact, revision, "read") != m:
                raise PermissionError("manifest changed")
            return result
