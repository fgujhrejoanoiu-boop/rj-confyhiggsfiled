import "./rolldown-runtime-BRpiWFbD.js";
// packages/shared-frontend-utils/src/urlSafety.ts
var SAFE_EXTERNAL_URL_SCHEMES = /* @__PURE__ */ new Set(["http:", "https:"]);
/** `URL.parse` for browsers that lack it (Chrome < 126, Safari < 18). */
function parseUrl(url, base) {
	try {
		return new URL(url, base);
	} catch {
		return null;
	}
}
/**
* Checks that `url` is a syntactically valid URL using only an http(s)
* scheme, for use wherever a URL is bound to a clickable `href` (e.g. an
* `<a>` tag) and could otherwise come from untrusted data (such as a
* third-party registry). Unlike a bare `new URL(url)` validity check, this
* rejects `javascript:`, `data:`, and other schemes that parse without
* throwing but execute or render content on click.
*/
function isSafeExternalUrl(url) {
	try {
		return SAFE_EXTERNAL_URL_SCHEMES.has(new URL(url).protocol);
	} catch {
		return false;
	}
}
export { parseUrl as n, isSafeExternalUrl as t };
