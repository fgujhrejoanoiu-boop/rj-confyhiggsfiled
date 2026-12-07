import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, P as computed, R as createElementBlock, Zt as toDisplayString, et as mergeProps, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { a as widgetLabel, c as widgetName, s as widgetLive, u as widgetOptions } from "./widgetEntity-DqL2Den1.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { a as filterWidgetProps, t as BADGE_EXCLUDED_PROPS } from "./widgetPropFilter-DqlyulLU.js";
// src/renderer/extensions/vueNodes/widgets/utils/invokeButtonWidgetCallback.ts
function toCanvasPointerEvent(click, canvas) {
	if (!(click instanceof PointerEvent)) return void 0;
	canvas.adjustMouseEvent(click);
	return click;
}
/** Calls a button widget's callback with the arguments a canvas click passes: value, canvas, node, graph position, and event. */
function invokeButtonWidgetCallback(widget, node, canvas, click) {
	const e = canvas && toCanvasPointerEvent(click, canvas);
	const pos = e && [e.canvasX, e.canvasY];
	widget.callback?.(widget.value, canvas, node, pos, e);
}
// src/renderer/extensions/vueNodes/widgets/components/WidgetButton.vue
var WidgetButton_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetButton",
	props: { widgetId: {} },
	setup(__props) {
		const options = computed(() => widgetOptions(__props.widgetId));
		const BUTTON_EXCLUDED_PROPS = [...BADGE_EXCLUDED_PROPS, "iconClass"];
		const filteredProps = computed(() => filterWidgetProps(options.value, BUTTON_EXCLUDED_PROPS));
		const handleClick = (click) => {
			const live = widgetLive(__props.widgetId);
			if (!live) return;
			invokeButtonWidgetCallback(live.widget, live.node, useApp().canvas, click);
			live.node.widgets?.forEach((w) => w.triggerDraw?.());
		};
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(Button_default), mergeProps({
				class: "w-full border-0 bg-input p-2 text-foreground",
				"aria-label": unref(widgetLabel)(__props.widgetId),
				size: "sm",
				variant: "textonly"
			}, filteredProps.value, { onClick: handleClick }), {
				default: withCtx(() => [createTextVNode(toDisplayString(unref(widgetLabel)(__props.widgetId) ?? unref(widgetName)(__props.widgetId)) + " ", 1), options.value.iconClass ? (openBlock(), createElementBlock("i", {
					key: 0,
					class: normalizeClass(options.value.iconClass)
				}, null, 2)) : createCommentVNode("", true)]),
				_: 1
			}, 16, ["aria-label"]);
		};
	}
});
export { WidgetButton_default as default };
