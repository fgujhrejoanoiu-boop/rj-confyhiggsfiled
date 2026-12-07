import "./rolldown-runtime-BRpiWFbD.js";
import { qn as useWidgetValueStore, sr as widgetId } from "./litegraph-CwPlehmj.js";
// src/core/graph/widgets/nodeWidgetValues.ts
function nodeWidgetId(node, name) {
	const graphId = node.graph?.rootGraph.id;
	return graphId ? widgetId(graphId, node.id, name) : null;
}
function getNodeWidgetValue(node, name) {
	const id = nodeWidgetId(node, name);
	const state = id ? useWidgetValueStore().getWidget(id) : void 0;
	if (state) return state.value;
	return node.widgets?.find((w) => w.name === name)?.value;
}
function setNodeWidgetValue(node, name, value) {
	const id = nodeWidgetId(node, name);
	const widget = node.widgets?.find((w) => w.name === name);
	const previousValue = getNodeWidgetValue(node, name);
	if (id && useWidgetValueStore().setValue(id, value)) {
		if (widget) {
			widget.value = value;
			widget.callback?.(value);
			node.onWidgetChanged?.(name, value, previousValue, widget);
		}
		return true;
	}
	if (!widget) return false;
	widget.value = value;
	widget.callback?.(value);
	node.onWidgetChanged?.(name, value, previousValue, widget);
	return true;
}
export { setNodeWidgetValue as n, getNodeWidgetValue as t };
