# Deterministic seed and graph lock

Use the lock runner for trusted, offline API-format workflows that write files. Each run starts a fresh interpreter, disables custom and partner nodes, disables intermediate caching and invokes the standard prompt executor without a listening HTTP server. Normal editor jobs keep their existing settings.

## Record and replay

Prepare one immutable assets directory with `input/` and `models/`. Include only the required input files, checkpoints, text encoders, VAEs and adapters. Use regular files and the normal model subdirectories. Connect a Save node. Freeze every `seed` and `noise_seed` as a literal integer. The process seed defaults to zero and leaves individual sampler seeds intact.

Use a preloaded image built from this branch with the matching PyTorch build. Supply a registry reference ending in `@sha256:<64 lowercase hex digits>` or a full local Docker image ID. The launcher passes that same digest into the worker, denies network access and mounts assets and references read-only. The worker user needs read access to these mounts.

```bash
scripts/render_oci.sh "$IMAGE" "$ASSETS" graph-api.json take-1 --seed 1234
# Save audit_sha256 from take-1/report.json in the trusted R07 job record.
scripts/render_oci.sh "$IMAGE" "$ASSETS" take-1 take-2 --audit "$AUDIT_SHA256"
```

Append `--cpu` to **both** commands for CPU runs. CUDA uses device 0. Trusted orchestrators can run `python -m scripts.locked_render --assets ASSETS --record graph-api.json --out take-1` and replace `--record graph-api.json` with `--replay take-1 --audit "$AUDIT_SHA256"` for verification. The orchestrator must inject `RJ_OCI_DIGEST` from the actual pinned image. Environment variables alone cannot attest to the running container.

## What is locked

- Canonical JSON preserves execution edges, classes, literal inputs and full 64-bit seeds. Node labels and UI layout are excluded. Every asset is hashed before and after rendering. Use a clean image without external model paths.
- The runtime records Python, ComfyUI, NumPy, Torch, CPU instruction set or NVIDIA model, compute capability, CUDA and cuDNN versions. The runner seeds Python, NumPy and Torch, sets cuBLAS workspace and Python hash seed before startup, pins math attention, disables TF32 and cuDNN benchmarking, and requires deterministic algorithms. Unsupported operations fail.
- `lock.json` covers the plan, runtime and every output filename and SHA-256. Keep its original audit digest in a separate append-only store. A writable directory alone provides no authenticity. Treat the record and outputs as private. R07 can consume `report.json` without the prompt or asset contents.
- The reference hash, reference outputs, model files, graph and runtime must match before replay. A modified output set fails verification. Each destination must be fresh. For matching file sets, exit 0 means byte identity. Exit 2 identifies byte differences even when visual parity passes. Inspect `changed`, `bit_exact` and `meets_target` in the replay report.
- Changed PNG, JPEG, GIF, WebP, MP4, WebM, MOV, MKV and AVI files receive a minimum per-frame SSIM check against 0.999. Missing frames or size changes fail. SSIM compares visual frames only. Audio, timing, metadata and binary identity require the byte check. A changed latent or other nonvisual file fails the target.

Reproducibility requires identical devices, drivers, kernels and model implementations. Recheck on each production GPU class. The runner detects drift and refuses unsafe replay assumptions. It cannot make third-party nondeterministic kernels reproducible.
