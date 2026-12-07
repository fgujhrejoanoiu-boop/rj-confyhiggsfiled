import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, U as createVNode, Zt as toDisplayString, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as AppDialogPanel_default } from "./AppDialogPanel-CAdgkyC8.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
// src/platform/billing/components/SubscriptionInactiveMemberDialog.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "m-0 text-sm text-muted-foreground" };
// src/platform/billing/components/SubscriptionInactiveMemberDialog.vue
var SubscriptionInactiveMemberDialog_default = /* @__PURE__ */ defineComponent({
	__name: "SubscriptionInactiveMemberDialog",
	props: { onClose: { type: Function } },
	setup(__props) {
		return (_ctx, _cache) => {
			return openBlock(), createBlock(AppDialogPanel_default, {
				size: "compact",
				class: "w-90 max-w-full",
				"data-testid": "member-resubscribe-message",
				onClose: __props.onClose
			}, {
				title: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("subscription.inactive.memberTitle")), 1)]),
				footer: withCtx(() => [createVNode(unref(Button_default), {
					variant: "secondary",
					size: "lg",
					onClick: __props.onClose
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("subscription.inactive.memberCta")), 1)]),
					_: 1
				}, 8, ["onClick"])]),
				default: withCtx(() => [createBaseVNode("p", _hoisted_1, toDisplayString(_ctx.$t("subscription.inactive.memberDescription")), 1)]),
				_: 1
			}, 8, ["onClose"]);
		};
	}
});
export { SubscriptionInactiveMemberDialog_default as default };
