import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, Kt as unref, R as createElementBlock, U as createVNode, Zt as toDisplayString, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { a as widgetLabel, c as widgetName, u as widgetOptions } from "./widgetEntity-DqL2Den1.js";
// src/renderer/extensions/vueNodes/widgets/components/WidgetDynamicGroupRow.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex items-center gap-2" };
// src/renderer/extensions/vueNodes/widgets/components/WidgetDynamicGroupRow.vue
var WidgetDynamicGroupRow_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetDynamicGroupRow",
	props: { widgetId: {} },
	emits: ["update:modelValue", "removed"],
	setup(__props, { emit: __emit }) {
		const { t } = useI18n();
		const emit = __emit;
		function removeRow() {
			const name = widgetName(__props.widgetId);
			emit("update:modelValue", void 0);
			emit("removed", name);
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [
				_cache[1] || (_cache[1] = createBaseVNode("span", { class: "h-px flex-1 bg-border" }, null, -1)),
				createBaseVNode("span", null, toDisplayString(unref(widgetLabel)(__props.widgetId)), 1),
				createVNode(unref(Button_default), {
					variant: "textonly",
					size: "icon",
					class: "size-6",
					disabled: unref(widgetOptions)(__props.widgetId).disabled,
					"aria-label": unref(t)("dynamicGroup.remove", { row: unref(widgetLabel)(__props.widgetId) }),
					onClick: removeRow
				}, {
					default: withCtx(() => [..._cache[0] || (_cache[0] = [createBaseVNode("i", { class: "icon-[lucide--x]" }, null, -1)])]),
					_: 1
				}, 8, ["disabled", "aria-label"])
			]);
		};
	}
});
export { WidgetDynamicGroupRow_default as default };
