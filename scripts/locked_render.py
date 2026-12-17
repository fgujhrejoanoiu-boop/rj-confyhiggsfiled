"""Record or verify one render with a pinned graph, asset inventory and worker runtime."""
import argparse
import asyncio
import copy
import json
import os
import shutil
import sys
import tempfile
from pathlib import Path

ENV = {"PYTHONHASHSEED": "0", "CUBLAS_WORKSPACE_CONFIG": ":4096:8", "NVIDIA_TF32_OVERRIDE": "0",
       "OMP_NUM_THREADS": "1", "MKL_NUM_THREADS": "1", "OPENBLAS_NUM_THREADS": "1", "HF_HUB_OFFLINE": "1"}


def run(options, stage):
    # Initialize Comfy's one-shot CLI and CUDA only after the worker flags are fixed.
    from app import render_lock as lock

    reference = None
    assets = options.assets.resolve()
    if options.replay:
        reference = lock.read_record(options.replay, options.audit)
        graph = reference["plan"]["prompt"]
        seed = reference["plan"]["seeds"]["global"]
    else:
        graph = json.loads(options.record.read_bytes())
        seed = options.seed
    plan = lock.describe(graph, seed, os.getenv("RJ_OCI_DIGEST", ""), assets)
    if reference:
        lock.require_match(reference["plan"], plan)
    if (Path(__file__).resolve().parents[1] / "extra_model_paths.yaml").is_file():
        raise ValueError("Use a clean worker without external model paths")
    output = stage / "output"
    output.mkdir()
    with tempfile.TemporaryDirectory() as base:
        # Some built-ins create subdirectories during registration. Keep the pinned source read-only.
        shutil.copytree(assets / "input", Path(base) / "input")
        (Path(base) / "input").chmod(0o700)
        sys.argv = ["main.py", "--offline", "--disable-all-custom-nodes", "--disable-assets", "--disable-metadata",
                    "--deterministic", "--cache-none", "--disable-dynamic-vram", "--use-pytorch-cross-attention",
                    "--base-directory", base, "--output-directory", str(output), "--models-directory", str(assets / "models"),
                    *(["--cpu"] if options.cpu else [])]
        from app.render_worker import render

        runtime = asyncio.run(render(copy.deepcopy(plan), reference["runtime"] if reference else None))
    files = lock.inventory(output)
    if not files:
        raise ValueError("Connect a Save node that writes at least one output file")
    lock.require_match(plan, lock.describe(graph, seed, plan["oci"], assets))
    manifest = {"plan": plan, "runtime": runtime, "files": files}
    audit = lock.digest(manifest)
    (stage / "lock.json").write_bytes(lock.canonical(manifest))
    summary = {"schema": "r17.render.audit.v1", "audit_sha256": audit, "dag_sha256": plan["dag_sha256"]}
    if reference:
        summary.update(lock.compare(options.replay / "output", reference["files"], output, files))
        summary["reference_sha256"] = options.audit
    (stage / "report.json").write_bytes(lock.canonical(summary))
    return summary


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--record", type=Path, help="API prompt JSON")
    group.add_argument("--replay", type=Path, help="Prior run directory")
    parser.add_argument("--assets", type=Path, required=True, help="Directory containing models/ and input/")
    parser.add_argument("--out", type=Path, required=True, help="Fresh run directory")
    parser.add_argument("--audit", help="Trusted SHA-256 of the recorded manifest")
    parser.add_argument("--seed", type=int, help="Global RNG seed, independent of explicit node seeds")
    parser.add_argument("--cpu", action="store_true")
    args = parser.parse_args()
    if bool(args.replay) != bool(args.audit) or (args.replay and args.seed is not None):
        parser.error("--replay requires --audit and uses the original seeds")
    if args.seed is None:
        args.seed = 0
    if any(os.environ.get(k) != v for k, v in ENV.items()):
        # Restart only this interpreter with a pinned Python hash seed.
        os.execve(sys.executable, [sys.executable, "-m", "scripts.locked_render", *sys.argv[1:]], {**os.environ, **ENV})  # nosec B606
    target = args.out.absolute()
    if target.exists() or target.is_symlink():
        parser.error("Choose a new output directory to preserve the audit record")
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent) as tmp:
        stage = Path(tmp) / "run"
        stage.mkdir(mode=0o700)
        report = run(args, stage)
        stage.rename(target)
    sys.stdout.write(json.dumps(report, allow_nan=False) + "\n")
    return 0 if report.get("bit_exact", True) else 2


if __name__ == "__main__":
    raise SystemExit(main())
