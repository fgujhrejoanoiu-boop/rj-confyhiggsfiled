"""Internal, durable Yjs v1 snapshot merge. No unauthenticated transport."""

from __future__ import annotations

import hashlib
import re
from typing import Callable

from sqlalchemy import Column, Integer, LargeBinary, MetaData, String, Table, select
from sqlalchemy.exc import IntegrityError

from core.auth.r17_auth_guard import AuthenticatedPrincipal
from core.r17_platform.db import ConflictError, R17Batch1Database

MAX_SNAPSHOT = 256 * 1024
metadata = MetaData()
documents = Table(
    "r17_f22_yjs_documents",
    metadata,
    Column("tenant_id", String(128), primary_key=True),
    Column("room_id", String(128), primary_key=True),
    Column("document_id", String(128), primary_key=True),
    Column("version", Integer, nullable=False),
    Column("snapshot", LargeBinary, nullable=False),
    Column("sha256", String(64), nullable=False),
)


class YjsSnapshotStore:
    """Trusted internal caller must supply current authenticated document policy.

    Accepts full Yjs v1 snapshots, not arbitrary untrusted socket frames or
    dependency-incomplete incremental updates. Optional native y-py runtime.
    """

    def __init__(
        self,
        db: R17Batch1Database,
        *,
        authorize: Callable[[AuthenticatedPrincipal, str, str, str], bool],
    ):
        import y_py

        self.engine = db.engine
        self.yjs = y_py
        self.authorize = authorize
        metadata.create_all(self.engine)

    def _scope(self, principal, room, document, action):
        if not all(
            isinstance(value, str) and re.fullmatch(r"[A-Za-z0-9_.:-]{1,128}", value)
            for value in (principal.tenant_id, principal.actor_id, room, document)
        ):
            raise ValueError("Invalid document scope")
        if self.authorize(principal, room, document, action) is not True:
            raise PermissionError("Document access denied")
        return (
            (documents.c.tenant_id == principal.tenant_id)
            & (documents.c.room_id == room)
            & (documents.c.document_id == document)
        )

    def _load(self, connection, scope):
        row = connection.execute(select(documents).where(scope)).mappings().first()
        if row and (
            len(row["snapshot"]) > MAX_SNAPSHOT
            or hashlib.sha256(row["snapshot"]).hexdigest() != row["sha256"]
        ):
            raise ValueError("Invalid stored document snapshot")
        return row

    def read(self, principal, room, document):
        scope = self._scope(principal, room, document, "read")
        with self.engine.connect() as connection:
            row = self._load(connection, scope)
        if row is None:
            return 0, self.yjs.encode_state_as_update(self.yjs.YDoc())
        return row["version"], row["snapshot"]

    def merge(self, principal, room, document, *, expected_version, snapshot):
        scope = self._scope(principal, room, document, "write")
        if type(expected_version) is not int or expected_version < 0:
            raise ValueError("Invalid version")
        if type(snapshot) is not bytes or not 2 <= len(snapshot) <= MAX_SNAPSHOT:
            raise ValueError("Invalid snapshot size")
        with self.engine.connect() as connection:
            row = self._load(connection, scope)
        version = row["version"] if row else 0
        if expected_version != version:
            raise ConflictError(
                "OWN12_VERSION_CONFLICT", "Document changed; reload and retry"
            )
        # Materialize incoming full snapshot in a separate CRDT before merging.
        incoming = self.yjs.YDoc()
        self.yjs.apply_update(incoming, snapshot)
        doc = self.yjs.YDoc()
        if row:
            self.yjs.apply_update(doc, row["snapshot"])
        self.yjs.apply_update(doc, self.yjs.encode_state_as_update(incoming))
        merged = self.yjs.encode_state_as_update(doc)
        if len(merged) > MAX_SNAPSHOT:
            raise ValueError("Merged document exceeds storage budget")
        values = dict(
            version=version + 1,
            snapshot=merged,
            sha256=hashlib.sha256(merged).hexdigest(),
        )
        # Reauthorize immediately before persistence. A racing writer cannot
        # overwrite state; caller retries with freshly read version.
        self._scope(principal, room, document, "write")
        try:
            with self.engine.begin() as connection:
                if row:
                    result = connection.execute(
                        documents.update()
                        .where(scope, documents.c.version == version)
                        .values(**values)
                    )
                    if result.rowcount != 1:
                        raise ConflictError(
                            "OWN12_VERSION_CONFLICT",
                            "Document changed; reload and retry",
                        )
                else:
                    connection.execute(
                        documents.insert().values(
                            tenant_id=principal.tenant_id,
                            room_id=room,
                            document_id=document,
                            **values,
                        )
                    )
        except IntegrityError as exc:
            raise ConflictError(
                "OWN12_VERSION_CONFLICT", "Document changed; reload and retry"
            ) from exc
        return version + 1, merged
