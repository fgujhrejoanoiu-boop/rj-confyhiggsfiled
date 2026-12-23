# F79 bounded CPU microbenchmark

Optional private benchmark worker takes a current trusted tenant/model/revision
permit binding exact ONNX bytes and license evidence bytes by SHA-256. This binds
the evidence; the callback, not this code, must establish legitimate model rights.
Only static bounded float32 graphs with a handful of pure ONNX operators are
accepted (MatMul/Add/Relu/Identity, no external data or custom ops). Real ONNX
Runtime CPU session, single-threaded; report load time, raw run times, nearest-rank
p50/p95, exact input and output digests. One warm-up, deterministic outputs
required, policy rechecked before releasing results.

The fixture is a generated small matrix graph, **not** FLUX, Wan, Qwen, TRELLIS or
ACE-Step. No commercial license certification, GPU performance, quantization,
LoRA, deployment/promotion or economic claims. Current API remains a scenario.
This narrow benchmark runner is not a sandbox for arbitrary model files.

Run `PYTHONPATH=. python -m pytest -q scripts/ci/test_r17_f79_cpu_benchmark.py`
with onnx, onnxruntime and NumPy.
