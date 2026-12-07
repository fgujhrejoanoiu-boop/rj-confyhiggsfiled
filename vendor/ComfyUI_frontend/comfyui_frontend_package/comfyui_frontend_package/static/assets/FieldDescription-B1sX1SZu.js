import "./rolldown-runtime-BRpiWFbD.js";
import { G as defineComponent, Jt as normalizeClass, Kt as unref, R as createElementBlock, pt as renderSlot, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as cn } from "./src-BVoFnOlM.js";
// packages/design-system/src/components/field/FieldDescription.vue
var FieldDescription_default = /* @__PURE__ */ defineComponent({
	__name: "FieldDescription",
	props: { class: { type: [
		Boolean,
		null,
		String,
		Object,
		Array
	] } },
	setup(__props) {
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("p", {
				"data-slot": "field-description",
				class: normalizeClass(unref(cn)("text-sm/normal font-normal text-muted-foreground [[data-slot=field]:has([data-orientation=horizontal])_&]:text-balance", "last:mt-0 nth-last-2:-mt-1 [[data-variant=legend]+&]:-mt-1.5", "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-foreground", __props.class))
			}, [renderSlot(_ctx.$slots, "default")], 2);
		};
	}
});
export { FieldDescription_default as t };
