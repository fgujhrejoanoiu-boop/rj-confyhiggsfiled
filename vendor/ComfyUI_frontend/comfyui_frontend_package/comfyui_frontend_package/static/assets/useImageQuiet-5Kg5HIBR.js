import "./rolldown-runtime-BRpiWFbD.js";
import { hr as useImage } from "./vendor-reka-ui-CdjMsLQH.js";
// src/composables/useImageQuiet.ts
/**
* `useImage()` that handles load failures quietly.
*
* `useImage()` already surfaces failures via its returned `error` ref (callers
* render a fallback). By default vueuse ALSO forwards the error to
* `globalThis.reportError`, which our error monitoring (Datadog RUM) captures as
* an unhandled error for every broken image — 404'd thumbnails, expired share
* links, in-app browsers that re-fetch in a loop. Broken images are expected,
* not bugs, so handle the failure here instead of letting it surface globally.
* The returned `error` ref behaviour is unchanged.
*
* `asyncStateOptions` is forwarded to `useImage`, so callers can still tune the
* other `useAsyncState` fields; only `onError` is fixed to the quiet default.
*/
function useImageQuiet(options, asyncStateOptions) {
	return useImage(options, {
		...asyncStateOptions,
		onError: () => {}
	});
}
export { useImageQuiet as t };
