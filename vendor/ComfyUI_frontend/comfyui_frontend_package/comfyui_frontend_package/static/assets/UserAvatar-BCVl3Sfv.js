import "./rolldown-runtime-BRpiWFbD.js";
import { F as createBaseVNode, G as defineComponent, Jt as normalizeClass, Kt as unref, Lt as ref, P as computed, R as createElementBlock, St as watch, pt as renderSlot, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as cn } from "./src-BVoFnOlM.js";
// packages/design-system/src/components/common/UserAvatar.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = [
	"src",
	"alt",
	"aria-label"
];
var _hoisted_2 = ["aria-label"];
// packages/design-system/src/components/common/UserAvatar.vue
var UserAvatar_default = /* @__PURE__ */ defineComponent({
	__name: "UserAvatar",
	props: {
		photoUrl: {},
		label: {},
		iconClass: { default: "size-4" },
		size: { default: "normal" }
	},
	setup(__props) {
		const imageError = ref(false);
		const handleImageError = () => {
			imageError.value = true;
		};
		const hasAvatar = computed(() => __props.photoUrl && !imageError.value);
		watch(() => __props.photoUrl, () => {
			imageError.value = false;
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("span", { class: normalizeClass(unref(cn)("inline-flex aspect-square items-center justify-center overflow-hidden rounded-full bg-muted", __props.size === "large" ? "size-12" : "size-8")) }, [hasAvatar.value ? (openBlock(), createElementBlock("img", {
				key: 0,
				src: __props.photoUrl ?? void 0,
				alt: __props.label,
				"aria-label": __props.label,
				class: "size-full object-cover",
				onError: handleImageError
			}, null, 40, _hoisted_1)) : renderSlot(_ctx.$slots, "default", {}, () => [createBaseVNode("i", {
				"data-testid": "avatar-icon",
				"aria-label": __props.label,
				class: normalizeClass(unref(cn)("icon-[lucide--user]", __props.iconClass))
			}, null, 10, _hoisted_2)], void 0, 1)], 2);
		};
	}
});
export { UserAvatar_default as t };
