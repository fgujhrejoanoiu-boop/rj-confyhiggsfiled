# Vendored companions

The base snapshot is Comfy-Org/ComfyUI at
`43fe2cb065644a654adbefc5d06f60b0cf098b73` on its upstream `master` branch.
Each Git source is included without its repository metadata. License and notice
files supplied by upstream remain with their respective code and assets.

| Directory | Source | Version or ref | Commit | License | Install artifact |
| --- | --- | --- | --- | --- | --- |
| `ComfyUI_frontend` | [GitHub](https://github.com/Comfy-Org/ComfyUI_frontend) | `v1.61.13` | `bbd4f88a9dd8e0f91d7b027d3f44b578b170e560` | GPL-3.0-only | Rebranded production bundle in the Python package's `static/` directory |
| `workflow_templates` | [GitHub](https://github.com/Comfy-Org/workflow_templates) | `v0.11.127` | `16779bd76e7247f0875feb9776d079aef3d3e598` | MIT, see included notices for media | Core, JSON, blueprints and metapackage in the main checkout. Media subpackages are opt-in |
| `embedded-docs` | [GitHub](https://github.com/Comfy-Org/embedded-docs) | `v0.5.18` | `7fc61b0cf664a260af96ff725207bec52ecd0b8c` | GPL-3.0 | Local Python source and docs |
| `comfy-aimdo` | [GitHub](https://github.com/Comfy-Org/comfy-aimdo) | `v0.6.2` | `8d6077b58333d651ea46cef4ab880a8adb7ac9ce` | GPL-3.0 | Local source and upstream Linux x86-64 ABI3 wheel |
| `comfy-kitchen` | [GitHub](https://github.com/Comfy-Org/comfy-kitchen) | `v0.2.42` | `6022b48b7e39fdd31f0124de268a8267af46d4e0` | Apache-2.0, with third-party notices | Local source including native build submodules |
| `comfy-angle` | [GitHub](https://github.com/Comfy-Org/comfy-angle) | `main`, package `0.1.1` | `7db27a44888e1a28dda2a37d3570e41a33bc0993` | BSD-3-Clause, with Electron/Chromium notices | Local source and upstream Linux x86-64 wheel |
| `ComfyUI-Manager` | [GitHub](https://github.com/Comfy-Org/ComfyUI-Manager) | `4.5` | `7494883c933b48b80be1d06ee7ae118d485b8f7e` | GPL-3.0-only | Local v4 Python source |
| `comfy-agent` | [PyPI](https://pypi.org/project/comfy-agent/0.2.0/) | Agent `0.2.0`, Node `22.23.2.post1` | — | MIT, with third-party notices inside the wheels | Upstream Linux x86-64 wheels and extracted Python source |

Comfy Kitchen includes its pinned CUTLASS and flash-attention submodules, plus
flash-attention's pinned composable kernel and CUTLASS submodules. Their
licenses and notices are retained in those directories.

Workflow template and blueprint package assets were generated with upstream's
`scripts/mcp/sync_index.py --no-scan`, `scripts/sync/sync_bundles.py`, and
`scripts/sync/sync_blueprints.py` and are included in their package directories.

The seven media packages and the larger source asset trees live in the
[template media repository](https://github.com/fgujhrejoanoiu-boop/rj-confyhiggsfiled-template).
Use `scripts/install_vendored.sh --with-template-media` to install them from a
shallow local checkout. The main checkout keeps the three existing GLB LFS
payloads in `workflow_templates/lfs-assets/` for standalone LFS verification.

The frontend production bundle was built on Node 26.8.2 with pnpm 12.23.0
from `pnpm-lock.yaml`. The agent wheels contain their upstream bundled
runtimes. The extracted source contains the Python modules and package
metadata. General Python and npm dependencies are installed separately.

## Wheel SHA-256

```text
6f9c54f146f7d8419be2bce69a3e1933a3fd7d8bbb0a9e4d6a015cabf46d4755  vendor/comfy-agent/wheels/comfy_agent-0.2.0-py3-none-manylinux2014_x86_64.whl
55ab113081c8665e9f1540fc2299c978d00bff92cf13444cfc8f8c75757af05c  vendor/comfy-agent/wheels/comfy_agent_node-22.23.2.post1-py3-none-manylinux2014_x86_64.whl
57a56b334c269f9caada16317d464654b961f8f0b3d5e3216c30041f824d8829  vendor/comfy-aimdo/wheels/comfy_aimdo-0.6.2-cp39-abi3-manylinux2014_x86_64.manylinux_2_17_x86_64.whl
3d2fcab9386ebbb5653d66696fa8bcad329c1d1852ea4b61f286ea99485a840a  vendor/comfy-angle/wheels/comfy_angle-0.1.1-py3-none-manylinux_2_28_x86_64.whl
```
