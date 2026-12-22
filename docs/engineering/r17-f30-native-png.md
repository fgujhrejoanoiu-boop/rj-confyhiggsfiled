# R17-F30: native single-page OCR worker

Part of #1. The public text-preview API remains unchanged. A trusted worker
may construct NativePngOcr with the feature repository, operator-owned
absolute Tesseract executable and SHA-256, English traineddata and SHA-256,
and a fail-closed policy binding tenant, actor, job, version and source-byte
SHA-256 to an authorized attachment. It must supply already fetched bytes;
a caller-provided digest is not authorization. No path/URL is accepted as
the source. Use an isolated worker with resource limits, no network and
read-only configured binaries/models; dependencies are not sandboxed by
the Python code itself. No public route or status promotion is added.

The worker validates PNG size, one frame and pixel bounds, re-encodes over
white, copies only pinned model data, invokes the real engine with explicit
TSV output and 15-second timeout, validates the output header and word
coordinates/confidence, and rechecks authorization/version before return.
No persistent text, input or OCR results are written to the repository.
Temporary files are removed. Confidence is engine-estimated, not accuracy.

Local commands (optional worker dependencies; no change to hosted gate):

```sh
python -m pip install Pillow
tesseract --version
PYTHONPATH=. python -m pytest -q -s -o asyncio_default_fixture_loop_scope=function tests-unit/test_r17_f30_isolated.py scripts/ci/test_r17_f30_native_png.py
```

Fixture: Tesseract 5.5.0, English data SHA-256
7d4322bd2a7749724879683fc3912cb542f19906c83bcc1a52132556427170b2.
Synthetic 900x240 image recognized "Invoice TOTAL 42" with three real
word boxes. Isolated 358.806 ms, stacked 474.059 ms on the local CPU;
not a production latency SLA. The initial native test caught missing TSV
configuration with a model-only directory; explicit TSV output fixed it.
PDF rasterization, table structure, R43 attachment integration, multilingual
fallback, worker limits, browser acceptance and hosted CI remain open.
