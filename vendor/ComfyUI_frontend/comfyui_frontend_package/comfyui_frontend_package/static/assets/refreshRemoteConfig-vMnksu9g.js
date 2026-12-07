const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./api-CZueg5od.js","./api-DTnuz4nY.js","./rolldown-runtime-BRpiWFbD.js","./requestTimeout-GIQqyddr.js","./vendor-zod-D92eNrQO.js","./vendor-axios-P5YX29hy.js","./get-BuKyhOX3.js","./toString-C_t_qRR4.js","./vendor-vue-core-xxWoVcO6.js","./vendor-sentry-CWdnZE7U.js","./src-lQcnQeYD.js","./reportError-CUQVjaiG.js","./errorUtil-BGbSgWl-.js","./workflowSchema-B6huQDkk.js","./toastStore-CzWiSO09.js","./i18n-OvyeX6hR.js","./vendor-i18n-n2l7ieho.js","./preload-helper-DoZtAiAe.js","./formatUtil-CVVfOH6u.js","./commands-BXYA0RaQ.js","./main-CA5XIWnE.js","./nodeDefs-CYW1KujQ.js","./settings-C2cS1pKl.js","./devFeatureFlagOverride-BdUcDOk3.js","./safeStorage-BBAnGJwN.js","./vendor-firebase-fr9S0oI4.js","./firebase-CFq09Dz3.js","./remoteConfigStore-ClYoBq9k.js","./vendor-reka-ui-CdjMsLQH.js","./useSafeStorage-CuwDwrON.js"])))=>i.map(i=>d[i]);
import "./rolldown-runtime-BRpiWFbD.js";
import { t as delay } from "./delay-B4tJnmgk.js";
import { n as getFirebaseConfigSource } from "./firebase-CFq09Dz3.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { n as useRemoteConfigStore } from "./remoteConfigStore-ClYoBq9k.js";
import { t as __vitePreload } from "./preload-helper-DoZtAiAe.js";
// src/utils/hostWhitelist.ts
/**
* Whitelisting helper for enabling SSO on safe, local-only hosts.
*
* Built-ins (always allowed):
*   • 'localhost' and any subdomain of '.localhost' (e.g., app.localhost)
*   • IPv4 loopback 127.0.0.0/8 (e.g., 127.0.0.1, 127.1.2.3)
*   • IPv6 loopback ::1 (supports compressed/expanded textual forms)
*
* No environment variables are used. To add more exact hostnames,
* edit HOST_WHITELIST below.
*/
var HOST_WHITELIST = ["localhost"];
/** Normalize for comparison: lowercase, strip port/brackets, trim trailing dot. */
function normalizeHost(input) {
	let h = (input || "").trim().toLowerCase();
	h = h.replace(/\.$/, "");
	const mBracket = h.match(/^\[([^\]]+)\]:(\d+)$/);
	if (mBracket) h = mBracket[1];
	else {
		const mPort = h.match(/^([^:]+):(\d+)$/);
		if (mPort) h = mPort[1];
	}
	h = h.replace(/^\[|\]$/g, "");
	return h;
}
/** Whether the host can only name the machine the URL was written on. */
function isLoopbackHost(rawHost) {
	const host = normalizeHost(rawHost);
	return isLocalhostLabel(host) || isIPv4Loopback(host) || isIPv6Loopback(host) || isUnspecifiedAddress(host) || isIPv4MappedLoopback(host);
}
/** Public check used by the UI. */
function isHostWhitelisted(rawHost) {
	const host = normalizeHost(rawHost);
	if (isLocalhostLabel(host)) return true;
	if (isIPv4Loopback(host)) return true;
	if (isIPv6Loopback(host)) return true;
	if (isComfyOrgHost(host)) return true;
	return HOST_WHITELIST.map(normalizeHost).includes(host);
}
function isLocalhostLabel(h) {
	return h === "localhost" || h.endsWith(".localhost");
}
var IPV4_OCTET = "(?:25[0-5]|2[0-4]\\d|1\\d\\d|0?\\d?\\d)";
var V4_LOOPBACK_RE = new RegExp("^127\\." + IPV4_OCTET + "\\." + IPV4_OCTET + "\\." + IPV4_OCTET + "$");
function isIPv4Loopback(h) {
	return V4_LOOPBACK_RE.test(h);
}
var V6_FULL_LOOPBACK_RE = /^(?:0{1,4}:){7}0{0,3}1$/i;
var V6_COMPRESSED_LOOPBACK_RE = /^((?:0{1,4}(?::0{1,4}){0,6})?)::((?:0{1,4}:){0,6})0{0,3}1$/i;
function isIPv6Loopback(h) {
	if (V6_FULL_LOOPBACK_RE.test(h)) return true;
	const m = h.match(V6_COMPRESSED_LOOPBACK_RE);
	if (!m) return false;
	return (m[1] ? m[1].match(/0{1,4}:/gi)?.length ?? 0 : 0) + (m[2] ? m[2].match(/0{1,4}:/gi)?.length ?? 0 : 0) <= 6;
}
function isUnspecifiedAddress(h) {
	return h === "0.0.0.0" || h === "::";
}
var V6_MAPPED_HEX_RE = /^::ffff:([0-9a-f]{1,4}):[0-9a-f]{1,4}$/i;
var V6_MAPPED_DOTTED_RE = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i;
function isIPv4MappedLoopback(h) {
	const hex = V6_MAPPED_HEX_RE.exec(h);
	if (hex) return parseInt(hex[1], 16) >> 8 === 127;
	const dotted = V6_MAPPED_DOTTED_RE.exec(h);
	return dotted ? isIPv4Loopback(dotted[1]) : false;
}
var COMFY_ORG_HOST = /\.comfy\.org$/;
function isComfyOrgHost(h) {
	return COMFY_ORG_HOST.test(h);
}
// src/platform/remoteConfig/refreshRemoteConfig.ts
var FEATURES_FETCH_TIMEOUT_MS = 5e3;
var refreshGeneration = 0;
var authenticatedLoadingGeneration;
var activeRefreshControllers = /* @__PURE__ */ new Set();
function invalidateRemoteConfig() {
	refreshGeneration++;
	authenticatedLoadingGeneration = void 0;
	for (const controller of activeRefreshControllers) controller.abort();
	activeRefreshControllers.clear();
	useRemoteConfigStore().invalidate();
}
async function fetchRemoteConfig(useAuth, signal) {
	const { api } = await __vitePreload(async () => {
		const { api } = await import("./api-CZueg5od.js");
		return { api };
	}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29]), import.meta.url);
	if (!useAuth) return {
		response: await fetch(api.apiURL("/features"), {
			cache: "no-store",
			signal
		}),
		authenticated: false
	};
	let authenticated = false;
	return {
		response: await api.fetchApi("/features", {
			cache: "no-store",
			signal,
			onAuthHeader: (attached) => {
				authenticated = attached;
			}
		}),
		authenticated
	};
}
/** Loads `/features` into the remote config store, anonymously or with auth. */
async function refreshRemoteConfig(options = {}) {
	const { useAuth = true, signal } = options;
	const generation = ++refreshGeneration;
	const store = useRemoteConfigStore();
	const previousAuthenticatedState = store.authenticatedLoadState;
	if (useAuth && previousAuthenticatedState !== "authenticated") {
		store.beginAuthenticatedLoad();
		authenticatedLoadingGeneration = generation;
	}
	const controller = new AbortController();
	activeRefreshControllers.add(controller);
	const abort = () => controller.abort();
	signal?.addEventListener("abort", abort, { once: true });
	if (signal?.aborted) abort();
	const timeoutId = setTimeout(() => controller.abort(), FEATURES_FETCH_TIMEOUT_MS);
	try {
		const { response, authenticated } = await fetchRemoteConfig(useAuth, controller.signal);
		if (generation !== refreshGeneration) return;
		if (signal?.aborted) return;
		if (response.ok) {
			const config = await response.json();
			if (generation !== refreshGeneration) return;
			if (signal?.aborted) return;
			if (useAuth && !authenticated) {
				console.warn("Rejected authenticated remote config response without credentials");
				authenticatedLoadingGeneration = void 0;
				store.failLoad(true);
				return;
			}
			authenticatedLoadingGeneration = void 0;
			store.acceptConfig(config, useAuth);
			return;
		}
		console.warn("Failed to load remote config:", response.statusText);
		if (useAuth) authenticatedLoadingGeneration = void 0;
		store.failLoad(useAuth, {
			reason: "http",
			status: response.status
		});
	} catch (error) {
		if (generation !== refreshGeneration) return;
		if (signal?.aborted) return;
		console.error("Failed to fetch remote config:", error);
		if (useAuth) authenticatedLoadingGeneration = void 0;
		store.failLoad(useAuth, { reason: controller.signal.aborted ? "timeout" : "network" });
	} finally {
		if (authenticatedLoadingGeneration === generation) {
			store.abandonAuthenticatedLoad(previousAuthenticatedState);
			authenticatedLoadingGeneration = void 0;
		}
		clearTimeout(timeoutId);
		signal?.removeEventListener("abort", abort);
		activeRefreshControllers.delete(controller);
	}
}
var BOOTSTRAP_RETRY_BASE_MS = 1e3;
var BOOTSTRAP_RETRY_MAX_MS = 1e4;
var BOOTSTRAP_UNNAMED_PROJECT_READS = 1;
function servesLocalCloud() {
	return isLoopbackHost(window.location.hostname);
}
/**
* Blocks until the server names the Firebase project; a loopback harness,
* whose server never sends one, stops after a further read instead.
*/
async function loadRemoteConfigUntilReady() {
	let unnamedProjectReads = 0;
	for (let attempt = 0;; attempt++) {
		await refreshRemoteConfig({ useAuth: false });
		if (useRemoteConfigStore().loadState !== "error") {
			if (getFirebaseConfigSource() === "server") return;
			unnamedProjectReads++;
			if (unnamedProjectReads === 1) reportError(/* @__PURE__ */ new Error("Startup read answered without naming the Firebase project"), {
				surface: "workspace",
				errorType: "startup_remote_config_without_firebase_project",
				level: "warning",
				context: { localCloud: servesLocalCloud() }
			});
			if (servesLocalCloud() && unnamedProjectReads > BOOTSTRAP_UNNAMED_PROJECT_READS) return;
		}
		await delay(Math.min(BOOTSTRAP_RETRY_BASE_MS * 2 ** attempt, BOOTSTRAP_RETRY_MAX_MS));
	}
}
export { isLoopbackHost as a, isHostWhitelisted as i, loadRemoteConfigUntilReady as n, normalizeHost as o, refreshRemoteConfig as r, invalidateRemoteConfig as t };
