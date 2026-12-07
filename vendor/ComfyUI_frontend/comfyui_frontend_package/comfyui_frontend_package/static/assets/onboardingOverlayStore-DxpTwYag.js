import "./rolldown-runtime-BRpiWFbD.js";
import { Bt as shallowRef, P as computed, Pt as onScopeDispose, d as defineStore, jt as getCurrentScope } from "./vendor-vue-core-xxWoVcO6.js";
// src/platform/onboarding/onboardingOverlayStore.ts
/**
* Signals onboarding overlays that live outside the tour store (the agent
* onboarding coach is the first), so the What's New popup can defer to them as
* it already does to `activeTour`. A source registers a getter and drops it on
* teardown, so an unmounted overlay cannot leak as permanently active.
*/
var useOnboardingOverlayStore = defineStore("onboardingOverlay", () => {
	const sources = shallowRef(/* @__PURE__ */ new Set());
	const active = computed(() => [...sources.value].some((isActive) => isActive()));
	function registerSource(isActive) {
		const source = () => isActive();
		sources.value = new Set(sources.value).add(source);
		const stop = () => {
			const next = new Set(sources.value);
			next.delete(source);
			sources.value = next;
		};
		if (getCurrentScope()) onScopeDispose(stop);
		return stop;
	}
	return {
		active,
		registerSource
	};
});
export { useOnboardingOverlayStore as t };
