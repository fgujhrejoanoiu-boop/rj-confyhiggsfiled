"""Verify the tracked standalone snapshot after checkout and LFS hydration."""

import ast
import json
import os
import subprocess
import tomllib
from pathlib import Path

import yaml
from packaging.requirements import Requirement


ROOT = Path(__file__).resolve().parents[1]
COMPANIONS = {
    "ComfyUI_frontend",
    "workflow_templates",
    "embedded-docs",
    "comfy-aimdo",
    "comfy-kitchen",
    "comfy-angle",
    "ComfyUI-Manager",
    "comfy-agent",
}
POINTER_HEADER = b"version https://git-lfs.github.com/spec/v1"


def fail(message):
    raise SystemExit(message)


def main():
    for directory, dirs, files in os.walk(ROOT):
        if ".git" in dirs or ".git" in files:
            if Path(directory) != ROOT:
                fail(f"Nested Git metadata in {directory}")
            if ".git" in dirs:
                dirs.remove(".git")

    raw = subprocess.check_output(["git", "ls-files", "--stage", "-z"], cwd=ROOT)
    tracked = {}
    for entry in raw.split(b"\0"):
        if not entry:
            continue
        metadata, name = entry.split(b"\t", 1)
        mode = metadata.split(b" ", 1)[0]
        path = Path(name.decode())
        if mode == b"160000" or path.name == ".gitmodules":
            fail(f"Git submodule metadata found at {path}")
        if {"node_modules", "__pycache__", ".venv"} & set(path.parts):
            fail(f"Unexpected dependency or cache path: {path}")
        tracked[path] = mode

    vendor = ROOT / "vendor"
    if {entry.name for entry in vendor.iterdir() if entry.is_dir()} != COMPANIONS:
        fail("Expected exactly eight companion directories under vendor/")
    for required in [
        "vendor/MANIFEST.md",
        "vendor/ComfyUI_frontend/comfyui_frontend_package/static",
        "vendor/ComfyUI_frontend/comfyui_frontend_package/comfyui_frontend_package/static/index.html",
        "scripts/install_vendored.sh",
        "vendor/workflow_templates/packages/core/pyproject.toml",
        "vendor/workflow_templates/packages/json/pyproject.toml",
        "vendor/workflow_templates/packages/blueprints/pyproject.toml",
        "requirements.txt",
    ]:
        if Path(required) not in tracked:
            fail(f"Missing tracked file: {required}")
    if any(
        path.parts[:3] == ("vendor", "workflow_templates", "packages")
        and len(path.parts) > 3
        and path.parts[3].startswith("media_")
        for path in tracked
    ):
        fail("Template media packages belong in the companion repository")

    for companion in ("comfy-angle", "comfy-aimdo", "comfy-agent"):
        wheel_dir = Path("vendor", companion, "wheels")
        if not any(path.parent == wheel_dir and path.suffix == ".whl" for path in tracked):
            fail(f"Missing tracked wheels in {wheel_dir}")
    manager = tomllib.loads((vendor / "ComfyUI-Manager/pyproject.toml").read_text())
    if manager["project"]["version"].split(".")[0] != "4":
        fail("The bundled Manager must be version 4.x")
    static = vendor / "ComfyUI_frontend/comfyui_frontend_package/static"
    if "<title>RJ ComfyHiggsField</title>" not in (static / "index.html").read_text():
        fail("The compiled frontend has the wrong title")

    for path, mode in tracked.items():
        if mode == b"120000":
            continue
        target = ROOT / path
        with target.open("rb") as source:
            if source.read(len(POINTER_HEADER)) == POINTER_HEADER:
                fail(f"Unresolved Git LFS pointer: {path}")
        if path.parts[0] != "vendor" and path.suffix == ".py":
            ast.parse(target.read_bytes(), filename=str(path))
    for line in (ROOT / "requirements.txt").read_text().splitlines():
        requirement = line.strip().removeprefix("# Vendored: ")
        if requirement and not requirement.startswith("#"):
            Requirement(requirement)
    yamls = [
        *ROOT.glob(".github/workflows/*.y*ml"),
        *ROOT.glob(".github/ISSUE_TEMPLATE/*.yml"),
        ROOT / "docker-compose.local.yml",
    ]
    for path in yamls:
        yaml.safe_load(path.read_text())
    tomllib.loads((ROOT / "pyproject.toml").read_text())
    json.loads((vendor / "ComfyUI_frontend/manifest.json").read_text())
    print(f"Validated {len(tracked)} tracked paths and {len(COMPANIONS)} companions")  # noqa: T201


if __name__ == "__main__":
    main()
