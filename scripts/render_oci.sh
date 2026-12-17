#!/usr/bin/env bash
# Run a trusted record or replay inside an already provisioned immutable worker.
set -euo pipefail
if (( $# < 4 )); then
    echo "Usage: $0 IMAGE ASSETS PROMPT_OR_REFERENCE DESTINATION [--cpu] [--seed N | --audit HASH]" >&2
    exit 2
fi
image=$1
assets=$(realpath -e -- "$2")
source_path=$(realpath -e -- "$3")
out=$4
shift 4
if [[ ! "$image" =~ ^([a-z0-9][a-z0-9./:_-]*@)?sha256:[a-f0-9]{64}$ || -e $out || -L $out ]]; then
    echo "Supply a digest-pinned image and a new destination" >&2
    exit 2
fi
[[ $assets != *,* && $source_path != *,* ]] || { echo "Mount paths must not contain commas" >&2; exit 2; }
mode=--record
if [[ -d $source_path ]]; then mode=--replay; fi
device=(--gpus device=0)
for arg in "$@"; do
    if [[ $arg == --cpu ]]; then device=(); fi
done
container=$(docker create --pull=never --network none --cap-drop=ALL --security-opt=no-new-privileges \
    --env "RJ_OCI_DIGEST=${image##*@}" --env HOME=/tmp --env PYTHONDONTWRITEBYTECODE=1 \
    --mount "type=bind,src=$assets,dst=/assets,readonly" --mount "type=bind,src=$source_path,dst=/source,readonly" \
    "${device[@]}" --entrypoint python "$image" -m scripts.locked_render "$mode" /source --out /tmp/result --assets /assets "$@")
trap 'docker rm -f "$container" >/dev/null' EXIT
status=0
docker start -a "$container" || status=$?
if [[ $status == 0 || $status == 2 ]] && docker cp "$container:/tmp/result" "$out"; then
    exit "$status"
fi
exit 1
