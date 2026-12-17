#!/usr/bin/env bash
# Run outside the editor with namespace-scoped deployment credentials.
set -euo pipefail
if (( $# < 2 )); then
    echo "Usage: $0 STORE NAMESPACE --image IMAGE --keys SECRET [--models PVC] [--cpu]" >&2
    exit 2
fi
store=$1
namespace=$2
shift 2
declare -A deployed=()
shopt -s nullglob
while true; do
    for file in "$store"/*.json; do
        [[ -f "$file" && ! -L "$file" && ${file##*/} =~ ^[0-9a-f]{64}\.json$ ]] || continue
        [[ -z ${deployed[$file]:-} ]] || continue
        if python -m scripts.deploy_workflow "$file" "$@" |
            kubectl --namespace="$namespace" apply --server-side -f -; then
            deployed[$file]=1
        else
            echo "Could not deploy ${file##*/}. Retrying." >&2
            sleep 5
        fi
    done
    sleep 1
done
