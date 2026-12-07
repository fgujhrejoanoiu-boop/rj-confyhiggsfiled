import "./rolldown-runtime-BRpiWFbD.js";
import { ri as whenever } from "./vendor-reka-ui-CdjMsLQH.js";
import { Lt as ref, P as computed, Wt as toValue } from "./vendor-vue-core-xxWoVcO6.js";
// packages/shared-frontend-utils/src/loadExternalScript.ts
var POLL_INTERVAL_MS = 50;
/**
* Returns a singleton loader for an external script. `getReady` should return
* the resolved value when the script's global is available, or `null` when not.
* The returned function caches the in-flight Promise so concurrent callers share
* one load, and resets on failure so a later caller can retry.
*/
function createScriptLoader(src, getReady, timeoutMs = 1e4) {
	let scriptPromise = null;
	return function loadScript() {
		if (scriptPromise) return scriptPromise;
		scriptPromise = new Promise((resolve, reject) => {
			let settled = false;
			let cancelPoll;
			function trySettle(fn) {
				if (settled) return;
				settled = true;
				fn();
			}
			const ready = getReady();
			if (ready !== null) {
				resolve(ready);
				return;
			}
			const existing = document.querySelector(`script[src="${src}"]`);
			function startPoll(onSuccess) {
				const pollId = window.setInterval(() => {
					const value = getReady();
					if (value !== null) {
						window.clearInterval(pollId);
						onSuccess();
						trySettle(() => resolve(value));
					}
				}, POLL_INTERVAL_MS);
				return () => window.clearInterval(pollId);
			}
			if (existing) {
				const timeoutId = window.setTimeout(() => {
					cancelPoll?.();
					trySettle(() => {
						scriptPromise = null;
						reject(/* @__PURE__ */ new Error(`Script load timed out: ${src}`));
					});
				}, timeoutMs);
				cancelPoll = startPoll(() => window.clearTimeout(timeoutId));
				return;
			}
			const scriptEl = document.createElement("script");
			const timeoutId = window.setTimeout(() => {
				cancelPoll?.();
				scriptEl.remove();
				trySettle(() => {
					scriptPromise = null;
					reject(/* @__PURE__ */ new Error(`Script load timed out: ${src}`));
				});
			}, timeoutMs);
			scriptEl.addEventListener("load", () => {
				if (settled) return;
				const value = getReady();
				if (value !== null) {
					window.clearTimeout(timeoutId);
					trySettle(() => resolve(value));
				} else cancelPoll = startPoll(() => window.clearTimeout(timeoutId));
			}, { once: true });
			scriptEl.addEventListener("error", () => {
				window.clearTimeout(timeoutId);
				scriptEl.remove();
				trySettle(() => {
					scriptPromise = null;
					reject(/* @__PURE__ */ new Error(`Script failed to load: ${src}`));
				});
			}, { once: true });
			scriptEl.src = src;
			scriptEl.async = true;
			document.head.appendChild(scriptEl);
		});
		return scriptPromise;
	};
}
// src/platform/surveys/useTypeformEmbed.ts
var TYPEFORM_SRC = "https://embed.typeform.com/next/embed.js";
var VALID_ID_PATTERN = /^[A-Za-z0-9]+$/;
/** Pure validator for Typeform form IDs. Exported so feature sites can
*  gate rendering before mounting the embed container. */
function isTypeformIdValid(id) {
	return !!id && VALID_ID_PATTERN.test(id);
}
var loadTypeformScript = createScriptLoader(TYPEFORM_SRC, () => typeof window.tf?.load === "function" ? window.tf : null);
function ensureScriptLoaded() {
	return loadTypeformScript();
}
/**
* Loads the Typeform embed script on first consumer mount and exposes
* validation + error state for an inline form container. After the
* script is ready, `window.tf.load()` is called each time a new
* container appears so Typeform re-scans for the new `data-tf-widget`
* element — the embed's DOMContentLoaded auto-scan only runs once and
* its MutationObserver does not reliably catch elements added by later
* consumers (e.g. a second popover opening later in the session).
* `load()` with `forceReload: false` is idempotent for already-
* initialized elements.
*/
function useTypeformEmbed(typeformRef, typeformIdInput) {
	const typeformError = ref(false);
	const isValidTypeformId = computed(() => isTypeformIdValid(toValue(typeformIdInput)));
	whenever(typeformRef, async () => {
		try {
			await ensureScriptLoaded();
			const tf = window.tf;
			if (typeof tf?.load !== "function") {
				console.error("Typeform API unavailable after script load");
				typeformError.value = true;
				return;
			}
			tf.load();
		} catch (err) {
			console.error("[useTypeformEmbed]", err);
			typeformError.value = true;
		}
	});
	return {
		typeformError,
		isValidTypeformId
	};
}
export { useTypeformEmbed as n, isTypeformIdValid as t };
