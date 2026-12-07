import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, Et as withCtx, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, P as computed, R as createElementBlock, U as createVNode, Zt as toDisplayString, ut as openBlock, vt as useId, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Switch_default } from "./Switch-CzuW6h2D.js";
import { n as ToggleGroup_default, t as ToggleGroupItem_default } from "./ToggleGroupItem-DKFCUf2m.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { _ as useHideLayoutField, a as widgetLabel, c as widgetName, u as widgetOptions } from "./widgetEntity-DqL2Den1.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { t as WidgetInputBaseClass } from "./layout-CU3tQTqW.js";
import { t as WidgetLayoutField_default } from "./WidgetLayoutField-CfkGfJjO.js";
// src/renderer/extensions/vueNodes/widgets/components/WidgetToggleSwitch.vue
var WidgetToggleSwitch_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetToggleSwitch",
	props: /*@__PURE__*/ mergeModels({
		widgetId: {},
		displayLabel: {}
	}, {
		"modelValue": { type: Boolean },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const options = computed(() => widgetOptions(__props.widgetId));
		const modelValue = useModel(__props, "modelValue");
		const inputId = useId();
		const hideLayoutField = useHideLayoutField();
		const { t } = useI18n();
		const hasLabels = computed(() => {
			return options.value.on != null || options.value.off != null;
		});
		function handleOptionChange(value) {
			if (value) updateValue(value === "on");
		}
		function updateValue(value) {
			modelValue.value = value;
			useWorkflowStore().activeWorkflow?.changeTracker.captureCanvasState();
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(WidgetLayoutField_default, {
				"widget-id": __props.widgetId,
				"display-label": __props.displayLabel,
				"input-id": unref(inputId),
				"no-border": !hasLabels.value,
				"root-class": unref(cn)(hasLabels.value && "h-auto")
			}, {
				default: withCtx(({ borderStyle }) => [hasLabels.value ? (openBlock(), createBlock(unref(ToggleGroup_default), {
					key: 0,
					type: "single",
					"model-value": modelValue.value ? "on" : "off",
					disabled: Boolean(options.value.read_only || options.value.disabled),
					class: normalizeClass(unref(cn)(unref(WidgetInputBaseClass), "w-full min-w-0 p-1")),
					"data-part": "widget-toggle-group",
					"onUpdate:modelValue": _cache[0] || (_cache[0] = (v) => handleOptionChange(v))
				}, {
					default: withCtx(() => [createVNode(unref(ToggleGroupItem_default), {
						id: modelValue.value ? unref(inputId) : void 0,
						value: "off",
						"aria-label": options.value.off ?? unref(t)("widgets.boolean.false"),
						size: "sm",
						class: "flex-1 truncate",
						"data-part": "widget-toggle-option"
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(options.value.off ?? unref(t)("widgets.boolean.false")), 1)]),
						_: 1
					}, 8, ["id", "aria-label"]), createVNode(unref(ToggleGroupItem_default), {
						id: modelValue.value ? void 0 : unref(inputId),
						value: "on",
						"aria-label": options.value.on ?? unref(t)("widgets.boolean.true"),
						size: "sm",
						class: "flex-1 truncate",
						"data-part": "widget-toggle-option"
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(options.value.on ?? unref(t)("widgets.boolean.true")), 1)]),
						_: 1
					}, 8, ["id", "aria-label"])]),
					_: 1
				}, 8, [
					"model-value",
					"disabled",
					"class"
				])) : (openBlock(), createElementBlock("div", {
					key: 1,
					class: normalizeClass(unref(cn)("-m-1 flex w-fit items-center gap-2 rounded-full p-1", unref(hideLayoutField) || "ml-auto", borderStyle))
				}, [createVNode(unref(Switch_default), {
					id: unref(inputId),
					"data-part": "widget-switch",
					"model-value": modelValue.value,
					disabled: Boolean(options.value.disabled),
					readonly: Boolean(options.value.read_only),
					"aria-label": unref(widgetLabel)(__props.widgetId) || unref(widgetName)(__props.widgetId),
					"onUpdate:modelValue": updateValue
				}, null, 8, [
					"id",
					"model-value",
					"disabled",
					"readonly",
					"aria-label"
				])], 2))]),
				_: 1
			}, 8, [
				"widget-id",
				"display-label",
				"input-id",
				"no-border",
				"root-class"
			]);
		};
	}
});
export { WidgetToggleSwitch_default as default };
