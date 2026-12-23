# R17-F34: encrypted IndexedDB mutation queue

Part of #1. The real F34 console registrar serves the reusable JS module at
/console/r17/f34/queue.mjs. It uses browser IndexedDB and WebCrypto with a
caller-provisioned non-extractable AES-256-GCM key, 96-bit random IV,
authenticated scope (tenant/actor/device), mutation ID and SHA-256. No
key or credentials stored by this module. It supports a narrowly typed
workspace rename draft (resource ID, expected version, title), not arbitrary
network requests. Queue max 100 per scope; bounded fields and ciphertext.
Read/write transactions enforce same-ID replay vs conflict; reload retains
encrypted data and key loss/wrong key/tampering fails closed. No server
dispatch or status promotion. Acknowledgement must be called by the trusted
application only after authenticated server confirmation of the exact ID and
digest. Synthetic receipt is not actual sync evidence.

Scope labels are not authorization by themselves. The authenticated
application must provision tenant/actor/device-scoped keys and clear
sessions on logout; origin scripts with the key can access the queue.
Production XSS prevention, key lifecycle/revocation, server mutation receipt
contract, conflict resolution, service worker, OPFS, Web Push and Lighthouse
are still required.

Browser fixture (disposable, no external network requests by the test):

```sh
npm install --no-save --ignore-scripts playwright-core@1.58.2 @sparticuz/chromium@143.0.4
node scripts/ci/test_r17_f34_browser.mjs
```

The fixture also accepts R17_TEST_BASE_URL pointing to an isolated local
app with the registered F34 routes; in that mode it navigates the actual
console and imports the actual served module. Verified with native Chromium
143: concurrent replay, conflict, reload, offline enqueue, wrong-key and
tenant denial, mismatching receipt and ciphertext corruption rejection.
No actual server sync, push notification or Lighthouse claim.
