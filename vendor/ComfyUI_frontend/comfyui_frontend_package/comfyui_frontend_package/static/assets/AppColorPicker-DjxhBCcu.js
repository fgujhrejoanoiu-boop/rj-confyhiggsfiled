import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, B as createSlots, Et as withCtx, G as defineComponent, I as createBlock, Kt as unref, et as mergeProps, pt as renderSlot, ut as openBlock, yt as useModel, z as createPropsRestProxy } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { In as useForwardProps } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as ColorPicker_default } from "./ColorPicker-BK0LJjwx.js";
// src/components/common/AppColorPicker.vue
var AppColorPicker_default = /* @__PURE__ */ defineComponent({
	__name: "AppColorPicker",
	props: /*@__PURE__*/ mergeModels({
		triggerId: {},
		class: {},
		disabled: { type: Boolean },
		alpha: { type: Boolean },
		accessibleLabel: {},
		forceMount: { type: Boolean },
		memoDependencies: {},
		side: {},
		sideOffset: {},
		sideFlip: { type: Boolean },
		align: {},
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
		const restProps = createPropsRestProxy(__props, ["class"]);
		const forwarded = useForwardProps(restProps);
		const color = useModel(__props, "modelValue");
		const { t } = useI18n();
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(ColorPicker_default), mergeProps({
				modelValue: color.value,
				"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => color.value = $event)
			}, unref(forwarded), {
				class: __props.class,
				"hex-label": unref(t)("color.hex"),
				"rgba-label": unref(t)("color.rgba"),
				"hue-label": unref(t)("color.hue"),
				"alpha-label": unref(t)("color.alpha"),
				"red-label": unref(t)("color.red"),
				"green-label": unref(t)("color.green"),
				"blue-label": unref(t)("color.blue"),
				"saturation-brightness-label": unref(t)("color.saturationBrightness"),
				"format-label": unref(t)("g.color")
			}), createSlots({ _: 2 }, [_ctx.$slots.trigger ? {
				name: "trigger",
				fn: withCtx(() => [renderSlot(_ctx.$slots, "trigger")]),
				key: "0"
			} : void 0]), 1040, [
				"modelValue",
				"class",
				"hex-label",
				"rgba-label",
				"hue-label",
				"alpha-label",
				"red-label",
				"green-label",
				"blue-label",
				"saturation-brightness-label",
				"format-label"
			]);
		};
	}
});
export { AppColorPicker_default as t };
