"""Bounded local cache for authorized, already-calibrated depth rasters.

Optional native worker dependency: opencv-python-headless. No depth/pose model
inference, object storage or GPU integration is implied.
"""

from __future__ import annotations

from hashlib import sha256
import json
import sqlite3
from pathlib import Path
from typing import Callable
import time

import cv2
import numpy as np


class DepthNormalCache:
    def __init__(self, path: Path, *, capacity_bytes: int = 64 * 1024 * 1024):
        if not 1 <= capacity_bytes <= 256 * 1024 * 1024:
            raise ValueError("invalid tenant quota")
        self.path = path
        self.capacity = capacity_bytes
        with sqlite3.connect(path) as db:
            db.execute("""CREATE TABLE IF NOT EXISTS depth_normal_cache (
                tenant TEXT NOT NULL, key TEXT NOT NULL, bytes BLOB NOT NULL,
                digest TEXT NOT NULL, touched REAL NOT NULL, expires REAL NOT NULL,
                PRIMARY KEY (tenant,key))""")

    def get_or_compute(
        self,
        *,
        tenant: str,
        source: bytes,
        expected_sha256: str,
        width: int,
        height: int,
        kind: str,
        ttl_seconds: int,
        authorize: Callable[[str, str, str], bool],
    ) -> tuple[bytes, bool]:
        """Return PNG and hit status; source is little-endian uint16 depth in mm."""
        if not tenant or len(tenant) > 128 or kind not in {"depth-mm", "normal-sobel"}:
            raise ValueError("invalid scope or map kind")
        if not (
            2 <= width <= 4096
            and 2 <= height <= 4096
            and width * height <= 4_194_304
            and len(source) == width * height * 2
            and 1 <= ttl_seconds <= 30 * 86400
        ):
            raise ValueError("invalid raster or TTL")
        digest = sha256(source).hexdigest()
        if digest != expected_sha256 or not authorize(tenant, digest, kind):
            raise PermissionError("source not authorized")
        key = sha256(
            json.dumps(
                ["depth-normal-v1", cv2.__version__, digest, width, height, kind],
                separators=(",", ":"),
            ).encode()
        ).hexdigest()
        with sqlite3.connect(self.path, timeout=30) as db:
            db.execute("BEGIN IMMEDIATE")
            now = time.time()
            db.execute(
                "DELETE FROM depth_normal_cache WHERE tenant=? AND expires<=?",
                (tenant, now),
            )
            row = db.execute(
                "SELECT bytes,digest FROM depth_normal_cache WHERE tenant=? AND key=?",
                (tenant, key),
            ).fetchone()
            if row and sha256(row[0]).hexdigest() != row[1]:
                db.execute(
                    "DELETE FROM depth_normal_cache WHERE tenant=? AND key=?",
                    (tenant, key),
                )
                row = None
            if row:
                data = row[0]
                hit = True
            else:
                depth = np.frombuffer(source, dtype="<u2").reshape(height, width)
                if kind == "depth-mm":
                    raster = depth.astype(np.uint16)
                else:
                    meters = depth.astype(np.float32) / 1000
                    dx = cv2.Sobel(meters, cv2.CV_32F, 1, 0, ksize=3) / 8
                    dy = cv2.Sobel(meters, cv2.CV_32F, 0, 1, ksize=3) / 8
                    normal = np.stack((-dx, -dy, np.ones_like(dx)), axis=-1)
                    normal /= np.linalg.norm(normal, axis=-1, keepdims=True)
                    raster = np.rint((normal + 1) * 127.5).astype(np.uint8)[..., ::-1]
                ok, encoded = cv2.imencode(".png", raster)
                if not ok:
                    raise RuntimeError("PNG encoding failed")
                data = encoded.tobytes()
                if len(data) > self.capacity:
                    raise ValueError("map exceeds tenant quota")
                hit = False
            if not authorize(tenant, digest, kind):
                raise PermissionError("source authorization revoked")
            if hit:
                db.execute(
                    "UPDATE depth_normal_cache SET touched=? WHERE tenant=? AND key=?",
                    (now, tenant, key),
                )
            else:
                used = db.execute(
                    "SELECT COALESCE(SUM(length(bytes)),0) FROM depth_normal_cache WHERE tenant=?",
                    (tenant,),
                ).fetchone()[0]
                while used + len(data) > self.capacity:
                    old_key, length = db.execute(
                        "SELECT key,length(bytes) FROM depth_normal_cache WHERE tenant=? ORDER BY touched,key LIMIT 1",
                        (tenant,),
                    ).fetchone()
                    db.execute(
                        "DELETE FROM depth_normal_cache WHERE tenant=? AND key=?",
                        (tenant, old_key),
                    )
                    used -= length
                db.execute(
                    "INSERT INTO depth_normal_cache VALUES (?,?,?,?,?,?)",
                    (
                        tenant,
                        key,
                        data,
                        sha256(data).hexdigest(),
                        now,
                        now + ttl_seconds,
                    ),
                )
            return data, hit
