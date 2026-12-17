# Run community nodes behind the security gate

Use the dedicated gate for shared workers. It accepts a graph and a catalog name. An operator reviews pack files and curates dependencies offline. A tenant cannot upload Python, select a Docker image, request mounts or supply a pip command through the HTTP API.

## Separate the editor and execution host

Start the normal editor with `RJ_REQUIRE_NODE_SANDBOX=1`. This disables in-process custom imports and prestartup scripts and rejects Manager, agent and custom node exceptions. Existing local installations keep their defaults when that variable is absent. Keep the editor private and keep untrusted code out of the application directory. Route community jobs through the gate below. Never expose the editor's generic prompt API to other tenants.

Run the gate on a dedicated Linux service account with the project's Python environment and a rootless Docker daemon configured for gVisor's **runsc** runtime. The operator controls this daemon and the image. No container socket is shared with the job. Verify the registered runtime and that cgroup limits work on the actual host. Provision an audited image from this checkout, including the worker module, CPU PyTorch and the installed core companions. For example, use a clean checkout with the vendored LFS files present.

```bash
docker build -f Dockerfile.local -t rj-community:local .
IMAGE=$(docker image inspect rj-community:local --format '{{.Id}}')
```

The worker needs read access as UID 10001. Build from a clean context readable by that user. Keep the registry, credentials, private models, custom nodes and user data out of the image. Deploy a full local image ID or preloaded registry reference pinned with `@sha256:…`. There is no fallback to ordinary Docker execution.

## Approve a pack

Make the catalog read-only to the service. Store each pack under `CATALOG/packs/TENANT/PACK/` with an `__init__.py` entry point. Review the code and run the following before updating policy.

```bash
python -m scripts.node_gate audit "$CATALOG/packs/studio/filter"
```

The scanner covers all Python files, including helpers. It rejects risky imports and dynamic operations, startup hooks, native and bytecode payloads, links and unsupported paths. It accepts UTF-8 Python, JSON, text, Markdown, TOML, LICENSE and NOTICE files. The pack limit is 256 files, 8 MiB total and 512 KiB per Python source. Strip repository metadata and caches in staging. Keep all legal notices.

Use exact `name==version` pins for every additional runtime dependency and its transitive dependencies in the pack's `requirements.txt`. Stage reviewed, pure Python wheels under `CATALOG/wheels/` and record each filename and SHA-256 in policy. No source builds, remote indexes or automatic dependency resolution run in the worker. Preinstall reviewed native libraries in the worker image. Wheel sets are limited to 48 MiB.

The following illustrates `CATALOG/policy.json`. Replace all digest descriptions with the lowercase SHA-256 values. Use strong R22 keys, one tenant per key. The tenant comes exclusively from the trusted key record. Remove grants or rotate the file atomically to change access for subsequent jobs.

```json
{
  "keys": {
    "key digest": {"tenant": "studio", "scopes": ["nodes:run:filter"]}
  },
  "tenants": {"studio": {"filter": "pack digest from audit"}},
  "wheels": {
    "humanize==4.12.3": {
      "file": "humanize-4.12.3-py3-none-any.whl",
      "sha256": "reviewed wheel digest"
    }
  }
}
```

## Invoke a job

```bash
python -m scripts.node_gate serve "$CATALOG" --image "$IMAGE" --port 8278
# In a separate terminal, send an API-format graph using at least one node from the pack.
jq -n --slurpfile graph graph.json '{pack:"filter", prompt:$graph[0]}' |
  curl -fsS -H "X-API-Key: $R22_KEY" -H 'Content-Type: application/json' \
    --data-binary @- http://127.0.0.1:8278/api/r17/v1/node-runs
```

The optional `inputs` object maps plain filenames to base64 data for this job. The response contains the approved pack digest, node UI outputs and a `files` map of base64 outputs. Treat all results as untrusted. Never execute returned content, interpret it as HTML, or extract arbitrary paths. The gate streams job data over stdin and returns bounded JSON. It never imports a pack or loads serialized Python objects.

One job runs per gateway. Use a TLS gateway with rate and body limits in front of the loopback listener. Missing or unauthorized keys return 401 or 403. Invalid submissions return 422. Busy workers return 429. Sandbox failure or timeout returns 502 or 504. Per job, the gateway permits up to 256 nodes, 32 inputs totaling 16 MiB and 64 outputs totaling 16 MiB. Execution times out after 300 seconds. Each job has 2 CPU cores, 4 GiB memory, 128 processes and a private 512 MiB work directory.

The entire graph runs in a disposable CPU-only gVisor container with a read-only root, no network egress, dropped capabilities and no shared data volumes. This intentionally confines the pack to this job's data and models baked into the trusted image. Never mix tenants' private assets in an image or job. The Python scanner is a review aid. Runtime isolation depends on a maintained gVisor installation, a trusted host and enforced resource limits. Revalidate the isolation boundary when changing any of them.

## Verify locally

With the worker image provisioned on a test host, run the regression suite with the isolated render enabled.

```bash
RJ_TEST_SANDBOX_IMAGE="$IMAGE" python -m pytest tests-unit/governance_test/test_node_sandbox.py
```

The integration test builds a fixture wheel and pack locally, submits the graph through the HTTP gate, checks the resulting pixels and confirms the host node registry did not import the pack.
