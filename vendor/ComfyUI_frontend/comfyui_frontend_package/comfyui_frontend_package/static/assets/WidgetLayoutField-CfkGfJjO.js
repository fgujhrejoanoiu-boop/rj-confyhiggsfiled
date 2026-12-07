import "./rolldown-runtime-BRpiWFbD.js";
import { E as withModifiers, F as createBaseVNode, G as defineComponent, Jt as normalizeClass, Kt as unref, L as createCommentVNode, P as computed, R as createElementBlock, U as createVNode, Zt as toDisplayString, pt as renderSlot, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { _ as useHideLayoutField, a as widgetLabel, c as widgetName, n as useWidgetBorderStyle, v as useWidgetHeight } from "./widgetEntity-DqL2Den1.js";
import { t as cn } from "./src-BVoFnOlM.js";
// src/renderer/extensions/vueNodes/widgets/components/layout/WidgetLayoutFieldLabel.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = ["for", "title"];
// src/renderer/extensions/vueNodes/widgets/components/layout/WidgetLayoutFieldLabel.vue
var WidgetLayoutFieldLabel_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetLayoutFieldLabel",
	props: {
		widgetId: {},
		displayLabel: {},
		inputId: {}
	},
	setup(__props) {
		const hideLayoutField = useHideLayoutField();
		const label = computed(() => __props.displayLabel ?? (widgetLabel(__props.widgetId) || widgetName(__props.widgetId)));
		return (_ctx, _cache) => {
			return !unref(hideLayoutField) ? (openBlock(), createElementBlock("label", {
				key: 0,
				for: __props.inputId,
				title: label.value,
				class: "max-w-fit min-w-0 flex-1 cursor-[inherit] content-center-safe truncate text-node-foreground select-none",
				"data-part": "widget-label",
				"data-testid": "widget-layout-field-label"
			}, toDisplayString(label.value), 9, _hoisted_1$1)) : createCommentVNode("", true);
		};
	}
});
// src/renderer/extensions/vueNodes/widgets/components/layout/WidgetLayoutField.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = ["for"];
var _hoisted_2 = ["data-value"];
// src/renderer/extensions/vueNodes/widgets/components/layout/WidgetLayoutField.vue
var WidgetLayoutField_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetLayoutField",
	props: {
		widgetId: {},
		displayLabel: {},
		rootClass: {},
		valueText: {},
		inputId: {},
		fullWidthControl: { type: Boolean },
		noBorder: { type: Boolean },
		fillWidth: { type: Boolean }
	},
	setup(__props) {
		const hideLayoutField = useHideLayoutField();
		const borderStyle = useWidgetBorderStyle(() => __props.widgetId);
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				class: normalizeClass(unref(cn)("relative isolate flex min-w-0 items-center rounded-(--node-widget-radius) border-(length:--node-widget-border-width) border-node-border bg-input focus-within:ring focus-within:ring-ring **:focus-visible:ring-0 **:focus-visible:outline-none", __props.fullWidthControl ? "py-2" : unref(useWidgetHeight)(), !__props.noBorder && unref(borderStyle), __props.rootClass)),
				"data-part": "widget-field",
				onPointerdown: _cache[0] || (_cache[0] = withModifiers(() => {}, ["stop"])),
				onPointermove: _cache[1] || (_cache[1] = withModifiers(() => {}, ["stop"])),
				onPointerup: _cache[2] || (_cache[2] = withModifiers(() => {}, ["stop"]))
			}, [
				__props.inputId && !unref(hideLayoutField) ? (openBlock(), createElementBlock("label", {
					key: 0,
					for: __props.inputId,
					"aria-hidden": "true",
					"data-testid": "widget-row-hit-area",
					class: "absolute inset-0 -z-10 cursor-[inherit]"
				}, null, 8, _hoisted_1)) : createCommentVNode("", true),
				renderSlot(_ctx.$slots, "leading"),
				createVNode(WidgetLayoutFieldLabel_default, {
					"widget-id": __props.widgetId,
					"display-label": __props.displayLabel,
					"input-id": __props.inputId,
					"data-leading": _ctx.$slots.leading ? "" : void 0,
					class: normalizeClass(unref(cn)(_ctx.$slots.leading ? "pl-2" : "pl-3", __props.fullWidthControl && "z-10"))
				}, null, 8, [
					"widget-id",
					"display-label",
					"input-id",
					"data-leading",
					"class"
				]),
				renderSlot(_ctx.$slots, "between"),
				createBaseVNode("div", {
					"data-value": __props.valueText,
					class: normalizeClass(unref(cn)("ml-auto grid min-w-0 shrink *:col-start-1 *:row-start-1 *:min-w-0", __props.fillWidth && "flex-1", __props.valueText !== void 0 && "before:invisible before:col-start-1 before:row-start-1 before:truncate before:pl-2 before:content-[attr(data-value)]", __props.valueText !== void 0 && (__props.fullWidthControl ? "before:pr-2" : "before:pr-7")))
				}, [renderSlot(_ctx.$slots, "default", { borderStyle: unref(borderStyle) })], 10, _hoisted_2)
			], 34);
		};
	}
});
export { WidgetLayoutFieldLabel_default as n, WidgetLayoutField_default as t };
