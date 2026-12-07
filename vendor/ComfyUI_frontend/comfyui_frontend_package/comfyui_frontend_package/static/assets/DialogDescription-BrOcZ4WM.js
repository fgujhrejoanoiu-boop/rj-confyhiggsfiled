import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, G as defineComponent, I as createBlock, Kt as unref, P as computed, et as mergeProps, pt as renderSlot, ut as openBlock, z as createPropsRestProxy } from "./vendor-vue-core-xxWoVcO6.js";
import { Hr as createSharedComposable, Tn as DialogDescription_default$1 } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { t as useBillingUI } from "./useBillingUI-DOMMxmUz.js";
import { t as useWorkspaceUI } from "./useWorkspaceUI-B-VdZd68.js";
// src/platform/account/composables/useAccountUI.ts
function useAccountUIInternal() {
	const workspace = useWorkspaceUI();
	const billing = useBillingUI();
	return {
		...workspace,
		...billing,
		permissions: computed(() => ({
			...workspace.permissions.value,
			...billing.permissions.value
		}))
	};
}
var useAccountUI = createSharedComposable(useAccountUIInternal);
// packages/design-system/src/components/dialog/DialogDescription.vue
var DialogDescription_default = /* @__PURE__ */ defineComponent({
	__name: "DialogDescription",
	props: {
		asChild: { type: Boolean },
		as: {},
		class: {
			type: [
				Boolean,
				null,
				String,
				Object,
				Array
			],
			default: ""
		}
	},
	setup(__props) {
		const delegated = createPropsRestProxy(__props, ["class"]);
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(DialogDescription_default$1), mergeProps(delegated, { class: unref(cn)("text-sm text-muted-foreground", __props.class) }), {
				default: withCtx(() => [renderSlot(_ctx.$slots, "default")]),
				_: 3
			}, 16, ["class"]);
		};
	}
});
export { useAccountUI as n, DialogDescription_default as t };
