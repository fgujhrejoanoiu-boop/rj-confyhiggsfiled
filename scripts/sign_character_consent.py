"""Offline packaging tool for the consent authority. Keep its key off workers."""
import argparse
import base64
import json
from datetime import datetime
from pathlib import Path

import numpy as np
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from PIL import Image, ImageOps

from app.character_consent import Consent, file_digest, pixel_digest


def sign(consent: Consent, key: Ed25519PrivateKey) -> str:
    signature = base64.b64encode(key.sign(consent.message())).decode()
    return json.dumps({**vars(consent), "signature": signature}, separators=(",", ":"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--key", type=Path, required=True, help="Private Ed25519 PEM")
    parser.add_argument("--project", required=True)
    parser.add_argument("--character", required=True, help="Pseudonymous cast ID")
    parser.add_argument("--expires", type=datetime.fromisoformat, required=True)
    parser.add_argument("--arcface", type=Path, required=True)
    parser.add_argument("--adapter", type=Path, required=True)
    parser.add_argument("--lora", type=Path)
    parser.add_argument("references", nargs="+", type=Path)
    args = parser.parse_args()
    if args.expires.tzinfo is None:
        parser.error("--expires needs a UTC offset")
    key = serialization.load_pem_private_key(args.key.read_bytes(), password=None)
    if not isinstance(key, Ed25519PrivateKey):
        parser.error("Expected an Ed25519 private key")
    rgb = []
    for path in args.references:
        with Image.open(path) as image:
            rgb.append(np.array(ImageOps.exif_transpose(image).convert("RGB")))
    consent = Consent(args.project, args.character, int(args.expires.timestamp()), pixel_digest(np.stack(rgb)),
                      file_digest(args.arcface), file_digest(args.adapter), file_digest(args.lora) if args.lora else None)
    print(sign(consent, key))  # noqa: T201


if __name__ == "__main__":
    main()
