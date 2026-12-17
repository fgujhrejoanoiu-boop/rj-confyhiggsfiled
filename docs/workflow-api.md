# Publish a workflow API

Run the publisher in a trusted, private editor. Each published version fixes an API-format graph, its exposed inputs and their types. The public worker runs a single version and exposes only its OpenAPI document, the operation and a readiness probe. Every request stays on the same replica until its result is returned.

## Set up the editor

Mount an R22 key file outside the web root and model, input, output and user folders. Its JSON maps the lowercase SHA-256 of each high-entropy key to an array of exact scopes. For example, a publisher key for `pixel` gets `["deploy:pixel"]` and a separate caller gets `["invoke:pixel"]`. Rotate the file atomically. Credentials are checked on each request. To generate two local test keys in a private shell, run the following once.

```bash
umask 077
export RJ_API_STORE="$HOME/.rj/releases" RJ_API_KEYS="$HOME/.rj/keys.json"
mkdir -p "$RJ_API_STORE"
python - <<'PY'
import hashlib, json, os, secrets
keys = {}
for scope in ("deploy:pixel", "invoke:pixel"):
    key = secrets.token_urlsafe(32)
    keys[hashlib.sha256(key.encode()).hexdigest()] = [scope]
    print(scope, key)
with open(os.environ["RJ_API_KEYS"], "x") as f:
    json.dump(keys, f)
PY
python main.py --listen 127.0.0.1 --port 8274 --offline --cpu
```

Connect **Empty Image** to **Save Image**. In **Workflow → Publish workflow API**, enter `pixel` and the deployment key, check the color field, name it `color`, and choose **Publish API**. Copy the returned URL paths. You can also POST JSON with `prompt` (API export) and `inputs` (for example `{"color":["1","color"]}`) to `/api/r17/v1/pixel` with the same deployment header. Only explicitly bound scalar and string choice fields can change. Keep paths, credentials, resource limits and all sensitive values out of exposed inputs. Use trusted graphs and a separate worker per trust boundary. Inspect custom node behavior and output metadata before granting access.

```bash
# Set ENDPOINT to the returned path and CALLER_KEY to the invoke key.
curl -fsS -H "X-API-Key: $CALLER_KEY" "http://127.0.0.1:8274$ENDPOINT/openapi.json"
curl -fsS -H "X-API-Key: $CALLER_KEY" -H 'Content-Type: application/json' \
  -d '{"color":16711680}' "http://127.0.0.1:8274$ENDPOINT"
```

R20 clients can import the OpenAPI 3.1 operation. The response contains a job ID, output node UI data and inline files up to 64 MiB combined. Invalid graph or input returns 422. A full queue returns 429. A timeout returns 504 after 600 seconds and may leave an active render running. Avoid automatic retries of side-effecting graphs.

## Deploy on Kubernetes

Use a digest-pinned worker image built from the same checkout with the same nodes and weights, readable by UID 10001. Use the existing Dockerfile.local for CPU with a clean Git build context, or a CUDA runtime with the corresponding PyTorch build for GPU. Create an R22 Secret with a `keys.json` entry for invocation only. Mount weights on a read-only claim. Keep tenant namespaces separate. The operator below watches the editor's private bundle directory from a separate trusted process. It reconciles existing versions on startup, then publishes new versions with one editor action.

```bash
scripts/watch_workflows.sh "$RJ_API_STORE" "$NAMESPACE" --image "$IMAGE_DIGEST" --keys r22-invoke --models weights
# Alternatively deploy one CPU version
python -m scripts.deploy_workflow "$RJ_API_STORE/$VERSION.json" --image "$CPU_IMAGE_DIGEST" \
  --keys r22-invoke --cpu | kubectl --namespace="$NAMESPACE" apply --server-side -f -
```

The generated immutable Secret, Deployment, ClusterIP Service and autoscaling/v2 HPA share the name `r17-<slug>-<first 12 digest characters>`. Route the versioned path to that Service behind R20 with TLS, rate limits and a matching timeout. The pod binds its own IP. It revalidates the digest and node schema before readiness. Provision Metrics Server for CPU-based scaling from one warm replica to eight by default. Set resource quotas and a retention policy for versions and ephemeral outputs. Each release stays live until retired. Remove its bundle from the watched store before deleting the release. The operator requires scoped Kubernetes credentials. The editor and worker need none. Publication to a warm process is separate from GPU provisioning and model warmup.
