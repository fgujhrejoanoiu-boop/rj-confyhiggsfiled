import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, I as createBlock, Kt as unref, U as createVNode, pt as renderSlot, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { On as DialogClose_default$1 } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
// packages/design-system/src/components/dialog/DialogClose.vue
var DialogClose_default = /* @__PURE__ */ defineComponent({
	__name: "DialogClose",
	setup(__props) {
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(DialogClose_default$1), { "as-child": "" }, {
				default: withCtx(() => [renderSlot(_ctx.$slots, "default", {}, () => [createVNode(unref(Button_default), {
					size: "icon",
					variant: "muted-textonly"
				}, {
					default: withCtx(() => [..._cache[0] || (_cache[0] = [createBaseVNode("i", { class: "icon-[lucide--x]" }, null, -1)])]),
					_: 1
				})])]),
				_: 3
			});
		};
	}
});
export { DialogClose_default as t };
