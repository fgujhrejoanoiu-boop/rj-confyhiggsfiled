"""Read-only, local-first NVMe / NVMe-oF model mounts for a single worker."""
from __future__ import annotations

import argparse
import ctypes
import logging
import mmap
import os
import re
import secrets
import sys
from collections import OrderedDict
from dataclasses import dataclass
from pathlib import Path
from threading import RLock

import numpy as np
import safetensors.torch
from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM


_MAGIC = b"RJ-LoRA\x01"
_NAME = re.compile(r"[A-Za-z0-9][A-Za-z0-9_.-]*")
_SUFFIX = {"diffusion_models": ".safetensors", "checkpoints": ".safetensors", "loras": ".safetensors.enc"}


def _id(name: str) -> str:
    if not _NAME.fullmatch(name):
        raise ValueError("Expected a single model or tenant identifier")
    return name


def revision(path: Path) -> tuple:
    info = path.stat()
    return str(path), info.st_dev, info.st_ino, info.st_size, info.st_mtime_ns, info.st_ctime_ns


def _cipher(key_file: Path) -> AESGCM:
    key = key_file.read_bytes()
    if len(key) != 32:
        raise ValueError("Mesh LoRAs require a 32-byte binary key")
    return AESGCM(key)


def _aad(tenant: str, name: str) -> bytes:
    return _MAGIC + _id(tenant).encode() + b"\0" + _id(name).encode()


def seal_lora(source: Path, destination: Path, tenant: str, key_file: Path) -> None:
    """Operator-side packaging. Never write decrypted tenant weights on a worker."""
    if not destination.name.endswith(_SUFFIX["loras"]):
        raise ValueError("Expected a .safetensors.enc destination")
    plaintext = source.read_bytes()
    safetensors.torch.load(plaintext)
    nonce = secrets.token_bytes(12)
    encrypted = _cipher(key_file).encrypt(nonce, plaintext, _aad(tenant, destination.name))
    with destination.open("xb") as f:
        f.write(_MAGIC + nonce + encrypted)


def _pin(mapping: mmap.mmap, length: int) -> int:
    if not length or not sys.platform.startswith("linux"):
        return 0
    address = np.frombuffer(mapping, dtype=np.uint8).ctypes.data
    libc = ctypes.CDLL(None, use_errno=True)
    if libc.mlock(ctypes.c_void_p(address), ctypes.c_size_t(length)) != 0:
        logging.warning("Mesh pin skipped (%s). Check the worker memlock limit.", os.strerror(ctypes.get_errno()))
        return 0
    return length


@dataclass
class Mount:
    version: tuple
    mapping: mmap.mmap
    pinned: int


