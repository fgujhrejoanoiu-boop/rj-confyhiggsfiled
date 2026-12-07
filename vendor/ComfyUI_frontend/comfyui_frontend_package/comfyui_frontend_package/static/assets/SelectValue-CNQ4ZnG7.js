import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, G as defineComponent, I as createBlock, Kt as unref, Yt as normalizeProps, pt as renderSlot, q as guardReactiveProps, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { I as SelectValue_default$1 } from "./vendor-reka-ui-CdjMsLQH.js";
// packages/design-system/src/components/select/SelectValue.vue
var SelectValue_default = /* @__PURE__ */ defineComponent({
	__name: "SelectValue",
	props: {
		placeholder: {},
		asChild: { type: Boolean },
		as: {}
	},
	setup(__props) {
		const props = __props;
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(SelectValue_default$1), normalizeProps(guardReactiveProps(props)), {
				default: withCtx(() => [renderSlot(_ctx.$slots, "default")]),
				_: 3
			}, 16);
		};
	}
});
export { SelectValue_default as t };
