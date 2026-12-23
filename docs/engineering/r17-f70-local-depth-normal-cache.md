# F70 local depth-normal component

The existing CRUD endpoint remains a cache plan. A trusted worker may use the optional
`DepthNormalCache` component with authorized, already-calibrated little-endian uint16
millimeter depth bytes and a trusted expected SHA-256. It returns lossless 16-bit depth PNG
or a Sobel-gradient visualization of normals in RGB (not calibrated camera-space normals).
No RGB-to-depth or pose inference is performed. Scope authorization is checked before and
after reading/computing. SQLite transactions serialize writes; content keys include source
digest, dimensions, algorithm and native library version. A fixed expiration and tenant
byte quota bound retained rows, with LRU eviction. Hits do not extend expiry.
This is a local private worker database; tenant ACL callbacks, R2, global quota/cleanup,
model inference, latency and production hit rate remain integration work.

Run `PYTHONPATH=. python -m pytest -q scripts/ci/test_r17_f70_native_cache.py`
with opencv-python-headless and NumPy installed.
