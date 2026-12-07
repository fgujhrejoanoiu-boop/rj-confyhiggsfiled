import { r as __name } from "./rolldown-runtime-BRpiWFbD.js";
import { a as matches, c as property, i as isIndex, n as matchesProperty, t as iteratee, u as identity } from "./iteratee-mbu4VF3U.js";
import { t as isArrayLike } from "./isArrayLike-CYjZQ44x.js";
import { t as isEqualsSameValueZero } from "./isEqualsSameValueZero-DLLDQsYR.js";
import { t as isObject } from "./isObject-D5BYTiTQ.js";
import { M as isBuffer } from "./cloneDeep-CMKFoWak.js";
import { t as isArguments } from "./isArguments-C5y-5OMs.js";
import { tt as isTypedArray } from "./dialogService-BYfPDCyq.js";
import { t as isEqual } from "./isEqual-7EiYd8jm.js";
import { M as map } from "./workflowStore-m2IvrHtU.js";
import { An as isColorable, Gt as LGraphNode, Vt as LGraphGroup, ir as ensureUniqueWidgetNames, n as LGraphCanvas, sr as widgetId, t as LiteGraph } from "./litegraph-CwPlehmj.js";
import { o as inputSpecTree } from "./inputSpecInterpreter-DKSWh6vk.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { $t as parseNodeId, Ut as parseNodeLocatorId, Zt as UNASSIGNED_NODE_ID } from "./graphTraversalUtil-DQ0GPUCP.js";
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/array/head.mjs
/**
* Returns the first element of an array or `undefined` if the array is empty.
*
* This function takes an array and returns the first element of the array.
* If the array is empty, the function returns `undefined`.
*
* @template T - The type of elements in the array.
* @param arr - The array from which to get the first element.
* @returns The first element of the array, or `undefined` if the array is empty.
*
* @example
* const emptyArr: number[] = [];
* const noElement = head(emptyArr);
* // noElement will be undefined
*/
function head$1(arr) {
	return arr[0];
}
__name(head$1, "head");
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/compat/_internal/toArray.mjs
function toArray(value) {
	return Array.isArray(value) ? value : Array.from(value);
}
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/compat/_internal/isIterateeCall.mjs
function isIterateeCall(value, index, object) {
	if (!isObject(object)) return false;
	if (typeof index === "number" && isArrayLike(object) && isIndex(index) && index < object.length || typeof index === "string" && index in object) return isEqualsSameValueZero(object[index], value);
	return false;
}
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/compat/array/every.mjs
/**
* Checks if every item in an object has a specific property, where the property name is provided as a PropertyKey.
*
* @template T
* @param object - The object to check through.
* @param source - The source array or object to check through.
* @param doesMatch - The criteria to match. It can be a function, a partial object, a key-value pair, or a property name.
* @param propertyToCheck - The property name to check.
* @param guard - Enables use as an iteratee for methods like `_.map`.
* @returns `true` if every property value has the specified property, or `false` if at least one does not match.
*
* @example
* // Using a property name
* const obj = { a: { id: 1, name: 'Alice' }, b: { id: 2, name: 'Bob' } };
* const result = every(obj, 'name');
* console.log(result); // true
*/
function every(source, doesMatch, guard) {
	if (!source) return true;
	if (guard && isIterateeCall(source, doesMatch, guard)) doesMatch = void 0;
	if (!doesMatch) doesMatch = identity;
	let predicate;
	switch (typeof doesMatch) {
		case "function":
			predicate = doesMatch;
			break;
		case "object":
			if (Array.isArray(doesMatch) && doesMatch.length === 2) {
				const key = doesMatch[0];
				const value = doesMatch[1];
				predicate = matchesProperty(key, value);
			} else predicate = matches(doesMatch);
			break;
		case "symbol":
		case "number":
		case "string": predicate = property(doesMatch);
	}
	if (!isArrayLike(source)) {
		const keys = Object.keys(source);
		for (let i = 0; i < keys.length; i++) {
			const key = keys[i];
			const value = source[key];
			if (!predicate(value, key, source)) return false;
		}
		return true;
	}
	for (let i = 0; i < source.length; i++) if (!predicate(source[i], i, source)) return false;
	return true;
}
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/compat/array/filter.mjs
/**
* Iterates over the collection and filters elements based on the given predicate.
* If a function is provided, it is invoked for each element in the collection.
*
* @template T
* @param source - The array or object to iterate over.
* @param [predicate=identity] - The function invoked per iteration.
* @returns Returns a new array of filtered elements that satisfy the predicate.
*
* @example
* filter([{ a: 1 }, { a: 2 }, { b: 1 }], 'a');
* // => [{ a: 1 }, { a: 2 }]
*
* filter([{ a: 1 }, { a: 2 }, { b: 1 }], { b: 1 });
* // => [{ b: 1 }]
*
* filter({ item1: { a: 0, b: true }, item2: { a: 1, b: true }, item3: { a: 2, b: false }}, { b: false })
* // => [{ a: 2, b: false }]
*
* filter([{ a: 1 }, { a: 2 }, { a: 3 }], ['a', 2]);
* // => [{ a: 2 }]
*/
function filter(source, predicate = identity) {
	if (!source) return [];
	predicate = iteratee(predicate);
	if (!Array.isArray(source)) {
		const result = [];
		const keys = Object.keys(source);
		const length = isArrayLike(source) ? source.length : keys.length;
		for (let i = 0; i < length; i++) {
			const key = keys[i];
			const value = source[key];
			if (predicate(value, key, source)) result.push(value);
		}
		return result;
	}
	const result = [];
	const length = source.length;
	for (let i = 0; i < length; i++) {
		const value = source[i];
		if (predicate(value, i, source)) result.push(value);
	}
	return result;
}
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/compat/array/head.mjs
/**
* Returns the first element of an array or `undefined` if the array is empty.
*
* This function takes an array and returns the first element of the array.
* If the array is empty, the function returns `undefined`.
*
* @template T - The type of elements in the array.
* @param arr - The array from which to get the first element.
* @returns The first element of the array, or `undefined` if the array is empty.
*
* @example
* const emptyArr: number[] = [];
* const noElement = head(emptyArr);
* // noElement will be undefined
*/
function head(arr) {
	if (!isArrayLike(arr)) return;
	return head$1(toArray(arr));
}
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/compat/_internal/isPrototype.mjs
function isPrototype(value) {
	const constructor = value?.constructor;
	return value === (typeof constructor === "function" ? constructor.prototype : Object.prototype);
}
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/compat/predicate/isEmpty.mjs
/**
* Checks if a given value is empty.
*
* - If the given value is a string, checks if it is an empty string.
* - If the given value is an array, `Map`, or `Set`, checks if its size is 0.
* - If the given value is an [array-like object](../predicate/isArrayLike.md), checks if its length is 0.
* - If the given value is an object, checks if it is an empty object with no properties.
* - Primitive values (booleans, numbers, or bigints) are considered empty.
*
* @param [value] - The value to check.
* @returns `true` if the value is empty, `false` otherwise.
*
* @example
* isEmpty(); // true
* isEmpty(null); // true
* isEmpty(""); // true
* isEmpty([]); // true
* isEmpty({}); // true
* isEmpty(new Map()); // true
* isEmpty(new Set()); // true
* isEmpty("hello"); // false
* isEmpty([1, 2, 3]); // false
* isEmpty({ a: 1 }); // false
* isEmpty(new Map([["key", "value"]])); // false
* isEmpty(new Set([1, 2, 3])); // false
*/
function isEmpty(value) {
	if (value == null) return true;
	if (isArrayLike(value)) {
		if (typeof value.splice !== "function" && typeof value !== "string" && !isBuffer(value) && !isTypedArray(value) && !isArguments(value)) return false;
		return value.length === 0;
	}
	if (typeof value === "object" || typeof value === "function") {
		if (value instanceof Map || value instanceof Set) return value.size === 0;
		const keys = Object.keys(value);
		if (isPrototype(value)) return keys.filter((x) => x !== "constructor").length === 0;
		return keys.length === 0;
	}
	return true;
}
// src/utils/litegraphUtil.ts
function isImageNode(node) {
	if (!node) return false;
	return node.previewMediaType === "image" || node.previewMediaType !== "video" && !!node.imgs?.length;
}
function isVideoNode(node) {
	if (!node) return false;
	return node.previewMediaType === "video" || !!node.videoContainer;
}
/**
* Check if output data indicates animated content (animated webp/png or video).
*/
function isAnimatedOutput(output) {
	return !!output?.animated?.find(Boolean);
}
/**
* Check if output data indicates video content (animated but not webp/png).
*/
function isVideoOutput(output) {
	if (!isAnimatedOutput(output)) return false;
	const isAnimatedWebp = output?.images?.some((img) => img.filename?.endsWith(".webp"));
	const isAnimatedPng = output?.images?.some((img) => img.filename?.endsWith(".png"));
	return !isAnimatedWebp && !isAnimatedPng;
}
function isAudioNode(node) {
	return !!node && node.previewMediaType === "audio";
}
function resolveComboValues(widget) {
	const values = widget.options.values;
	if (typeof values === "function") return values(widget);
	if (Array.isArray(values)) return values;
	return Object.keys(values);
}
function addToComboValues(widget, value) {
	const values = widget.options.values;
	if (Array.isArray(values) && !values.includes(value)) values.push(value);
}
/**
* True while the canvas is a picking surface rather than an editable one: its
* own `selectOnly` flag is set, or the interaction mode the application
* injected reads select-only (ADR-CANVAS-INTERACTION-0035).
*
* The canvas pointer and key dispatch and the command store read the mode
* themselves. The document-level paste, drop and history listeners guard with
* this helper, so a new document-level edit path has to opt in.
*/
var isSelectOnly = (canvas) => canvas?.selectOnly === true;
var isLGraphNode = (item) => {
	return item instanceof LGraphNode;
};
var isLGraphGroup = (item) => {
	return item instanceof LGraphGroup;
};
/**
* Get the color option of all canvas items if they are all the same.
* @param items - The items to get the color option of.
* @returns The color option of the item.
*/
var getItemsColorOption = (items) => {
	const validItems = filter(items, isColorable);
	if (isEmpty(validItems)) return null;
	const colorOptions = map(validItems, (item) => item.getColorOption());
	return every(colorOptions, (option) => isEqual(option, head(colorOptions))) ? head(colorOptions) : null;
};
function executeWidgetsCallback(nodes, callbackName, options) {
	for (const node of nodes) for (const widget of node.widgets ?? []) widget[callbackName]?.(options);
}
/**
* Since frontend version 1.16, forceInput input is no longer treated
* as widget. So we need to remove the dummy widget value serialized
* from workflows prior to v1.16.
* Ref: https://github.com/Comfy-Org/ComfyUI_frontend/pull/3326
*
* @param nodeDef the node definition
* @param widgets the widgets on the node instance (from node definition)
* @param widgetsValues the widgets values to populate the node during configuration
* @returns the widgets values without the dummy widget values
*/
function migrateWidgetsValues(inputDefs, widgets, widgetsValues) {
	if (Object.values(inputDefs).some((input) => inputSpecTree(input).some((spec) => spec.type === "COMFY_DYNAMICGROUP_V3"))) return widgetsValues;
	const widgetNames = new Set(widgets.map((w) => w.name));
	const originalWidgetsInputs = Object.values(inputDefs).filter((input) => widgetNames.has(input.name) || input.forceInput);
	const skippedWidgetNames = new Set(map(filter(widgets, (widget) => widget.serialize === false), (widget) => widget.name));
	const widgetIndexHasForceInput = originalWidgetsInputs.flatMap((input) => {
		if (skippedWidgetNames.has(input.name)) return [];
		return input.control_after_generate ? [!!input.forceInput, false] : [!!input.forceInput];
	});
	const serializableWidgetCount = filter(widgets, (widget) => widget.serialize !== false).length;
	if (!widgetIndexHasForceInput.includes(true) && widgetsValues.length === serializableWidgetCount) return widgetsValues;
	const compactedWidgetValues = filter(widgetsValues, (_, index) => widgets[index]?.serialize !== false);
	const alignedWidgetValues = compactedWidgetValues.length === widgetIndexHasForceInput.length ? compactedWidgetValues : widgetsValues.length === widgetIndexHasForceInput.length ? widgetsValues : void 0;
	if (!alignedWidgetValues) return widgetsValues;
	return filter(alignedWidgetValues, (_, index) => !widgetIndexHasForceInput[index]);
}
/**
* Compress widget input slots by removing all unconnected widget input slots.
* This should match the serialization format of legacy widget conversion.
*
* @param graph - The graph to compress widget input slots for.
* @throws If an infinite loop is detected.
*/
function compressWidgetInputSlots(graph) {
	for (const node of graph.nodes) {
		node.inputs = node.inputs?.filter(matchesLegacyApi);
		for (const [inputIndex, input] of node.inputs?.entries() ?? []) if (input.link) {
			const link = graph.links.find((link) => link[0] === input.link);
			if (link) link[4] = inputIndex;
		}
	}
	compressSubgraphWidgetInputSlots(graph.definitions?.subgraphs);
}
function matchesLegacyApi(input) {
	return !(input.widget && input.link === null && !input.label);
}
/**
* Duplication to handle the legacy link arrays in the root workflow.
* @see compressWidgetInputSlots
* @param subgraph The subgraph to compress widget input slots for.
*/
function compressSubgraphWidgetInputSlots(subgraphs, visited = /* @__PURE__ */ new WeakSet()) {
	if (!subgraphs) return;
	for (const subgraph of subgraphs) {
		if (visited.has(subgraph)) throw new Error("Infinite loop detected");
		visited.add(subgraph);
		if (subgraph.nodes) for (const node of subgraph.nodes) {
			node.inputs = node.inputs?.filter(matchesLegacyApi);
			if (!subgraph.links) continue;
			for (const [inputIndex, input] of node.inputs?.entries() ?? []) if (input.link) {
				const link = subgraph.links.find((link) => link.id === input.link);
				if (link) link.target_slot = inputIndex;
			}
		}
		compressSubgraphWidgetInputSlots(subgraph.definitions?.subgraphs, visited);
	}
}
function getLinkTypeColor(typeName) {
	return LGraphCanvas.link_type_colors[typeName] ?? LiteGraph.LINK_COLOR;
}
function resolveNode(nodeId, graph = useApp().rootGraph) {
	const parsedNodeId = parseNodeId(nodeId);
	if (!graph || !parsedNodeId) return void 0;
	const found = graph.getNodeById(parsedNodeId);
	if (found) return found;
	for (const sg of graph.subgraphs.values()) {
		const node = sg.getNodeById(parsedNodeId);
		if (node) return node;
	}
}
function resolveNodeWidget(nodeId, widgetName, graph = useApp().rootGraphOrUndefined) {
	if (!graph) return [];
	if (widgetName && typeof nodeId === "string") {
		const locator = parseNodeLocatorId(nodeId);
		if (locator?.subgraphUuid) {
			const host = graph.getNodeById(locator.localNodeId);
			if (host?.isSubgraphNode()) {
				const widget = host.widgets.find((w) => w.name === widgetName);
				return widget ? [host, widget] : [];
			}
		}
	}
	const parsedNodeId = parseNodeId(nodeId);
	if (!parsedNodeId) return [];
	const node = graph.getNodeById(parsedNodeId);
	if (!widgetName) return node ? [node] : [];
	if (node) {
		const widget = node.widgets?.find((w) => w.name === widgetName);
		return widget ? [node, widget] : [];
	}
	return [];
}
function getWidgetIdForNode(node, widget) {
	if (widget.widgetId) return widget.widgetId;
	const graphId = node.graph?.rootGraph.id;
	const nodeId = parseNodeId(node.id);
	if (!graphId || !nodeId || nodeId === UNASSIGNED_NODE_ID) return void 0;
	const liveEntry = [...mapLiveWidgetsById(node)].find(([, candidate]) => candidate === widget);
	if (liveEntry) return liveEntry[0];
	return widgetId(graphId, nodeId, widget.name);
}
/**
* Maps a node's live widgets to their {@link WidgetId}. Building the map once
* lets callers resolve widgets by id in O(1) instead of rescanning.
*/
function mapLiveWidgetsById(node) {
	const byId = /* @__PURE__ */ new Map();
	const widgets = node.widgets ?? [];
	const distinctWidgets = [...new Set(widgets)];
	const namesAreUnique = ensureUniqueWidgetNames(distinctWidgets);
	const graphId = node.graph?.rootGraph.id;
	const nodeId = parseNodeId(node.id);
	const usedNames = /* @__PURE__ */ new Set();
	const reservedNames = new Set(distinctWidgets.map(({ name }) => name));
	for (const widget of distinctWidgets) {
		let name = widget.name;
		if (!namesAreUnique && usedNames.has(name)) {
			let suffix = 1;
			while (usedNames.has(`${name}#${suffix}`) || reservedNames.has(`${name}#${suffix}`)) suffix++;
			name = `${name}#${suffix}`;
		}
		usedNames.add(name);
		const id = widget.widgetId ?? (graphId && nodeId && nodeId !== UNASSIGNED_NODE_ID ? widgetId(graphId, nodeId, name) : void 0);
		if (id) byId.set(id, widget);
	}
	return byId;
}
function isLoad3dNode(node) {
	return node.type && (node.type === "Load3D" || node.type === "Load3DAnimation");
}
export { head as C, toArray as D, isIterateeCall as E, isPrototype as S, every as T, migrateWidgetsValues as _, getLinkTypeColor as a, resolveNodeWidget as b, isAudioNode as c, isLGraphNode as d, isLoad3dNode as f, mapLiveWidgetsById as g, isVideoOutput as h, getItemsColorOption as i, isImageNode as l, isVideoNode as m, compressWidgetInputSlots as n, getWidgetIdForNode as o, isSelectOnly as p, executeWidgetsCallback as r, isAnimatedOutput as s, addToComboValues as t, isLGraphGroup as u, resolveComboValues as v, filter as w, isEmpty as x, resolveNode as y };
