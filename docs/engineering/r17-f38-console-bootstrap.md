# R17-F38: authenticated console bootstrap and keyboard commands

Part of #1. A namespaced GET /api/v2/r17/web-app-shell/session/bootstrap
uses the existing R17 auth guard and returns only currently authenticated
tenant, actor and roles, local console path and explicit false session
and entitlement indicators. Rejects spoofed tenant headers. No new
session, API keys, provider SSO or billing authority. No canonical
/shared bootstrap or R05 shell replacement.

The existing F38 console now has a native dialog opened with Ctrl/Cmd+K,
identity check, refresh, reset and close commands; explicit labels,
focus styles, responsive single-column layout. Credential changes clear
tenant data and outstanding stale responses are ignored by request epoch.
No secrets written to local storage by these changes. Existing R17 guard
remains authoritative for all CRUD.

API tests: missing/spoofed credentials, authenticated identity scope,
no-store and no session or entitlement, existing CRUD/IDOR/SSE.

Browser fixture: with local disposable aiohttp registered F38 console
and two synthetic API keys:
```sh
npm install --no-save --ignore-scripts playwright-core@1.58.2 @sparticuz/chromium@143.0.4 axe-core@4.11.1
R17_TEST_BASE_URL=http://127.0.0.1:PORT R17_TEST_KEY_A=FIXTURE_A R17_TEST_KEY_B=FIXTURE_B node scripts/ci/test_r17_f38_shell_browser.mjs
```
Actual Chromium 143 rendered narrow viewport, keyboard dialog and Escape,
real bootstrap and local create, delayed tenant-A response ignored after
switch to tenant B, cross-tenant list empty, no horizontal overflow.
Axe selected WCAG tags reported zero violations in the tested state.
This is not full manual WCAG conformance or Core Web Vitals verification.
Production R05 shell/tokens, actual canvas/workflows/models/queue/API
routes, R22, SSO, billing, event streams and hosted CI remain open.
