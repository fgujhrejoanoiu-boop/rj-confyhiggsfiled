import "./rolldown-runtime-BRpiWFbD.js";
import { sr as widgetId } from "./litegraph-CwPlehmj.js";
import { G as defineComponent, Kt as unref, R as createElementBlock, U as createVNode, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { Ut as parseNodeLocatorId } from "./graphTraversalUtil-DQ0GPUCP.js";
import { c as widgetName, l as widgetNodeLocatorId } from "./widgetEntity-DqL2Den1.js";
// src/components/widgetHistory/WidgetHistoryButtons.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex shrink-0 items-center" };
// src/components/widgetHistory/WidgetHistoryButtons.vue
var WidgetHistoryButtons_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetHistoryButtons",
	props: {
		canUndo: { type: Boolean },
		canRedo: { type: Boolean }
	},
	emits: ["undo", "redo"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [createVNode(unref(Button_default), {
				variant: "textonly",
				size: "icon",
				icon: "icon-[lucide--undo-2]",
				disabled: !__props.canUndo,
				"aria-label": _ctx.$t("widgetHistory.undo"),
				tooltip: _ctx.$t("widgetHistory.undo"),
				onClick: _cache[0] || (_cache[0] = ($event) => emit("undo"))
			}, null, 8, [
				"disabled",
				"aria-label",
				"tooltip"
			]), createVNode(unref(Button_default), {
				variant: "textonly",
				size: "icon",
				icon: "icon-[lucide--redo-2]",
				disabled: !__props.canRedo,
				"aria-label": _ctx.$t("widgetHistory.redo"),
				tooltip: _ctx.$t("widgetHistory.redo"),
				onClick: _cache[1] || (_cache[1] = ($event) => emit("redo"))
			}, null, 8, [
				"disabled",
				"aria-label",
				"tooltip"
			])]);
		};
	}
});
// src/composables/widgetHistoryScope.ts
function locateWidgetNode(id, fallbackNodeId) {
	const nodeLocatorId = widgetNodeLocatorId(id);
	const located = nodeLocatorId ? parseNodeLocatorId(nodeLocatorId) : null;
	if (!located) {
		const graph = useApp().canvas.graph;
		return graph && fallbackNodeId !== void 0 ? {
			graph,
			nodeId: fallbackNodeId
		} : null;
	}
	const graph = located.subgraphUuid ? useApp().rootGraph.subgraphs.get(located.subgraphUuid) : useApp().rootGraph;
	return graph ? {
		graph,
		nodeId: located.localNodeId
	} : null;
}
function widgetHistoryScope(id, fallbackNodeId) {
	const location = locateWidgetNode(id, fallbackNodeId);
	return location ? {
		rootGraphId: useApp().rootGraph.id,
		widgetId: widgetId(location.graph.id, location.nodeId, widgetName(id))
	} : null;
}
export { widgetHistoryScope as n, WidgetHistoryButtons_default as r, locateWidgetNode as t };
