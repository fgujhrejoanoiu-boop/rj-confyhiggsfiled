"""Offline admission for an operator-owned catalog of untrusted Python packs."""
import ast
import base64
import hashlib
import json
import os
import re
import stat
import tokenize
from io import BytesIO
from pathlib import Path

from packaging.utils import canonicalize_name, parse_wheel_filename
from packaging.version import Version


MAX_SOURCE = 8 << 20
MAX_WHEELS = 48 << 20
MAX_INPUT = 16 << 20
IDENTIFIER = re.compile(r"[a-zA-Z][a-zA-Z0-9_-]{0,62}")
BLOCKED_MODULES = frozenset("""
    os sys builtins subprocess ctypes socket ssl requests urllib http aiohttp httpx ftplib smtplib
    telnetlib paramiko pickle marshal shelve importlib runpy multiprocessing threading concurrent
    asyncio pathlib shutil tempfile webbrowser pty posix resource signal pip ensurepip venv gc inspect
    pkgutil sysconfig site code codeop pdb yaml zipfile tarfile
""".split())
BLOCKED_CALLS = frozenset("""
    eval exec compile open input breakpoint __import__ getattr setattr delattr vars globals locals
    system popen load load_library from_file write_text write_bytes read_bytes read_text
""".split())


def examine(path, source):
    try:
        encoding = tokenize.detect_encoding(BytesIO(source).readline)[0]
        if encoding not in ("utf-8", "utf-8-sig"):
            raise ValueError("Only UTF-8 Python source is accepted")
        tree = ast.parse(source.decode(encoding), filename=path)
    except (SyntaxError, RecursionError, UnicodeError) as exc:
        raise ValueError(f"Invalid Python source in {path}") from exc
    for node in ast.walk(tree):
        forbidden = False
        if isinstance(node, ast.Import):
            forbidden = any(alias.name.split(".")[0] in BLOCKED_MODULES for alias in node.names)
        elif isinstance(node, ast.ImportFrom):
            forbidden = (node.module or "").split(".")[0] in BLOCKED_MODULES or any(a.name == "*" for a in node.names)
        elif isinstance(node, ast.Name):
            forbidden = node.id in BLOCKED_CALLS or node.id == "__builtins__"
        elif isinstance(node, ast.Attribute):
            forbidden = node.attr.startswith("__") or node.attr in BLOCKED_CALLS
        if forbidden and isinstance(node, (ast.stmt, ast.expr)):
            raise ValueError(f"Restricted Python operation at {path}:{node.lineno}")


def _read(path: Path, maximum: int):
    # Use the same bytes for inspection, hashing and execution. Never follow a pack link.
    mode = path.lstat()
    if not stat.S_ISREG(mode.st_mode) or mode.st_nlink != 1 or mode.st_size > maximum:
        raise ValueError(f"Invalid file or size limit exceeded: {path.name}")
    fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
    with os.fdopen(fd, "rb") as stream:
        if not os.path.samestat(mode, os.fstat(fd)):
            raise ValueError("Catalog entry changed")
        data = stream.read(maximum + 1)
    if len(data) > maximum:
        raise ValueError("Catalog size exceeded")
    return data


def _files(root: Path, depth=0):
    if depth > 8 or root.is_symlink() or not root.is_dir():
        raise ValueError("Invalid pack directory")
    for child in root.iterdir():
        if not re.fullmatch(r"[a-zA-Z0-9_][a-zA-Z0-9_.-]{0,126}", child.name) or child.name == "__pycache__":
            raise ValueError("Invalid pack path")
        if child.is_dir():
            yield from _files(child, depth + 1)
        else:
            yield child


def inspect_pack(root: Path):
    sources: dict[str, bytes] = {}
    budget = MAX_SOURCE
    for path in _files(root):
        name = path.relative_to(root).as_posix()
        if len(sources) >= 256 or path.name in ("prestartup_script.py", "setup.py"):
            raise ValueError("Pack has too many files or contains startup code")
        if path.suffix not in (".py", ".json", ".txt", ".md", ".toml") and path.name not in ("LICENSE", "NOTICE"):
            raise ValueError("Only source packs and static documentation are accepted")
        data = _read(path, budget)
        if path.suffix == ".py":
            if len(data) > 512 << 10:
                raise ValueError("Python source exceeds 512 KiB")
            examine(name, data)
        sources[name] = data
        budget -= len(data)
    if "__init__.py" not in sources:
        raise ValueError("Pack requires __init__.py")
    hashes = {name: hashlib.sha256(data).hexdigest() for name, data in sources.items()}
    digest = hashlib.sha256(json.dumps(hashes, sort_keys=True, separators=(",", ":")).encode()).hexdigest()
    return digest, sources


