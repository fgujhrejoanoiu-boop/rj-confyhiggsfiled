#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."

optional=false
template_media=false
for option in "$@"; do
    case $option in
        --with-optional) optional=true ;;
        --with-template-media) template_media=true ;;
        *) echo "Usage: $0 [--with-optional] [--with-template-media]" >&2; exit 2 ;;
    esac
done

python_bin=${PYTHON:-python}
pip=("$python_bin" -m pip install --disable-pip-version-check)
vendor=$PWD/vendor
templates=$vendor/workflow_templates

# Local paths and --no-deps keep companion package resolution off the index.
"${pip[@]}" --no-deps "$vendor/ComfyUI_frontend/comfyui_frontend_package" \
    "$vendor/embedded-docs"
if "$python_bin" -c 'from torch import version; raise SystemExit(bool(version.cuda or version.hip))'; then
    COMFY_KITCHEN_BUILD_NO_CUDA=1 COMFY_KITCHEN_BUILD_NO_HIP=1 "${pip[@]}" --no-deps "$vendor/comfy-kitchen"
else
    "${pip[@]}" --no-deps "$vendor/comfy-kitchen"
fi
"${pip[@]}" --no-deps "$templates/packages/core" "$templates/packages/json" \
    "$templates/packages/blueprints" "$templates"

if "$template_media"; then
    media_dir=${RJ_TEMPLATE_MEDIA_DIR:-${XDG_CACHE_HOME:-$HOME/.cache}/rj-confyhiggsfiled/template-media-0.11.127}
    if [[ ! -e $media_dir ]]; then
        (
            mkdir -p -- "$(dirname -- "$media_dir")"
            temp_dir=$(mktemp -d "$media_dir.clone.XXXXXX")
            trap 'rm -rf -- "$temp_dir"' EXIT
            GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 --branch main \
                https://github.com/fgujhrejoanoiu-boop/rj-confyhiggsfiled-template.git "$temp_dir"
            git -C "$temp_dir" lfs install --local
            GIT_LFS_SKIP_SMUDGE=0 git -C "$temp_dir" lfs pull
            git -C "$temp_dir" lfs fsck
            mv -T -- "$temp_dir" "$media_dir"
        )
    fi

    media_packages=("$media_dir"/packages/media_{api,video,image,other,assets_01,assets_02,assets_03})
    for package in "${media_packages[@]}"; do
        if [[ ! -f $package/pyproject.toml ]]; then
            printf 'Template media package is missing at %s\n' "$package" >&2
            exit 1
        fi
    done
    "${pip[@]}" --no-deps "${media_packages[@]}"
fi

"${pip[@]}" --no-index --no-deps --find-links "$vendor/comfy-aimdo/wheels" comfy-aimdo==0.6.2

if "$optional"; then
    "${pip[@]}" -r manager_requirements.txt
    "${pip[@]}" --no-index --no-deps --find-links "$vendor/comfy-angle/wheels" comfy-angle==0.1.1
    "${pip[@]}" --no-index --no-deps --find-links "$vendor/comfy-agent/wheels" \
        comfy-agent==0.2.0 comfy-agent-node==22.23.2.post1
fi

"$python_bin" -m pip check
