import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, E as withModifiers, F as createBaseVNode, G as defineComponent, Kt as unref, R as createElementBlock, U as createVNode, Zt as toDisplayString, tt as nextTick, ut as openBlock, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { n as widgetHistoryScope, r as WidgetHistoryButtons_default } from "./widgetHistoryScope-BnBhDsyS.js";
import { t as useWidgetValueHistory } from "./useWidgetValueHistory-CvBAu188.js";
import { a as widgetLabel, c as widgetName } from "./widgetEntity-DqL2Den1.js";
import { t as PaletteSwatchRow_default } from "./PaletteSwatchRow-da266mKU.js";
// src/components/palette/WidgetColors.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "shrink-0 truncate" };
var MAX_COLORS = 16;
// src/components/palette/WidgetColors.vue
var WidgetColors_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetColors",
	props: /*@__PURE__*/ mergeModels({
		widgetId: {},
		nodeId: {}
	}, {
		"modelValue": { default: () => [] },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const modelValue = useModel(__props, "modelValue");
		function isColorList(value) {
			return Array.isArray(value) && value.every((color) => typeof color === "string");
		}
		const { canUndo, canRedo, undo, redo, commit } = useWidgetValueHistory({
			scope: () => widgetHistoryScope(__props.widgetId, __props.nodeId),
			read: () => modelValue.value,
			apply: (value) => {
				if (isColorList(value)) modelValue.value = value;
			}
		});
		function commitAfterUpdate(mergeKey) {
			nextTick(() => commit(mergeKey));
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				class: "flex size-full items-center gap-2",
				"data-testid": "colors",
				onPointerdown: _cache[1] || (_cache[1] = withModifiers(() => {}, ["stop"]))
			}, [
				createBaseVNode("span", _hoisted_1, toDisplayString(unref(widgetLabel)(__props.widgetId) || unref(widgetName)(__props.widgetId)), 1),
				createVNode(PaletteSwatchRow_default, {
					modelValue: modelValue.value,
					"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => modelValue.value = $event),
					max: MAX_COLORS,
					onEditEnd: commitAfterUpdate
				}, null, 8, ["modelValue"]),
				createVNode(WidgetHistoryButtons_default, {
					class: "ml-auto",
					"can-undo": unref(canUndo),
					"can-redo": unref(canRedo),
					onUndo: unref(undo),
					onRedo: unref(redo)
				}, null, 8, [
					"can-undo",
					"can-redo",
					"onUndo",
					"onRedo"
				])
			], 32);
		};
	}
});
export { WidgetColors_default as default };
