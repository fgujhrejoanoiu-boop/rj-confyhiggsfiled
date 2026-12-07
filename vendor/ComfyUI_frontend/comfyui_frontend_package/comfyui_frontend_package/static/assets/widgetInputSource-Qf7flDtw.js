import "./rolldown-runtime-BRpiWFbD.js";
import { L as isSubgraph, at as SUBGRAPH_INPUT_ID, k as resolveInputSourceNode, v as getNodeByState } from "./graphTraversalUtil-DQ0GPUCP.js";
import { n as useCanvasStore } from "./canvasStore-DwYa2U-2.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { n as useSubgraphNavigationStore } from "./subgraphNavigationStore-DceXBRsK.js";
// src/composables/widgetInputSource.ts
function viewedSubgraphHost(node, renderedNodeId) {
	const rendered = useApp().canvas.graph?.getNodeById(renderedNodeId);
	if (rendered?.isSubgraphNode() && rendered.subgraph === node.graph) return rendered;
	const graph = useCanvasStore().currentGraph;
	if (!isSubgraph(graph) || graph !== node.graph) return void 0;
	const { currentHost } = useSubgraphNavigationStore();
	const host = currentHost && getNodeByState(graph.rootGraph, currentHost);
	return host?.isSubgraphNode() ? host : void 0;
}
function resolveWidgetInputSource(node, slot, renderedNodeId) {
	return resolveInputSourceNode(node, slot, viewedSubgraphHost(node, renderedNodeId));
}
function isWidgetInputConnected(node, slot, renderedNodeId) {
	const link = node.getInputLink(slot);
	if (!link) return false;
	if (link.origin_id !== SUBGRAPH_INPUT_ID) return true;
	const host = viewedSubgraphHost(node, renderedNodeId);
	return host ? host.isInputConnected(link.origin_slot) : true;
}
export { resolveWidgetInputSource as n, isWidgetInputConnected as t };
