"""Internal entry point for one disposable gVisor job. Never load a pack in the gateway."""
import asyncio
import base64
import json
import os
import subprocess  # nosec B404
import sys
from pathlib import Path


ROOT = Path("/work")
MAX_OUTPUT = 16 << 20


def unpack(files, destination):
    destination.mkdir(parents=True, exist_ok=True)
    for name, value in files.items():
        path = destination / name
        if Path(name).is_absolute() or ".." in Path(name).parts:
            raise ValueError("Invalid file")
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open("xb") as target:
            target.write(base64.b64decode(value, validate=True))


def install(wheels):
    if not wheels:
        return
    directory = ROOT / "mirror"
    target = ROOT / "libraries"
    unpack(wheels, directory)
    files = [str(directory / name) for name in sorted(wheels)]
    # The gateway supplies a complete, hash-checked wheel set. No resolution or source builds.
    subprocess.run([sys.executable, "-I", "-m", "pip", "--isolated", "--disable-pip-version-check",  # nosec B603
                    "install", "--no-index", "--no-deps", "--no-compile", "--no-cache-dir",
                    "--only-binary=:all:", "--target", str(target), *files],
                   check=True, stdin=subprocess.DEVNULL, stdout=sys.stderr)
    sys.path.insert(0, str(target))


async def execute(prompt, pack):
    # Comfy parses process arguments during import. Set them before loading its registry.
    import main
    import execution
    import nodes
    import server
    from app.assets.manager import NoAssets
    from app import governance

    instance = server.PromptServer(asyncio.get_running_loop(), NoAssets(main.args))
    await nodes.init_extra_nodes(init_custom_nodes=False, init_api_nodes=False)
    builtins = set(nodes.NODE_CLASS_MAPPINGS)
    if governance.pack_refusal(str(pack)) or not await nodes.load_custom_node(str(pack), ignore=builtins):
        raise ValueError("Pack registration refused")
    governance.apply_disabled_nodes(set())
    additions = nodes.NODE_CLASS_MAPPINGS.keys() - builtins
    if not any(node["class_type"] in additions for node in prompt.values()):
        raise ValueError("Graph must use the admitted pack")
    ok, _, outputs, errors = await execution.validate_prompt("sandbox", prompt, None)
    if not ok or errors:
        raise ValueError("Invalid graph")
    renderer = execution.PromptExecutor(instance, cache_type=execution.CacheType.NONE,
                                        cache_args={"ram": 0, "ram_inactive": 0})
    await renderer.execute_async(prompt, "sandbox", execute_outputs=sorted(outputs))
    if not renderer.success:
        raise RuntimeError("Sandbox render failed")
    return renderer.history_result["outputs"]


def collect():
    output = ROOT / "output"
    files: dict[str, str] = {}
    remaining = MAX_OUTPUT
    for path in output.rglob("*"):
        if not path.is_file():
            continue
        if path.is_symlink() or not path.resolve().is_relative_to(output) or len(files) >= 64:
            raise ValueError("Unsupported output")
        with path.open("rb") as source:
            data = source.read(remaining + 1)
        remaining -= len(data)
        if remaining < 0:
            raise ValueError("Output limit exceeded")
        files[path.relative_to(output).as_posix()] = base64.b64encode(data).decode()
    return files


def run():
    if (os.getuid() != 10001 or not os.statvfs("/").f_flag & os.ST_RDONLY
            or not ROOT.is_dir() or os.getenv("RJ_ISOLATED_JOB") != "1"):
        raise RuntimeError("Use the gVisor gateway")
    os.environ.clear()
    os.environ.update(HOME=str(ROOT), TMPDIR=str(ROOT), OMP_NUM_THREADS="2", HF_HUB_OFFLINE="1",
                      PYTHONDONTWRITEBYTECODE="1", PATH=os.defpath)
    job = json.load(sys.stdin)
    pack = ROOT / "custom_nodes" / "community"
    unpack(job["source"], pack)
    unpack(job["inputs"], ROOT / "input")
    install(job["wheels"])
    sys.argv = ["main.py", "--cpu", "--offline", "--cache-none", "--disable-assets", "--disable-metadata",
                "--disable-all-custom-nodes", "--base-directory", str(ROOT)]
    ui = asyncio.run(execute(job["prompt"], pack))
    return {"outputs": ui, "files": collect()}


if __name__ == "__main__":
    channel = sys.stdout
    sys.stdout = sys.stderr
    result = run()
    json.dump(result, channel, allow_nan=False, separators=(",", ":"))