class ModelMesh:
    """Own file-backed pages only. The native loaders retain ownership of model tensors."""

    def __init__(self, roots: list[Path], tenant: str | None = None, key_file: Path | None = None,
                 pin_bytes: int = 0, capacity: int = 8):
        self.roots = [p.resolve() for p in roots]
        self.tenant = _id(tenant) if tenant else None
        self.key_file = key_file
        if not roots or capacity < 1 or pin_bytes < 0:
            raise ValueError("Invalid mesh roots or cache capacity")
        self.capacity = capacity
        self.pin_bytes = pin_bytes // mmap.PAGESIZE * mmap.PAGESIZE
        self.pinned = 0
        self.mounts: OrderedDict[Path, Mount] = OrderedDict()
        self.lock = RLock()

    @classmethod
    def from_env(cls, default: Path) -> ModelMesh:
        paths = os.environ.get("RJ_MESH_ROOTS", str(default)).split(os.pathsep)
        key = os.environ.get("RJ_MESH_KEY_FILE")
        return cls([Path(p) for p in paths if p], os.environ.get("RJ_MESH_TENANT"),
                   Path(key) if key else None, int(os.environ.get("RJ_MESH_PIN_MIB", 0)) << 20,
                   int(os.environ.get("RJ_MESH_CAPACITY", 8)))

    def _directories(self, kind):
        for root in self.roots:
            if kind == "loras":
                if not self.tenant or not self.key_file:
                    continue
                directory = root / "tenants" / self.tenant / "loras"
            else:
                directory = root / kind
            if directory.resolve() == directory and directory.is_dir():
                yield directory

    def names(self, kind: str) -> list[str]:
        return sorted({p.name for directory in self._directories(kind) for p in directory.glob("*" + _SUFFIX[kind])
                       if _NAME.fullmatch(p.name) and not p.is_symlink() and p.is_file()})

    def resolve(self, kind: str, name: str) -> Path:
        if not _id(name).endswith(_SUFFIX[kind]):
            raise ValueError("Invalid mesh asset extension")
        for directory in self._directories(kind):
            path = directory / name
            if not path.is_symlink() and path.is_file():
                return path
        raise FileNotFoundError(f"No mounted {kind} asset named {name}")

    def lora_version(self, name: str) -> tuple:
        if not self.key_file or not self.tenant:
            raise PermissionError("No tenant LoRA key configured")
        return self.tenant, revision(self.resolve("loras", name)), revision(self.key_file)

    def lora(self, name: str) -> dict:
        if not self.key_file or not self.tenant:
            raise PermissionError("No tenant LoRA key configured")
        envelope = self.resolve("loras", name).read_bytes()
        if not envelope.startswith(_MAGIC) or len(envelope) < len(_MAGIC) + 28:
            raise ValueError("Invalid encrypted LoRA envelope")
        start = len(_MAGIC)
        try:
            raw = _cipher(self.key_file).decrypt(envelope[start:start+12], envelope[start+12:], _aad(self.tenant, name))
        except InvalidTag as e:
            raise ValueError("Tenant LoRA authentication failed") from e
        return safetensors.torch.load(raw)

    def _remove(self, path: Path) -> None:
        entry = self.mounts.pop(path)
        self.pinned -= entry.pinned
        entry.mapping.close()  # munmap also releases any mlock on this mapping

    def evict_oldest(self) -> bool:
        with self.lock:
            if not self.mounts:
                return False
            self._remove(next(iter(self.mounts)))
            return True

    def close(self) -> None:
        with self.lock:
            for path in list(self.mounts):
                self._remove(path)

    def mount(self, kind: str, name: str, *, warm=False) -> Path:
        if kind not in ("checkpoints", "diffusion_models"):
            raise ValueError("Only safetensors models can be mapped")
        path = self.resolve(kind, name)
        with self.lock:
            version = revision(path)
            previous = self.mounts.get(path)
            if previous and previous.version == version:
                self.mounts.move_to_end(path)
                return path
            # Validate the entire safetensors index before making space in the LRU.
            with safetensors.safe_open(path, framework="pt", device="cpu") as source:
                if not source.keys():
                    raise ValueError("Empty mesh model")
            with path.open("rb") as f:
                mapping = mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ)
            try:
                if revision(path) != version:
                    raise RuntimeError("Model changed while mounting")
                if previous:
                    self._remove(path)
                size = (len(mapping) + mmap.PAGESIZE - 1) // mmap.PAGESIZE * mmap.PAGESIZE
                target = min(self.pin_bytes, size)
                while len(self.mounts) >= self.capacity or self.pinned + target > self.pin_bytes:
                    self.evict_oldest()
                pinned = _pin(mapping, target)
                if warm and pinned < size:
                    # Fault pages before worker readiness without copying the file.
                    for offset in range(pinned, len(mapping), mmap.PAGESIZE):
                        mapping[offset]
                self.mounts[path] = Mount(version, mapping, pinned)
                self.pinned += pinned
            except BaseException:
                mapping.close()
                raise
        return path


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Encrypt a safetensors LoRA for a mesh tenant")
    parser.add_argument("source", type=Path)
    parser.add_argument("destination", type=Path)
    parser.add_argument("--tenant", required=True)
    parser.add_argument("--key-file", type=Path, required=True)
    args = parser.parse_args()
    seal_lora(args.source, args.destination, args.tenant, args.key_file)
