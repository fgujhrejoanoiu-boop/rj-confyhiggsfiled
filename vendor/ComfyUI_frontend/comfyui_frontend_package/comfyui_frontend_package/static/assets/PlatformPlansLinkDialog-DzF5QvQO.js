import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, U as createVNode, Zt as toDisplayString, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as AppDialogPanel_default } from "./AppDialogPanel-CAdgkyC8.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { r as platformPlansLink } from "./openPlatformPlans-Cd9Fgzb8.js";
// src/platform/billing/components/PlatformPlansLinkDialog.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "m-0 text-sm text-muted-foreground" };
// src/platform/billing/components/PlatformPlansLinkDialog.vue
var PlatformPlansLinkDialog_default = /* @__PURE__ */ defineComponent({
	__name: "PlatformPlansLinkDialog",
	props: {
		title: {},
		body: {},
		linkLabel: {},
		onClose: { type: Function }
	},
	setup(__props) {
		const link = platformPlansLink();
		function follow() {
			link.onFollow();
			__props.onClose();
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(AppDialogPanel_default, {
				size: "compact",
				class: "w-90 max-w-full",
				"data-testid": "platform-plans-link-dialog",
				onClose: __props.onClose
			}, {
				title: withCtx(() => [createTextVNode(toDisplayString(__props.title), 1)]),
				footer: withCtx(() => [createVNode(unref(Button_default), {
					as: "a",
					variant: "inverted",
					size: "lg",
					href: unref(link).href,
					target: "_blank",
					rel: "noopener noreferrer",
					onClick: follow
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.linkLabel) + " ", 1), _cache[0] || (_cache[0] = createBaseVNode("i", {
						class: "icon-[lucide--arrow-up-right]",
						"aria-hidden": "true"
					}, null, -1))]),
					_: 1
				}, 8, ["href"])]),
				default: withCtx(() => [createBaseVNode("p", _hoisted_1, toDisplayString(__props.body), 1)]),
				_: 1
			}, 8, ["onClose"]);
		};
	}
});
export { PlatformPlansLinkDialog_default as default };