def wheel_set(mirror: Path, catalog: dict, requirements: bytes):
    result: dict[str, bytes] = {}
    remaining = MAX_WHEELS
    for line in requirements.decode("utf-8").splitlines():
        pin = line.split("#", 1)[0].strip()
        if not pin:
            continue
        match = re.fullmatch(r"([\w.-]+)==([a-zA-Z0-9.+!_-]+)", pin, flags=re.ASCII)
        if not match:
            raise ValueError("Only exact name==version dependencies are accepted")
        package = canonicalize_name(match[1], validate=True)
        version = Version(match[2])
        entry = catalog.get(f"{package}=={version}")
        if not entry or mirror.is_symlink():
            raise ValueError("Dependency is outside the curated mirror")
        filename = entry["file"]
        if not re.fullmatch(r"[a-zA-Z0-9_][a-zA-Z0-9_.+-]*\.whl", filename):
            raise ValueError("Invalid wheel filename")
        if not filename.endswith("-none-any.whl") or parse_wheel_filename(filename)[:2] != (package, version):
            raise ValueError("Mirror package mismatch")
        data = _read(mirror / filename, remaining)
        if hashlib.sha256(data).hexdigest() != entry["sha256"]:
            raise ValueError("Wheel checksum mismatch")
        result[filename] = data
        remaining -= len(data)
    return result


def principal_for(policy, key):
    principal = policy["keys"].get(hashlib.sha256(key.encode()).hexdigest())
    if not key or not principal:
        raise PermissionError("Unknown key")
    return principal


def grant(policy, key, pack):
    principal = principal_for(policy, key)
    if not isinstance(pack, str) or not IDENTIFIER.fullmatch(pack):
        raise PermissionError("No pack access")
    tenant = principal["tenant"]
    scopes = principal["scopes"]
    if not IDENTIFIER.fullmatch(tenant) or not isinstance(scopes, list) or f"nodes:run:{pack}" not in scopes:
        raise PermissionError("No pack access")
    allowed = policy["tenants"].get(tenant, {}).get(pack)
    if not allowed:
        raise PermissionError("No pack access")
    return tenant, allowed


def prepare(root: Path, key: str, request: dict):
    if not isinstance(request, dict) or request.keys() - {"pack", "prompt", "inputs"}:
        raise ValueError("Expected a pack name, prompt and optional input files")
    policy = json.loads((root / "policy.json").read_bytes())
    pack = request.get("pack")
    tenant, allowed = grant(policy, key, pack)
    packs = root / "packs" / tenant
    if packs.is_symlink() or packs.parent.is_symlink():
        raise ValueError("Invalid catalog root")
    digest, source = inspect_pack(packs / pack)
    if digest != allowed:
        raise PermissionError("Unapproved pack revision")
    wheels = wheel_set(root / "wheels", policy.get("wheels", {}), source.get("requirements.txt", b""))
    prompt = request.get("prompt")
    inputs = request.get("inputs", {})
    if not isinstance(prompt, dict) or not prompt or len(prompt) > 256 or not isinstance(inputs, dict) or len(inputs) > 32:
        raise ValueError("Invalid graph or inputs")
    remaining = MAX_INPUT
    for name, data in inputs.items():
        if not re.fullmatch(r"[a-zA-Z0-9_][a-zA-Z0-9_.-]{0,126}", name) or not isinstance(data, str):
            raise ValueError("Invalid input")
        remaining -= len(base64.b64decode(data, validate=True))
        if remaining < 0:
            raise ValueError("Input size exceeded")

    def encode(files):
        return {name: base64.b64encode(data).decode() for name, data in files.items()}

    return digest, json.dumps({"source": encode(source), "wheels": encode(wheels), "prompt": prompt,
                               "inputs": inputs}, allow_nan=False).encode()
