import "./rolldown-runtime-BRpiWFbD.js";
import { G as defineComponent, Jt as normalizeClass, Kt as unref, L as createCommentVNode, R as createElementBlock, pt as renderSlot, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { r as buttonVariants } from "./Button-CoT2AfEN.js";
import { t as cn } from "./src-BVoFnOlM.js";
// packages/account-ui/src/billing/checkout/CheckoutButton.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = [
	"type",
	"disabled",
	"aria-busy",
	"data-variant"
];
var _hoisted_2 = {
	key: 0,
	class: "icon-[lucide--loader-circle] animate-spin motion-reduce:animate-none",
	"aria-hidden": "true"
};
var _hoisted_3 = {
	key: 1,
	class: "sr-only"
};
// packages/account-ui/src/billing/checkout/CheckoutButton.vue
var CheckoutButton_default = /* @__PURE__ */ defineComponent({
	__name: "CheckoutButton",
	props: {
		type: { default: "button" },
		variant: {},
		size: {},
		class: {
			type: [
				Boolean,
				null,
				String,
				Object,
				Array
			],
			default: ""
		},
		loading: {
			type: Boolean,
			default: false
		},
		disabled: {
			type: Boolean,
			default: false
		}
	},
	setup(__props) {
		/**
		* The cloud app's Button, as a native button: same variant classes, same
		* loading treatment (spinner with the label kept for screen readers).
		*/
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("button", {
				type: __props.type,
				disabled: __props.disabled || __props.loading,
				"aria-busy": __props.loading || void 0,
				"data-variant": __props.variant,
				class: normalizeClass(unref(cn)(unref(buttonVariants)({
					variant: __props.variant,
					size: __props.size
				}), __props.class))
			}, [__props.loading ? (openBlock(), createElementBlock("i", _hoisted_2)) : createCommentVNode("", true), __props.loading ? (openBlock(), createElementBlock("span", _hoisted_3, [renderSlot(_ctx.$slots, "default")])) : renderSlot(_ctx.$slots, "default", {}, void 0, void 0, 2)], 10, _hoisted_1);
		};
	}
});
export { CheckoutButton_default as t };
