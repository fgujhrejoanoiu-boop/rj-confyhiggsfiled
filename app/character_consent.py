"""Local Ed25519 consent for a project, reference pixels and specific identity weights."""
from __future__ import annotations

import base64
import binascii
import hashlib
import json
import os
import struct
import time
from dataclasses import dataclass
from pathlib import Path

import numpy as np

from utils.ed25519 import Ed25519PublicKey, InvalidSignature


DOMAIN = b"RJ-CharacterLock-v1\0"


def pixel_digest(rgb: np.ndarray) -> str:
    if rgb.dtype != np.uint8 or rgb.ndim != 4 or rgb.shape[3] != 3 or not rgb.size:
        raise ValueError("Expected a nonempty batch of RGB references")
    digest = hashlib.sha256(struct.pack(">4Q", *rgb.shape))
    digest.update(np.ascontiguousarray(rgb))
    return digest.hexdigest()


def file_digest(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


@dataclass(frozen=True)
class Consent:
    project: str
    character: str
    expires: int
    references: str
    arcface: str
    adapter: str
    lora: str | None

    def message(self) -> bytes:
        return DOMAIN + json.dumps(vars(self), sort_keys=True, separators=(",", ":"), allow_nan=False).encode()

    def authorize(self) -> None:
        if not self.project or self.project != os.environ.get("RJ_CHARACTER_PROJECT"):
            raise PermissionError("Consent is not valid for this project")
        if type(self.expires) is not int or time.time() >= self.expires:
            raise PermissionError("Likeness consent expired")
        if not isinstance(self.character, str) or not self.character.strip():
            raise PermissionError("Missing character identifier")


def verify(token: str) -> Consent:
    public = os.environ.get("RJ_CHARACTER_PUBLIC_KEY")
    if not public:
        raise PermissionError("Configure the project consent verification key")
    try:
        payload = json.loads(token)
        signature = base64.b64decode(payload.pop("signature"), validate=True)
        consent = Consent(**payload)
        key = Ed25519PublicKey.from_public_bytes(bytes.fromhex(public))
        key.verify(signature, consent.message())
    except (InvalidSignature, KeyError, ValueError, TypeError, AttributeError, binascii.Error) as error:
        raise PermissionError("Invalid signed likeness consent") from error
    consent.authorize()
    return consent
