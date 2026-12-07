import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, G as defineComponent, I as createBlock, Jt as normalizeClass, Kt as unref, Lt as ref, O as Fragment, R as createElementBlock, U as createVNode, et as mergeProps, ft as renderList, ut as openBlock, z as createPropsRestProxy } from "./vendor-vue-core-xxWoVcO6.js";
import { Bt as SliderThumb_default, Fn as useForwardPropsEmits, Ht as SliderRoot_default, Vt as SliderRange_default } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as cn } from "./src-BVoFnOlM.js";
// packages/design-system/src/components/slider/Slider.vue
var Slider_default = /* @__PURE__ */ defineComponent({
	__name: "Slider",
	props: {
		defaultValue: {},
		modelValue: {},
		disabled: { type: Boolean },
		orientation: {},
		dir: {},
		inverted: { type: Boolean },
		min: {},
		max: {},
		step: {},
		minStepsBetweenThumbs: {},
		thumbAlignment: {},
		asChild: { type: Boolean },
		as: {},
		name: {},
		required: { type: Boolean },
		ariaLabel: {},
		class: { type: [
			Boolean,
			null,
			String,
			Object,
			Array
		] },
		rangeClass: { type: [
			Boolean,
			null,
			String,
			Object,
			Array
		] },
		thumbClass: { type: [
			Boolean,
			null,
			String,
			Object,
			Array
		] }
	},
	emits: ["update:modelValue", "valueCommit"],
	setup(__props, { emit: __emit }) {
		const delegatedProps = createPropsRestProxy(__props, [
			"class",
			"rangeClass",
			"thumbClass",
			"ariaLabel"
		]);
		const pressed = ref(false);
		const forwarded = useForwardPropsEmits(delegatedProps, __emit);
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(SliderRoot_default), mergeProps({
				"data-slot": "slider",
				class: unref(cn)("relative flex w-full cursor-pointer touch-none items-center rounded-full bg-muted-foreground/20 select-none data-disabled:opacity-50", "before:absolute before:-inset-2", "data-[orientation=horizontal]:h-0.5", "data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=vertical]:w-0.5 data-[orientation=vertical]:flex-col", __props.class)
			}, unref(forwarded), {
				onSlideStart: _cache[0] || (_cache[0] = ($event) => pressed.value = true),
				onSlideMove: _cache[1] || (_cache[1] = ($event) => pressed.value = true),
				onSlideEnd: _cache[2] || (_cache[2] = ($event) => pressed.value = false)
			}), {
				default: withCtx(({ modelValue }) => [createVNode(unref(SliderRange_default), {
					"data-slot": "slider-range",
					class: normalizeClass(unref(cn)("absolute bg-foreground data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full", __props.rangeClass))
				}, null, 8, ["class"]), (openBlock(true), createElementBlock(Fragment, null, renderList(modelValue, (_, key) => {
					return openBlock(), createBlock(unref(SliderThumb_default), {
						key,
						"data-slot": "slider-thumb",
						"aria-label": modelValue?.length === 1 ? __props.ariaLabel : void 0,
						class: normalizeClass(unref(cn)("block size-3.5 shrink-0 rounded-full bg-foreground shadow-sm ring-foreground transition-[color,box-shadow]", "cursor-grab", "before:absolute before:-inset-1 before:block before:rounded-full before:bg-transparent", "hover:ring-2 focus-visible:ring-2 focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-50", { "cursor-grabbing": pressed.value }, __props.thumbClass))
					}, null, 8, ["aria-label", "class"]);
				}), 128))]),
				_: 1
			}, 16, ["class"]);
		};
	}
});
export { Slider_default as t };
