from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
from hashlib import sha256
import sqlite3

from blake3 import blake3
import pytest

from core.distributed_lora_registry.verified_chunks import Manifest, VerifiedChunkStore


def manifest(chunks):
    return Manifest(
        "tenant-a",
        "lora",
        "v1",
        sha256(b"".join(chunks)).hexdigest(),
        tuple((len(c), blake3(c).hexdigest()) for c in chunks),
    )


def resolver(m):
    return lambda tenant, artifact, revision, action: (
        m
        if (tenant, artifact, revision) == (m.tenant, m.artifact, m.revision)
        else None
    )


def test_actual_multichunk_roundtrip(tmp_path):
    chunks = (b"a" * 1048576, b"b" * 1048576, b"c" * 247)
    m = manifest(chunks)
    path = tmp_path / "chunks.db"
    store = VerifiedChunkStore(path, resolver(m))
    assert not store.put("tenant-a", "lora", "v1", 2, chunks[2])
    with pytest.raises(ValueError, match="incomplete"):
        store.read_verified("tenant-a", "lora", "v1")
    with ThreadPoolExecutor(3) as ex:
        result = list(
            ex.map(
                lambda _: store.put("tenant-a", "lora", "v1", 0, chunks[0]), range(3)
            )
        )
    assert result.count(False) == 1
    assert not store.put("tenant-a", "lora", "v1", 1, chunks[1])
    assert VerifiedChunkStore(path, resolver(m)).read_verified(
        "tenant-a", "lora", "v1"
    ) == b"".join(chunks)


def test_reject_wrong_chunk_and_scope(tmp_path):
    m = manifest((b"hello",))
    store = VerifiedChunkStore(tmp_path / "chunks.db", resolver(m))
    with pytest.raises(ValueError, match="verification"):
        store.put("tenant-a", "lora", "v1", 0, b"world")
    with pytest.raises(PermissionError):
        store.put("tenant-b", "lora", "v1", 0, b"hello")
    with pytest.raises(PermissionError):
        store.read_verified("tenant-a", "lora", "v2")
    with pytest.raises(ValueError, match="index"):
        store.put("tenant-a", "lora", "v1", -1, b"hello")


def test_tampered_store_and_whole_digest(tmp_path):
    path = tmp_path / "chunks.db"
    m = manifest((b"hello",))
    store = VerifiedChunkStore(path, resolver(m))
    store.put("tenant-a", "lora", "v1", 0, b"hello")
    with sqlite3.connect(path) as db:
        db.execute("UPDATE verified_chunks SET bytes=?", (b"world",))
    with pytest.raises(ValueError, match="stored chunk"):
        store.read_verified("tenant-a", "lora", "v1")
    bad = replace(m, sha256="0" * 64)
    store = VerifiedChunkStore(path, resolver(bad))
    store.put("tenant-a", "lora", "v1", 0, b"hello")
    with pytest.raises(ValueError, match="artifact digest"):
        store.read_verified("tenant-a", "lora", "v1")


def test_quota_and_revocation(tmp_path):
    m = manifest((b"hello", b"world"))
    path = tmp_path / "chunks.db"
    store = VerifiedChunkStore(path, resolver(m), tenant_quota=5)
    store.put("tenant-a", "lora", "v1", 0, b"hello")
    with pytest.raises(ValueError, match="quota"):
        store.put("tenant-a", "lora", "v1", 1, b"world")
    replies = iter([m, None])
    store = VerifiedChunkStore(path, lambda *_: next(replies))
    with pytest.raises(PermissionError):
        store.put("tenant-a", "lora", "v1", 1, b"world")
    with sqlite3.connect(path) as db:
        assert db.execute("SELECT COUNT(*) FROM verified_chunks").fetchone()[0] == 1
