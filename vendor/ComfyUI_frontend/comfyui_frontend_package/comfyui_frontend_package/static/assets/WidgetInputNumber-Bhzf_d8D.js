import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, E as withModifiers, Et as withCtx, F as createBaseVNode, G as defineComponent, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, P as computed, R as createElementBlock, U as createVNode, Wt as toValue, Xt as normalizeStyle, et as mergeProps, ht as resolveDynamicComponent, pt as renderSlot, ut as openBlock, vt as useId, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { a as widgetLabel, c as widgetName, f as widgetType, n as useWidgetBorderStyle, r as widgetControl, u as widgetOptions, v as useWidgetHeight } from "./widgetEntity-DqL2Den1.js";
import { Bt as SliderThumb_default, Ht as SliderRoot_default } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { n as NumberField_default, t as NumberFieldInput_default } from "./NumberFieldInput-B4vEoTqM.js";
import { t as WidgetInputBaseClass } from "./layout-CU3tQTqW.js";
import { n as WidgetLayoutFieldLabel_default, t as WidgetLayoutField_default } from "./WidgetLayoutField-CfkGfJjO.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as ScrubableNumberInput_default } from "./ScrubableNumberInput-DUmd0W9t.js";
import { yn as evaluateInput } from "./litegraph-CwPlehmj.js";
import { a as filterWidgetProps, i as STANDARD_EXCLUDED_PROPS, n as INPUT_EXCLUDED_PROPS } from "./widgetPropFilter-DqlyulLU.js";
import { t as Slider_default } from "./Slider-cjg41W39.js";
import { t as WidgetWithControl_default } from "./WidgetWithControl-D2oalM6_.js";
// packages/design-system/src/components/slider/gradients.ts
function stopsToGradient(stops) {
	if (!stops.length) return "transparent";
	return `linear-gradient(to right, ${stops.map(({ offset, color: [r, g, b] }) => `rgb(${r},${g},${b}) ${offset * 100}%`).join(", ")})`;
}
function interpolateStops(stops, t) {
	if (!stops.length) return "transparent";
	const clamped = Math.max(0, Math.min(1, t));
	if (clamped <= stops[0].offset) {
		const [r, g, b] = stops[0].color;
		return `rgb(${r},${g},${b})`;
	}
	for (let i = 0; i < stops.length - 1; i++) {
		const { offset: o1, color: [r1, g1, b1] } = stops[i];
		const { offset: o2, color: [r2, g2, b2] } = stops[i + 1];
		if (clamped >= o1 && clamped <= o2) {
			const f = o2 === o1 ? 0 : (clamped - o1) / (o2 - o1);
			return `rgb(${Math.round(r1 + (r2 - r1) * f)},${Math.round(g1 + (g2 - g1) * f)},${Math.round(b1 + (b2 - b1) * f)})`;
		}
	}
	const [r, g, b] = stops[stops.length - 1].color;
	return `rgb(${r},${g},${b})`;
}
// packages/design-system/src/components/slider/GradientSlider.vue
var GradientSlider_default = /* @__PURE__ */ defineComponent({
	__name: "GradientSlider",
	props: /*@__PURE__*/ mergeModels({
		stops: {},
		min: { default: 0 },
		max: { default: 100 },
		step: { default: 1 },
		disabled: {
			type: Boolean,
			default: false
		},
		ariaLabel: {}
	}, {
		"modelValue": { required: true },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const modelValue = useModel(__props, "modelValue");
		const sliderValue = computed({
			get: () => [modelValue.value],
			set: (v) => {
				if (v.length) modelValue.value = v[0];
			}
		});
		const gradient = computed(() => stopsToGradient(__props.stops));
		const thumbColor = computed(() => {
			const t = __props.max === __props.min ? 0 : (modelValue.value - __props.min) / (__props.max - __props.min);
			return interpolateStops(__props.stops, t);
		});
		const pressed = ref(false);
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(SliderRoot_default), {
				modelValue: sliderValue.value,
				"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => sliderValue.value = $event),
				min: __props.min,
				max: __props.max,
				step: __props.step,
				disabled: __props.disabled,
				class: normalizeClass(unref(cn)("relative flex h-2.5 w-full cursor-pointer touch-none items-center rounded-full select-none", "before:absolute before:-inset-2 before:block before:bg-transparent", "data-disabled:opacity-50")),
				style: normalizeStyle({
					"--reka-slider-thumb-transform": "translate(-50%, -50%)",
					background: gradient.value
				}),
				onSlideStart: _cache[1] || (_cache[1] = ($event) => pressed.value = true),
				onSlideMove: _cache[2] || (_cache[2] = ($event) => pressed.value = true),
				onSlideEnd: _cache[3] || (_cache[3] = ($event) => pressed.value = false)
			}, {
				default: withCtx(() => [createVNode(unref(SliderThumb_default), {
					class: normalizeClass(unref(cn)("top-1/2 block size-4 shrink-0 cursor-grab rounded-full shadow-md ring-1 ring-black/25", "transition-[color,box-shadow,background-color]", "before:absolute before:-inset-1.5 before:block before:rounded-full before:bg-transparent", "hover:ring-2 hover:ring-black/40 focus-visible:ring-2 focus-visible:ring-black/40 focus-visible:outline-hidden", "disabled:pointer-events-none disabled:opacity-50", { "cursor-grabbing": pressed.value })),
					style: normalizeStyle({ backgroundColor: thumbColor.value }),
					"aria-label": __props.ariaLabel
				}, null, 8, [
					"class",
					"style",
					"aria-label"
				])]),
				_: 1
			}, 8, [
				"modelValue",
				"min",
				"max",
				"step",
				"disabled",
				"class",
				"style"
			]);
		};
	}
});
// src/renderer/extensions/vueNodes/widgets/composables/useNumberStepCalculation.ts
function useNumberStepCalculation(optionsArg, precisionArg, returnUndefinedForDefault = false) {
	return computed(() => {
		const options = toValue(optionsArg);
		const precision = toValue(precisionArg);
		if (options?.step2 !== void 0) return options.step2;
		const step = options?.step;
		if (step !== void 0 && step > 10) return step / 10;
		if (precision === void 0) return returnUndefinedForDefault ? void 0 : 0;
		if (precision === 0) return 1;
		const calculatedStep = 1 / Math.pow(10, precision);
		return returnUndefinedForDefault ? calculatedStep : Number(calculatedStep.toFixed(precision));
	});
}
// src/renderer/extensions/vueNodes/widgets/components/WidgetInputNumberGradientSlider.vue
var WidgetInputNumberGradientSlider_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetInputNumberGradientSlider",
	props: /*@__PURE__*/ mergeModels({
		widgetId: {},
		displayLabel: {}
	}, {
		"modelValue": { default: 0 },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const DEFAULT_GRADIENT_STOPS = [{
			offset: 0,
			color: [
				0,
				0,
				0
			]
		}, {
			offset: 1,
			color: [
				255,
				255,
				255
			]
		}];
		const options = computed(() => widgetOptions(__props.widgetId));
		const modelValue = useModel(__props, "modelValue");
		const inputId = useId();
		const gradientStops = computed(() => {
			const stops = options.value.gradient_stops;
			if (stops && stops.length >= 2) return stops;
			return DEFAULT_GRADIENT_STOPS;
		});
		const precision = computed(() => {
			const p = options.value.precision;
			return typeof p === "number" && p >= 0 ? p : void 0;
		});
		const step = useNumberStepCalculation(options, precision, true);
		return (_ctx, _cache) => {
			return openBlock(), createBlock(WidgetLayoutField_default, {
				"widget-id": __props.widgetId,
				"display-label": __props.displayLabel,
				"input-id": unref(inputId),
				"fill-width": ""
			}, {
				between: withCtx(() => [renderSlot(_ctx.$slots, "between")]),
				default: withCtx(() => [createBaseVNode("div", { class: normalizeClass(unref(cn)(unref(WidgetInputBaseClass), "flex items-center gap-2 pr-2 pl-3 not-disabled:bg-transparent", unref(useWidgetHeight)())) }, [createVNode(unref(GradientSlider_default), {
					modelValue: modelValue.value,
					"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => modelValue.value = $event),
					stops: gradientStops.value,
					min: options.value.min ?? 0,
					max: options.value.max ?? 100,
					step: unref(step),
					disabled: options.value.disabled,
					"aria-label": unref(widgetName)(__props.widgetId),
					class: "min-w-0 flex-1"
				}, null, 8, [
					"modelValue",
					"stops",
					"min",
					"max",
					"step",
					"disabled",
					"aria-label"
				]), createVNode(unref(NumberField_default), {
					modelValue: modelValue.value,
					"onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => modelValue.value = $event),
					step: unref(step),
					min: options.value.min,
					max: options.value.max,
					disabled: options.value.disabled,
					"format-options": {
						minimumFractionDigits: precision.value,
						maximumFractionDigits: precision.value
					},
					class: "h-auto w-auto shrink-0 bg-transparent focus-within:ring-0 hover:bg-transparent"
				}, {
					default: withCtx(() => [createVNode(unref(NumberFieldInput_default), {
						id: unref(inputId),
						"aria-label": unref(widgetName)(__props.widgetId),
						class: "field-sizing-content w-auto max-w-16 flex-none text-right text-xs"
					}, null, 8, ["id", "aria-label"])]),
					_: 1
				}, 8, [
					"modelValue",
					"step",
					"min",
					"max",
					"disabled",
					"format-options"
				])], 2)]),
				_: 3
			}, 8, [
				"widget-id",
				"display-label",
				"input-id"
			]);
		};
	}
});
// src/renderer/extensions/vueNodes/widgets/components/WidgetInputNumberInput.vue
var WidgetInputNumberInput_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetInputNumberInput",
	props: /*@__PURE__*/ mergeModels({
		widgetId: {},
		displayLabel: {},
		rootClass: {}
	}, {
		"modelValue": { default: 0 },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const { locale } = useI18n();
		const inputId = useId();
		const options = computed(() => widgetOptions(__props.widgetId));
		const borderStyle = useWidgetBorderStyle(() => __props.widgetId);
		function formatNumber(value, options) {
			return new Intl.NumberFormat(locale.value, options).format(value);
		}
		const modelValue = useModel(__props, "modelValue");
		const displayValue = computed(() => {
			const value = modelValue.value;
			if (value === "" || !isFinite(value)) return `${value}`;
			const options = { useGrouping: useGrouping.value };
			if (precision.value !== void 0) {
				options.minimumFractionDigits = precision.value;
				options.maximumFractionDigits = precision.value;
			}
			return formatNumber(value, options);
		});
		const displayGroupSeparator = computed(() => new Intl.NumberFormat(locale.value).formatToParts(1111111).find(({ type }) => type === "group")?.value);
		function parseValue(raw) {
			const separator = displayGroupSeparator.value;
			const ungrouped = useGrouping.value && separator ? raw.replaceAll(separator, "") : raw;
			if (ungrouped.trim() === "" && raw.trim() !== "") return void 0;
			return evaluateInput(ungrouped, [locale.value, ...navigator.languages]);
		}
		const filteredProps = computed(() => {
			return filterWidgetProps(options.value, INPUT_EXCLUDED_PROPS);
		});
		const disabled = computed(() => options.value.disabled ?? false);
		const precision = computed(() => {
			const p = options.value.precision;
			return typeof p === "number" && p >= 0 ? p : void 0;
		});
		const step = useNumberStepCalculation(options, precision);
		const useGrouping = computed(() => {
			return options.value.useGrouping === true;
		});
		const sliderClip = computed(() => {
			const { max, min, step } = filteredProps.value;
			if (min === void 0 || max === void 0 || step === void 0 || (max - min) / step >= 100) return void 0;
			const ratio = (modelValue.value - min) / (max - min);
			return `inset(0 ${100 - Math.round(ratio * 100)}% 0 0)`;
		});
		const inputAttrs = computed(() => ({
			id: inputId,
			"aria-label": widgetLabel(__props.widgetId) || widgetName(__props.widgetId),
			"aria-valuenow": modelValue.value,
			"aria-valuemin": filteredProps.value.min,
			"aria-valuemax": filteredProps.value.max,
			role: "spinbutton",
			tabindex: 0
		}));
		return (_ctx, _cache) => {
			return openBlock(), createBlock(ScrubableNumberInput_default, {
				modelValue: modelValue.value,
				"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => modelValue.value = $event),
				"data-testid": "widget-number-row",
				min: filteredProps.value.min,
				max: filteredProps.value.max,
				step: unref(step),
				"display-value": displayValue.value,
				disabled: disabled.value,
				"parse-value": parseValue,
				"input-attrs": inputAttrs.value,
				class: normalizeClass(unref(cn)("cursor-ew-resize touch-pan-y", unref(borderStyle), __props.rootClass)),
				onPointerdown: _cache[1] || (_cache[1] = withModifiers(() => {}, ["stop"])),
				onPointermove: _cache[2] || (_cache[2] = withModifiers(() => {}, ["stop"])),
				onPointerup: _cache[3] || (_cache[3] = withModifiers(() => {}, ["stop"]))
			}, {
				label: withCtx(() => [createVNode(WidgetLayoutFieldLabel_default, {
					"widget-id": __props.widgetId,
					"display-label": __props.displayLabel,
					"input-id": unref(inputId),
					class: "pl-2",
					"data-leading": ""
				}, null, 8, [
					"widget-id",
					"display-label",
					"input-id"
				])]),
				between: withCtx(() => [renderSlot(_ctx.$slots, "between")]),
				background: withCtx(() => [sliderClip.value !== void 0 ? (openBlock(), createElementBlock("div", {
					key: 0,
					class: "pointer-events-none absolute inset-0 -z-10 rounded-md bg-foreground/10",
					style: normalizeStyle({ clipPath: sliderClip.value })
				}, null, 4)) : createCommentVNode("", true)]),
				default: withCtx(() => [renderSlot(_ctx.$slots, "default")]),
				_: 3
			}, 8, [
				"modelValue",
				"min",
				"max",
				"step",
				"display-value",
				"disabled",
				"input-attrs",
				"class"
			]);
		};
	}
});
// src/renderer/extensions/vueNodes/widgets/components/WidgetInputNumberSlider.vue
var WidgetInputNumberSlider_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetInputNumberSlider",
	props: /*@__PURE__*/ mergeModels({
		widgetId: {},
		displayLabel: {}
	}, {
		"modelValue": { default: 0 },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const options = computed(() => widgetOptions(__props.widgetId));
		const modelValue = useModel(__props, "modelValue");
		const inputId = useId();
		const updateLocalValue = (newValue) => {
			if (newValue?.length) modelValue.value = newValue[0];
		};
		const filteredProps = computed(() => filterWidgetProps(options.value, STANDARD_EXCLUDED_PROPS));
		const precision = computed(() => {
			const p = options.value.precision;
			return typeof p === "number" && p >= 0 ? p : void 0;
		});
		const step = useNumberStepCalculation(options, precision, true);
		return (_ctx, _cache) => {
			return openBlock(), createBlock(WidgetLayoutField_default, {
				"widget-id": __props.widgetId,
				"display-label": __props.displayLabel,
				"input-id": unref(inputId),
				"fill-width": ""
			}, {
				between: withCtx(() => [renderSlot(_ctx.$slots, "between")]),
				default: withCtx(() => [createBaseVNode("div", { class: normalizeClass(unref(cn)(unref(WidgetInputBaseClass), "flex items-center gap-2 pr-2 pl-3 not-disabled:bg-transparent not-disabled:hover:bg-muted", unref(useWidgetHeight)())) }, [createVNode(unref(Slider_default), mergeProps({ "model-value": [modelValue.value] }, filteredProps.value, {
					class: "grow text-xs",
					step: unref(step),
					"aria-label": unref(widgetName)(__props.widgetId),
					"onUpdate:modelValue": updateLocalValue
				}), null, 16, [
					"model-value",
					"step",
					"aria-label"
				]), createVNode(unref(NumberField_default), {
					modelValue: modelValue.value,
					"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => modelValue.value = $event),
					step: unref(step),
					min: options.value.min,
					max: options.value.max,
					disabled: options.value.disabled,
					"format-options": {
						minimumFractionDigits: precision.value,
						maximumFractionDigits: precision.value
					},
					class: "h-auto w-auto shrink-0 bg-transparent focus-within:ring-0 hover:bg-transparent"
				}, {
					default: withCtx(() => [createVNode(unref(NumberFieldInput_default), {
						id: unref(inputId),
						"aria-label": unref(widgetName)(__props.widgetId),
						class: "field-sizing-content w-auto max-w-16 flex-none text-right text-xs"
					}, null, 8, ["id", "aria-label"])]),
					_: 1
				}, 8, [
					"modelValue",
					"step",
					"min",
					"max",
					"disabled",
					"format-options"
				])], 2)]),
				_: 3
			}, 8, [
				"widget-id",
				"display-label",
				"input-id"
			]);
		};
	}
});
// src/renderer/extensions/vueNodes/widgets/components/WidgetInputNumber.vue
var WidgetInputNumber_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetInputNumber",
	props: /*@__PURE__*/ mergeModels({
		widgetId: {},
		displayLabel: {}
	}, {
		"modelValue": { default: 0 },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const modelValue = useModel(__props, "modelValue");
		const widgetComponent = computed(() => {
			switch (widgetType(__props.widgetId)) {
				case "gradientslider": return WidgetInputNumberGradientSlider_default;
				case "slider": return WidgetInputNumberSlider_default;
				default: return WidgetInputNumberInput_default;
			}
		});
		return (_ctx, _cache) => {
			return unref(widgetControl)(__props.widgetId) ? (openBlock(), createBlock(WidgetWithControl_default, {
				key: 0,
				modelValue: modelValue.value,
				"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => modelValue.value = $event),
				"widget-id": __props.widgetId,
				"display-label": __props.displayLabel,
				component: widgetComponent.value
			}, null, 8, [
				"modelValue",
				"widget-id",
				"display-label",
				"component"
			])) : (openBlock(), createBlock(resolveDynamicComponent(widgetComponent.value), mergeProps({
				key: 1,
				modelValue: modelValue.value,
				"onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => modelValue.value = $event),
				"widget-id": __props.widgetId,
				"display-label": __props.displayLabel
			}, _ctx.$attrs), null, 16, [
				"modelValue",
				"widget-id",
				"display-label"
			]));
		};
	}
});
export { WidgetInputNumber_default as default };
