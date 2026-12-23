import base64
import csv
import hashlib
import io
import zipfile

import pytest

from core.custom_node_gate.curated_wheel import verify_curated_wheel

NAME = "fixture_pkg-1.0-py3-none-any.whl"
PREFIX = "fixture_pkg-1.0.dist-info/"


def wheel(extra=None, broken=False):
    files = {
        "fixture_pkg/__init__.py": b"VALUE = 42\n",
        PREFIX
        + "METADATA": b"Metadata-Version: 2.1\nName: fixture-pkg\nVersion: 1.0\n",
        PREFIX
        + "WHEEL": b"Wheel-Version: 1.0\nRoot-Is-Purelib: true\nTag: py3-none-any\n",
    }
    files.update(extra or {})
    out = io.StringIO()
    writer = csv.writer(out, lineterminator="\n")
    for path, content in files.items():
        pin = (
            base64.urlsafe_b64encode(hashlib.sha256(content).digest())
            .rstrip(b"=")
            .decode()
        )
        writer.writerow([path, "sha256=" + pin, str(len(content))])
    writer.writerow([PREFIX + "RECORD", "", ""])
    files[PREFIX + "RECORD"] = out.getvalue().encode()
    if broken:
        files["fixture_pkg/__init__.py"] = b"VALUE = 43\n"
    data = io.BytesIO()
    with zipfile.ZipFile(data, "w", compression=zipfile.ZIP_DEFLATED) as z:
        for p, c in files.items():
            z.writestr(p, c)
    return data.getvalue()


def test_real_zip_record_and_pinned_wheel():
    raw = wheel()

    def verify(data=raw, name=NAME, pin=None):
        return verify_curated_wheel(
            name, data, approved_sha256=pin or hashlib.sha256(data).hexdigest()
        )

    result = verify()
    assert result["entries"] == 4 and result["name"] == "fixture-pkg"
    assert not result["runtime_isolation_verified"]
    with pytest.raises(ValueError, match="pinned"):
        verify(pin="0" * 64)
    with pytest.raises(ValueError, match="RECORD"):
        verify(wheel(broken=True))
    for path in (
        "../escape.py",
        "fixture_pkg/native.so",
        "startup.pth",
        "fixture_pkg/Prestartup_script.py",
        "FIXTURE_PKG/__init__.py",
    ):
        with pytest.raises(ValueError, match="unsafe"):
            verify(wheel({path: b"fixture"}))
    with pytest.raises(ValueError, match="identity"):
        verify(name="another_pkg-1.0-py3-none-any.whl")
