# F01 → F02 console link rehearsal

The F01 console lists a Plan worker link only for signed, verified-manifest records in eligible states. The same-origin F02 fragment contains only the record ID; no credential is included or transferred. The user must enter a credential and explicitly check the lockfile. F02 retrieves the actual tenant-scoped F01 record, checks its verified status, then fills the plan JSON with ID, digest and schema. Invalid, unavailable or changed selections cannot silently submit an unlinked plan. Users may still create ordinary unlinked plans without a selection. The server independently verifies the link at plan creation, so a stale lookup cannot grant execution.

Both consoles wrap the layout at narrow widths, label credential/payload fields and clear tenant results when credentials change. Request generation guards prevent older responses from restoring prior tenant results. F02 labels stale links degraded. This is a local plan workflow, not GPU submission or a full ComfyUI browser test.

## Reproduce with current F01, F02 and foundation installed

Install the Python dependencies required for the existing R17 tests plus the pinned browser fixture dependencies:
`npm install --no-audit --no-fund playwright-core@1.58.2 @sparticuz/chromium@143.0.4`.
Start the disposable loopback fixture using `PYTHONPATH=. python scripts/ci/f02_link_browser_fixture.py /tmp/r17-f02-ready.json`; after it is listening run `node scripts/ci/test_r17_f02_link_browser.mjs /tmp/r17-f02-ready.json`. Stop the fixture after the test; its temporary DB and private credential file are removed. No production credentials, network services or model weights are required.

Observed Chromium 143.0.7499.0 at 390 × 844: actual F01 create, signed record link, F02 blank credential on navigation, no implicit API request, foreign and invalid ID denial, verified linked plan, credentials reset, deletion after lookup rejected (HTTP 400), existing plan stale/degraded after refresh, no browser storage and no document horizontal overflow. No browser JS errors. Backend plan explicitly unexecuted. Broader production browser acceptance and GPU/provider integration remain open.
