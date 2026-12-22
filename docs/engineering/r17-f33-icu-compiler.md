# R17-F33: static ICU locale compiler

Part of #1. Separate optional Node 24 build package in scripts/r17-i18n.
Run `npm ci --ignore-scripts` then `npm test` there. The lockfile pins
Acorn, FormatJS ICU parser and IntlMessageFormat. No dependency or gate
change in the existing Python application.

extractSource parses JavaScript without evaluating it, extracts static
r17msg("message.id", "Default {name}") markers, ignores comments and
rejects conflicting or dynamic markers. It assumes the trusted build uses
this reserved marker convention, not arbitrary framework extraction.
compileLocale requires exact keys; parses real ICU ASTs, enforces
matching argument types, plural offsets/explicit selectors and select keys
while allowing locale-specific plural categories. Bounds source, AST and
catalog sizes; rejects rich tags; uses real Intl locale direction (including
explicit script); returns deterministic JSON and gzip bytes, SHA-256,
rejects gzip size >= 15,360 bytes. formatMessage uses actual
IntlMessageFormat and returns plain text; render as textContent, not HTML.
Only use an authorized, verified compiled bundle. No publication or
legal compliance claim is made and the public preview API remains unchanged.

Tests: static extraction, actual Arabic plural and explicit Latin script
direction, text output, deterministic gzip and hash, rejection of
dynamic/conflicting markers, missing keys, incompatible args and malformed
ICU, rich markup, actual over-budget gzipped output. Arabic test fixture
237 gzip bytes. The application source catalog migration, authorized
translation approval/publishing, browser RTL/accessibility, hosted CI
and legal review remain outstanding.
