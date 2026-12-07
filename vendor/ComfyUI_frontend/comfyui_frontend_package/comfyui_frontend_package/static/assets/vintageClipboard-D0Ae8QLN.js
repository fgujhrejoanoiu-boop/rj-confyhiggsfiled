import "./rolldown-runtime-BRpiWFbD.js";
import { t as LiteGraph } from "./litegraph-CwPlehmj.js";
// src/platform/telemetry/nodeAdded/nodeAddSource.ts
var currentSource = "unknown";
function getCurrentNodeAddSource() {
	return currentSource;
}
/**
* Set the node-add source for the duration of `fn`. Synchronous only —
* the source is read by the synchronous LGraph.onNodeAdded callback that
* fires inside `graph.add()`. Nesting restores the previous value on exit.
*/
function withNodeAddSource(source, fn) {
	const previous = currentSource;
	currentSource = source;
	try {
		return fn();
	} finally {
		currentSource = previous;
	}
}
// src/services/graphLoadFailure.ts
var presentedGraphLoadFailures = /* @__PURE__ */ new WeakSet();
function normaliseGraphLoadFailure(error) {
	if (error instanceof Error) return error;
	return new Error(typeof error === "string" ? error : String(error));
}
function markGraphLoadFailurePresented(error) {
	const failure = normaliseGraphLoadFailure(error);
	presentedGraphLoadFailures.add(failure);
	return failure;
}
function isGraphLoadFailurePresented(error) {
	return typeof error === "object" && error !== null && presentedGraphLoadFailures.has(error);
}
// src/core/graph/clipboard/vintageClipboard.ts
/** Creates serialised nodes and links in `graph` at `position`; returns the created nodes in serialised order. */
function deserialiseIntoGraph(data, graph, position) {
	const deserialised = JSON.parse(data);
	const topLeft = [Infinity, Infinity];
	for (const { pos } of deserialised.nodes) {
		if (topLeft[0] > pos[0]) topLeft[0] = pos[0];
		if (topLeft[1] > pos[1]) topLeft[1] = pos[1];
	}
	if (!Number.isFinite(topLeft[0]) || !Number.isFinite(topLeft[1])) {
		topLeft[0] = position[0];
		topLeft[1] = position[1];
	}
	const nodes = [];
	for (const info of deserialised.nodes) {
		const node = LiteGraph.createNode(info.type);
		if (!node) continue;
		node.configure(info);
		node.pos = [node.pos[0] + position[0] - topLeft[0], node.pos[1] + position[1] - topLeft[1]];
		withNodeAddSource("paste", () => graph.add(node, true));
		nodes.push(node);
	}
	for (const info of deserialised.links) {
		const relativeId = info[0];
		const outNode = relativeId != null ? nodes[relativeId] : void 0;
		const inNode = nodes[info[2]];
		if (outNode) outNode.connect(info[1], inNode, info[3]);
		else console.warn("Warning, nodes missing on pasting");
	}
	return nodes;
}
/** Inserts legacy relative-index payloads, configuring nodes before graph attachment. */
function deserialiseAndCreate(data, canvas) {
	if (!data) return;
	const { graph, graph_mouse } = canvas;
	if (!graph) return;
	canvas.emitBeforeChange();
	try {
		graph.beforeChange();
		canvas.selectNodes(deserialiseIntoGraph(data, graph, graph_mouse));
		graph.afterChange();
	} finally {
		canvas.emitAfterChange();
	}
}
export { getCurrentNodeAddSource as a, markGraphLoadFailurePresented as i, deserialiseIntoGraph as n, withNodeAddSource as o, isGraphLoadFailurePresented as r, deserialiseAndCreate as t };
