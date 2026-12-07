import "./rolldown-runtime-BRpiWFbD.js";
import { F as createBaseVNode, G as defineComponent, Kt as unref, O as Fragment, R as createElementBlock, U as createVNode, n as RouterView, st as onMounted, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as AppToaster_default } from "./AppToaster-NTyJTxa4.js";
import { t as useDocumentDarkTheme } from "./useDocumentDarkTheme-CmKvpAzP.js";
// src/platform/cloud/onboarding/components/OAuthLayoutView.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "relative h-svh w-screen overflow-y-auto bg-primary-comfy-ink font-sans text-primary-comfy-canvas" };
// src/platform/cloud/onboarding/components/OAuthLayoutView.vue
var OAuthLayoutView_default = /* @__PURE__ */ defineComponent({
	__name: "OAuthLayoutView",
	setup(__props) {
		useDocumentDarkTheme();
		onMounted(() => {
			document.getElementById("splash-loader")?.remove();
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock(Fragment, null, [createBaseVNode("div", _hoisted_1, [_cache[0] || (_cache[0] = createBaseVNode("i", {
				class: "absolute top-6 left-6 icon-[comfy--comfy-logo] aspect-173/48 h-5 w-auto text-brand-yellow md:h-6",
				"aria-hidden": "true"
			}, null, -1)), createVNode(unref(RouterView))]), createVNode(AppToaster_default)], 64);
		};
	}
});
export { OAuthLayoutView_default as default };
