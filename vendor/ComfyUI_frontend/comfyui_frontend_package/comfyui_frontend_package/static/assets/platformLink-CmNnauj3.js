import "./rolldown-runtime-BRpiWFbD.js";
import { n as parseUrl } from "./urlSafety-BevGEmgi.js";
import { l as getComfyPlatformBaseUrl } from "./useFeatureFlags-C-Rah0yy.js";
import { t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
// packages/account-core/src/workspaceLink.ts
/**
* The workspace deep-link contract: the one query parameter, `workspace`,
* that every surface — the cloud app, comfy.org, and the billing SDK's entry
* URL — reads and writes to say which workspace a link is for.
*
* It is the URL parameter only, never the token API field. `POST
* /api/auth/token` still takes `{ workspace_id }` in its request body; that
* name does not change here and this module does not touch it.
*
* A destination applies the link before it loads workspace-scoped content:
* it mints a token for the named id and lets the server decide membership,
* the same way any other mint does. A payment or billing destination fails
* closed on a link it cannot honor and never acts on a workspace other than
* the one named — silently falling back to the caller's own active workspace
* would bill or expose the wrong one. A navigation destination may fall back
* to its own active workspace when the link is absent or invalid, but must
* show which workspace it landed on rather than switch silently. The
* parameter is carried through the sign-in redirect like any other query
* parameter on the path being returned to.
*/
var WORKSPACE_LINK_PARAM = "workspace";
/** Same charset as `@comfyorg/billing-contract`'s identifiers: no path separator, query delimiter, or percent escape survives it. */
var WORKSPACE_ID = /^[A-Za-z0-9_-]{1,128}$/;
function isWorkspaceId(value) {
	return WORKSPACE_ID.test(value);
}
/** Reserved by RFC 2606; only used to parse a path+query string that carries no origin of its own. */
var PARSE_BASE = "https://workspace-link.invalid/";
function searchParamsOf(source) {
	if (source instanceof URLSearchParams) return source;
	if (source instanceof URL) return source.searchParams;
	try {
		return new URL(source, PARSE_BASE).searchParams;
	} catch {
		return;
	}
}
/**
* Reads the link out of a URL, a `URLSearchParams`, or a string (a full URL
* or the path-and-query form a router hands over). A missing parameter is
* `absent`; a present-but-empty value is `invalid`, the same as any other
* value outside the shared charset — an empty `workspace=` is a producer
* bug, not "no link," and a payment destination has to fail closed on it
* rather than treat it as though the link were never there. A repeated
* parameter is also `invalid` rather than picking one, so a caller cannot be
* pointed at two different workspaces by ambiguity.
*/
function readWorkspaceLink(source) {
	const params = searchParamsOf(source);
	if (!params) return { status: "absent" };
	const values = params.getAll(WORKSPACE_LINK_PARAM);
	if (values.length === 0) return { status: "absent" };
	if (values.length > 1) return { status: "invalid" };
	const [value] = values;
	if (!isWorkspaceId(value)) return { status: "invalid" };
	return {
		status: "ok",
		workspaceId: value
	};
}
/** Returns a new `URL` carrying the link; never mutates `url`. Throws `RangeError` on an id outside the shared charset. */
function withWorkspaceLink(url, workspaceId) {
	if (!isWorkspaceId(workspaceId)) throw new RangeError(`not a workspace id: ${workspaceId}`);
	const next = new URL(url.href);
	next.searchParams.set(WORKSPACE_LINK_PARAM, workspaceId);
	return next;
}
// src/platform/workspace/utils/platformLink.ts
var PLATFORM_LINK_SOURCE = {
	localhost: "comfyui",
	desktop: "comfy_desktop",
	cloud: "comfy_cloud"
};
/** `rel` for a link to Platform: only the Cloud build sends its origin as the referrer. */
function platformLinkRel() {
	return "noopener noreferrer";
}
/** `window.open` features for a link to Platform, with the same referrer rule as `platformLinkRel`. */
function platformLinkWindowFeatures() {
	return platformLinkRel().replace(" ", ",");
}
function runningBuild() {
	return window.__comfyDesktop2 === void 0 ? "localhost" : "desktop";
}
function tagged(url, surface) {
	url.searchParams.set("utm_source", PLATFORM_LINK_SOURCE[runningBuild()]);
	url.searchParams.set("utm_medium", "app");
	if (surface) url.searchParams.set("utm_content", surface);
	return url;
}
/** A Platform URL built elsewhere, tagged with this build and `surface`; returned unchanged when it is not a URL. */
function tagPlatformUrl(href, surface) {
	const url = parseUrl(href);
	return url ? tagged(url, surface).href : href;
}
function inActiveWorkspace(url) {
	const workspaceId = useTeamWorkspaceStore().activeWorkspaceId;
	if (!workspaceId || !isWorkspaceId(workspaceId)) return url.href;
	return withWorkspaceLink(url, workspaceId).href;
}
/** A platform URL for `path`, tagged with this build, that opens in the cloud app's active workspace, when there is one, and carries `correlationId` when given. */
function platformLink(path, correlationId) {
	const url = tagged(new URL(`${getComfyPlatformBaseUrl()}${path}`));
	if (correlationId) url.searchParams.set("correlation_id", correlationId);
	return inActiveWorkspace(url);
}
/** `platformLink` for a link that sits on `surface`. */
function platformSurfaceLink(path, surface) {
	return inActiveWorkspace(tagged(new URL(`${getComfyPlatformBaseUrl()}${path}`), surface));
}
export { tagPlatformUrl as a, withWorkspaceLink as c, platformSurfaceLink as i, platformLinkRel as n, isWorkspaceId as o, platformLinkWindowFeatures as r, readWorkspaceLink as s, platformLink as t };
