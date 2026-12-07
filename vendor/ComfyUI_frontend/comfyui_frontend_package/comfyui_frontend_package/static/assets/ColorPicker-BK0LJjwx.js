import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, C as vModelText, Dt as withDirectives, Et as withCtx, F as createBaseVNode, Ft as reactive, G as defineComponent, H as createTextVNode, Ht as toRef, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, St as watch, T as withKeys, U as createVNode, Xt as normalizeStyle, Zt as toDisplayString, et as mergeProps, ft as renderList, pt as renderSlot, ut as openBlock, yt as useModel, z as createPropsRestProxy } from "./vendor-vue-core-xxWoVcO6.js";
import { Dt as PopoverTrigger_default, In as useForwardProps, Nt as PopoverRoot_default } from "./vendor-reka-ui-CdjMsLQH.js";
import { a as hsbToRgb, d as normalizeHex, h as rgbToHsv, i as hexToRgb, n as hexToHsva, o as hsvaToHex, p as rgbToHex } from "./colorUtil-D-D-whVk.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as PopoverContent_default } from "./PopoverContent-VZGp3LJg.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { i as Select_default, n as SelectItem_default, r as SelectContent_default, t as SelectTrigger_default } from "./SelectTrigger-EQ33Ls0B.js";
import { t as SelectValue_default } from "./SelectValue-CNQ4ZnG7.js";
import { t as clamp } from "./clamp-D6K3QEp8.js";
// packages/design-system/src/components/color-picker/ColorPickerSaturationValue.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$3 = ["aria-valuetext"];
// packages/design-system/src/components/color-picker/ColorPickerSaturationValue.vue
var ColorPickerSaturationValue_default = /* @__PURE__ */ defineComponent({
	__name: "ColorPickerSaturationValue",
	props: /*@__PURE__*/ mergeModels({ hue: {} }, {
		"saturation": { required: true },
		"saturationModifiers": {},
		"value": { required: true },
		"valueModifiers": {}
	}),
	emits: /*@__PURE__*/ mergeModels(["update"], ["update:saturation", "update:value"]),
	setup(__props, { emit: __emit }) {
		const saturation = useModel(__props, "saturation");
		const value = useModel(__props, "value");
		const emit = __emit;
		const containerRef = ref(null);
		const hueBackground = computed(() => `hsl(${__props.hue}, 100%, 50%)`);
		const handleStyle = computed(() => ({
			left: `${saturation.value}%`,
			top: `${100 - value.value}%`
		}));
		function updateFromPointer(e) {
			const el = containerRef.value;
			if (!el) return;
			const rect = el.getBoundingClientRect();
			const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
			const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
			const nextSaturation = Math.round(x * 100);
			const nextValue = Math.round((1 - y) * 100);
			saturation.value = nextSaturation;
			value.value = nextValue;
			emit("update", nextSaturation, nextValue);
		}
		function handlePointerDown(e) {
			e.currentTarget.setPointerCapture(e.pointerId);
			updateFromPointer(e);
		}
		function handlePointerMove(e) {
			if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
			updateFromPointer(e);
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				ref_key: "containerRef",
				ref: containerRef,
				role: "slider",
				"aria-valuetext": `${saturation.value}%, ${value.value}%`,
				class: "relative aspect-square w-full cursor-crosshair rounded-sm",
				style: normalizeStyle({
					backgroundColor: hueBackground.value,
					touchAction: "none"
				}),
				onPointerdown: handlePointerDown,
				onPointermove: handlePointerMove
			}, [
				_cache[0] || (_cache[0] = createBaseVNode("div", { class: "absolute inset-0 rounded-sm bg-linear-to-r from-white to-transparent" }, null, -1)),
				_cache[1] || (_cache[1] = createBaseVNode("div", { class: "absolute inset-0 rounded-sm bg-linear-to-b from-transparent to-black" }, null, -1)),
				createBaseVNode("div", {
					class: "pointer-events-none absolute size-3.5 -translate-1/2 rounded-full border-2 border-white shadow-[0_0_2px_rgba(0,0,0,0.6)]",
					style: normalizeStyle(handleStyle.value)
				}, null, 4)
			], 44, _hoisted_1$3);
		};
	}
});
// packages/design-system/src/components/color-picker/ColorPickerSlider.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$2 = ["aria-valuemax", "aria-valuenow"];
// packages/design-system/src/components/color-picker/ColorPickerSlider.vue
var ColorPickerSlider_default = /* @__PURE__ */ defineComponent({
	__name: "ColorPickerSlider",
	props: /*@__PURE__*/ mergeModels({
		type: {},
		hue: { default: 0 },
		saturation: { default: 100 },
		brightness: { default: 100 }
	}, {
		"modelValue": { required: true },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const modelValue = useModel(__props, "modelValue");
		const max = computed(() => __props.type === "hue" ? 360 : 100);
		const fraction = computed(() => modelValue.value / max.value);
		const trackBackground = computed(() => {
			if (__props.type === "hue") return "linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)";
			const rgb = hsbToRgb({
				h: __props.hue,
				s: __props.saturation,
				b: __props.brightness
			});
			return `linear-gradient(to right, transparent, ${rgbToHex(rgb)})`;
		});
		const containerStyle = computed(() => {
			if (__props.type === "alpha") return {
				backgroundImage: "repeating-conic-gradient(#808080 0% 25%, transparent 0% 50%)",
				backgroundSize: "8px 8px",
				touchAction: "none"
			};
			return {
				background: trackBackground.value,
				touchAction: "none"
			};
		});
		function updateFromPointer(e) {
			const rect = e.currentTarget.getBoundingClientRect();
			const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
			modelValue.value = Math.round(x * max.value);
		}
		function handlePointerDown(e) {
			e.currentTarget.setPointerCapture(e.pointerId);
			updateFromPointer(e);
		}
		function handlePointerMove(e) {
			if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
			updateFromPointer(e);
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				role: "slider",
				"aria-valuemin": 0,
				"aria-valuemax": max.value,
				"aria-valuenow": modelValue.value,
				class: "relative flex h-4 cursor-pointer items-center rounded-full p-px",
				style: normalizeStyle(containerStyle.value),
				onPointerdown: handlePointerDown,
				onPointermove: handlePointerMove
			}, [__props.type === "alpha" ? (openBlock(), createElementBlock("div", {
				key: 0,
				class: "absolute inset-0 rounded-full",
				style: normalizeStyle({ background: trackBackground.value })
			}, null, 4)) : createCommentVNode("", true), createBaseVNode("div", {
				class: "pointer-events-none absolute aspect-square h-full -translate-x-1/2 rounded-full border-2 border-white shadow-[0_0_2px_rgba(0,0,0,0.6)]",
				style: normalizeStyle({ left: `${fraction.value * 100}%` })
			}, null, 4)], 44, _hoisted_1$2);
		};
	}
});
// packages/design-system/src/components/color-picker/useColorPicker.ts
var rgbChannels = [
	{ key: "r" },
	{ key: "g" },
	{ key: "b" }
];
function useDraftField(source, apply) {
	const draft = ref(source());
	const isEditing = ref(false);
	watch(source, (value) => {
		if (!isEditing.value) draft.value = value;
	});
	return reactive({
		draft,
		beginEdit: () => {
			isEditing.value = true;
		},
		commit: () => apply(draft.value),
		reset: () => {
			isEditing.value = false;
			draft.value = source();
		}
	});
}
function useColorPicker(hsva, colorValue) {
	const rgb = computed(() => {
		if (colorValue?.value) {
			const hex = colorValue.value;
			return hexToRgb(hex.startsWith("#") ? hex : `#${hex}`);
		}
		return hsbToRgb({
			h: hsva.value.h,
			s: hsva.value.s,
			b: hsva.value.v
		});
	});
	const hexString = computed(() => rgbToHex(rgb.value).toLowerCase());
	return {
		hex: useDraftField(() => hexString.value, (draft) => {
			const normalized = normalizeHex(draft);
			if (!normalized) return;
			const next = hexToHsva(normalized);
			hsva.value = {
				...hsva.value,
				h: next.h,
				s: next.s,
				v: next.v
			};
		}),
		rgb: useDraftField(() => ({ ...rgb.value }), ({ r, g, b }) => {
			if (![
				r,
				g,
				b
			].every(Number.isFinite)) return;
			const hsv = rgbToHsv({
				r: clamp(Math.round(r), 0, 255),
				g: clamp(Math.round(g), 0, 255),
				b: clamp(Math.round(b), 0, 255)
			});
			hsva.value = {
				...hsva.value,
				h: hsv.h,
				s: hsv.s,
				v: hsv.v
			};
		}),
		alpha: useDraftField(() => hsva.value.a, (draft) => {
			if (!Number.isFinite(draft)) return;
			hsva.value = {
				...hsva.value,
				a: clamp(Math.round(draft), 0, 100)
			};
		})
	};
}
// packages/design-system/src/components/color-picker/ColorPickerPanel.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = { class: "flex w-[211px] flex-col gap-2 rounded-lg border border-border/50 bg-background p-2 shadow-md" };
var _hoisted_2$1 = { class: "flex items-center gap-1" };
var _hoisted_3$1 = { class: "flex h-6 min-w-0 flex-1 items-center gap-1 rounded-sm bg-secondary px-1 text-xs text-muted-foreground" };
var _hoisted_4 = ["aria-label"];
var _hoisted_5 = ["onUpdate:modelValue", "aria-label"];
var _hoisted_6 = {
	key: 2,
	class: "flex shrink-0 items-center border-l border-border/50 pl-1"
};
var _hoisted_7 = ["aria-label"];
// packages/design-system/src/components/color-picker/ColorPickerPanel.vue
var ColorPickerPanel_default = /* @__PURE__ */ defineComponent({
	__name: "ColorPickerPanel",
	props: /*@__PURE__*/ mergeModels({
		alpha: {
			type: Boolean,
			default: true
		},
		hexLabel: {},
		rgbaLabel: {},
		hueLabel: {},
		alphaLabel: {},
		redLabel: {},
		greenLabel: {},
		blueLabel: {},
		saturationBrightnessLabel: {},
		formatLabel: {},
		colorValue: {}
	}, {
		"hsva": { required: true },
		"hsvaModifiers": {},
		"displayMode": { required: true },
		"displayModeModifiers": {}
	}),
	emits: ["update:hsva", "update:displayMode"],
	setup(__props) {
		const hsva = useModel(__props, "hsva");
		const displayMode = useModel(__props, "displayMode");
		const channelLabels = computed(() => ({
			r: __props.redLabel,
			g: __props.greenLabel,
			b: __props.blueLabel
		}));
		function updateSaturationValue(saturation, value) {
			hsva.value = {
				...hsva.value,
				s: saturation,
				v: value
			};
		}
		const { hex, rgb, alpha: alphaField } = useColorPicker(hsva, toRef(() => __props.colorValue));
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$1, [
				createVNode(ColorPickerSaturationValue_default, {
					saturation: hsva.value.s,
					value: hsva.value.v,
					hue: hsva.value.h,
					"aria-label": __props.saturationBrightnessLabel,
					onUpdate: updateSaturationValue
				}, null, 8, [
					"saturation",
					"value",
					"hue",
					"aria-label"
				]),
				createVNode(ColorPickerSlider_default, {
					modelValue: hsva.value.h,
					"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => hsva.value.h = $event),
					type: "hue",
					"aria-label": __props.hueLabel
				}, null, 8, ["modelValue", "aria-label"]),
				__props.alpha ? (openBlock(), createBlock(ColorPickerSlider_default, {
					key: 0,
					modelValue: hsva.value.a,
					"onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => hsva.value.a = $event),
					type: "alpha",
					hue: hsva.value.h,
					saturation: hsva.value.s,
					brightness: hsva.value.v,
					"aria-label": __props.alphaLabel
				}, null, 8, [
					"modelValue",
					"hue",
					"saturation",
					"brightness",
					"aria-label"
				])) : createCommentVNode("", true),
				createBaseVNode("div", _hoisted_2$1, [createVNode(unref(Select_default), {
					modelValue: displayMode.value,
					"onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => displayMode.value = $event)
				}, {
					default: withCtx(() => [createVNode(unref(SelectTrigger_default), {
						"aria-label": __props.formatLabel,
						class: "h-6 w-[58px] shrink-0 gap-0.5 overflow-clip rounded-sm border-0 px-1.5 py-0 text-xs [&>span]:overflow-visible"
					}, {
						default: withCtx(() => [createVNode(unref(SelectValue_default))]),
						_: 1
					}, 8, ["aria-label"]), createVNode(unref(SelectContent_default), { class: "min-w-16 p-1" }, {
						default: withCtx(() => [createVNode(unref(SelectItem_default), {
							value: "hex",
							class: "py-1 text-xs"
						}, {
							default: withCtx(() => [createTextVNode(toDisplayString(__props.hexLabel), 1)]),
							_: 1
						}), createVNode(unref(SelectItem_default), {
							value: "rgba",
							class: "py-1 text-xs"
						}, {
							default: withCtx(() => [createTextVNode(toDisplayString(__props.rgbaLabel), 1)]),
							_: 1
						})]),
						_: 1
					})]),
					_: 1
				}, 8, ["modelValue"]), createBaseVNode("div", _hoisted_3$1, [displayMode.value === "hex" ? withDirectives((openBlock(), createElementBlock("input", {
					key: 0,
					"onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => unref(hex).draft = $event),
					type: "text",
					spellcheck: "false",
					"aria-label": __props.hexLabel,
					class: "min-w-0 flex-1 appearance-none border-none bg-transparent p-0 text-center outline-none",
					onFocus: _cache[4] || (_cache[4] = (...args) => unref(hex).beginEdit && unref(hex).beginEdit(...args)),
					onInput: _cache[5] || (_cache[5] = (...args) => unref(hex).commit && unref(hex).commit(...args)),
					onKeydown: _cache[6] || (_cache[6] = withKeys((...args) => unref(hex).commit && unref(hex).commit(...args), ["enter"])),
					onBlur: _cache[7] || (_cache[7] = (...args) => unref(hex).reset && unref(hex).reset(...args))
				}, null, 40, _hoisted_4)), [[vModelText, unref(hex).draft]]) : (openBlock(true), createElementBlock(Fragment, { key: 1 }, renderList(unref(rgbChannels), (channel) => {
					return withDirectives((openBlock(), createElementBlock("input", {
						key: channel.key,
						"onUpdate:modelValue": ($event) => unref(rgb).draft[channel.key] = $event,
						type: "number",
						min: 0,
						max: 255,
						"aria-label": channelLabels.value[channel.key],
						class: "min-w-0 flex-1 appearance-none border-none bg-transparent p-0 text-center outline-none [&::-webkit-inner-spin-button]:appearance-none",
						onFocus: _cache[8] || (_cache[8] = (...args) => unref(rgb).beginEdit && unref(rgb).beginEdit(...args)),
						onInput: _cache[9] || (_cache[9] = (...args) => unref(rgb).commit && unref(rgb).commit(...args)),
						onKeydown: _cache[10] || (_cache[10] = withKeys((...args) => unref(rgb).commit && unref(rgb).commit(...args), ["enter"])),
						onBlur: _cache[11] || (_cache[11] = (...args) => unref(rgb).reset && unref(rgb).reset(...args))
					}, null, 40, _hoisted_5)), [[
						vModelText,
						unref(rgb).draft[channel.key],
						void 0,
						{ number: true }
					]]);
				}), 128)), __props.alpha ? (openBlock(), createElementBlock("div", _hoisted_6, [withDirectives(createBaseVNode("input", {
					"onUpdate:modelValue": _cache[12] || (_cache[12] = ($event) => unref(alphaField).draft = $event),
					type: "number",
					min: 0,
					max: 100,
					"aria-label": __props.alphaLabel,
					class: "w-6 min-w-0 appearance-none border-none bg-transparent p-0 text-right outline-none [&::-webkit-inner-spin-button]:appearance-none",
					onFocus: _cache[13] || (_cache[13] = (...args) => unref(alphaField).beginEdit && unref(alphaField).beginEdit(...args)),
					onInput: _cache[14] || (_cache[14] = (...args) => unref(alphaField).commit && unref(alphaField).commit(...args)),
					onKeydown: _cache[15] || (_cache[15] = withKeys((...args) => unref(alphaField).commit && unref(alphaField).commit(...args), ["enter"])),
					onBlur: _cache[16] || (_cache[16] = (...args) => unref(alphaField).reset && unref(alphaField).reset(...args))
				}, null, 40, _hoisted_7), [[
					vModelText,
					unref(alphaField).draft,
					void 0,
					{ number: true }
				]]), _cache[17] || (_cache[17] = createBaseVNode("span", null, "%", -1))])) : createCommentVNode("", true)])])
			]);
		};
	}
});
// packages/design-system/src/components/color-picker/ColorPicker.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex flex-1 items-center justify-between pl-1 text-xs text-foreground" };
var _hoisted_2 = {
	key: 1,
	class: "flex gap-2"
};
var _hoisted_3 = { key: 2 };
// packages/design-system/src/components/color-picker/ColorPicker.vue
var ColorPicker_default = /* @__PURE__ */ defineComponent({
	__name: "ColorPicker",
	props: /*@__PURE__*/ mergeModels({
		hexLabel: {},
		rgbaLabel: {},
		hueLabel: {},
		alphaLabel: {},
		redLabel: {},
		greenLabel: {},
		blueLabel: {},
		saturationBrightnessLabel: {},
		formatLabel: {},
		triggerId: {},
		class: {},
		disabled: { type: Boolean },
		alpha: {
			type: Boolean,
			default: true
		},
		accessibleLabel: {},
		forceMount: { type: Boolean },
		memoDependencies: {},
		side: {},
		sideOffset: { default: 7 },
		sideFlip: { type: Boolean },
		align: { default: "start" },
		alignOffset: {},
		alignFlip: { type: Boolean },
		avoidCollisions: { type: Boolean },
		collisionBoundary: {},
		collisionPadding: {},
		arrowPadding: {},
		hideShiftedArrow: { type: Boolean },
		sticky: {},
		hideWhenDetached: { type: Boolean },
		positionStrategy: {},
		updatePositionStrategy: {},
		disableUpdateOnLayoutShift: { type: Boolean },
		prioritizePosition: { type: Boolean },
		reference: {},
		dir: {},
		asChild: { type: Boolean },
		as: {},
		disableOutsidePointerEvents: { type: Boolean }
	}, {
		"modelValue": { default: "#000000" },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const restProps = createPropsRestProxy(__props, [
			"alpha",
			"align",
			"sideOffset",
			"accessibleLabel",
			"triggerId",
			"class",
			"disabled",
			"hexLabel",
			"rgbaLabel",
			"hueLabel",
			"alphaLabel",
			"redLabel",
			"greenLabel",
			"blueLabel",
			"saturationBrightnessLabel",
			"formatLabel"
		]);
		const forwarded = useForwardProps(restProps);
		const modelValue = useModel(__props, "modelValue");
		function readHsva(hex) {
			const next = hexToHsva(hex || "#000000");
			if (!__props.alpha) next.a = 100;
			return next;
		}
		function withHexPrefix(hex) {
			return hex.startsWith("#") ? hex : `#${hex}`;
		}
		function applyAlpha(hex, alpha) {
			if (alpha >= 100) return hex;
			return `${hex}${Math.round(alpha / 100 * 255).toString(16).padStart(2, "0")}`;
		}
		const hsva = ref(readHsva(modelValue.value));
		const exactHex = ref(modelValue.value);
		const displayMode = ref("hex");
		let isReadingModel = false;
		let previousHsva = { ...hsva.value };
		watch(modelValue, (newVal) => {
			exactHex.value = newVal;
			if (newVal !== hsvaToHex(hsva.value)) {
				isReadingModel = true;
				try {
					hsva.value = readHsva(newVal);
				} finally {
					isReadingModel = false;
				}
			}
		});
		watch(hsva, (newHsva) => {
			const colorChanged = newHsva.h !== previousHsva.h || newHsva.s !== previousHsva.s || newHsva.v !== previousHsva.v;
			previousHsva = { ...newHsva };
			if (isReadingModel) return;
			const hex = applyAlpha(colorChanged ? hsvaToHex({
				...newHsva,
				a: 100
			}) : rgbToHex(baseRgb.value), newHsva.a);
			exactHex.value = hex;
			if (hex !== modelValue.value) modelValue.value = hex;
		}, {
			deep: true,
			flush: "sync"
		});
		const baseRgb = computed(() => hexToRgb(withHexPrefix(exactHex.value)));
		const previewColor = computed(() => applyAlpha(rgbToHex(baseRgb.value), hsva.value.a));
		const displayHex = computed(() => rgbToHex(baseRgb.value).toLowerCase());
		const isOpen = ref(false);
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(PopoverRoot_default), {
				open: isOpen.value,
				"onUpdate:open": _cache[2] || (_cache[2] = ($event) => isOpen.value = $event)
			}, {
				default: withCtx(() => [createVNode(unref(PopoverTrigger_default), { "as-child": "" }, {
					default: withCtx(() => [renderSlot(_ctx.$slots, "trigger", {}, () => [createVNode(unref(Button_default), {
						id: __props.triggerId,
						type: "button",
						disabled: __props.disabled,
						"aria-label": __props.accessibleLabel,
						class: normalizeClass(unref(cn)("w-full gap-0 overflow-clip border border-solid border-transparent p-0 pr-2 font-normal", isOpen.value && "border-border", __props.class))
					}, {
						default: withCtx(() => [createBaseVNode("div", {
							class: "m-2 size-4 shrink-0 rounded-sm",
							style: normalizeStyle({
								backgroundImage: `linear-gradient(${previewColor.value}, ${previewColor.value}), repeating-conic-gradient(#808080 0% 25%, transparent 0% 50%)`,
								backgroundSize: "auto, 4px 4px"
							})
						}, null, 4), createBaseVNode("div", _hoisted_1, [displayMode.value === "hex" ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [createTextVNode(toDisplayString(displayHex.value), 1)], 64)) : (openBlock(), createElementBlock("div", _hoisted_2, [
							createBaseVNode("span", null, toDisplayString(baseRgb.value.r), 1),
							createBaseVNode("span", null, toDisplayString(baseRgb.value.g), 1),
							createBaseVNode("span", null, toDisplayString(baseRgb.value.b), 1)
						])), __props.alpha ? (openBlock(), createElementBlock("span", _hoisted_3, toDisplayString(hsva.value.a) + "%", 1)) : createCommentVNode("", true)])]),
						_: 1
					}, 8, [
						"id",
						"disabled",
						"aria-label",
						"class"
					])])]),
					_: 3
				}), createVNode(unref(PopoverContent_default), mergeProps(unref(forwarded), {
					align: __props.align,
					"side-offset": __props.sideOffset,
					class: "w-auto border-0 bg-transparent p-0 shadow-none"
				}), {
					default: withCtx(() => [createVNode(ColorPickerPanel_default, {
						hsva: hsva.value,
						"onUpdate:hsva": _cache[0] || (_cache[0] = ($event) => hsva.value = $event),
						"display-mode": displayMode.value,
						"onUpdate:displayMode": _cache[1] || (_cache[1] = ($event) => displayMode.value = $event),
						"color-value": exactHex.value,
						alpha: __props.alpha,
						"hex-label": __props.hexLabel,
						"rgba-label": __props.rgbaLabel,
						"hue-label": __props.hueLabel,
						"alpha-label": __props.alphaLabel,
						"red-label": __props.redLabel,
						"green-label": __props.greenLabel,
						"blue-label": __props.blueLabel,
						"saturation-brightness-label": __props.saturationBrightnessLabel,
						"format-label": __props.formatLabel
					}, null, 8, [
						"hsva",
						"display-mode",
						"color-value",
						"alpha",
						"hex-label",
						"rgba-label",
						"hue-label",
						"alpha-label",
						"red-label",
						"green-label",
						"blue-label",
						"saturation-brightness-label",
						"format-label"
					])]),
					_: 1
				}, 16, ["align", "side-offset"])]),
				_: 3
			}, 8, ["open"]);
		};
	}
});
export { ColorPicker_default as t };
