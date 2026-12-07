import "./rolldown-runtime-BRpiWFbD.js";
import { G as defineComponent, Jt as normalizeClass, Kt as unref, R as createElementBlock, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as cn } from "./src-BVoFnOlM.js";
// packages/design-system/src/components/skeleton/Skeleton.vue
var Skeleton_default = /* @__PURE__ */ defineComponent({
	__name: "Skeleton",
	props: { class: { type: [
		Boolean,
		null,
		String,
		Object,
		Array
	] } },
	setup(__props) {
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				"data-slot": "skeleton",
				class: normalizeClass(unref(cn)("animate-pulse rounded-md bg-secondary", __props.class))
			}, null, 2);
		};
	}
});
export { Skeleton_default as t };
