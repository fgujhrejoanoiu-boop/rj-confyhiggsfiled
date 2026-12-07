import "./rolldown-runtime-BRpiWFbD.js";
import { it as onBeforeUnmount, st as onMounted } from "./vendor-vue-core-xxWoVcO6.js";
import { _r as resolveTheme, br as DEFAULT_DARK_THEME_PRESET } from "./litegraph-CwPlehmj.js";
import { t as applyTheme } from "./applyTheme-Cg-2ymig.js";
// src/platform/cloud/onboarding/composables/useDocumentDarkTheme.ts
function useDocumentDarkTheme() {
	let previousStyle = "";
	onMounted(() => {
		const { style } = document.documentElement;
		previousStyle = style.cssText;
		applyTheme(resolveTheme(DEFAULT_DARK_THEME_PRESET), { style });
	});
	onBeforeUnmount(() => {
		document.documentElement.style.cssText = previousStyle;
	});
}
export { useDocumentDarkTheme as t };
