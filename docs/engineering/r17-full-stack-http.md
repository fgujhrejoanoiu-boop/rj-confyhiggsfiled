# Combined R17 API smoke
Run `PYTHONPATH=. python -m pytest -q scripts/ci/test_r17_full_stack_http.py`
only on a disposable combined snapshot with all 80 feature modules installed.
The test requires the real shared route registrar to mount all 80 features,
checks all 80 console HTTP responses, all 160 health aliases with one shared
viewer credential, and confirms every alias denies both absent and revoked
credentials. Each response binds feature and authenticated tenant and omits
legacy unscoped in-memory event counts. This tests the actual HTTP route composition and shared auth store,
not browser rendering, full ComfyUI startup or real provider services.

The version-pinned baseline for the 24 Dec rehearsal is recorded in
`r17-cross-feature-snapshot-2026-12-24.json`. The fixture retains the
foundation tree and overlays only paths added by each feature relative to that
foundation (all 856 paths disjoint). It does not merge, retarget or rewrite
branches. The two candidate changes tested afterward are identified by the
exact foundation/F02 commits in their PR evidence. Run default isolated tests
explicitly with `PYTHONPATH=. python -m pytest -q tests-unit/test_r17*.py`;
native optional feature scripts have separate dependencies and are not covered
by this command. No production service or credentials used.
