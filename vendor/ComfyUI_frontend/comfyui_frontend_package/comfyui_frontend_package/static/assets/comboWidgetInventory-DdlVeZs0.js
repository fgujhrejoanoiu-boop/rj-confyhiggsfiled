import "./rolldown-runtime-BRpiWFbD.js";
// src/platform/workflow/core/utils/workflowFlattening.ts
function isFlattenableWorkflowNode(value) {
	if (value === null || typeof value !== "object") return false;
	const candidate = value;
	return (typeof candidate.id === "string" || typeof candidate.id === "number") && typeof candidate.type === "string";
}
function parseWorkflowNodes(nodes) {
	return nodes.every(isFlattenableWorkflowNode) ? nodes : void 0;
}
function subgraphDefinitionSource(definition) {
	if (definition === null || typeof definition !== "object") return;
	const candidate = definition;
	if (typeof candidate.id !== "string" || typeof candidate.name !== "string" || !Array.isArray(candidate.nodes) || !("inputNode" in candidate) || !("outputNode" in candidate)) return;
	return {
		id: candidate.id,
		name: candidate.name,
		nodes: candidate.nodes,
		source: candidate
	};
}
function parseFlattenableSubgraphDefinitions(definitions, parseNodes = parseWorkflowNodes) {
	const copies = /* @__PURE__ */ new Map();
	const pending = [];
	function parse(definition) {
		const candidate = subgraphDefinitionSource(definition);
		if (!candidate) return;
		const existing = copies.get(candidate.source);
		if (existing) return existing;
		const nodes = parseNodes(candidate.nodes);
		if (!nodes) return;
		const clone = {
			id: candidate.id,
			name: candidate.name,
			nodes
		};
		copies.set(candidate.source, clone);
		pending.push({
			clone,
			source: candidate.source
		});
		return clone;
	}
	const result = definitions.flatMap((definition) => {
		const parsed = parse(definition);
		return parsed ? [parsed] : [];
	});
	for (let entry = pending.pop(); entry; entry = pending.pop()) {
		const definitions = entry.source.definitions;
		if (definitions !== null && typeof definitions === "object" && "subgraphs" in definitions && Array.isArray(definitions.subgraphs)) entry.clone.definitions = { subgraphs: definitions.subgraphs.flatMap((definition) => {
			const parsed = parse(definition);
			return parsed ? [parsed] : [];
		}) };
	}
	return result;
}
/**
* Builds a map from subgraph definition ID to all execution path prefixes
* where that definition is instantiated in the workflow.
*
* "def-A" -> ["5", "10"] for each container node instantiating that subgraph definition.
*/
function buildSubgraphExecutionPaths(rootNodes, allSubgraphDefs) {
	const subgraphDefMap = new Map(allSubgraphDefs.map((s) => [s.id, s]));
	const pathMap = /* @__PURE__ */ new Map();
	const visited = /* @__PURE__ */ new Set();
	function build(nodes, parentPrefix) {
		for (const n of nodes) {
			if (typeof n.type !== "string" || !subgraphDefMap.has(n.type)) continue;
			if (visited.has(n.type)) continue;
			const path = parentPrefix ? `${parentPrefix}:${n.id}` : String(n.id);
			const existing = pathMap.get(n.type);
			if (existing) existing.push(path);
			else pathMap.set(n.type, [path]);
			visited.add(n.type);
			const innerDef = subgraphDefMap.get(n.type);
			if (innerDef) build(innerDef.nodes, path);
			visited.delete(n.type);
		}
	}
	build(rootNodes, "");
	return pathMap;
}
/**
* Recursively collect all subgraph definitions from root and nested levels.
*/
function collectSubgraphDefinitions(rootDefs) {
	const result = [];
	const seen = /* @__PURE__ */ new Set();
	const levels = [rootDefs[Symbol.iterator]()];
	while (levels.length) {
		const next = levels[levels.length - 1].next();
		if (next.done) {
			levels.pop();
			continue;
		}
		const def = next.value;
		if (seen.has(def.id)) continue;
		seen.add(def.id);
		result.push(def);
		const nestedSubgraphs = def.definitions?.subgraphs;
		if (nestedSubgraphs?.length) levels.push(nestedSubgraphs[Symbol.iterator]());
	}
	return result;
}
function collectReachableSubgraphDefinitions(rootNodes, allSubgraphDefs) {
	const byId = new Map(collectSubgraphDefinitions(allSubgraphDefs).map((def) => [def.id, def]));
	const reached = /* @__PURE__ */ new Map();
	const pending = [...rootNodes];
	for (let node = pending.pop(); node; node = pending.pop()) {
		const def = byId.get(node.type);
		if (!def || reached.has(def.id)) continue;
		reached.set(def.id, def);
		pending.push(...def.nodes);
	}
	return [...reached.values()];
}
/**
* Flatten all workflow nodes (root + subgraphs) into a single array.
* Each node's `id` is prefixed with its execution path (e.g. node "3" inside container "11" -> "11:3").
*/
function flattenWorkflowNodes(graphData) {
	const rootNodes = graphData.nodes ?? [];
	const allDefs = collectSubgraphDefinitions(parseFlattenableSubgraphDefinitions(graphData.definitions?.subgraphs ?? []));
	const pathMap = buildSubgraphExecutionPaths(rootNodes, allDefs);
	const allNodes = [...rootNodes];
	const subgraphDefMap = new Map(allDefs.map((s) => [s.id, s]));
	for (const [defId, paths] of pathMap.entries()) {
		const def = subgraphDefMap.get(defId);
		if (!def?.nodes) continue;
		for (const prefix of paths) for (const node of def.nodes) allNodes.push({
			...node,
			id: `${prefix}:${node.id}`
		});
	}
	return allNodes;
}
// src/core/graph/widgets/comboWidgetInventory.ts
var inventories = /* @__PURE__ */ new WeakMap();
function registerComboWidgetInventory(widget, inventory) {
	inventories.set(widget, inventory);
}
function getComboWidgetInventory(widget) {
	return inventories.get(widget);
}
export { collectSubgraphDefinitions as a, collectReachableSubgraphDefinitions as i, registerComboWidgetInventory as n, flattenWorkflowNodes as o, buildSubgraphExecutionPaths as r, parseFlattenableSubgraphDefinitions as s, getComboWidgetInventory as t };
