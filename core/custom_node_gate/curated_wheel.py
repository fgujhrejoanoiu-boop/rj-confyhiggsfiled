"""Verify curated pure-Python wheel bytes without importing or extracting them."""

import base64
import csv
from email.parser import BytesParser
import hashlib
import io
import re
import stat
import zipfile

from packaging.utils import canonicalize_name, parse_wheel_filename

MAX_ZIP = 8 * 1024 * 1024
MAX_EXPANDED = 16 * 1024 * 1024


def verify_curated_wheel(filename: str, wheel: bytes, *, approved_sha256: str) -> dict:
    """The approved digest must come from an operator-controlled mirror policy.

    This validates structure and identity only, not source safety or sandboxing.
    """
    if not re.fullmatch(r"[A-Za-z0-9_.+-]{1,200}\.whl", filename):
        raise ValueError("Invalid wheel name")
    name, version, _, tags = parse_wheel_filename(filename)
    if {str(t) for t in tags} != {"py3-none-any"}:
        raise ValueError("Only py3-none-any curated wheels allowed")
    if type(wheel) is not bytes or not 0 < len(wheel) <= MAX_ZIP:
        raise ValueError("Wheel byte limit")
    digest = hashlib.sha256(wheel).hexdigest()
    if digest != approved_sha256:
        raise ValueError("Wheel not pinned by mirror")
    with zipfile.ZipFile(io.BytesIO(wheel)) as archive:
        infos = archive.infolist()
        if not 0 < len(infos) <= 256 or sum(i.file_size for i in infos) > MAX_EXPANDED:
            raise ValueError("Wheel inventory limit")
        files = {}
        folded = set()
        for info in infos:
            path = info.filename
            parts = path.split("/")
            mode = info.external_attr >> 16
            if (
                info.orig_filename != path
                or len(path) > 240
                or any(
                    not re.fullmatch(r"[A-Za-z0-9_.+-]{1,128}", p) or p in (".", "..")
                    for p in parts
                )
                or path.casefold() in folded
                or info.is_dir()
                or stat.S_IFMT(mode) not in (0, stat.S_IFREG)
                or info.flag_bits & 1
                or any(p.lower().endswith(".data") for p in parts)
                or path.lower().endswith(
                    (".pth", ".so", ".pyd", ".dll", ".dylib", ".exe", ".pyc")
                )
                or any(
                    p.lower()
                    in ("sitecustomize.py", "usercustomize.py", "prestartup_script.py")
                    for p in parts
                )
            ):
                raise ValueError("Unsupported or unsafe wheel entry")
            folded.add(path.casefold())
            files[path] = archive.read(info)
        dist = {
            p.split("/")[0] for p in files if p.split("/")[0].endswith(".dist-info")
        }
        if len(dist) != 1:
            raise ValueError("Expected one dist-info directory")
        prefix = next(iter(dist))
        expected_prefix = f"{str(name).replace('-', '_')}-{version}.dist-info"
        if prefix != expected_prefix:
            raise ValueError("dist-info identity mismatch")
        try:
            metadata = BytesParser().parsebytes(files[prefix + "/METADATA"])
            wheel_meta = BytesParser().parsebytes(files[prefix + "/WHEEL"])
            record_path = prefix + "/RECORD"
            rows = list(
                csv.reader(io.StringIO(files[record_path].decode("utf-8"), newline=""))
            )
        except (KeyError, UnicodeError, csv.Error):
            raise ValueError("Missing or invalid wheel metadata") from None
        if (
            metadata.get_all("Name") is None
            or len(metadata.get_all("Name")) != 1
            or metadata.get_all("Version") != [str(version)]
            or canonicalize_name(metadata["Name"]) != name
            or wheel_meta.get_all("Root-Is-Purelib") != ["true"]
            or wheel_meta.get_all("Tag") != ["py3-none-any"]
            or wheel_meta.get_all("Wheel-Version") != ["1.0"]
        ):
            raise ValueError("Wheel metadata identity mismatch")
        seen = set()
        for row in rows:
            if len(row) != 3 or row[0] not in files or row[0] in seen:
                raise ValueError("Invalid RECORD inventory")
            path, hash_field, size = row
            seen.add(path)
            if path == record_path:
                if hash_field or size:
                    raise ValueError("Invalid RECORD self entry")
                continue
            content = files[path]
            pin = (
                base64.urlsafe_b64encode(hashlib.sha256(content).digest())
                .rstrip(b"=")
                .decode()
            )
            if hash_field != "sha256=" + pin or size != str(len(content)):
                raise ValueError("Wheel RECORD mismatch")
        if seen != set(files):
            raise ValueError("Unrecorded wheel entry")
    return {
        "sha256": digest,
        "name": str(name),
        "version": str(version),
        "entries": len(files),
        "scope": "curated_wheel_bytes_only",
        "runtime_isolation_verified": False,
    }
