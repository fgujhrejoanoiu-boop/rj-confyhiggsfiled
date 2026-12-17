"""Render one Kubernetes release from a published API bundle. Pipe stdout to kubectl apply -f -."""
import argparse
import base64
import hashlib
import json
import re
import sys
from pathlib import Path
from typing import Any


def resources(bundle: Path, image: str, keys: str, models: str | None, cpu: bool, maximum: int):
    data = bundle.read_bytes()
    digest = hashlib.sha256(data).hexdigest()
    name = json.loads(data)["name"]
    if not re.fullmatch("[a-z][a-z0-9-]{0,38}[a-z0-9]|[a-z]", name) or bundle.name != digest + ".json":
        raise ValueError("Expected an unchanged, digest-named workflow bundle")
    if len(data) > 1 << 20:
        raise ValueError("Workflow exceeds the Kubernetes Secret size limit")
    if not re.fullmatch(r"[^\s@]+@sha256:[a-f0-9]{64}", image) or maximum < 1:
        raise ValueError("Specify an image by digest and at least one replica")
    release = f"r17-{name}-{digest[:12]}"
    labels = {"app.kubernetes.io/name": release}
    meta = {"name": release, "labels": labels}
    volumes: list[dict[str, Any]] = [{"name": "bundle", "secret": {"secretName": release}},
               {"name": "keys", "secret": {"secretName": keys}}, {"name": "data", "emptyDir": {}},
               {"name": "tmp", "emptyDir": {}}]
    if models:
        volumes.append({"name": "models", "persistentVolumeClaim": {"claimName": models, "readOnly": True}})
    paths = {"bundle": "/bundle", "keys": "/keys", "data": "/data", "models": "/data/models", "tmp": "/scratch"}
    env = {"RJ_API_VERSION": digest, "RJ_API_BUNDLE": "/bundle/workflow.json",
           "RJ_API_KEYS": "/keys/keys.json", "HOME": "/data", "TMPDIR": "/scratch", "PYTHONDONTWRITEBYTECODE": "1"}
    limits = {"cpu": "4", "memory": "16Gi"}
    if not cpu:
        limits["nvidia.com/gpu"] = "1"
    worker = {
        "name": "worker", "image": image, "command": ["python", "main.py"],
        "args": ["--listen", "$(POD_IP)", "--port", "8080", "--base-directory", "/data", "--offline",
                 "--disable-all-custom-nodes", "--disable-metadata", *(["--cpu"] if cpu else [])],
        "env": [{"name": k, "value": v} for k, v in env.items()] + [
            {"name": "POD_IP", "valueFrom": {"fieldRef": {"fieldPath": "status.podIP"}}}],
        "readinessProbe": {"httpGet": {"path": "/ready", "port": 8080}, "periodSeconds": 2},
        "resources": {"requests": {"cpu": "1", "memory": "2Gi"}, "limits": limits},
        "securityContext": {"allowPrivilegeEscalation": False, "readOnlyRootFilesystem": True,
                            "capabilities": {"drop": ["ALL"]}},
        "volumeMounts": [{"name": v["name"], "mountPath": paths[v["name"]],
                          "readOnly": v["name"] not in ("data", "tmp")} for v in volumes],
    }
    pod = {"automountServiceAccountToken": False, "containers": [worker], "volumes": volumes,
           "securityContext": {"runAsNonRoot": True, "runAsUser": 10001, "fsGroup": 10001,
                               "seccompProfile": {"type": "RuntimeDefault"}}}
    return [
        {"apiVersion": "v1", "kind": "Secret", "metadata": meta, "immutable": True,
         "data": {"workflow.json": base64.b64encode(data).decode()}},
        {"apiVersion": "apps/v1", "kind": "Deployment", "metadata": meta,
         "spec": {"selector": {"matchLabels": labels}, "template": {"metadata": {"labels": labels}, "spec": pod}}},
        {"apiVersion": "v1", "kind": "Service", "metadata": meta,
         "spec": {"selector": labels, "ports": [{"port": 80, "targetPort": 8080}]}},
        {"apiVersion": "autoscaling/v2", "kind": "HorizontalPodAutoscaler", "metadata": meta,
         "spec": {"scaleTargetRef": {"apiVersion": "apps/v1", "kind": "Deployment", "name": release},
                  "minReplicas": 1, "maxReplicas": maximum, "metrics": [
                      {"type": "Resource", "resource": {"name": "cpu", "target": {"type": "Utilization", "averageUtilization": 70}}}]}},
    ]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("bundle", type=Path)
    parser.add_argument("--image", required=True)
    parser.add_argument("--keys", required=True, help="Existing R22 Secret with a keys.json entry")
    parser.add_argument("--models", help="Model volume claim")
    parser.add_argument("--cpu", action="store_true")
    parser.add_argument("--maximum", type=int, default=8)
    args = parser.parse_args()
    json.dump({"apiVersion": "v1", "kind": "List",
                      "items": resources(args.bundle, args.image, args.keys, args.models, args.cpu, args.maximum)}, sys.stdout)
