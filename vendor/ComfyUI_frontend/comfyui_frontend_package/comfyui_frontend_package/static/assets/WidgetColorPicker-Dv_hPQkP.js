import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, Et as withCtx, G as defineComponent, I as createBlock, Kt as unref, Lt as ref, P as computed, St as watch, U as createVNode, ut as openBlock, vt as useId, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { u as widgetOptions } from "./widgetEntity-DqL2Den1.js";
import { _ as toHexFromFormat, c as isColorFormat, r as hexToInt, s as intToHex } from "./colorUtil-D-D-whVk.js";
import { t as AppColorPicker_default } from "./AppColorPicker-DjxhBCcu.js";
import { t as WidgetLayoutField_default } from "./WidgetLayoutField-CfkGfJjO.js";
// src/renderer/extensions/vueNodes/widgets/components/WidgetColorPicker.vue
var WidgetColorPicker_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetColorPicker",
	props: /*@__PURE__*/ mergeModels({
		widgetId: {},
		displayLabel: {}
	}, {
		"modelValue": { required: true },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const modelValue = useModel(__props, "modelValue");
		const inputId = useId();
		const format = computed(() => {
			const { format: optionFormat } = widgetOptions(__props.widgetId);
			return optionFormat === "int" || isColorFormat(optionFormat) ? optionFormat : "hex";
		});
		function toPickerValue(value) {
			if (format.value === "int") return typeof value === "number" ? intToHex(value) : "#000000";
			return toHexFromFormat(value || "#000000", format.value);
		}
		const localValue = ref(toPickerValue(modelValue.value));
		watch([modelValue, format], ([newVal]) => {
			localValue.value = toPickerValue(newVal);
		});
		function onUpdate(val) {
			localValue.value = val;
			modelValue.value = format.value === "int" ? hexToInt(val) : val;
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(WidgetLayoutField_default, {
				"widget-id": __props.widgetId,
				"display-label": __props.displayLabel,
				"input-id": unref(inputId)
			}, {
				default: withCtx(() => [createVNode(AppColorPicker_default, {
					modelValue: localValue.value,
					"onUpdate:modelValue": [_cache[0] || (_cache[0] = ($event) => localValue.value = $event), onUpdate],
					"trigger-id": unref(inputId),
					alpha: format.value !== "int",
					align: "end",
					class: "bg-transparent"
				}, null, 8, [
					"modelValue",
					"trigger-id",
					"alpha"
				])]),
				_: 1
			}, 8, [
				"widget-id",
				"display-label",
				"input-id"
			]);
		};
	}
});
export { WidgetColorPicker_default as default };
