import "./rolldown-runtime-BRpiWFbD.js";
import { G as defineComponent, Jt as normalizeClass, Kt as unref, R as createElementBlock, pt as renderSlot, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { i as cva } from "./Button-CoT2AfEN.js";
// packages/design-system/src/components/card/card.variants.ts
var cardVariants = cva({
	base: "border",
	variants: { surface: {
		background: "overflow-hidden rounded-2xl bg-background",
		secondary: "rounded-lg bg-secondary"
	} },
	defaultVariants: { surface: "background" }
});
// packages/design-system/src/components/card/Card.vue
var Card_default = /* @__PURE__ */ defineComponent({
	__name: "Card",
	props: {
		class: { type: [
			Boolean,
			null,
			String,
			Object,
			Array
		] },
		surface: {}
	},
	setup(__props) {
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", { class: normalizeClass(unref(cn)(unref(cardVariants)({ surface: __props.surface }), __props.class)) }, [renderSlot(_ctx.$slots, "default")], 2);
		};
	}
});
export { Card_default as t };
