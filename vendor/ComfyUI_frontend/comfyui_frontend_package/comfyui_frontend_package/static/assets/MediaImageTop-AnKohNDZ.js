import "./rolldown-runtime-BRpiWFbD.js";
import { F as createBaseVNode, G as defineComponent, Kt as unref, R as createElementBlock, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { ri as whenever } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as useImageQuiet } from "./useImageQuiet-5Kg5HIBR.js";
import { c as getAssetDisplayName } from "./metadata-BhFZHsYK.js";
// src/platform/assets/components/MediaImageTop.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "relative size-full overflow-hidden rounded-sm bg-muted" };
var _hoisted_2 = ["src", "alt"];
var _hoisted_3 = ["aria-label"];
// src/platform/assets/components/MediaImageTop.vue
var MediaImageTop_default = /* @__PURE__ */ defineComponent({
	__name: "MediaImageTop",
	props: { asset: {} },
	emits: ["image-loaded"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const { state, error, isReady } = useImageQuiet({
			src: __props.asset.src ?? "",
			alt: getAssetDisplayName(__props.asset)
		});
		whenever(() => isReady.value && state.value?.naturalWidth && state.value?.naturalHeight, () => emit("image-loaded", state.value.naturalWidth, state.value.naturalHeight));
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [!unref(error) ? (openBlock(), createElementBlock("img", {
				key: 0,
				src: __props.asset.src,
				alt: unref(getAssetDisplayName)(__props.asset),
				class: "size-full object-contain transition-transform duration-300 group-hover:scale-105 group-data-[selected=true]:scale-105",
				draggable: false
			}, null, 8, _hoisted_2)) : (openBlock(), createElementBlock("div", {
				key: 1,
				role: "img",
				"aria-label": _ctx.$t("g.imageFailedToLoad"),
				class: "flex size-full items-center justify-center bg-muted"
			}, [..._cache[0] || (_cache[0] = [createBaseVNode("i", { class: "icon-[lucide--image] size-7.5 text-muted-foreground" }, null, -1)])], 8, _hoisted_3))]);
		};
	}
});
export { MediaImageTop_default as default };
