"""Bounded local encrypted listing and pure image runner; no payment or dispatch."""

from __future__ import annotations

from dataclasses import asdict, dataclass
from hashlib import sha256
from io import BytesIO
import json
import os
from pathlib import Path
import sqlite3
from typing import Callable

from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from PIL import Image, ImageOps


def _json(value) -> bytes:
    return json.dumps(
        value, sort_keys=True, separators=(",", ":"), allow_nan=False
    ).encode()


@dataclass(frozen=True)
class Listing:
    tenant: str
    slug: str
    creator: str
    revision: str
    graph_sha256: str
    royalty_microusd: int

    def aad(self):
        if not all(
            0 < len(x) <= 128
            for x in (self.tenant, self.slug, self.creator, self.revision)
        ):
            raise ValueError("invalid listing scope")
        if (
            len(self.graph_sha256) != 64
            or any(c not in "0123456789abcdef" for c in self.graph_sha256)
            or type(self.royalty_microusd) is not int
            or not 0 <= self.royalty_microusd <= 1_000_000_000
        ):
            raise ValueError("invalid listing descriptor")
        return _json(asdict(self))


def _validate(graph):
    # A bounded chain is a restricted DAG, not arbitrary ComfyUI graph execution.
    if not isinstance(graph, dict) or set(graph) != {"steps"}:
        raise ValueError("invalid graph")
    steps = graph["steps"]
    if not isinstance(steps, list) or not 1 <= len(steps) <= 8:
        raise ValueError("invalid step count")
    if any(
        type(step) is not str or step not in {"grayscale", "invert"} for step in steps
    ):
        raise ValueError("unapproved image operation")
    return steps


class PrivateRunner:
    def __init__(
        self, path: Path, key: bytes, authorize: Callable[[Listing, str, str], bool]
    ):
        if len(key) != 32:
            raise ValueError("32-byte server key required")
        self.path = path
        self.cipher = AESGCM(key)
        self.authorize = authorize
        with sqlite3.connect(path) as db:
            db.execute("""CREATE TABLE IF NOT EXISTS private_listing (
                tenant TEXT, slug TEXT, revision TEXT, aad BLOB NOT NULL, packet BLOB NOT NULL,
                PRIMARY KEY(tenant,slug,revision))""")
            db.execute("""CREATE TABLE IF NOT EXISTS private_runs (
                tenant TEXT, buyer TEXT, run_id TEXT, request BLOB NOT NULL,
                packet BLOB NOT NULL, royalty INTEGER NOT NULL,
                PRIMARY KEY(tenant,buyer,run_id))""")

    def _seal(self, data, aad):
        nonce = os.urandom(12)
        return nonce + self.cipher.encrypt(nonce, data, aad)

    def _open(self, packet, aad):
        return self.cipher.decrypt(packet[:12], packet[12:], aad)

    def publish(self, listing: Listing, actor: str, graph: dict) -> None:
        aad = listing.aad()
        _validate(graph)
        raw = _json(graph)
        if (
            actor != listing.creator
            or sha256(raw).hexdigest() != listing.graph_sha256
            or not self.authorize(listing, actor, "publish")
        ):
            raise PermissionError("publication not approved")
        packet = self._seal(raw, b"graph-v1\x00" + aad)
        with sqlite3.connect(self.path, timeout=30) as db:
            db.execute("BEGIN IMMEDIATE")
            if not self.authorize(listing, actor, "publish"):
                raise PermissionError("publication approval changed")
            db.execute(
                "INSERT INTO private_listing VALUES (?,?,?,?,?)",
                (listing.tenant, listing.slug, listing.revision, aad, packet),
            )

    def run(
        self,
        listing: Listing,
        buyer: str,
        run_id: str,
        source: bytes,
        *,
        approved_budget_microusd: int,
    ) -> tuple[bytes, int, bool]:
        """Return only output bytes, projected royalty and replay status.

        Budget must be supplied by the trusted host's current authorization service.
        No billing or royalty settlement occurs.
        """
        aad = listing.aad()
        if (
            not buyer
            or not 1 <= len(run_id) <= 128
            or not 1 <= len(source) <= 2 * 1024 * 1024
            or type(approved_budget_microusd) is not int
            or not 0 <= approved_budget_microusd <= 10**12
            or not self.authorize(listing, buyer, "run")
        ):
            raise PermissionError("run not approved")
        request = _json([asdict(listing), buyer, run_id, sha256(source).hexdigest()])
        output_aad = b"output-v1\x00" + request
        with sqlite3.connect(self.path, timeout=30) as db:
            db.execute("BEGIN IMMEDIATE")
            row = db.execute(
                "SELECT aad,packet FROM private_listing WHERE tenant=? AND slug=? AND revision=?",
                (listing.tenant, listing.slug, listing.revision),
            ).fetchone()
            if not row or row[0] != aad:
                raise PermissionError("listing revision unavailable")
            old = db.execute(
                "SELECT request,packet,royalty FROM private_runs WHERE tenant=? AND buyer=? AND run_id=?",
                (listing.tenant, buyer, run_id),
            ).fetchone()
            if old:
                if old[0] != request:
                    raise ValueError("run ID conflicts")
                if not self.authorize(listing, buyer, "run"):
                    raise PermissionError("run authorization changed")
                return self._open(old[1], output_aad), old[2], True
            spent = db.execute(
                "SELECT COALESCE(SUM(royalty),0) FROM private_runs WHERE tenant=? AND buyer=?",
                (listing.tenant, buyer),
            ).fetchone()[0]
            if spent + listing.royalty_microusd > approved_budget_microusd:
                raise PermissionError("approved local budget exceeded")
            raw = self._open(row[1], b"graph-v1\x00" + aad)
            if sha256(raw).hexdigest() != listing.graph_sha256:
                raise ValueError("graph hash changed")
            steps = _validate(json.loads(raw))
            with Image.open(BytesIO(source), formats=["PNG"]) as image:
                if image.mode != "RGB" or image.width * image.height > 1024 * 1024:
                    raise ValueError("bounded RGB PNG required")
                result = image.copy()
                for step in steps:
                    result = (
                        ImageOps.grayscale(result).convert("RGB")
                        if step == "grayscale"
                        else ImageOps.invert(result)
                    )
                buf = BytesIO()
                result.save(buf, format="PNG")
            output = buf.getvalue()
            if not self.authorize(listing, buyer, "run"):
                raise PermissionError("run authorization changed")
            db.execute(
                "INSERT INTO private_runs VALUES (?,?,?,?,?,?)",
                (
                    listing.tenant,
                    buyer,
                    run_id,
                    request,
                    self._seal(output, output_aad),
                    listing.royalty_microusd,
                ),
            )
            return output, listing.royalty_microusd, False
