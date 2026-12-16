# NVMe model mesh

R13 (or the storage operator) publishes immutable safetensors files to the worker's read-only mounts. Set `RJ_MESH_ROOTS` to an ordered list separated by the OS path separator, for example `/nvme:/fabric` on Linux. The default is `models/mesh`. Use versioned filenames with identical content across replicas. Publish updates via atomic rename. Never truncate or mutate a mapped file.

| Path under each mount | Workflow node |
| --- | --- |
| `diffusion_models/<name>.safetensors` | NVMe Mesh Diffusion Model → MODEL |
| `checkpoints/<name>.safetensors` | NVMe Mesh Checkpoint → MODEL, CLIP, VAE |
| `tenants/<tenant>/loras/<name>.safetensors.enc` | NVMe Mesh Encrypted LoRA → patched MODEL and optional CLIP |

The first existing replica wins. Missing local files fall through to the next mount. A corrupt preferred replica fails validation. The loader checks the safetensors header and retains a read-only mapping to keep hot pages available to ComfyUI's normal mmap loaders. ComfyUI manages the resulting model, GPU placement, unloading, and graph output caching. File identity and timestamps invalidate cached node results on replacement. Leave mmap enabled.

* `RJ_MESH_WARM` is a comma-separated startup list such as `diffusion_models/wan.safetensors,checkpoints/studio.safetensors`. Workers touch these files before serving prompts. Fit this list in node RAM and the cache capacity.
* `RJ_MESH_CAPACITY` limits open mappings (default 8). On Linux, `RJ_MESH_PIN_MIB` budgets page-locked file data (default 0). The worker locks up to the budget from the start of each mapping. Size the process memlock limit accordingly. If locking fails, the mapping remains pageable and the worker logs a warning.
* The worker closes least-recently-used mappings to satisfy either limit. Loader OOM releases an LRU entry and unloads models before one retry. Sampling OOM releases an entry and propagates through normal ComfyUI error handling without silently replaying a job.
* Measure mount latency separately from startup prefetch, constructing modules, reading every byte and transferring tensors to a GPU. The 1.5 s target applies to mounting a 20 GB weight file.

## Encrypted tenant LoRAs

Use an isolated worker and a distinct 32-byte binary secret per tenant. On the trusted packager, create a key once in a protected directory and encrypt an adapter using the final filename.

```bash
umask 077
openssl rand -out lora.key 32
python -m app.model_mesh cast.safetensors cast.safetensors.enc --tenant studio --key-file lora.key
```

Publish only the encrypted file under `tenants/studio/loras/`. Mount the key separately and set `RJ_MESH_TENANT=studio` and `RJ_MESH_KEY_FILE=/keys/lora`. Set these on the worker, never in the prompt. AES-256-GCM authenticates the format version, tenant, filename and weights. The node decrypts in memory and accepts only safetensors. Protect worker memory, swap, snapshots, outputs, model export permissions and API access. Encryption at rest does not prevent an authorized workflow from exporting weights. Use separate mounts, namespaces and access policies for different trust domains.

## Kubernetes GPU worker

Build with `docker build -f deploy/model-mesh/Dockerfile -t rj-confyhiggsfiled:mesh .`. The default PyTorch index targets CUDA 13.0. Use a compatible driver and NVIDIA device plugin. For a corporate CA, pass `--secret id=ca,src=/etc/ssl/certs/ca-certificates.crt` with the host CA bundle. Import the image to each worker or set a private registry image in the Deployment.

Provision `rj-local-nvme` (local PV) and `rj-r13-nvmeof` (read-only shared CSI volume) in the tenant namespace. Configure the storage provider to attach the latter through NVMe over Fabrics using RDMA on the host. Pods only consume the mounted filesystem and need no device-management privileges. Keep tenant keys out of both volumes. The namespace is the tenant ID.

```bash
kubectl -n studio create secret generic rj-tenant-lora --from-file=lora=lora.key
kubectl -n studio create configmap rj-mesh --from-literal=warm=diffusion_models/wan.safetensors
kubectl -n studio apply -f deploy/model-mesh/worker.yaml
kubectl -n studio port-forward deployment/rj-mesh-worker 8080:8080
```

The manifest exposes no public Service. Restrict access to the tenant's trusted scheduler. The example uses ephemeral worker data. Mount a tenant-specific writable PVC at `/data` to persist outputs.
