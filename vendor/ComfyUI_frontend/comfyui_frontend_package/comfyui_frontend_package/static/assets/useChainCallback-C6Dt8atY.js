import "./rolldown-runtime-BRpiWFbD.js";
// src/composables/functional/useChainCallback.ts
/**
* Chain multiple callbacks together.
*
* @param originalCallback - The original callback to chain.
* @param callbacks - The callbacks to chain.
* @returns A new callback that chains the original callback with the callbacks.
*/
function useChainCallback(originalCallback, ...callbacks) {
	return function(...args) {
		if (typeof originalCallback === "function") originalCallback.call(this, ...args);
		for (const callback of callbacks) callback.call(this, ...args);
	};
}
export { useChainCallback as t };
