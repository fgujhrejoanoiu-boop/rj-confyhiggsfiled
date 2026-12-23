# F75 bounded offline content verifier

A trusted local operator selects a private OCI image-layout directory and
independently approved index SHA-256, manifest digest, cluster/tenant and declared
driver pin. Verify one Linux amd64 image without fetching or executing it:
canonical descriptor digest/size, config and every local layer, gzip expanded
diff IDs, strict JSON keys, no external URL or embedded data descriptors.
Directory-relative opens reject symlinked layout components and blobs; regular
files only. Limits 32 MiB per layer and 64 MiB aggregate compressed/expanded
content. Driver pin is an approved config label, not a measured driver version.
No extraction, runtime admission, Helm deployment, GPU/driver test, firewall or
network isolation claim. Verification applies to bytes inspected, not a later
mutable layout; a consumer must use immutable verified content. Existing API
remains a manifest review.

Run `PYTHONPATH=. python -m pytest -q scripts/ci/test_r17_f75_offline_layout.py`.
