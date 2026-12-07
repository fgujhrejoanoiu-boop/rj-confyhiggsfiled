import "./rolldown-runtime-BRpiWFbD.js";
// src/core/graph/graphLoadState.ts
var loadingGraphs = /* @__PURE__ */ new WeakSet();
var graphLoadGenerations = /* @__PURE__ */ new WeakMap();
/** Marks `graph` as being configured by a workflow load until `endGraphLoad`. */
function beginGraphLoad(graph) {
	loadingGraphs.add(graph);
	graphLoadGenerations.set(graph, getGraphLoadGeneration(graph) + 1);
}
function endGraphLoad(graph) {
	loadingGraphs.delete(graph);
}
/** Whether a workflow load is configuring `graph`; listeners skip capture and scans while it is. */
function isGraphLoading(graph) {
	return graph != null && loadingGraphs.has(graph);
}
/** Increments each time `graph` begins a load; detects in-place reconfiguration of the same object. */
function getGraphLoadGeneration(graph) {
	return graphLoadGenerations.get(graph) ?? 0;
}
export { isGraphLoading as i, endGraphLoad as n, getGraphLoadGeneration as r, beginGraphLoad as t };
