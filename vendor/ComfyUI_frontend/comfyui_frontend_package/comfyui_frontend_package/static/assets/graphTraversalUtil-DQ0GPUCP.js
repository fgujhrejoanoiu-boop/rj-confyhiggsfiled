import { a as __toESM, t as __commonJSMin } from "./rolldown-runtime-BRpiWFbD.js";
import { Bt as shallowRef, Ft as reactive, Lt as ref, P as computed, Rt as shallowReactive, Vt as toRaw, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { a as YMap, n as Doc, o as YMapEvent } from "./vendor-yjs-Bh2hYDwU.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { f as toRerouteId, m as toLinkId, v as zeroUuid } from "./workflowSchema-B6huQDkk.js";
// packages/graph-model/src/nodeId.ts
function toNodeId(value) {
	return String(value);
}
function compareNodeIds(left, right) {
	const integerPattern = /^[+-]?\d+$/;
	const leftInteger = integerPattern.test(left) ? BigInt(left) : void 0;
	const rightInteger = integerPattern.test(right) ? BigInt(right) : void 0;
	const lexicalOrder = left < right ? -1 : left > right ? 1 : 0;
	if (leftInteger !== void 0 && rightInteger !== void 0) return leftInteger < rightInteger ? -1 : leftInteger > rightInteger ? 1 : lexicalOrder;
	if (leftInteger !== void 0) return -1;
	if (rightInteger !== void 0) return 1;
	return lexicalOrder;
}
var UNASSIGNED_NODE_ID = toNodeId(-1);
function serializeNodeId(value) {
	if (typeof value === "number") return value;
	const numericValue = Number(value);
	return Number.isInteger(numericValue) && String(numericValue) === value ? numericValue : value;
}
function parseNodeId(value) {
	if (typeof value === "number") return Number.isInteger(value) ? toNodeId(value) : null;
	if (typeof value === "string") return value.length > 0 ? toNodeId(value) : null;
	return null;
}
// packages/graph-model/src/linkTopology.ts
function isFloatingTopology(topology) {
	return topology.originNodeId === UNASSIGNED_NODE_ID || topology.targetNodeId === UNASSIGNED_NODE_ID;
}
// src/utils/pureRead.ts
/** Exposes a pure synchronous lookup as a Pinia getter, so calls skip the action wrapper. */
function pureRead(read) {
	return computed(() => read);
}
// src/stores/linkStore.ts
function patchedEndpoints(topology, patch) {
	return {
		originNodeId: patch.originNodeId ?? topology.originNodeId,
		originSlot: patch.originSlot ?? topology.originSlot,
		targetNodeId: patch.targetNodeId ?? topology.targetNodeId,
		targetSlot: patch.targetSlot ?? topology.targetSlot
	};
}
function targetKey(graphId, nodeId, slot) {
	return `${graphId}:${nodeId}:${slot}`;
}
function originKey(graphId, nodeId, slot) {
	return `${graphId}:${nodeId}:${slot}`;
}
var EMPTY_LINKS = /* @__PURE__ */ new Set();
/**
* A link is keyed by its target input slot only when that slot uniquely
* identifies it. Floating links (either endpoint unassigned) can share an
* input slot with a real link and are not queried by target.
*/
function hasUniqueTarget(topology) {
	return !isFloatingTopology(topology);
}
/**
* Link topology store, partitioned by root and owning graph. At most one live
* link can target a given input slot, so the target index answers the dominant
* query ("is this input connected, and by what?") in one lookup. The root
* bucket's link-id map is the identity authority; owner and slot maps are
* derived indexes.
*/
var useLinkStore = defineStore("link", () => {
	const roots = reactive(/* @__PURE__ */ new Map());
	const revision = shallowRef(0);
	function getRevision() {
		return revision.value;
	}
	function rootBucket(rootGraphId) {
		const existing = roots.get(rootGraphId);
		if (existing) return existing;
		const created = reactive({
			byId: /* @__PURE__ */ new Map(),
			idsByOwner: /* @__PURE__ */ new Map(),
			targetIndex: /* @__PURE__ */ new Map(),
			originIndex: /* @__PURE__ */ new Map()
		});
		roots.set(rootGraphId, created);
		return created;
	}
	function indexOrigin(bucket, topology) {
		if (isFloatingTopology(topology)) return;
		const key = originKey(topology.graphId, topology.originNodeId, topology.originSlot);
		const existing = bucket.originIndex.get(key);
		if (existing) {
			existing.add(toRaw(topology));
			return;
		}
		bucket.originIndex.set(key, reactive(/* @__PURE__ */ new Set([toRaw(topology)])));
	}
	function unindexOrigin(bucket, topology) {
		const key = originKey(topology.graphId, topology.originNodeId, topology.originSlot);
		const links = bucket.originIndex.get(key);
		if (!links?.delete(toRaw(topology))) return;
		if (!links.size) bucket.originIndex.delete(key);
	}
	/** Places a link whose target availability has already been validated. */
	function placeValidated(bucket, topology) {
		const placed = reactive(topology);
		bucket.byId.set(placed.id, placed);
		const ownerIds = bucket.idsByOwner.get(placed.graphId);
		if (ownerIds) ownerIds.add(placed.id);
		else bucket.idsByOwner.set(placed.graphId, reactive(/* @__PURE__ */ new Set([placed.id])));
		if (hasUniqueTarget(topology)) {
			const key = targetKey(topology.graphId, topology.targetNodeId, topology.targetSlot);
			bucket.targetIndex.set(key, placed);
		}
		indexOrigin(bucket, placed);
		return placed;
	}
	/**
	* @returns The registered topology. Re-registering the same raw topology
	* under the same owner returns the incumbent; `undefined` means a distinct
	* topology occupies its ID or non-floating target slot.
	*/
	function registerLink(scope, topology) {
		const incumbent = roots.get(scope.rootGraphId)?.byId.get(topology.id);
		if (toRaw(incumbent) === toRaw(topology) && incumbent?.graphId === scope.owningGraphId) return incumbent;
		return replaceLink(scope, void 0, topology);
	}
	function canPlaceReplacement(scope, bucket, replacement, replaced) {
		const incumbent = bucket?.byId.get(replacement.id);
		if (incumbent && (!replaced || toRaw(incumbent) !== toRaw(replaced))) {
			console.error(`Link ${replacement.id} belongs to graph ${incumbent.graphId}; graph ${scope.owningGraphId} cannot overwrite it.`);
			return false;
		}
		if (replaced && (!bucket || !ownsPlacement(scope, bucket, replaced))) return false;
		return true;
	}
	function targetSlotIsAvailable(bucket, scope, replacement, expected) {
		if (!hasUniqueTarget(replacement)) return true;
		const key = targetKey(scope.owningGraphId, replacement.targetNodeId, replacement.targetSlot);
		const existing = bucket?.targetIndex.get(key);
		if (toRaw(existing) !== toRaw(expected)) {
			console.error(`Link target slot ${key} is already occupied`);
			return false;
		}
		return true;
	}
	function displaceForReplacement(targetBucket, expected, replaced) {
		if (expected) displace(targetBucket, expected);
		if (replaced && toRaw(replaced) !== toRaw(expected)) displace(targetBucket, replaced);
	}
	/** Atomically replaces an expected target occupant with a new link. */
	function replaceLink(scope, expected, replacement, replaced) {
		const bucket = roots.get(scope.rootGraphId);
		if (expected && (!bucket || !ownsPlacement(scope, bucket, expected))) return;
		if (!canPlaceReplacement(scope, bucket, replacement, replaced)) return;
		if (!targetSlotIsAvailable(bucket, scope, replacement, expected)) return;
		const targetBucket = bucket ?? rootBucket(scope.rootGraphId);
		displaceForReplacement(targetBucket, expected, replaced);
		const placed = placeValidated(targetBucket, Object.assign(replacement, { graphId: scope.owningGraphId }));
		revision.value++;
		return placed;
	}
	/** Removes a link placement that has already been validated. */
	function displace(bucket, topology) {
		if (hasUniqueTarget(topology)) {
			const key = targetKey(topology.graphId, topology.targetNodeId, topology.targetSlot);
			if (toRaw(bucket.targetIndex.get(key)) === toRaw(topology)) bucket.targetIndex.delete(key);
		}
		bucket.byId.delete(topology.id);
		const ownerIds = bucket.idsByOwner.get(topology.graphId);
		ownerIds?.delete(topology.id);
		if (ownerIds?.size === 0) bucket.idsByOwner.delete(topology.graphId);
		unindexOrigin(bucket, topology);
	}
	function deleteLink(scope, topology) {
		const bucket = roots.get(scope.rootGraphId);
		if (!bucket || !ownsPlacement(scope, bucket, topology)) return false;
		displace(bucket, topology);
		if (bucket.byId.size === 0) roots.delete(scope.rootGraphId);
		revision.value++;
		return true;
	}
	function ownsPlacement(scope, bucket, topology) {
		return topology.graphId === scope.owningGraphId && toRaw(bucket.byId.get(topology.id)) === toRaw(topology);
	}
	function validateEndpointUpdates(scope, updates, vacating = []) {
		const bucket = roots.get(scope.rootGraphId);
		const participants = [...updates.map(({ topology }) => toRaw(topology)), ...vacating.map((topology) => toRaw(topology))];
		if (new Set(participants).size !== participants.length) return {
			code: "duplicate-topology",
			message: "A link topology may only appear once in an endpoint batch"
		};
		for (const topology of participants) if (!bucket || !ownsPlacement(scope, bucket, topology)) return {
			code: "unowned-topology",
			message: `Link ${topology.id} does not own its current placement`
		};
		const finalOwners = /* @__PURE__ */ new Set();
		for (const { topology, patch } of updates) {
			const final = {
				...toRaw(topology),
				...patchedEndpoints(topology, patch)
			};
			if (!hasUniqueTarget(final)) continue;
			const key = targetKey(topology.graphId, final.targetNodeId, final.targetSlot);
			if (finalOwners.has(key)) return {
				code: "duplicate-target",
				message: `Multiple links target input slot ${final.targetNodeId}:${final.targetSlot}`
			};
			finalOwners.add(key);
			const incumbent = bucket?.targetIndex.get(key);
			if (incumbent && !participants.includes(toRaw(incumbent))) return {
				code: "occupied-target",
				message: `Link target slot ${final.targetNodeId}:${final.targetSlot} is already occupied`
			};
		}
	}
	/** Atomically validates and applies endpoint updates and removals. */
	function updateEndpoints(scope, updates, removals = []) {
		const error = validateEndpointUpdates(scope, updates, removals);
		if (error) return {
			ok: false,
			error
		};
		const bucket = rootBucket(scope.rootGraphId);
		for (const { topology } of updates) displace(bucket, topology);
		for (const topology of removals) displace(bucket, topology);
		const value = updates.map(({ topology, patch }) => {
			Object.assign(reactive(topology), patchedEndpoints(topology, patch));
			return placeValidated(bucket, topology);
		});
		if (bucket.byId.size === 0) roots.delete(scope.rootGraphId);
		revision.value++;
		return {
			ok: true,
			value
		};
	}
	/** Applies one endpoint patch atomically. */
	function updateEndpoint(scope, topology, patch) {
		const result = updateEndpoints(scope, [{
			topology,
			patch
		}]);
		return result.ok ? {
			ok: true,
			value: result.value[0]
		} : result;
	}
	function isInputSlotConnected(scope, nodeId, slot) {
		return roots.get(scope.rootGraphId)?.targetIndex.has(targetKey(scope.owningGraphId, nodeId, slot)) ?? false;
	}
	function getInputSlotLink(scope, nodeId, slot) {
		return roots.get(scope.rootGraphId)?.targetIndex.get(targetKey(scope.owningGraphId, nodeId, slot));
	}
	function isOutputSlotConnected(scope, nodeId, slot) {
		return roots.get(scope.rootGraphId)?.originIndex.has(originKey(scope.owningGraphId, nodeId, slot)) ?? false;
	}
	function getOutputSlotLinks(scope, nodeId, slot) {
		return roots.get(scope.rootGraphId)?.originIndex.get(originKey(scope.owningGraphId, nodeId, slot)) ?? EMPTY_LINKS;
	}
	/** Iterates every registered topology owned by a graph. */
	function* graphTopologies(scope) {
		const bucket = roots.get(scope.rootGraphId);
		const ids = bucket?.idsByOwner.get(scope.owningGraphId);
		if (!bucket || !ids) return;
		for (const id of ids) {
			const topology = bucket.byId.get(id);
			if (topology) yield topology;
		}
	}
	function getTopology(rootGraphId, id) {
		return roots.get(rootGraphId)?.byId.get(id);
	}
	function clearGraph(graphId) {
		if (roots.delete(graphId)) revision.value++;
	}
	function clearOwner(scope) {
		const bucket = roots.get(scope.rootGraphId);
		const ids = bucket?.idsByOwner.get(scope.owningGraphId);
		if (!bucket || !ids) return;
		for (const id of Array.from(ids)) {
			const topology = bucket.byId.get(id);
			if (topology) displace(bucket, topology);
		}
		if (bucket.byId.size === 0) roots.delete(scope.rootGraphId);
		revision.value++;
	}
	return {
		registerLink,
		replaceLink,
		updateEndpoint,
		updateEndpoints,
		validateEndpointUpdates,
		deleteLink,
		isInputSlotConnected,
		getInputSlotLink: pureRead(getInputSlotLink),
		isOutputSlotConnected,
		getOutputSlotLinks,
		getTopology,
		graphTopologies,
		getRevision,
		clearOwner,
		clearGraph
	};
});
// packages/graph-model/src/graphScopeId.ts
function toRootGraphId(value) {
	return value;
}
function toOwningGraphId(value) {
	return value;
}
function graphScopeOf(graph) {
	return {
		rootGraphId: toRootGraphId(graph.rootGraph.id),
		owningGraphId: toOwningGraphId(graph.id)
	};
}
// packages/graph-model/src/nodeIdentification.ts
var UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
var ENCODED_ROOT_LOCATOR_PREFIX = "~root:";
var ENCODED_SUBGRAPH_LOCATOR_PREFIX = "~subgraph:";
function decodeNodeId(value) {
	try {
		const decoded = decodeURIComponent(value);
		return encodeURIComponent(decoded) === value ? toNodeId(decoded) : null;
	} catch {
		return null;
	}
}
function parseEncodedSubgraphLocator(id) {
	const encodedLocator = id.slice(10);
	const separatorIndex = encodedLocator.indexOf(":");
	if (separatorIndex === -1) return null;
	const subgraphUuid = encodedLocator.slice(0, separatorIndex);
	if (!UUID_PATTERN.test(subgraphUuid)) return null;
	const localNodeId = decodeNodeId(encodedLocator.slice(separatorIndex + 1));
	return localNodeId !== null ? {
		subgraphUuid,
		localNodeId
	} : null;
}
function requireNodeIdSegment(value) {
	const nodeId = parseNodeId(value);
	if (!nodeId || nodeId.includes(":")) return null;
	return nodeId;
}
function parseNodeIdSegments(values) {
	const nodeIds = values.map(requireNodeIdSegment);
	return nodeIds.every((nodeId) => nodeId !== null) ? nodeIds : null;
}
function nodeExecutionIdFromString(value) {
	return parseNodeIdSegments(value.split(":")) ? value : null;
}
/**
* Type guard to check if a value is a NodeLocatorId
*/
function isNodeLocatorId(value) {
	return typeof value === "string" && parseNodeLocatorId(value) !== null;
}
/**
* Parse a NodeLocatorId into its components
* @param id The NodeLocatorId to parse
* @returns The subgraph UUID and local node ID, or null if invalid
*/
function parseNodeLocatorId(id) {
	if (id.startsWith(ENCODED_ROOT_LOCATOR_PREFIX)) {
		const localNodeId = decodeNodeId(id.slice(6));
		return localNodeId !== null ? {
			subgraphUuid: null,
			localNodeId
		} : null;
	}
	if (id.startsWith(ENCODED_SUBGRAPH_LOCATOR_PREFIX)) return parseEncodedSubgraphLocator(id);
	const parts = id.split(":");
	if (parts.length === 1) {
		const localNodeId = requireNodeIdSegment(id);
		if (!localNodeId) return null;
		return {
			subgraphUuid: null,
			localNodeId
		};
	}
	if (parts.length !== 2) return null;
	const [subgraphUuid, localNodeIdPart] = parts;
	if (!UUID_PATTERN.test(subgraphUuid)) return null;
	const localNodeId = requireNodeIdSegment(localNodeIdPart);
	if (!localNodeId) return null;
	return {
		subgraphUuid,
		localNodeId
	};
}
function createNodeLocatorId(subgraphUuid, localNodeId) {
	const nodeId = requireNodeIdSegment(localNodeId);
	if (subgraphUuid && !UUID_PATTERN.test(subgraphUuid)) return null;
	if (nodeId) {
		if (!subgraphUuid) return String(nodeId);
		return `${subgraphUuid}:${nodeId}`;
	}
	const encodedNodeId = encodeURIComponent(String(localNodeId));
	return subgraphUuid ? `${ENCODED_SUBGRAPH_LOCATOR_PREFIX}${subgraphUuid}:${encodedNodeId}` : `${ENCODED_ROOT_LOCATOR_PREFIX}${encodedNodeId}`;
}
/**
* Parse a NodeExecutionId into its component node IDs
* @param id The NodeExecutionId to parse
* @returns Array of node IDs from root to target, or null if not an execution ID
*/
function parseNodeExecutionId(id) {
	const executionId = tryNormalizeNodeExecutionId(id);
	if (!executionId) return null;
	return parseNodeIdSegments(executionId.split(":"));
}
function createNodeExecutionId(nodeIds) {
	if (nodeIds.length === 0) return null;
	const nodeIdSegments = parseNodeIdSegments(nodeIds);
	return nodeIdSegments ? nodeExecutionIdFromString(nodeIdSegments.join(":")) : null;
}
/**
* Create a `NodeExecutionId` for a single, already-local node id, tolerating
* a colon inside it.
*
* `createNodeExecutionId` treats every array element as one path SEGMENT and
* rejects a colon inside any of them, because colon is the separator between
* segments once they are joined. That is the right contract for a real
* multi-segment path, but it is too strict for the single-id, no-ancestor
* case some callers hit: a node materialized at the root graph can have a
* raw id that itself contains colons for reasons that have nothing to do
* with subgraph-path encoding (comfy-multi-player's `insert_workflow`
* remapped ids, e.g. `insert:<opId>:root:node:<originalId>`, PM-1580).
* There is no ancestor segment to disambiguate such an id from, so nothing
* is lost by keeping it whole rather than rejecting it outright.
*/
function createLeafNodeExecutionId(nodeId) {
	const strict = createNodeExecutionId([nodeId]);
	if (strict) return strict;
	const bare = parseNodeId(nodeId);
	return bare ? bare : null;
}
function tryNormalizeNodeExecutionId(value) {
	return nodeExecutionIdFromString(String(value));
}
function appendNodeExecutionId(parentExecutionId, childNodeId) {
	const parentNodeIds = parseNodeExecutionId(parentExecutionId);
	if (!parentNodeIds) return null;
	return createNodeExecutionId([...parentNodeIds, childNodeId]);
}
/**
* Returns all ancestor execution IDs for a given execution ID, including itself.
*
* Example: "65:70:63" → ["65", "65:70", "65:70:63"]
*/
function getAncestorExecutionIds(executionId) {
	const nodeIds = parseNodeExecutionId(executionId);
	if (!nodeIds) return [];
	return nodeIds.map((_, index) => createNodeExecutionId(nodeIds.slice(0, index + 1))).filter((id) => id !== null);
}
/**
* Returns all ancestor execution IDs for a given execution ID, excluding itself.
*
* Example: "65:70:63" → ["65", "65:70"]
*/
function getParentExecutionIds(executionId) {
	return getAncestorExecutionIds(executionId).slice(0, -1);
}
/**
* Compare two NodeExecutionIds for ascending numeric sort order.
* Splits each ID by ":" and compares segments numerically left to right.
*
* Example order: "1" < "1:20" < "2" < "10:11:12"
*/
function compareExecutionId(a, b) {
	const parse = (id) => (id ?? "").split(":").map(Number);
	const idA = parse(a);
	const idB = parse(b);
	for (let i = 0; i < Math.max(idA.length, idB.length); i++) {
		const segA = idA[i] ?? 0;
		const segB = idB[i] ?? 0;
		const diff = (Number.isNaN(segA) ? 0 : segA) - (Number.isNaN(segB) ? 0 : segB);
		if (diff !== 0) return diff;
	}
	return 0;
}
// src/lib/litegraph/src/litegraphInstance.ts
/**
* Late-bound holder for the {@link LiteGraphGlobal} singleton.
*
* This module imports `LiteGraphGlobal` as a type only, so it has no runtime
* dependencies. Modules in the widget initialisation chain (e.g. `draw.ts`,
* imported transitively by `BaseWidget`) can read singleton constants through
* {@link litegraph} without importing the `litegraph` barrel — which would
* re-enter the barrel mid-initialisation and evaluate
* `LegacyWidget extends BaseWidget` before `BaseWidget` is defined.
*
* The barrel constructs the singleton and calls {@link registerLiteGraphInstance}.
*/
var instance = null;
var LiteGraph;
function registerLiteGraphInstance(value) {
	instance = value;
	LiteGraph = value;
	globalThis.__COMFY_LITEGRAPH_INSTANCE__ = value;
}
function litegraph() {
	if (!instance) throw new Error("LiteGraph singleton accessed before initialisation");
	return instance;
}
// packages/graph-model/src/globalEnums.ts
/** Node slot type - input or output */
var NodeSlotType = /* @__PURE__ */ function(NodeSlotType) {
	NodeSlotType[NodeSlotType["INPUT"] = 1] = "INPUT";
	NodeSlotType[NodeSlotType["OUTPUT"] = 2] = "OUTPUT";
	return NodeSlotType;
}({});
/** Shape that an object will render as - used by nodes and slots */
var RenderShape = /* @__PURE__ */ function(RenderShape) {
	/** Rectangle with square corners */
	RenderShape[RenderShape["BOX"] = 1] = "BOX";
	/** Rounded rectangle */
	RenderShape[RenderShape["ROUND"] = 2] = "ROUND";
	/** Circle is circle */
	RenderShape[RenderShape["CIRCLE"] = 3] = "CIRCLE";
	/** Two rounded corners: top left & bottom right */
	RenderShape[RenderShape["CARD"] = 4] = "CARD";
	/** Slot shape: Arrow */
	RenderShape[RenderShape["ARROW"] = 5] = "ARROW";
	/** Slot shape: Grid */
	RenderShape[RenderShape["GRID"] = 6] = "GRID";
	/** Slot shape: Hollow circle  */
	RenderShape[RenderShape["HollowCircle"] = 7] = "HollowCircle";
	return RenderShape;
}({});
/** Bit flags used to indicate what the pointer is currently hovering over. */
var CanvasItem = /* @__PURE__ */ function(CanvasItem) {
	/** No items / none */
	CanvasItem[CanvasItem["Nothing"] = 0] = "Nothing";
	/** At least one node */
	CanvasItem[CanvasItem["Node"] = 1] = "Node";
	/** At least one group */
	CanvasItem[CanvasItem["Group"] = 2] = "Group";
	/** A reroute (not its path) */
	CanvasItem[CanvasItem["Reroute"] = 4] = "Reroute";
	/** The path of a link */
	CanvasItem[CanvasItem["Link"] = 8] = "Link";
	/** A reroute slot */
	CanvasItem[CanvasItem["RerouteSlot"] = 32] = "RerouteSlot";
	/** A subgraph input or output node */
	CanvasItem[CanvasItem["SubgraphIoNode"] = 64] = "SubgraphIoNode";
	/** A subgraph input or output slot */
	CanvasItem[CanvasItem["SubgraphIoSlot"] = 128] = "SubgraphIoSlot";
	return CanvasItem;
}({});
/** The direction that a link point will flow towards - e.g. horizontal outputs are right by default */
var LinkDirection = /* @__PURE__ */ function(LinkDirection) {
	LinkDirection[LinkDirection["NONE"] = 0] = "NONE";
	LinkDirection[LinkDirection["UP"] = 1] = "UP";
	LinkDirection[LinkDirection["DOWN"] = 2] = "DOWN";
	LinkDirection[LinkDirection["LEFT"] = 3] = "LEFT";
	LinkDirection[LinkDirection["RIGHT"] = 4] = "RIGHT";
	LinkDirection[LinkDirection["CENTER"] = 5] = "CENTER";
	return LinkDirection;
}({});
/** The path calculation that links follow */
var LinkRenderType = /* @__PURE__ */ function(LinkRenderType) {
	LinkRenderType[LinkRenderType["HIDDEN_LINK"] = -1] = "HIDDEN_LINK";
	/** Juts out from the input & output a little @see LinkDirection, then a straight line between them */
	LinkRenderType[LinkRenderType["STRAIGHT_LINK"] = 0] = "STRAIGHT_LINK";
	/** 90° angles, clean and box-like */
	LinkRenderType[LinkRenderType["LINEAR_LINK"] = 1] = "LINEAR_LINK";
	/** Smooth curved links - default */
	LinkRenderType[LinkRenderType["SPLINE_LINK"] = 2] = "SPLINE_LINK";
	return LinkRenderType;
}({});
/** The marker in the middle of a link */
var LinkMarkerShape = /* @__PURE__ */ function(LinkMarkerShape) {
	/** Do not display markers */
	LinkMarkerShape[LinkMarkerShape["None"] = 0] = "None";
	/** Circles (default) */
	LinkMarkerShape[LinkMarkerShape["Circle"] = 1] = "Circle";
	/** Directional arrows */
	LinkMarkerShape[LinkMarkerShape["Arrow"] = 2] = "Arrow";
	return LinkMarkerShape;
}({});
var TitleMode = /* @__PURE__ */ function(TitleMode) {
	TitleMode[TitleMode["NORMAL_TITLE"] = 0] = "NORMAL_TITLE";
	TitleMode[TitleMode["NO_TITLE"] = 1] = "NO_TITLE";
	TitleMode[TitleMode["TRANSPARENT_TITLE"] = 2] = "TRANSPARENT_TITLE";
	TitleMode[TitleMode["AUTOHIDE_TITLE"] = 3] = "AUTOHIDE_TITLE";
	return TitleMode;
}({});
var LGraphEventMode = /* @__PURE__ */ function(LGraphEventMode) {
	LGraphEventMode[LGraphEventMode["ALWAYS"] = 0] = "ALWAYS";
	LGraphEventMode[LGraphEventMode["ON_EVENT"] = 1] = "ON_EVENT";
	LGraphEventMode[LGraphEventMode["NEVER"] = 2] = "NEVER";
	LGraphEventMode[LGraphEventMode["ON_TRIGGER"] = 3] = "ON_TRIGGER";
	LGraphEventMode[LGraphEventMode["BYPASS"] = 4] = "BYPASS";
	return LGraphEventMode;
}({});
/** Bit flags used to indicate what the pointer is currently hovering over. */
var Alignment = /* @__PURE__ */ function(Alignment) {
	/** No items / none */
	Alignment[Alignment["None"] = 0] = "None";
	/** Top */
	Alignment[Alignment["Top"] = 1] = "Top";
	/** Bottom */
	Alignment[Alignment["Bottom"] = 2] = "Bottom";
	/** Vertical middle */
	Alignment[Alignment["Middle"] = 4] = "Middle";
	/** Left */
	Alignment[Alignment["Left"] = 8] = "Left";
	/** Right */
	Alignment[Alignment["Right"] = 16] = "Right";
	/** Horizontal centre */
	Alignment[Alignment["Centre"] = 32] = "Centre";
	/** Top left */
	Alignment[Alignment["TopLeft"] = 9] = "TopLeft";
	/** Top side, horizontally centred */
	Alignment[Alignment["TopCentre"] = 33] = "TopCentre";
	/** Top right */
	Alignment[Alignment["TopRight"] = 17] = "TopRight";
	/** Left side, vertically centred */
	Alignment[Alignment["MidLeft"] = 12] = "MidLeft";
	/** Middle centre */
	Alignment[Alignment["MidCentre"] = 36] = "MidCentre";
	/** Right side, vertically centred */
	Alignment[Alignment["MidRight"] = 20] = "MidRight";
	/** Bottom left */
	Alignment[Alignment["BottomLeft"] = 10] = "BottomLeft";
	/** Bottom side, horizontally centred */
	Alignment[Alignment["BottomCentre"] = 34] = "BottomCentre";
	/** Bottom right */
	Alignment[Alignment["BottomRight"] = 18] = "BottomRight";
	return Alignment;
}({});
/**
* Checks if the bitwise {@link flag} is set in the {@link flagSet}.
* @param flagSet The unknown set of flags - will be checked for the presence of {@link flag}
* @param flag The flag to check for
* @returns `true` if the flag is set, `false` otherwise.
*/
function hasFlag(flagSet, flag) {
	return (flagSet & flag) === flag;
}
// src/renderer/core/canvas/canvasViewport.ts
var appliedViewportByCanvas = /* @__PURE__ */ new WeakMap();
var autoSizedStyleByCanvas = /* @__PURE__ */ new WeakMap();
var sizeOwnershipByCanvas = /* @__PURE__ */ new WeakMap();
function probeCssSize(canvas) {
	const savedWidth = canvas.width;
	const savedHeight = canvas.height;
	try {
		canvas.width = 0;
		canvas.height = 0;
		const { width, height } = canvas.getBoundingClientRect();
		return {
			width,
			height
		};
	} finally {
		canvas.width = savedWidth;
		canvas.height = savedHeight;
		const dpr = appliedViewportByCanvas.get(canvas)?.dpr ?? 1;
		canvas.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
	}
}
function readContentBox(canvas) {
	const style = getComputedStyle(canvas);
	const horizontalInsets = Number.parseFloat(style.paddingLeft) + Number.parseFloat(style.paddingRight) + Number.parseFloat(style.borderLeftWidth) + Number.parseFloat(style.borderRightWidth);
	const verticalInsets = Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom) + Number.parseFloat(style.borderTopWidth) + Number.parseFloat(style.borderBottomWidth);
	return {
		width: canvas.offsetWidth - (horizontalInsets || 0),
		height: canvas.offsetHeight - (verticalInsets || 0)
	};
}
function isAxisSizedElsewhere(rectSize, requestedSize, backingSize, layoutSize, hasInlineSize) {
	if (!(rectSize > 0 && Math.abs(rectSize - requestedSize) < 1)) return false;
	if (hasInlineSize || backingSize !== layoutSize) return true;
}
function readSizeOwnership(canvas, width, height) {
	const rect = canvas.getBoundingClientRect();
	const layout = readContentBox(canvas);
	const independentWidth = isAxisSizedElsewhere(rect.width, width, canvas.width, layout.width, Boolean(canvas.style.width));
	const independentHeight = isAxisSizedElsewhere(rect.height, height, canvas.height, layout.height, Boolean(canvas.style.height));
	if (independentWidth !== void 0 && independentHeight !== void 0) return {
		independentWidth,
		independentHeight,
		discardedBitmap: false
	};
	const signature = [
		width,
		height,
		rect.width,
		rect.height,
		layout.width,
		layout.height,
		canvas.width,
		canvas.height,
		canvas.style.cssText,
		canvas.className
	].join("|");
	const cached = sizeOwnershipByCanvas.get(canvas);
	if (cached?.signature === signature) return {
		...cached.ownership,
		discardedBitmap: false
	};
	const probed = probeCssSize(canvas);
	const ownership = {
		independentWidth: independentWidth ?? probed.width > 0,
		independentHeight: independentHeight ?? probed.height > 0,
		discardedBitmap: true
	};
	sizeOwnershipByCanvas.set(canvas, {
		signature,
		ownership
	});
	return ownership;
}
/**
* Pins the canvas's logical CSS size, unless something else already owns it.
*
* @returns whether deciding that discarded the canvas bitmap. A caller that
* skips work when nothing resized must still repaint when this is true.
*/
function applyLogicalCanvasStyle(canvas, width, height) {
	if (!(width > 0) || !(height > 0)) return false;
	const { independentWidth, independentHeight, discardedBitmap } = readSizeOwnership(canvas, width, height);
	const { style } = canvas;
	const previousStyle = autoSizedStyleByCanvas.get(canvas) ?? {};
	const nextStyle = { ...previousStyle };
	if (!independentWidth && (!style.width || style.width === previousStyle.width)) {
		style.width = `${width}px`;
		nextStyle.width = style.width;
	}
	if (!independentHeight && (!style.height || style.height === previousStyle.height)) {
		style.height = `${height}px`;
		nextStyle.height = style.height;
	}
	autoSizedStyleByCanvas.set(canvas, nextStyle);
	return discardedBitmap;
}
function normalizeDpr(rawDpr) {
	return rawDpr > 0 && Number.isFinite(rawDpr) ? Math.max(rawDpr, 1) : 1;
}
function readBrowserDpr() {
	return typeof window === "undefined" ? 1 : normalizeDpr(window.devicePixelRatio);
}
function measureViewport(cssWidth, cssHeight, rawDpr) {
	const dpr = normalizeDpr(rawDpr);
	return Object.freeze({
		cssWidth,
		cssHeight,
		dpr,
		physicalWidth: Math.round(cssWidth * dpr),
		physicalHeight: Math.round(cssHeight * dpr)
	});
}
function measureViewportFromElement(element, rawDpr = window.devicePixelRatio) {
	const initialRect = element.getBoundingClientRect();
	if (initialRect.width === 0 || initialRect.height === 0) return measureViewport(initialRect.width, initialRect.height, rawDpr);
	const previousViewport = appliedViewportByCanvas.get(element);
	if (previousViewport && initialRect.width === previousViewport.cssWidth && initialRect.height === previousViewport.cssHeight) return measureViewport(previousViewport.cssWidth, previousViewport.cssHeight, rawDpr);
	const cssSize = probeCssSize(element);
	return measureViewport(cssSize.width || previousViewport?.cssWidth || initialRect.width, cssSize.height || previousViewport?.cssHeight || initialRect.height, rawDpr);
}
function applySurfaceViewport(canvas, viewport) {
	const { physicalWidth, physicalHeight, dpr } = viewport;
	if (canvas.width !== physicalWidth) canvas.width = physicalWidth;
	if (canvas.height !== physicalHeight) canvas.height = physicalHeight;
	canvas.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function applyViewport(viewport, fg, bg, consumer) {
	applySurfaceViewport(fg, viewport);
	if (bg !== fg) applySurfaceViewport(bg, viewport);
	appliedViewportByCanvas.set(fg, viewport);
	appliedViewportByCanvas.set(bg, viewport);
	if (consumer) {
		consumer.dpr = viewport.dpr;
		consumer.ds.setViewportSize(viewport.cssWidth, viewport.cssHeight);
	}
	return viewport;
}
// node_modules/.pnpm/loglevel@1.9.2/node_modules/loglevel/lib/loglevel.js
var require_loglevel = /* @__PURE__ */ __commonJSMin(((exports, module, this$1) => {
	(function(root, definition) {
		"use strict";
		if (typeof define === "function" && define.amd) define(definition);
		else if (typeof module === "object" && module.exports) module.exports = definition();
		else root.log = definition();
	})(this$1, function() {
		"use strict";
		var noop = function() {};
		var undefinedType = "undefined";
		var isIE = typeof window !== undefinedType && typeof window.navigator !== undefinedType && /Trident\/|MSIE /.test(window.navigator.userAgent);
		var logMethods = [
			"trace",
			"debug",
			"info",
			"warn",
			"error"
		];
		var _loggersByName = {};
		var defaultLogger = null;
		function bindMethod(obj, methodName) {
			var method = obj[methodName];
			if (typeof method.bind === "function") return method.bind(obj);
			else try {
				return Function.prototype.bind.call(method, obj);
			} catch (e) {
				return function() {
					return Function.prototype.apply.apply(method, [obj, arguments]);
				};
			}
		}
		function traceForIE() {
			if (console.log) {
				if (console.log.apply) arguments;
				else Function.prototype.apply.apply(console.log, [console, arguments]);
			}
			if (console.trace);
		}
		function realMethod(methodName) {
			if (methodName === "debug") methodName = "log";
			if (typeof console === undefinedType) return false;
			else if (methodName === "trace" && isIE) return traceForIE;
			else if (console[methodName] !== void 0) return bindMethod(console, methodName);
			else if (console.log !== void 0) return bindMethod(console, "log");
			else return noop;
		}
		function replaceLoggingMethods() {
			var level = this.getLevel();
			for (var i = 0; i < logMethods.length; i++) {
				var methodName = logMethods[i];
				this[methodName] = i < level ? noop : this.methodFactory(methodName, level, this.name);
			}
			this.log = this.debug;
			if (typeof console === undefinedType && level < this.levels.SILENT) return "No console available for logging";
		}
		function enableLoggingWhenConsoleArrives(methodName) {
			return function() {
				if (typeof console !== undefinedType) {
					replaceLoggingMethods.call(this);
					this[methodName].apply(this, arguments);
				}
			};
		}
		function defaultMethodFactory(methodName, _level, _loggerName) {
			return realMethod(methodName) || enableLoggingWhenConsoleArrives.apply(this, arguments);
		}
		function Logger(name, factory) {
			var self = this;
			/**
			* The level inherited from a parent logger (or a global default). We
			* cache this here rather than delegating to the parent so that it stays
			* in sync with the actual logging methods that we have installed (the
			* parent could change levels but we might not have rebuilt the loggers
			* in this child yet).
			* @type {number}
			*/
			var inheritedLevel;
			/**
			* The default level for this logger, if any. If set, this overrides
			* `inheritedLevel`.
			* @type {number|null}
			*/
			var defaultLevel;
			/**
			* A user-specific level for this logger. If set, this overrides
			* `defaultLevel`.
			* @type {number|null}
			*/
			var userLevel;
			var storageKey = "loglevel";
			if (typeof name === "string") storageKey += ":" + name;
			else if (typeof name === "symbol") storageKey = void 0;
			function persistLevelIfPossible(levelNum) {
				var levelName = (logMethods[levelNum] || "silent").toUpperCase();
				if (typeof window === undefinedType || !storageKey) return;
				try {
					window.localStorage[storageKey] = levelName;
					return;
				} catch (ignore) {}
				try {
					window.document.cookie = encodeURIComponent(storageKey) + "=" + levelName + ";";
				} catch (ignore) {}
			}
			function getPersistedLevel() {
				var storedLevel;
				if (typeof window === undefinedType || !storageKey) return;
				try {
					storedLevel = window.localStorage[storageKey];
				} catch (ignore) {}
				if (typeof storedLevel === undefinedType) try {
					var cookie = window.document.cookie;
					var cookieName = encodeURIComponent(storageKey);
					var location = cookie.indexOf(cookieName + "=");
					if (location !== -1) storedLevel = /^([^;]+)/.exec(cookie.slice(location + cookieName.length + 1))[1];
				} catch (ignore) {}
				if (self.levels[storedLevel] === void 0) storedLevel = void 0;
				return storedLevel;
			}
			function clearPersistedLevel() {
				if (typeof window === undefinedType || !storageKey) return;
				try {
					window.localStorage.removeItem(storageKey);
				} catch (ignore) {}
				try {
					window.document.cookie = encodeURIComponent(storageKey) + "=; expires=Thu, 01 Jan 1970 00:00:00 UTC";
				} catch (ignore) {}
			}
			function normalizeLevel(input) {
				var level = input;
				if (typeof level === "string" && self.levels[level.toUpperCase()] !== void 0) level = self.levels[level.toUpperCase()];
				if (typeof level === "number" && level >= 0 && level <= self.levels.SILENT) return level;
				else throw new TypeError("log.setLevel() called with invalid level: " + input);
			}
			self.name = name;
			self.levels = {
				"TRACE": 0,
				"DEBUG": 1,
				"INFO": 2,
				"WARN": 3,
				"ERROR": 4,
				"SILENT": 5
			};
			self.methodFactory = factory || defaultMethodFactory;
			self.getLevel = function() {
				if (userLevel != null) return userLevel;
				else if (defaultLevel != null) return defaultLevel;
				else return inheritedLevel;
			};
			self.setLevel = function(level, persist) {
				userLevel = normalizeLevel(level);
				if (persist !== false) persistLevelIfPossible(userLevel);
				return replaceLoggingMethods.call(self);
			};
			self.setDefaultLevel = function(level) {
				defaultLevel = normalizeLevel(level);
				if (!getPersistedLevel()) self.setLevel(level, false);
			};
			self.resetLevel = function() {
				userLevel = null;
				clearPersistedLevel();
				replaceLoggingMethods.call(self);
			};
			self.enableAll = function(persist) {
				self.setLevel(self.levels.TRACE, persist);
			};
			self.disableAll = function(persist) {
				self.setLevel(self.levels.SILENT, persist);
			};
			self.rebuild = function() {
				if (defaultLogger !== self) inheritedLevel = normalizeLevel(defaultLogger.getLevel());
				replaceLoggingMethods.call(self);
				if (defaultLogger === self) for (var childName in _loggersByName) _loggersByName[childName].rebuild();
			};
			inheritedLevel = normalizeLevel(defaultLogger ? defaultLogger.getLevel() : "WARN");
			var initialLevel = getPersistedLevel();
			if (initialLevel != null) userLevel = normalizeLevel(initialLevel);
			replaceLoggingMethods.call(self);
		}
		defaultLogger = new Logger();
		defaultLogger.getLogger = function getLogger(name) {
			if (typeof name !== "symbol" && typeof name !== "string" || name === "") throw new TypeError("You must supply a name when creating a logger.");
			var logger = _loggersByName[name];
			if (!logger) logger = _loggersByName[name] = new Logger(name, defaultLogger.methodFactory);
			return logger;
		};
		var _log = typeof window !== undefinedType ? window.log : void 0;
		defaultLogger.noConflict = function() {
			if (typeof window !== undefinedType && window.log === defaultLogger) window.log = _log;
			return defaultLogger;
		};
		defaultLogger.getLoggers = function getLoggers() {
			return _loggersByName;
		};
		defaultLogger["default"] = defaultLogger;
		return defaultLogger;
	});
}));
// packages/graph-model/src/groupId.ts
var import_loglevel = /* @__PURE__ */ __toESM(require_loglevel(), 1);
function toGroupId(value) {
	return value;
}
// src/renderer/core/layout/utils/nodeSizeUtil.ts
var removeNodeTitleHeight = (height) => Math.max(0, height - (litegraph().NODE_TITLE_HEIGHT || 0));
// src/renderer/core/layout/constants.ts
/**
* Layout System Constants
*
* Centralized configuration values for the layout system.
* These values control spatial indexing, performance, and behavior.
*/
/**
* QuadTree configuration for spatial indexing
*/
var QUADTREE_CONFIG = {
	/** Default bounds for the QuadTree - covers a large canvas area */
	DEFAULT_BOUNDS: {
		x: -1e4,
		y: -1e4,
		width: 2e4,
		height: 2e4
	},
	/** Maximum tree depth to prevent excessive subdivision */
	MAX_DEPTH: 6,
	/** Maximum items per node before subdivision */
	MAX_ITEMS_PER_NODE: 4
};
/**
* Performance and optimization settings
*/
var PERFORMANCE_CONFIG = {
	/** RAF-based change detection interval (roughly 60fps) */
	CHANGE_DETECTION_INTERVAL: 16,
	/** Spatial query cache TTL in milliseconds */
	SPATIAL_CACHE_TTL: 1e3,
	/** Maximum cache size for spatial queries */
	SPATIAL_CACHE_MAX_SIZE: 100,
	/** Batch update delay in milliseconds */
	BATCH_UPDATE_DELAY: 4
};
/**
* Actor identifiers
*/
var ACTOR_CONFIG = {
	/** Prefix for auto-generated actor IDs */
	USER_PREFIX: "user-",
	/** Length of random suffix for actor IDs */
	ID_LENGTH: 9
};
// src/renderer/core/layout/types.ts
var LayoutSource = /* @__PURE__ */ function(LayoutSource) {
	LayoutSource["Canvas"] = "canvas";
	LayoutSource["Vue"] = "vue";
	return LayoutSource;
}({});
// src/renderer/core/layout/utils/geometry.ts
function toPoint(x, y) {
	return {
		x,
		y
	};
}
function isPointEqual(a, b) {
	return a.x === b.x && a.y === b.y;
}
function isBoundsEqual(a, b) {
	return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
}
function isBoundsObject(value) {
	if (typeof value !== "object" || value === null) return false;
	const v = value;
	return typeof v.x === "number" && typeof v.y === "number" && typeof v.width === "number" && typeof v.height === "number";
}
// src/renderer/core/layout/utils/layoutMath.ts
function pointInBounds(point, bounds) {
	return point.x >= bounds.x && point.x <= bounds.x + bounds.width && point.y >= bounds.y && point.y <= bounds.y + bounds.height;
}
function segmentTouchesBounds(a, b, bounds) {
	if (![
		a.x,
		a.y,
		b.x,
		b.y
	].every(Number.isFinite)) return false;
	const left = bounds.x;
	const right = bounds.x + bounds.width;
	const top = bounds.y;
	const bottom = bounds.y + bounds.height;
	let tMin = 0;
	let tMax = 1;
	const dx = b.x - a.x;
	const dy = b.y - a.y;
	const clips = [
		[-dx, a.x - left],
		[dx, right - a.x],
		[-dy, a.y - top],
		[dy, bottom - a.y]
	];
	for (const [p, q] of clips) {
		if (p === 0) {
			if (q < 0) return false;
			continue;
		}
		const t = q / p;
		if (p < 0) tMin = Math.max(tMin, t);
		else tMax = Math.min(tMax, t);
		if (tMin > tMax) return false;
	}
	return true;
}
function polylineIntersectsBounds(points, bounds) {
	for (let i = 1; i < points.length; i++) if (segmentTouchesBounds(points[i - 1], points[i], bounds)) return true;
	return false;
}
// src/renderer/core/layout/utils/layoutUtils.ts
/**
* Creates a unique key for identifying link segments in spatial indexes
*/
function makeLinkSegmentKey(linkId, rerouteId) {
	return `${linkId}:${rerouteId ?? "final"}`;
}
// src/renderer/core/layout/utils/mappers.ts
var DEFAULT_NODE_RECT = [
	0,
	0,
	100,
	50
];
function layoutToYNode(layout) {
	const ynode = new YMap();
	ynode.set("id", layout.id);
	ynode.set("rect", [
		layout.position.x,
		layout.position.y,
		layout.size.width,
		layout.size.height
	]);
	ynode.set("zIndex", layout.zIndex);
	ynode.set("visible", layout.visible);
	return ynode;
}
function yNodeRect(ynode) {
	return ynode.get("rect") ?? DEFAULT_NODE_RECT;
}
function yNodeToLayout(ynode) {
	const [x, y, width, height] = yNodeRect(ynode);
	return {
		id: parseNodeId(ynode.get("id")) ?? toNodeId("unknown-node"),
		position: {
			x,
			y
		},
		size: {
			width,
			height
		},
		bounds: {
			x,
			y,
			width,
			height
		},
		zIndex: ynode.get("zIndex") ?? 0,
		visible: ynode.get("visible") ?? true
	};
}
var DEFAULT_GROUP_RECT = [
	0,
	0,
	140,
	80
];
function layoutToYGroup(layout) {
	const ygroup = new YMap();
	ygroup.set("id", layout.id);
	ygroup.set("rect", [
		layout.position.x,
		layout.position.y,
		layout.size.width,
		layout.size.height
	]);
	return ygroup;
}
function setYGroupRect(ygroup, position, size) {
	ygroup.set("rect", [
		position.x,
		position.y,
		size.width,
		size.height
	]);
}
function yGroupToLayout(ygroup, groupId) {
	const [x, y, width, height] = ygroup.get("rect") ?? DEFAULT_GROUP_RECT;
	const storedId = ygroup.get("id");
	return {
		id: typeof storedId === "number" ? toGroupId(storedId) : groupId,
		position: {
			x,
			y
		},
		size: {
			width,
			height
		}
	};
}
// src/renderer/core/spatial/QuadTree.ts
var QuadNode = class QuadNode {
	bounds;
	depth;
	maxDepth;
	maxItems;
	items = [];
	children = null;
	divided = false;
	constructor(bounds, depth = 0, maxDepth = 5, maxItems = 4) {
		this.bounds = bounds;
		this.depth = depth;
		this.maxDepth = maxDepth;
		this.maxItems = maxItems;
	}
	insert(item) {
		if (!this.contains(item.bounds)) return false;
		if (this.items.length < this.maxItems && !this.divided) {
			this.items.push(item);
			return true;
		}
		if (!this.divided && this.depth < this.maxDepth) this.subdivide();
		if (this.divided && this.children) {
			for (const child of this.children) if (child.insert(item)) return true;
		}
		this.items.push(item);
		return true;
	}
	remove(item) {
		const index = this.items.findIndex((i) => i.id === item.id);
		if (index !== -1) {
			this.items.splice(index, 1);
			return true;
		}
		if (this.divided && this.children) {
			for (const child of this.children) if (child.remove(item)) return true;
		}
		return false;
	}
	query(searchBounds, found = []) {
		if (!this.intersects(searchBounds)) return found;
		for (const item of this.items) if (this.boundsIntersect(item.bounds, searchBounds)) found.push(item);
		if (this.divided && this.children) for (const child of this.children) child.query(searchBounds, found);
		return found;
	}
	subdivide() {
		const { x, y, width, height } = this.bounds;
		const halfWidth = width / 2;
		const halfHeight = height / 2;
		this.children = [
			new QuadNode({
				x,
				y,
				width: halfWidth,
				height: halfHeight
			}, this.depth + 1, this.maxDepth, this.maxItems),
			new QuadNode({
				x: x + halfWidth,
				y,
				width: halfWidth,
				height: halfHeight
			}, this.depth + 1, this.maxDepth, this.maxItems),
			new QuadNode({
				x,
				y: y + halfHeight,
				width: halfWidth,
				height: halfHeight
			}, this.depth + 1, this.maxDepth, this.maxItems),
			new QuadNode({
				x: x + halfWidth,
				y: y + halfHeight,
				width: halfWidth,
				height: halfHeight
			}, this.depth + 1, this.maxDepth, this.maxItems)
		];
		this.divided = true;
		const itemsToRedistribute = [...this.items];
		this.items = [];
		for (const item of itemsToRedistribute) {
			let inserted = false;
			for (const child of this.children) if (child.insert(item)) {
				inserted = true;
				break;
			}
			if (!inserted) this.items.push(item);
		}
	}
	contains(itemBounds) {
		return itemBounds.x >= this.bounds.x && itemBounds.y >= this.bounds.y && itemBounds.x + itemBounds.width <= this.bounds.x + this.bounds.width && itemBounds.y + itemBounds.height <= this.bounds.y + this.bounds.height;
	}
	intersects(searchBounds) {
		return this.boundsIntersect(this.bounds, searchBounds);
	}
	boundsIntersect(a, b) {
		return !(a.x + a.width < b.x || b.x + b.width < a.x || a.y + a.height < b.y || b.y + b.height < a.y);
	}
	getDebugInfo() {
		return {
			bounds: this.bounds,
			depth: this.depth,
			itemCount: this.items.length,
			divided: this.divided,
			children: this.children?.map((child) => child.getDebugInfo())
		};
	}
};
var QuadTree = class {
	root;
	itemMap = /* @__PURE__ */ new Map();
	options;
	constructor(bounds, options = {}) {
		this.options = {
			maxDepth: options.maxDepth ?? 5,
			maxItemsPerNode: options.maxItemsPerNode ?? 4,
			minNodeSize: options.minNodeSize ?? 50
		};
		this.root = new QuadNode(bounds, 0, this.options.maxDepth, this.options.maxItemsPerNode);
	}
	insert(id, bounds, data) {
		const item = {
			id,
			bounds,
			data
		};
		if (this.itemMap.has(id)) this.remove(id);
		const success = this.root.insert(item);
		if (success) this.itemMap.set(id, item);
		return success;
	}
	remove(id) {
		const item = this.itemMap.get(id);
		if (!item) return false;
		const success = this.root.remove(item);
		if (success) this.itemMap.delete(id);
		return success;
	}
	update(id, newBounds) {
		const item = this.itemMap.get(id);
		if (!item) return false;
		const data = item.data;
		this.remove(id);
		return this.insert(id, newBounds, data);
	}
	query(searchBounds) {
		return this.root.query(searchBounds).map((item) => item.data);
	}
	clear() {
		this.root = new QuadNode(this.root["bounds"], 0, this.options.maxDepth, this.options.maxItemsPerNode);
		this.itemMap.clear();
	}
	get size() {
		return this.itemMap.size;
	}
	getDebugInfo() {
		return {
			size: this.size,
			tree: this.root.getDebugInfo()
		};
	}
};
// src/renderer/core/spatial/SpatialIndex.ts
/**
* Spatial Index Manager
*
* Manages spatial indexing for efficient node queries based on bounds.
* Uses QuadTree for fast spatial lookups with caching for performance.
*/
/**
* Spatial index manager using QuadTree
*/
var SpatialIndexManager = class {
	quadTree;
	queryCache;
	cacheSize = 0;
	constructor(bounds) {
		this.quadTree = new QuadTree(bounds ?? QUADTREE_CONFIG.DEFAULT_BOUNDS, {
			maxDepth: QUADTREE_CONFIG.MAX_DEPTH,
			maxItemsPerNode: QUADTREE_CONFIG.MAX_ITEMS_PER_NODE
		});
		this.queryCache = /* @__PURE__ */ new Map();
	}
	/**
	* Insert a node into the spatial index
	*/
	insert(nodeId, bounds) {
		this.quadTree.insert(String(nodeId), bounds, nodeId);
		this.invalidateCache();
	}
	/**
	* Update a node's bounds in the spatial index
	*/
	update(nodeId, bounds) {
		this.quadTree.update(String(nodeId), bounds);
		this.invalidateCache();
	}
	/**
	* Batch update multiple nodes' bounds in the spatial index
	* More efficient than calling update() multiple times as it only invalidates cache once
	*/
	batchUpdate(updates) {
		for (const { nodeId, bounds } of updates) this.quadTree.update(String(nodeId), bounds);
		this.invalidateCache();
	}
	/**
	* Remove a node from the spatial index
	*/
	remove(nodeId) {
		this.quadTree.remove(String(nodeId));
		this.invalidateCache();
	}
	/**
	* Query nodes within the given bounds
	*/
	query(bounds) {
		const cacheKey = this.getCacheKey(bounds);
		const cached = this.queryCache.get(cacheKey);
		if (cached) {
			if (Date.now() - cached.timestamp < PERFORMANCE_CONFIG.SPATIAL_CACHE_TTL) return cached.result;
			this.queryCache.delete(cacheKey);
			this.cacheSize--;
		}
		const result = this.quadTree.query(bounds);
		this.addToCache(cacheKey, result);
		return result;
	}
	/**
	* Clear all nodes from the spatial index
	*/
	clear() {
		this.quadTree.clear();
		this.invalidateCache();
	}
	/**
	* Get the current size of the index
	*/
	get size() {
		return this.quadTree.size;
	}
	/**
	* Get debug information about the spatial index
	*/
	getDebugInfo() {
		return {
			quadTreeInfo: this.quadTree.getDebugInfo(),
			cacheSize: this.cacheSize,
			cacheEntries: this.queryCache.size
		};
	}
	/**
	* Generate cache key for bounds
	*/
	getCacheKey(bounds) {
		return `${bounds.x},${bounds.y},${bounds.width},${bounds.height}`;
	}
	/**
	* Add result to cache with LRU eviction
	*/
	addToCache(key, result) {
		if (this.cacheSize >= PERFORMANCE_CONFIG.SPATIAL_CACHE_MAX_SIZE) {
			const oldestKey = this.findOldestCacheEntry();
			if (oldestKey) {
				this.queryCache.delete(oldestKey);
				this.cacheSize--;
			}
		}
		this.queryCache.set(key, {
			result,
			timestamp: Date.now()
		});
		this.cacheSize++;
	}
	/**
	* Find oldest cache entry for LRU eviction
	*/
	findOldestCacheEntry() {
		let oldestKey = null;
		let oldestTime = Infinity;
		for (const [key, entry] of this.queryCache) if (entry.timestamp < oldestTime) {
			oldestTime = entry.timestamp;
			oldestKey = key;
		}
		return oldestKey;
	}
	/**
	* Invalidate all cached queries
	*/
	invalidateCache() {
		this.queryCache.clear();
		this.cacheSize = 0;
	}
};
// src/renderer/core/layout/store/layoutStore.ts
/** Top-level map keys touched by a batch of deep Yjs events. */
function collectEventKeys(events) {
	const keys = /* @__PURE__ */ new Set();
	for (const event of events) if (event.path.length === 0 && event instanceof YMapEvent) event.changes.keys.forEach((_change, key) => keys.add(key));
	else if (typeof event.path[0] === "string") keys.add(event.path[0]);
	return keys;
}
function createLayoutChange(operation) {
	return {
		type: "update",
		nodeIds: [],
		sizeChangedNodeIds: [],
		timestamp: operation.timestamp,
		source: operation.source,
		operation
	};
}
function isNodeRect(value) {
	return Array.isArray(value) && value.length === 4 && value.every((coordinate) => typeof coordinate === "number");
}
var logger = import_loglevel.default.getLogger("LayoutStore");
/** Yjs surfaces its own keys as raw strings; brand them back on the way in. */
function toScopedLayoutKey(key) {
	return key;
}
function makeScopedLayoutKey(graphId, localId) {
	return toScopedLayoutKey(graphId + ":" + localId);
}
/** A UUID never contains `:`, so the first one always ends the graph id. */
function parseLayoutKey(key) {
	const separatorIndex = key.indexOf(":");
	return {
		graphId: key.slice(0, separatorIndex),
		localId: key.slice(separatorIndex + 1)
	};
}
function isSlotOffsetSnapshotEqual(current, next) {
	for (const direction of ["input", "output"]) {
		const currentOffsets = current[direction];
		const nextOffsets = next[direction];
		if (currentOffsets.size !== nextOffsets.size) return false;
		for (const [index, bounds] of nextOffsets) {
			const currentBounds = currentOffsets.get(index);
			if (!currentBounds || !isBoundsEqual(currentBounds, bounds)) return false;
		}
	}
	return true;
}
var layoutStore = new class LayoutStoreImpl {
	static REROUTE_DEFAULTS = {
		id: toRerouteId(0),
		position: {
			x: 0,
			y: 0
		}
	};
	ydoc = new Doc();
	ynodes;
	yreroutes;
	ygroups;
	version = ref(0);
	_nodeGeometryVersion = 0;
	currentActor = `${ACTOR_CONFIG.USER_PREFIX}${Math.random().toString(36).substring(2, 2 + ACTOR_CONFIG.ID_LENGTH)}`;
	changeListeners = /* @__PURE__ */ new Set();
	nodeChangeListeners = /* @__PURE__ */ new Map();
	pendingGlobalChanges = [];
	isGlobalDispatchQueued = false;
	nodeRevisions = shallowReactive(/* @__PURE__ */ new Map());
	pendingGeometryGraphIds = /* @__PURE__ */ new Set();
	geometryListeners = /* @__PURE__ */ new Set();
	pendingGeometryChanges = [];
	isGeometryDispatchQueued = false;
	reportedListenerFailures = {
		geometry: /* @__PURE__ */ new WeakSet(),
		global: /* @__PURE__ */ new WeakSet(),
		node: /* @__PURE__ */ new WeakSet()
	};
	linkLayouts = /* @__PURE__ */ new Map();
	linkSegmentLayouts = /* @__PURE__ */ new Map();
	slotOffsets = /* @__PURE__ */ new Map();
	derivedSlotAnchors = /* @__PURE__ */ new Map();
	contentSizes = /* @__PURE__ */ new Map();
	rerouteLayouts = /* @__PURE__ */ new Map();
	linkSegmentSpatialIndex;
	rerouteSpatialIndex;
	highestZIndex = 0;
	isDraggingVueNodes = ref(false);
	isResizingVueNodes = ref(false);
	/**
	* Number of tracked nodes, without materialising their layouts.
	* Callers that only need a count or emptiness check should prefer this over
	* `getAllNodes()`, which rebuilds the full layout map on every access.
	*/
	get nodeCount() {
		return this.ynodes.size;
	}
	/**
	* Counter bumped when the Yjs-backed node, link and reroute maps change, for
	* use as a cache key.
	*
	* Scope is exactly those maps. Link and reroute *geometry* live in plain
	* Maps that are mutated without bumping this.
	* Anything deriving node geometry from this should also read that geometry
	* from this store, so key and data stay consistent.
	*
	* Local per-peer counter, not a CRDT document version: two peers holding
	* identical layouts will hold different values, so it is not meaningful to
	* compare across peers.
	*/
	get layoutVersion() {
		return this.version.value;
	}
	/**
	* Counter bumped only when node geometry changes: a node is added or
	* removed, or an existing node's position, size or bounds is written.
	*
	* `layoutVersion` counts operations, so it also moves for changes nothing
	* renders from geometry - `setNodeZIndex` alone fires on every widget
	* pointerdown. Consumers that rebuild geometry-derived state should key on
	* this instead, or they repaint for edits that cannot move a pixel.
	*
	* Backed by `observeDeep`, so it covers writes that never touch a top-level
	* key - a move mutates fields inside a node's own map - and therefore also
	* covers remote changes arriving through `applyUpdate`, which run no local
	* operation handler.
	*/
	get nodeGeometryVersion() {
		return this._nodeGeometryVersion;
	}
	constructor() {
		this.ynodes = this.ydoc.getMap("nodes");
		this.yreroutes = this.ydoc.getMap("reroutes");
		this.ygroups = this.ydoc.getMap("groups");
		this.linkSegmentSpatialIndex = new SpatialIndexManager();
		this.rerouteSpatialIndex = new SpatialIndexManager();
		this.ynodes.observeDeep((events) => {
			if (events.some((event) => event.target === this.ynodes && event.changes.keys.size > 0 || event.changes.keys.has("rect"))) this._nodeGeometryVersion++;
			for (const key of collectEventKeys(events)) {
				const nodeKey = toScopedLayoutKey(key);
				const ynode = this.ynodes.get(nodeKey);
				const zIndex = ynode?.get("zIndex");
				if (typeof zIndex === "number") this.highestZIndex = Math.max(this.highestZIndex, zIndex);
				if (ynode) this.triggerNodeLayout(nodeKey);
				else this.nodeRevisions.delete(nodeKey);
				this.pendingGeometryGraphIds.add(parseLayoutKey(key).graphId);
			}
		});
		this.ygroups.observeDeep((events) => {
			for (const key of collectEventKeys(events)) this.pendingGeometryGraphIds.add(parseLayoutKey(key).graphId);
		});
		this.yreroutes.observeDeep((events) => {
			for (const key of collectEventKeys(events)) {
				this.projectReroute(toScopedLayoutKey(key));
				this.pendingGeometryGraphIds.add(parseLayoutKey(key).graphId);
			}
		});
		this.ydoc.on("afterTransaction", () => {
			if (this.pendingGeometryGraphIds.size === 0) return;
			this.version.value++;
			const graphIds = new Set(this.pendingGeometryGraphIds);
			this.pendingGeometryGraphIds.clear();
			this.queueGeometryChange(graphIds);
		});
	}
	getRerouteField(yreroute, field, defaultValue = LayoutStoreImpl.REROUTE_DEFAULTS[field]) {
		return yreroute.get(field) ?? defaultValue;
	}
	getNodeLayout(rootGraphId, nodeId) {
		const ynode = this.ynodes.get(makeScopedLayoutKey(rootGraphId, nodeId));
		return ynode ? yNodeToLayout(ynode) : null;
	}
	triggerNodeLayout(nodeKey) {
		this.nodeRevisions.set(nodeKey, (this.nodeRevisions.get(nodeKey) ?? 0) + 1);
	}
	getNodeLayoutRef(rootGraphId, nodeId) {
		const nodeKey = makeScopedLayoutKey(rootGraphId, nodeId);
		return computed(() => {
			this.nodeRevisions.get(nodeKey);
			return this.getNodeLayout(rootGraphId, nodeId);
		});
	}
	/**
	* Get all groups as a reactive map
	*/
	getAllGroups(rootGraphId) {
		return computed(() => {
			this.version.value;
			const result = /* @__PURE__ */ new Map();
			for (const [key, ygroup] of this.ygroups) {
				const parsed = parseLayoutKey(key);
				if (parsed.graphId !== rootGraphId) continue;
				const groupId = toGroupId(Number(parsed.localId));
				result.set(groupId, yGroupToLayout(ygroup, groupId));
			}
			return result;
		});
	}
	getGroupLayout(rootGraphId, groupId) {
		const ygroup = this.ygroups.get(makeScopedLayoutKey(rootGraphId, groupId));
		return ygroup ? yGroupToLayout(ygroup, groupId) : null;
	}
	get geometryVersion() {
		return this.version.value;
	}
	readNodeRect(rootGraphId, nodeId, out) {
		const rect = this.ynodes.get(makeScopedLayoutKey(rootGraphId, nodeId))?.get("rect");
		if (!isNodeRect(rect)) return false;
		out[0] = rect[0];
		out[1] = rect[1];
		out[2] = rect[2];
		out[3] = rect[3];
		return true;
	}
	contentSizeOf(rootGraphId, nodeId) {
		return this.contentSizes.get(makeScopedLayoutKey(rootGraphId, nodeId));
	}
	reportContentSize(rootGraphId, nodeId, size) {
		const key = makeScopedLayoutKey(rootGraphId, nodeId);
		const previous = this.contentSizes.get(key);
		if (previous?.width === size.width && previous.height === size.height) return;
		this.contentSizes.set(key, size);
	}
	/**
	* Get current version for change detection
	*/
	getVersion() {
		return computed(() => this.version.value);
	}
	/**
	* Update link layout data (for geometry/debug, no separate spatial index)
	*/
	updateLinkLayout(linkId, layout) {
		const existing = this.linkLayouts.get(linkId);
		if (existing && isBoundsEqual(existing.bounds, layout.bounds) && isPointEqual(existing.centerPos, layout.centerPos)) {
			existing.path = layout.path;
			return;
		}
		this.linkLayouts.set(linkId, {
			...layout,
			id: linkId
		});
	}
	/**
	* Delete link layout data
	*/
	deleteLinkLayout(linkId) {
		if (this.linkLayouts.delete(linkId)) this.cleanupLinkSegments(linkId);
	}
	/**
	* Update reroute layout data
	*/
	updateRerouteLayout(rootGraphId, rerouteId, layout) {
		const rerouteKey = makeScopedLayoutKey(rootGraphId, rerouteId);
		const existing = this.rerouteLayouts.get(rerouteKey);
		if (!existing) logger.debug("Adding reroute layout:", {
			rerouteId,
			position: layout.position,
			bounds: layout.bounds
		});
		if (existing) this.rerouteSpatialIndex.update(rerouteKey, layout.bounds);
		else this.rerouteSpatialIndex.insert(rerouteKey, layout.bounds);
		this.rerouteLayouts.set(rerouteKey, layout);
	}
	/**
	* Get link layout data
	*/
	getLinkLayout(linkId) {
		return this.linkLayouts.get(linkId) || null;
	}
	updateNodeSlotOffsets(graphId, nodeId, offsets) {
		const key = makeScopedLayoutKey(graphId, nodeId);
		const next = {
			input: /* @__PURE__ */ new Map(),
			output: /* @__PURE__ */ new Map()
		};
		for (const offset of offsets) next[offset.type].set(offset.index, offset.bounds);
		const current = this.slotOffsets.get(key);
		if (current && isSlotOffsetSnapshotEqual(current, next)) return;
		this.slotOffsets.set(key, next);
		if (current || offsets.length > 0) this.queueGeometryChange(/* @__PURE__ */ new Set([graphId]));
	}
	getSlotBounds(graphId, nodeId, index, type) {
		return this.slotOffsets.get(makeScopedLayoutKey(graphId, nodeId))?.[type].get(index) ?? null;
	}
	/** Publishes a node's derived slot anchors for link endpoints, or forgets them when `anchors` is undefined. The rendering node owns them, so graph clears leave them alone. */
	setDerivedSlotAnchors(rootGraphId, nodeId, anchors) {
		const graphAnchors = this.derivedSlotAnchors.get(rootGraphId);
		if (anchors) {
			if (graphAnchors) graphAnchors.set(nodeId, anchors);
			else this.derivedSlotAnchors.set(rootGraphId, /* @__PURE__ */ new Map([[nodeId, anchors]]));
			return;
		}
		graphAnchors?.delete(nodeId);
		if (graphAnchors?.size === 0) this.derivedSlotAnchors.delete(rootGraphId);
	}
	/** An expanded slot's anchor relative to `node.pos`, from the node's derived body layout. */
	derivedSlotAnchorOf(rootGraphId, nodeId, index, direction) {
		return this.derivedSlotAnchors.get(rootGraphId)?.get(nodeId)?.[direction].get(index);
	}
	/** Forgets everything the DOM measured for an entity. */
	clearMeasuredGeometry(graphId, nodeId) {
		const key = makeScopedLayoutKey(graphId, nodeId);
		this.contentSizes.delete(key);
		if (this.slotOffsets.delete(key)) this.queueGeometryChange(/* @__PURE__ */ new Set([graphId]));
	}
	/**
	* Get reroute layout data
	*/
	getRerouteLayout(rootGraphId, rerouteId) {
		return this.rerouteLayouts.get(makeScopedLayoutKey(rootGraphId, rerouteId)) ?? null;
	}
	/**
	* Update link segment layout data
	*/
	updateLinkSegmentLayout(linkId, rerouteId, layout) {
		const key = makeLinkSegmentKey(linkId, rerouteId);
		const existing = this.linkSegmentLayouts.get(key);
		if (existing && isBoundsEqual(existing.bounds, layout.bounds) && isPointEqual(existing.centerPos, layout.centerPos)) {
			existing.path = layout.path;
			return;
		}
		const fullLayout = {
			...layout,
			linkId,
			rerouteId
		};
		if (!existing) logger.debug("Adding link segment:", {
			linkId,
			rerouteId,
			bounds: layout.bounds,
			hasPath: !!layout.path
		});
		if (existing) this.linkSegmentSpatialIndex.update(key, layout.bounds);
		else this.linkSegmentSpatialIndex.insert(key, layout.bounds);
		this.linkSegmentLayouts.set(key, fullLayout);
	}
	/**
	* Delete link segment layout data
	*/
	deleteLinkSegmentLayout(linkId, rerouteId) {
		const key = makeLinkSegmentKey(linkId, rerouteId);
		if (this.linkSegmentLayouts.delete(key)) this.linkSegmentSpatialIndex.remove(key);
	}
	/**
	* Query link segment at point (returns structured data)
	*
	* @param dpr Device pixel ratio used to map the CSS-space point into the
	*   canvas's device-pixel-scaled stroke space. Pass the active
	*   `LGraphCanvas.dpr` so this hit-test agrees with `processMouseDown`'s
	*   `isPointInStroke` fallback. Defaults to the normalized browser DPR
	*   for legacy callers without a canvas reference.
	*/
	queryLinkSegmentAtPoint(point, ctx, dpr = readBrowserDpr()) {
		const hitWidth = ctx?.lineWidth ?? 10;
		const halfSize = Math.max(10, hitWidth);
		const searchArea = {
			x: point.x - halfSize,
			y: point.y - halfSize,
			width: halfSize * 2,
			height: halfSize * 2
		};
		const candidateKeys = this.linkSegmentSpatialIndex.query(searchArea);
		if (candidateKeys.length > 0) logger.debug("Checking link segments at point:", {
			point,
			candidateCount: candidateKeys.length,
			tolerance: hitWidth
		});
		for (const key of candidateKeys) {
			const segmentLayout = this.linkSegmentLayouts.get(key);
			if (!segmentLayout) continue;
			if (ctx) {
				if (ctx.isPointInStroke(segmentLayout.path, point.x * dpr, point.y * dpr)) {
					logger.debug("Link segment hit:", {
						linkId: segmentLayout.linkId,
						rerouteId: segmentLayout.rerouteId,
						point
					});
					return {
						linkId: segmentLayout.linkId,
						rerouteId: segmentLayout.rerouteId
					};
				}
			} else if (pointInBounds(point, segmentLayout.bounds)) return {
				linkId: segmentLayout.linkId,
				rerouteId: segmentLayout.rerouteId
			};
		}
		return null;
	}
	/**
	* Query link at point (derived from segment query)
	*/
	queryLinkAtPoint(point, ctx, dpr) {
		const segment = this.queryLinkSegmentAtPoint(point, ctx, dpr);
		return segment ? segment.linkId : null;
	}
	/**
	* Query reroute at point
	*/
	queryRerouteAtPoint(rootGraphId, point) {
		const maxRadius = 20;
		const searchArea = {
			x: point.x - maxRadius,
			y: point.y - maxRadius,
			width: 40,
			height: 40
		};
		const candidateRerouteKeys = this.rerouteSpatialIndex.query(searchArea);
		if (candidateRerouteKeys.length > 0) logger.debug("Checking reroutes at point:", {
			point,
			candidateCount: candidateRerouteKeys.length
		});
		for (const rerouteKey of candidateRerouteKeys) {
			if (parseLayoutKey(rerouteKey).graphId !== rootGraphId) continue;
			const rerouteLayout = this.rerouteLayouts.get(rerouteKey);
			if (rerouteLayout) {
				const dx = point.x - rerouteLayout.position.x;
				const dy = point.y - rerouteLayout.position.y;
				const distance = Math.sqrt(dx * dx + dy * dy);
				if (distance <= rerouteLayout.radius) {
					logger.debug("Reroute hit:", {
						rerouteId: rerouteLayout.id,
						position: rerouteLayout.position,
						distance
					});
					return rerouteLayout;
				}
			}
		}
		return null;
	}
	/**
	* Apply a layout operation using Yjs transactions
	*/
	applyOperation(operation) {
		const stamped = this.stampActor(operation);
		const change = createLayoutChange(stamped);
		const result = {};
		this.ydoc.transact(() => {
			result.applied = this.applyOperationInTransaction(stamped, change);
		}, this.currentActor);
		if (!result.applied) return;
		this.finalizeOperation(change);
	}
	/** Applies several operations in one Yjs transaction. */
	applyOperations(operations) {
		if (operations.length === 0) return;
		const appliedChanges = [];
		this.ydoc.transact(() => {
			for (const operation of operations) {
				const stamped = this.stampActor(operation);
				const change = createLayoutChange(stamped);
				if (this.applyOperationInTransaction(stamped, change)) appliedChanges.push(change);
			}
		}, this.currentActor);
		for (const change of appliedChanges) this.finalizeOperation(change);
	}
	/** Stamps this session's actor on operations that carry none. */
	stampActor(operation) {
		return operation.actor === void 0 ? {
			...operation,
			actor: this.currentActor
		} : operation;
	}
	/**
	* Runs `fn` with every actor-less operation stamped as `actor` instead of
	* this session's actor. The per-mutation command source remote appliers and
	* provenance-aware listeners key on: stamping happens synchronously at
	* apply time, so deferred change delivery still carries the scoped actor on
	* `change.operation.actor`.
	*/
	withActor(actor, fn) {
		const previous = this.currentActor;
		this.currentActor = actor;
		try {
			return fn();
		} finally {
			this.currentActor = previous;
		}
	}
	/**
	* Apply operation within a transaction.
	* @returns Whether the operation changed store state.
	*/
	applyOperationInTransaction(operation, change) {
		switch (operation.type) {
			case "moveNode": return this.handleMoveNode(operation, change);
			case "resizeNode": return this.handleResizeNode(operation, change);
			case "setNodeZIndex": return this.handleSetNodeZIndex(operation, change);
			case "createNode": return this.handleCreateNode(operation, change);
			case "deleteNode": return this.handleDeleteNode(operation, change);
			case "batchUpdateBounds": return this.handleBatchUpdateBounds(operation, change);
			case "createReroute": return this.handleCreateReroute(operation, change);
			case "deleteReroute": return this.handleDeleteReroute(operation, change);
			case "moveReroute": return this.handleMoveReroute(operation, change);
			case "createGroup": {
				const groupKey = makeScopedLayoutKey(operation.graphId, operation.groupId);
				if (this.ygroups.has(groupKey)) return false;
				this.ygroups.set(groupKey, layoutToYGroup(operation.layout));
				change.type = "create";
				return true;
			}
			case "setGroupBounds": return this.handleSetGroupBounds(operation);
			case "deleteGroup": {
				const groupKey = makeScopedLayoutKey(operation.graphId, operation.groupId);
				if (!this.ygroups.has(groupKey)) return false;
				this.ygroups.delete(groupKey);
				change.type = "delete";
				return true;
			}
			case "clearGraph": return this.handleClearGraph(operation.graphId, change);
		}
	}
	handleClearGraph(graphId, change) {
		const prefix = graphId + ":";
		let deleted = false;
		for (const key of Array.from(this.ynodes.keys())) {
			if (!key.startsWith(prefix)) continue;
			this.ynodes.delete(key);
			change.nodeIds.push(toNodeId(parseLayoutKey(key).localId));
			deleted = true;
		}
		for (const key of this.contentSizes.keys()) {
			if (!key.startsWith(prefix)) continue;
			this.contentSizes.delete(key);
		}
		for (const key of this.slotOffsets.keys()) {
			if (!key.startsWith(prefix)) continue;
			this.slotOffsets.delete(key);
		}
		for (const key of Array.from(this.ygroups.keys())) {
			if (!key.startsWith(prefix)) continue;
			this.ygroups.delete(key);
			deleted = true;
		}
		for (const key of Array.from(this.yreroutes.keys())) {
			if (!key.startsWith(prefix)) continue;
			this.yreroutes.delete(key);
			deleted = true;
		}
		change.type = "delete";
		return deleted;
	}
	/**
	* Finalize operation after transaction. Version bumps and node-ref
	* triggers happen in the Yjs observers, which fire for local and
	* external updates alike.
	*/
	finalizeOperation(change) {
		this.queueChange(change);
	}
	/**
	* Subscribe to layout changes
	*/
	onChange(callback) {
		this.changeListeners.add(callback);
		return () => this.changeListeners.delete(callback);
	}
	/**
	* Subscribe to per-transaction geometry notifications. Fires once per Yjs
	* transaction with the set of graph ids whose node, group, or reroute
	* geometry changed — including changes that touch no node (group- or
	* reroute-only edits).
	*/
	onGeometryChange(callback) {
		this.geometryListeners.add(callback);
		return () => this.geometryListeners.delete(callback);
	}
	onNodeChange(rootGraphId, nodeId, callback) {
		const nodeKey = makeScopedLayoutKey(rootGraphId, nodeId);
		const listenersForNode = this.nodeChangeListeners.get(nodeKey) ?? /* @__PURE__ */ new Set();
		listenersForNode.add(callback);
		this.nodeChangeListeners.set(nodeKey, listenersForNode);
		return () => {
			const existingListeners = this.nodeChangeListeners.get(nodeKey);
			if (!existingListeners) return;
			existingListeners.delete(callback);
			if (existingListeners.size === 0) this.nodeChangeListeners.delete(nodeKey);
		};
	}
	/**
	* Claims a stacking order above every node the store has seen. Stacking is
	* the store's own sequence, independent of a node's position in
	* {@link LGraph._nodes}.
	*/
	allocateZIndex() {
		return ++this.highestZIndex;
	}
	/** Drops entity layout owned by a root graph and its subgraph definitions. */
	clearGraph(rootGraphId) {
		this.applyOperation({
			type: "clearGraph",
			graphId: rootGraphId,
			timestamp: Date.now(),
			source: LayoutSource.Canvas
		});
	}
	/**
	* Test-only escape hatch: drops everything, including entity entries that
	* production drops through `detachGraphLayouts`. Calling it with a
	* graph attached desyncs the store from every entity in it.
	*/
	resetForTests() {
		this.highestZIndex = 0;
		this.ydoc.transact(() => {
			this.ynodes.clear();
			this.ygroups.clear();
			this.yreroutes.clear();
			this.rerouteLayouts.clear();
			this.rerouteSpatialIndex.clear();
			this.slotOffsets.clear();
			this.derivedSlotAnchors.clear();
		}, "initialization");
		this.clearViewGeometry();
	}
	/**
	* Drops view-local link geometry and the listeners and queues bound to the
	* graph being left. Entity geometry leaves through `detachGraphLayouts`.
	*/
	clearViewGeometry() {
		this.ydoc.transact(() => {
			this.nodeChangeListeners.clear();
			this.linkSegmentSpatialIndex.clear();
			this.linkLayouts.clear();
			this.linkSegmentLayouts.clear();
			this.contentSizes.clear();
			this.slotOffsets.clear();
			this.pendingGlobalChanges = [];
			this.isGlobalDispatchQueued = false;
			this.pendingGeometryChanges = [];
			this.isGeometryDispatchQueued = false;
		}, "initialization");
	}
	handleMoveNode(operation, change) {
		const { nodeId } = operation;
		const ynode = this.ynodes.get(makeScopedLayoutKey(operation.graphId, nodeId));
		if (!ynode) return false;
		const size = yNodeToLayout(ynode).size;
		ynode.set("rect", [
			operation.position.x,
			operation.position.y,
			size.width,
			size.height
		]);
		change.nodeIds.push(nodeId);
		return true;
	}
	handleResizeNode(operation, change) {
		const { nodeId } = operation;
		const ynode = this.ynodes.get(makeScopedLayoutKey(operation.graphId, nodeId));
		if (!ynode) return false;
		const rect = ynode.get("rect");
		if (!isNodeRect(rect)) return false;
		if (rect[2] !== operation.size.width || rect[3] !== operation.size.height) change.sizeChangedNodeIds.push(nodeId);
		ynode.set("rect", [
			rect[0],
			rect[1],
			operation.size.width,
			operation.size.height
		]);
		change.nodeIds.push(nodeId);
		return true;
	}
	handleSetGroupBounds(operation) {
		const ygroup = this.ygroups.get(makeScopedLayoutKey(operation.graphId, operation.groupId));
		if (!ygroup) return false;
		setYGroupRect(ygroup, operation.position, operation.size);
		return true;
	}
	handleSetNodeZIndex(operation, change) {
		const { nodeId } = operation;
		const ynode = this.ynodes.get(makeScopedLayoutKey(operation.graphId, nodeId));
		if (!ynode) return false;
		ynode.set("zIndex", operation.zIndex);
		this.highestZIndex = Math.max(this.highestZIndex, operation.zIndex);
		change.nodeIds.push(nodeId);
		return true;
	}
	handleCreateNode(operation, change) {
		const { nodeId } = operation;
		const nodeKey = makeScopedLayoutKey(operation.graphId, nodeId);
		if (this.ynodes.has(nodeKey)) return false;
		this.ynodes.set(nodeKey, layoutToYNode(operation.layout));
		this.highestZIndex = Math.max(this.highestZIndex, operation.layout.zIndex);
		change.type = "create";
		change.nodeIds.push(nodeId);
		return true;
	}
	handleDeleteNode(operation, change) {
		const { nodeId } = operation;
		const nodeKey = makeScopedLayoutKey(operation.graphId, nodeId);
		if (!this.ynodes.has(nodeKey)) return false;
		this.ynodes.delete(nodeKey);
		this.clearMeasuredGeometry(operation.graphId, nodeId);
		change.type = "delete";
		change.nodeIds.push(nodeId);
		return true;
	}
	handleBatchUpdateBounds(operation, change) {
		for (const nodeId of operation.nodeIds) {
			const bounds = operation.bounds[nodeId];
			const ynode = this.ynodes.get(makeScopedLayoutKey(operation.graphId, nodeId));
			if (!ynode) continue;
			const rect = ynode.get("rect");
			if (isNodeRect(rect) && (rect[2] !== bounds.width || rect[3] !== bounds.height)) change.sizeChangedNodeIds.push(nodeId);
			ynode.set("rect", [
				bounds.x,
				bounds.y,
				bounds.width,
				bounds.height
			]);
			change.nodeIds.push(nodeId);
		}
		if (change.nodeIds.length) change.type = "update";
		return change.nodeIds.length > 0;
	}
	handleCreateReroute(operation, change) {
		const rerouteKey = makeScopedLayoutKey(operation.graphId, operation.rerouteId);
		if (this.yreroutes.has(rerouteKey)) return false;
		const rerouteData = new YMap();
		rerouteData.set("id", operation.rerouteId);
		rerouteData.set("position", operation.position);
		this.yreroutes.set(rerouteKey, rerouteData);
		change.type = "create";
		return true;
	}
	handleDeleteReroute(operation, change) {
		const rerouteKey = makeScopedLayoutKey(operation.graphId, operation.rerouteId);
		if (!this.yreroutes.has(rerouteKey)) return false;
		this.yreroutes.delete(rerouteKey);
		this.rerouteLayouts.delete(rerouteKey);
		this.rerouteSpatialIndex.remove(rerouteKey);
		change.type = "delete";
		return true;
	}
	handleMoveReroute(operation, change) {
		const rerouteKey = makeScopedLayoutKey(operation.graphId, operation.rerouteId);
		const yreroute = this.yreroutes.get(rerouteKey);
		if (!yreroute) return false;
		yreroute.set("position", operation.position);
		change.type = "update";
		return true;
	}
	/**
	* Clean up all segment layouts for a link
	*/
	cleanupLinkSegments(linkId) {
		const linkPrefix = `${linkId}:`;
		const keysToDelete = [];
		for (const [key] of this.linkSegmentLayouts) if (key.startsWith(linkPrefix)) keysToDelete.push(key);
		for (const key of keysToDelete) {
			this.linkSegmentLayouts.delete(key);
			this.linkSegmentSpatialIndex.remove(key);
		}
	}
	/**
	* Projects a reroute's spatial-index entry from the current map state,
	* rather than trusting an event's action, so replayed or externally
	* applied updates converge to the same projection.
	*/
	projectReroute(key) {
		const rerouteData = this.yreroutes.get(key);
		if (!rerouteData) {
			this.rerouteLayouts.delete(key);
			this.rerouteSpatialIndex.remove(key);
			return;
		}
		const parsed = parseLayoutKey(key);
		const rerouteId = toRerouteId(Number(parsed.localId));
		const position = this.getRerouteField(rerouteData, "position");
		this.updateRerouteLayout(parsed.graphId, rerouteId, this.createRerouteLayout(rerouteId, position));
	}
	/**
	* Create reroute layout from position
	*/
	createRerouteLayout(rerouteId, position) {
		return {
			id: rerouteId,
			position,
			radius: 8,
			bounds: {
				x: position.x - 8,
				y: position.y - 8,
				width: 16,
				height: 16
			}
		};
	}
	queueChange(change) {
		const { graphId } = change.operation;
		const hasNodeListener = change.nodeIds.some((nodeId) => this.nodeChangeListeners.has(makeScopedLayoutKey(graphId, nodeId)));
		if (this.changeListeners.size === 0 && !hasNodeListener) return;
		this.pendingGlobalChanges.push(change);
		if (this.isGlobalDispatchQueued) return;
		this.isGlobalDispatchQueued = true;
		queueMicrotask(() => {
			this.flushQueuedGlobalChanges();
		});
	}
	flushPendingChanges() {
		this.flushQueuedGlobalChanges();
		this.flushQueuedGeometryChanges();
	}
	flushQueuedGlobalChanges() {
		this.isGlobalDispatchQueued = false;
		if (this.pendingGlobalChanges.length === 0) return;
		const queuedChanges = this.pendingGlobalChanges;
		this.pendingGlobalChanges = [];
		queuedChanges.forEach((queuedChange) => {
			this.notifyNodeChange(queuedChange);
			this.notifyChange(queuedChange);
		});
	}
	queueGeometryChange(graphIds) {
		if (this.geometryListeners.size === 0) return;
		this.pendingGeometryChanges.push(graphIds);
		if (this.isGeometryDispatchQueued) return;
		this.isGeometryDispatchQueued = true;
		queueMicrotask(() => {
			this.flushQueuedGeometryChanges();
		});
	}
	flushQueuedGeometryChanges() {
		this.isGeometryDispatchQueued = false;
		const changes = this.pendingGeometryChanges;
		this.pendingGeometryChanges = [];
		for (const change of changes) for (const listener of this.geometryListeners) try {
			listener(change);
		} catch (error) {
			this.reportListenerFailure(error, "geometry", listener);
		}
	}
	reportListenerFailure(error, scope, listener) {
		const reportedFailures = this.reportedListenerFailures[scope];
		if (reportedFailures.has(listener)) return;
		reportedFailures.add(listener);
		reportError(error, {
			surface: "platform",
			errorType: "canvas_layout_listener_failed",
			tags: {
				failure_kind: "caught_unexpected",
				feature_area: "canvas",
				operation: "sync",
				outcome: "failed",
				listener_scope: scope
			},
			level: "error"
		});
	}
	notifyChange(change) {
		this.changeListeners.forEach((listener) => {
			try {
				listener(change);
			} catch (error) {
				this.reportListenerFailure(error, "global", listener);
			}
		});
	}
	notifyNodeChange(change) {
		const { graphId } = change.operation;
		for (const nodeId of new Set(change.nodeIds)) {
			const listeners = this.nodeChangeListeners.get(makeScopedLayoutKey(graphId, nodeId));
			if (!listeners) continue;
			listeners.forEach((listener) => {
				try {
					listener(change);
				} catch (error) {
					this.reportListenerFailure(error, "node", listener);
				}
			});
		}
	}
	/**
	* Batch update node bounds using Yjs transaction for atomicity.
	*/
	batchUpdateNodeBounds(rootGraphId, updates, options) {
		if (updates.length === 0) return;
		const { source, boundsIncludeTitleHeight = false } = options;
		const nodeIds = [];
		const boundsRecord = {};
		for (const { nodeId, bounds } of updates) {
			if (!this.ynodes.has(makeScopedLayoutKey(rootGraphId, nodeId))) continue;
			boundsRecord[nodeId] = boundsIncludeTitleHeight ? {
				...bounds,
				height: removeNodeTitleHeight(bounds.height)
			} : bounds;
			nodeIds.push(nodeId);
		}
		if (!nodeIds.length) return;
		this.applyOperation({
			type: "batchUpdateBounds",
			graphId: rootGraphId,
			nodeIds,
			bounds: boundsRecord,
			timestamp: Date.now(),
			source,
			actor: this.currentActor
		});
	}
}();
// src/lib/litegraph/src/constants.ts
/**
* Subgraph constants
*
* This entire module is exported as `Constants`.
*/
/** ID of the virtual input node of a subgraph. */
var SUBGRAPH_INPUT_ID = toNodeId(-10);
/** ID of the virtual output node of a subgraph. */
var SUBGRAPH_OUTPUT_ID = toNodeId(-20);
// src/stores/linkPresentationStore.ts
var EMPTY_LINK_IDS = [];
function isDefaultLinkPresentation(hidden, label) {
	return !hidden && label === void 0;
}
function compactLinkPresentation(hidden, label) {
	if (isDefaultLinkPresentation(hidden, label)) return void 0;
	return {
		...hidden && { hidden: true },
		...label !== void 0 && { label }
	};
}
/**
* Link presentation store, partitioned by root graph and keyed by link id —
* the durable sidecar of the link topology store for non-topology link state
* (`extra.linkPresentation` in the wire format). Entries exist only for links
* with non-default presentation, so the store's contents are exactly the
* serialization set.
*/
var useLinkPresentationStore = defineStore("linkPresentation", () => {
	const roots = reactive(/* @__PURE__ */ new Map());
	function createRootBucket(rootGraphId) {
		const created = reactive({
			byId: /* @__PURE__ */ new Map(),
			idsByOwner: /* @__PURE__ */ new Map()
		});
		roots.set(rootGraphId, created);
		return created;
	}
	function index(bucket, entry, linkId) {
		const ownerIds = bucket.idsByOwner.get(entry.graphId);
		if (ownerIds) ownerIds.add(linkId);
		else bucket.idsByOwner.set(entry.graphId, reactive(/* @__PURE__ */ new Set([linkId])));
	}
	function displace(rootGraphId, bucket, linkId, graphId) {
		bucket.byId.delete(linkId);
		const ownerIds = bucket.idsByOwner.get(graphId);
		ownerIds?.delete(linkId);
		if (ownerIds?.size === 0) bucket.idsByOwner.delete(graphId);
		if (bucket.byId.size === 0) roots.delete(rootGraphId);
	}
	/** First writer owns the entry; a different owner cannot overwrite it. */
	function patch(scope, linkId, partial) {
		const bucket = roots.get(scope.rootGraphId);
		const incumbent = bucket?.byId.get(linkId);
		if (incumbent && incumbent.graphId !== scope.owningGraphId) {
			reportError(/* @__PURE__ */ new Error("Link presentation ownership conflict"), {
				surface: "platform",
				errorType: "link_presentation_ownership_conflict",
				context: {
					linkId,
					incumbentGraphId: incumbent.graphId,
					requestingGraphId: scope.owningGraphId
				}
			});
			return;
		}
		const compacted = compactLinkPresentation("hidden" in partial ? partial.hidden : incumbent?.presentation.hidden, "label" in partial ? partial.label : incumbent?.presentation.label);
		if (!compacted) {
			if (bucket && incumbent) displace(scope.rootGraphId, bucket, linkId, incumbent.graphId);
			return;
		}
		const target = bucket ?? createRootBucket(scope.rootGraphId);
		const entry = {
			graphId: scope.owningGraphId,
			presentation: compacted
		};
		target.byId.set(linkId, entry);
		index(target, entry, linkId);
	}
	/** For stashing presentation across a transfer. */
	function take(scope, linkId) {
		const bucket = roots.get(scope.rootGraphId);
		const entry = bucket?.byId.get(linkId);
		if (!bucket || !entry || entry.graphId !== scope.owningGraphId) return;
		displace(scope.rootGraphId, bucket, linkId, entry.graphId);
		return entry.presentation;
	}
	function getPresentation(scope, linkId) {
		const entry = roots.get(scope.rootGraphId)?.byId.get(linkId);
		return entry?.graphId === scope.owningGraphId ? entry.presentation : void 0;
	}
	function graphHiddenLinkIds(scope) {
		const bucket = roots.get(scope.rootGraphId);
		const ownerIds = bucket?.idsByOwner.get(scope.owningGraphId);
		if (!bucket || !ownerIds) return EMPTY_LINK_IDS;
		return [...ownerIds].filter((linkId) => bucket.byId.get(linkId)?.presentation.hidden);
	}
	function clearGraph(rootGraphId) {
		roots.delete(rootGraphId);
	}
	function clearOwner(scope) {
		const bucket = roots.get(scope.rootGraphId);
		const ownerIds = bucket?.idsByOwner.get(scope.owningGraphId);
		if (!bucket || !ownerIds) return;
		for (const linkId of Array.from(ownerIds)) displace(scope.rootGraphId, bucket, linkId, scope.owningGraphId);
	}
	return {
		patch,
		take,
		getPresentation,
		graphHiddenLinkIds,
		clearGraph,
		clearOwner
	};
});
// src/lib/litegraph/src/LLink.ts
var linkByTopology = /* @__PURE__ */ new WeakMap();
var topologyFacadeDescriptors;
function resolveLinkTopology(topology) {
	return linkByTopology.get(toRaw(topology));
}
/** Returns a plain, serialisation-safe copy of a link type. */
function serialisableLinkType(type) {
	return Array.isArray(type) ? structuredClone(toRaw(type)) : type;
}
function defineEnumerableTopologyFacade(link) {
	topologyFacadeDescriptors ??= [
		"id",
		"type",
		"origin_id",
		"origin_slot",
		"target_id",
		"target_slot",
		"parentId"
	].reduce((descriptors, key) => {
		const descriptor = Object.getOwnPropertyDescriptor(LLink.prototype, key);
		if (descriptor) descriptors[key] = {
			...descriptor,
			enumerable: true
		};
		return descriptors;
	}, {});
	Object.defineProperties(link, topologyFacadeDescriptors);
}
var LLink = class LLink {
	static _drawDebug = false;
	/**
	* The link's topology state. Once registered with {@link useLinkStore},
	* this is the store's reactive proxy, so field writes are tracked.
	*/
	_state;
	/** The graph this link is registered with in {@link useLinkStore}, if any. */
	_graphScope;
	/** Link ID */
	get id() {
		return this._state.id;
	}
	set id(value) {
		if (this._graphScope) {
			if (value !== this._state.id) console.error("LiteGraph: refusing to change a registered link id");
			return;
		}
		Object.assign(this._state, { id: value });
	}
	get type() {
		return this._state.type;
	}
	set type(value) {
		this._state.type = value;
	}
	/** Output node ID */
	get origin_id() {
		return this._state.originNodeId;
	}
	set origin_id(value) {
		this.updateEndpoints({ originNodeId: value });
	}
	/** Output slot index */
	get origin_slot() {
		return this._state.originSlot;
	}
	set origin_slot(value) {
		this.updateEndpoints({ originSlot: value });
	}
	/** Input node ID */
	get target_id() {
		return this._state.targetNodeId;
	}
	set target_id(value) {
		this.updateEndpoints({ targetNodeId: value });
	}
	/** Input slot index */
	get target_slot() {
		return this._state.targetSlot;
	}
	set target_slot(value) {
		this.updateEndpoints({ targetSlot: value });
	}
	updateEndpoints(patch) {
		if (!this._graphScope) {
			Object.assign(this._state, patch);
			return;
		}
		const result = useLinkStore().updateEndpoint(this._graphScope, this._state, patch);
		if (!result.ok) console.error("Failed to update link endpoints", result.error);
	}
	get parentId() {
		return this._state.parentId;
	}
	set parentId(value) {
		this._state.parentId = value;
	}
	data;
	_data;
	/** Centre point of the link, calculated during render only - can be inaccurate */
	_pos;
	/** @todo Clean up - never implemented in comfy. */
	_last_time;
	/** The last canvas 2D path that was used to render this link */
	path;
	/** @inheritdoc */
	_centreAngle;
	/** @inheritdoc */
	_dragging;
	_color;
	/** Custom colour for this link only */
	get color() {
		return this._color;
	}
	set color(value) {
		this._color = value === "" ? null : value;
	}
	get isFloatingOutput() {
		return this.origin_id === UNASSIGNED_NODE_ID && this.origin_slot === -1;
	}
	get isFloatingInput() {
		return this.target_id === UNASSIGNED_NODE_ID && this.target_slot === -1;
	}
	get isFloating() {
		return this.isFloatingOutput || this.isFloatingInput;
	}
	/** `true` if this link is connected to a subgraph input node (the actual origin is in a different graph). */
	get originIsIoNode() {
		return this.origin_id === SUBGRAPH_INPUT_ID;
	}
	/** `true` if this link is connected to a subgraph output node (the actual target is in a different graph). */
	get targetIsIoNode() {
		return this.target_id === SUBGRAPH_OUTPUT_ID;
	}
	constructor(id, type, origin_id, origin_slot, target_id, target_slot, parentId) {
		this._state = {
			id,
			graphId: toOwningGraphId(zeroUuid),
			type,
			originNodeId: toNodeId(origin_id),
			originSlot: origin_slot,
			targetNodeId: toNodeId(target_id),
			targetSlot: target_slot,
			parentId
		};
		this._data = null;
		this._pos = [0, 0];
		defineEnumerableTopologyFacade(this);
	}
	/** @deprecated Use {@link LLink.create} */
	static createFromArray(data) {
		return new LLink(toLinkId(data[0]), data[5], data[1], data[2], data[3], data[4]);
	}
	/**
	* LLink static factory: creates a new LLink from the provided data.
	* @param data Serialised LLink data to create the link from
	* @returns A new LLink
	*/
	static create(data) {
		return new LLink(toLinkId(data.id), data.type, data.origin_id, data.origin_slot, data.target_id, data.target_slot, data.parentId === void 0 ? void 0 : toRerouteId(data.parentId));
	}
	/**
	* Gets all reroutes from the output slot to this segment.  If this segment is a reroute, it will not be included.
	* @returns An ordered array of all reroutes from the node output to
	* this reroute or the reroute before it.  Otherwise, an empty array.
	*/
	static getReroutes(network, linkSegment) {
		if (linkSegment.parentId === void 0) return [];
		return network.reroutes.get(linkSegment.parentId)?.getReroutes() ?? [];
	}
	static getFirstReroute(network, linkSegment) {
		return LLink.getReroutes(network, linkSegment).at(0);
	}
	/**
	* Finds the reroute in the chain after the provided reroute ID.
	* @param network The network this link belongs to
	* @param linkSegment The starting point of the search (input side).
	* Typically the LLink object itself, but can be any link segment.
	* @param rerouteId The matching reroute will have this set as its {@link parentId}.
	* @returns The reroute that was found, `undefined` if no reroute was found, or `null` if an infinite loop was detected.
	*/
	static findNextReroute(network, linkSegment, rerouteId) {
		if (linkSegment.parentId === void 0) return;
		return network.reroutes.get(linkSegment.parentId)?.findNextReroute(rerouteId);
	}
	/**
	* Gets the origin node of a link.
	* @param network The network to search
	* @param linkId The ID of the link to get the origin node of
	* @returns The origin node of the link, or `undefined` if the link is not found or the origin node is not found
	*/
	static getOriginNode(network, linkId) {
		const id = network.links.get(linkId)?.origin_id;
		return network.getNodeById(id) ?? void 0;
	}
	/**
	* Gets the target node of a link.
	* @param network The network to search
	* @param linkId The ID of the link to get the target node of
	* @returns The target node of the link, or `undefined` if the link is not found or the target node is not found
	*/
	static getTargetNode(network, linkId) {
		const id = network.links.get(linkId)?.target_id;
		return network.getNodeById(id) ?? void 0;
	}
	/**
	* Resolves a link ID to the link, node, and slot objects.
	* @param linkId The {@link id} of the link to resolve
	* @param network The link network to search
	* @returns An object containing the input and output nodes, as well as the input and output slots.
	* @remarks This method is heavier than others; it will always resolve all objects.
	* Whilst the performance difference should in most cases be negligible,
	* it is recommended to use simpler methods where appropriate.
	*/
	static resolve(linkId, network) {
		return network.getLink(linkId)?.resolve(network);
	}
	/**
	* Resolves a list of link IDs to the link, node, and slot objects.
	* Discards invalid link IDs.
	* @param linkIds An iterable of link {@link id}s to resolve
	* @param network The link network to search
	* @returns An array of resolved connections.  If a link is not found, it is not included in the array.
	* @see {@link LLink.resolve}
	*/
	static resolveMany(linkIds, network) {
		const resolved = [];
		for (const id of linkIds) {
			const r = network.getLink(id)?.resolve(network);
			if (r) resolved.push(r);
		}
		return resolved;
	}
	/**
	* Resolves the primitive ID values stored in the link to the referenced objects.
	* @param network The link network to search
	* @returns An object containing the input and output nodes, as well as the input and output slots.
	* @remarks This method is heavier than others; it will always resolve all objects.
	* Whilst the performance difference should in most cases be negligible,
	* it is recommended to use simpler methods where appropriate.
	*/
	resolve(network) {
		const inputNode = this.target_id === UNASSIGNED_NODE_ID ? void 0 : network.getNodeById(this.target_id) ?? void 0;
		const input = inputNode?.inputs[this.target_slot];
		const subgraphInput = this.originIsIoNode ? network.inputNode?.slots[this.origin_slot] : void 0;
		if (subgraphInput) return {
			inputNode,
			input,
			subgraphInput,
			link: this
		};
		const outputNode = this.origin_id === UNASSIGNED_NODE_ID ? void 0 : network.getNodeById(this.origin_id) ?? void 0;
		const output = outputNode?.outputs[this.origin_slot];
		const subgraphOutput = this.targetIsIoNode ? network.outputNode?.slots[this.target_slot] : void 0;
		if (subgraphOutput) return {
			outputNode,
			output,
			subgraphInput: void 0,
			subgraphOutput,
			link: this
		};
		return {
			inputNode,
			outputNode,
			input,
			output,
			subgraphInput,
			subgraphOutput,
			link: this
		};
	}
	configure(o) {
		if (Array.isArray(o)) {
			this.id = toLinkId(o[0]);
			this.updateEndpoints({
				originNodeId: toNodeId(o[1]),
				originSlot: o[2],
				targetNodeId: toNodeId(o[3]),
				targetSlot: o[4]
			});
			this.type = o[5];
		} else {
			this.id = o.id;
			this.type = o.type;
			this.updateEndpoints({
				originNodeId: o.origin_id,
				originSlot: o.origin_slot,
				targetNodeId: o.target_id,
				targetSlot: o.target_slot
			});
			this.parentId = o.parentId;
		}
	}
	/**
	* Checks if the specified node id and output index are this link's origin (output side).
	* @param nodeId ID of the node to check
	* @param outputIndex The array index of the node output
	* @returns `true` if the origin matches, otherwise `false`.
	*/
	hasOrigin(nodeId, outputIndex) {
		return this.origin_id === toNodeId(nodeId) && this.origin_slot === outputIndex;
	}
	/**
	* Checks if the specified node id and input index are this link's target (input side).
	* @param nodeId ID of the node to check
	* @param inputIndex The array index of the node input
	* @returns `true` if the target matches, otherwise `false`.
	*/
	hasTarget(nodeId, inputIndex) {
		return this.target_id === toNodeId(nodeId) && this.target_slot === inputIndex;
	}
	/**
	* Creates a floating link from this link.
	* @param slotType The side of the link that is still connected
	* @param parentId The parent reroute ID of the link
	* @returns A new LLink that is floating
	*/
	toFloating(slotType, parentId) {
		const exported = this.asSerialisable();
		exported.id = toLinkId(-1);
		exported.parentId = parentId;
		if (slotType === "input") {
			exported.origin_id = UNASSIGNED_NODE_ID;
			exported.origin_slot = -1;
		} else {
			exported.target_id = UNASSIGNED_NODE_ID;
			exported.target_slot = -1;
		}
		return LLink.create(exported);
	}
	/**
	* Disconnects a link and removes it from the graph, cleaning up any reroutes that are no longer used
	* @param network The container (LGraph) where reroutes should be updated
	* @param keepReroutes If `undefined`, reroutes will be automatically removed if no links remain.
	* If `input` or `output`, reroutes will not be automatically removed, and retain a connection to the input or output, respectively.
	*/
	disconnect(network, keepReroutes) {
		const reroutes = LLink.getReroutes(network, this);
		const lastReroute = reroutes.at(-1);
		if (keepReroutes === "output" && lastReroute !== void 0 && (lastReroute.linkIds.size === 0 || lastReroute.linkIds.size === 1 && lastReroute.linkIds.has(this.id)) && lastReroute.floatingLinkIds.size === 0 || keepReroutes === "input" && lastReroute) {
			const newLink = LLink.create(this);
			newLink.id = toLinkId(-1);
			if (keepReroutes === "input") {
				newLink.origin_id = UNASSIGNED_NODE_ID;
				newLink.origin_slot = -1;
				lastReroute.floating = { slotType: "input" };
			} else {
				newLink.target_id = UNASSIGNED_NODE_ID;
				newLink.target_slot = -1;
				lastReroute.floating = { slotType: "output" };
			}
			network.addFloatingLink(newLink);
		}
		if (network.links.get(this.id) === this) network.links.delete(this.id);
		unregisterLinkTopology(this);
		layoutStore.deleteLinkLayout(this.id);
		for (const reroute of reroutes) if (!keepReroutes && !reroute.totalLinks) network._removeReroute(reroute.id);
	}
	/**
	* @deprecated Prefer {@link LLink.asSerialisable} (returns an object, not an array)
	* @returns An array representing this LLink
	*/
	serialize() {
		return [
			this.id,
			serializeNodeId(this.origin_id),
			this.origin_slot,
			serializeNodeId(this.target_id),
			this.target_slot,
			serialisableLinkType(this.type)
		];
	}
	asSerialisable() {
		const copy = {
			id: this.id,
			origin_id: serializeNodeId(this.origin_id),
			origin_slot: this.origin_slot,
			target_id: serializeNodeId(this.target_id),
			target_slot: this.target_slot,
			type: serialisableLinkType(this.type)
		};
		if (this.parentId !== void 0) copy.parentId = this.parentId;
		return copy;
	}
};
/**
* Finds the floating links attached to a slot. A floating link has exactly
* one assigned endpoint, so its attachment is fully encoded in its own
* origin/target fields; nothing is stored on the slot.
* @param network The network whose floating links to search
* @param side Which side of the slot's node the links attach to
* @param nodeId The node (or subgraph IO node id) owning the slot
* @param slot The slot index
*/
function slotFloatingLinks(network, side, nodeId, slot) {
	const result = [];
	for (const link of network.floatingLinks.values()) if (side === "input" ? link.target_id === nodeId && link.target_slot === slot : link.origin_id === nodeId && link.origin_slot === slot) result.push(link);
	return result;
}
/**
* Registers a link's topology into {@link useLinkStore} and adopts the
* store's reactive proxy as {@link LLink._state}, so the store and the link
* always agree and field writes are tracked.  Call this at every site that
* adds a link to a graph's link map (or floating link map).
*
* {@link LLink._graphScope} is only set when the store keeps this link's state:
* a link that loses a first-wins id collision stays detached, so its writes
* and removal cannot corrupt the winner's registration.
* @param graph The graph (or subgraph) the link belongs to
* @param link The link to register
*/
function registerLinkTopology(graph, link) {
	if (link.id === toLinkId(-1)) return false;
	const scope = graphScopeOf(graph);
	const registered = useLinkStore().registerLink(scope, link._state);
	if (!registered) return false;
	adoptLinkTopology(link, scope, registered);
	return true;
}
function replaceLinkTopology(graph, incumbent, replacement) {
	if (replacement.id === toLinkId(-1)) return false;
	const scope = graphScopeOf(graph);
	const registered = useLinkStore().replaceLink(scope, incumbent?._state, replacement._state);
	if (!registered) return false;
	if (incumbent) {
		if (incumbent._graphScope) useLinkPresentationStore().take(incumbent._graphScope, incumbent.id);
		linkByTopology.delete(toRaw(incumbent._state));
		incumbent._graphScope = void 0;
	}
	adoptLinkTopology(replacement, scope, registered);
	return true;
}
function adoptLinkTopology(link, scope, registered) {
	link._state = registered;
	link._graphScope = scope;
	linkByTopology.set(toRaw(registered), link);
}
/**
* Removes a link's topology from {@link useLinkStore} and detaches the link.
* No-op for links that never won registration ({@link LLink._graphScope} unset),
* so a first-wins collision loser cannot remove the winner's entry.
* @param link The link to unregister
*/
function unregisterLinkTopology(link) {
	if (!link._graphScope) return;
	if (useLinkStore().deleteLink(link._graphScope, link._state)) useLinkPresentationStore().take(link._graphScope, link.id);
	linkByTopology.delete(toRaw(link._state));
	link._graphScope = void 0;
}
/**
* Unregisters every link and floating link a graph owns. Used when a graph's
* links leave the store without a whole-bucket wipe: subgraph-definition
* removal, and clearing a graph that shares its bucket with other graphs.
* @param graph The graph whose links should be unregistered
*/
function unregisterAllLinkTopologies(graph) {
	for (const link of [...graph.links.values(), ...graph.floatingLinks.values()]) unregisterLinkTopology(link);
}
// src/lib/litegraph/src/node/slotLinks.ts
/**
* Store-backed reads over the links attached to a node's slots.
* These replace the `output.links[]` / `input.link` mirrors: the link
* store is the source of truth, and floating links are never included.
*/
/** True when a link targets the input slot. */
function inputHasLink(graph, nodeId, slot) {
	return useLinkStore().isInputSlotConnected(graphScopeOf(graph), nodeId, slot);
}
/** Id of the link targeting an input slot, if any. */
function inputLinkId(graph, nodeId, slot) {
	return useLinkStore().getInputSlotLink(graphScopeOf(graph), nodeId, slot)?.id;
}
/** The link targeting an input slot, resolved in the owning graph. */
function inputLink(graph, nodeId, slot) {
	const id = inputLinkId(graph, nodeId, slot);
	return id === void 0 ? void 0 : graph.getLink(id);
}
/** True when at least one link leaves the output slot. */
function outputHasLinks(graph, nodeId, slot) {
	return useLinkStore().isOutputSlotConnected(graphScopeOf(graph), nodeId, slot);
}
/** Ids of the links entering an input slot or leaving an output slot. */
function slotLinkIds(graph, nodeId, direction, slot) {
	if (direction === "output") return outputLinkIds(graph, nodeId, slot);
	const linkId = inputLinkId(graph, nodeId, slot);
	return linkId === void 0 ? [] : [linkId];
}
/** Ids of the links leaving an output slot, in ascending id order. */
function outputLinkIds(graph, nodeId, slot) {
	return [...useLinkStore().getOutputSlotLinks(graphScopeOf(graph), nodeId, slot)].map((topology) => topology.id).sort((a, b) => a - b);
}
function nodeLinkIds(graph, node) {
	const inputIds = node.inputs.flatMap((_, slot) => {
		const id = inputLinkId(graph, node.id, slot);
		return id === void 0 ? [] : [id];
	});
	const outputIds = node.outputs.flatMap((_, slot) => outputLinkIds(graph, node.id, slot));
	return [...inputIds, ...outputIds];
}
/**
* Snapshot of the links leaving an output slot, resolved in the owning
* graph. Safe to disconnect links while iterating the result.
*/
function outputLinks(graph, nodeId, slot) {
	const links = [];
	for (const id of outputLinkIds(graph, nodeId, slot)) {
		const link = graph.getLink(id);
		if (link) links.push(link);
	}
	return links;
}
function finalizeInputLinkRemoval(node, input, slot, link, keepReroutes, keepFloatingReroute) {
	const graph = node.graph;
	if (!graph) return;
	const connection = link.resolve(graph);
	for (const floatingLink of slotFloatingLinks(graph, "input", node.id, slot)) {
		if (floatingLink.parentId === keepFloatingReroute) continue;
		graph.removeFloatingLink(floatingLink);
	}
	if (connection.subgraphInput && "inputNode" in graph) {
		graph.inputNode._disconnectNodeInput(node, input, link);
		node.onConnectionsChange?.(NodeSlotType.INPUT, slot, false, link, connection.subgraphInput);
		return;
	}
	link.disconnect(graph, keepReroutes ? "output" : void 0);
	graph.incrementVersion();
	node.onConnectionsChange?.(NodeSlotType.INPUT, slot, false, link, input);
	if (connection.outputNode && connection.output) connection.outputNode.onConnectionsChange?.(NodeSlotType.OUTPUT, link.origin_slot, false, link, connection.output);
}
/** Applies every link endpoint patch at once, or none of them. */
function updateLinkEndpoints(graph, updates) {
	const result = useLinkStore().updateEndpoints(graphScopeOf(graph), updates.map(({ link, patch }) => ({
		topology: link._state,
		patch
	})));
	if (!result.ok) console.error("Failed to update link endpoints", result.error);
	return result.ok;
}
function captureInputLayout(node) {
	const links = /* @__PURE__ */ new Map();
	if (node.graph) for (const [slot, input] of node.inputs.entries()) {
		const link = inputLink(node.graph, node.id, slot);
		if (link) links.set(input, link);
	}
	return {
		inputs: [...node.inputs],
		links
	};
}
function replaceNodeInputs(node, previous, finalInputs, assignments = previous.links, keepReroutes = false) {
	if (node.inputs.length !== previous.inputs.length || node.inputs.some((input, slot) => input !== previous.inputs[slot])) throw new Error("Input layout changed after it was captured");
	if (new Set(finalInputs).size !== finalInputs.length) throw new Error("An input slot may only appear once in the final layout");
	const finalAssignments = finalInputs.flatMap((input, slot) => {
		const link = assignments.get(input);
		return link ? [{
			input,
			link,
			slot
		}] : [];
	});
	if (new Set(finalAssignments.map(({ link }) => link)).size !== finalAssignments.length) throw new Error("A link may only be assigned to one input slot");
	const retainedLinks = new Set(finalAssignments.map(({ link }) => link));
	const removals = previous.inputs.flatMap((input, slot) => {
		const link = previous.links.get(input);
		return link && !retainedLinks.has(link) ? [{
			link,
			slot
		}] : [];
	});
	if (node.graph) {
		const store = useLinkStore();
		const updates = finalAssignments.map(({ link, slot }) => ({
			topology: link._state,
			patch: {
				targetNodeId: node.id,
				targetSlot: slot
			}
		}));
		const result = store.updateEndpoints(graphScopeOf(node.graph), updates, removals.map(({ link }) => link._state));
		if (!result.ok) {
			console.error("Failed to replace node inputs", result.error);
			return result;
		}
		node.inputs.splice(0, node.inputs.length, ...finalInputs);
		for (const { link, slot } of [...removals].reverse()) finalizeInputLinkRemoval(node, previous.inputs[slot], slot, link, keepReroutes);
	} else if (finalAssignments.length) throw new Error("Cannot assign input links to a node without a graph");
	else node.inputs.splice(0, node.inputs.length, ...finalInputs);
	const oldInputs = new Set(previous.inputs);
	return {
		ok: true,
		replacements: finalAssignments.filter(({ input }) => !oldInputs.has(input))
	};
}
// src/utils/typeGuardUtil.ts
/**
* Check if an error is an AbortError triggered by `AbortController#abort`
* when cancelling a request.
*/
var isAbortError = (err) => err instanceof DOMException && err.name === "AbortError";
var isSubgraph = (item) => item?.isRootGraph === false;
/**
* Check if an item is non-nullish.
*/
var isNonNullish = (item) => item != null;
/**
* Type guard to check if a node is a subgraph input/output node.
* These nodes are essential to subgraph structure and should not be removed.
*/
var isSubgraphIoNode = (node) => {
	const nodeClass = node.constructor?.comfyClass;
	return nodeClass === "SubgraphInputNode" || nodeClass === "SubgraphOutputNode";
};
/**
* Type guard for slot objects (inputs/outputs)
*/
var isSlotObject = (obj) => {
	return obj !== null && typeof obj === "object" && "name" in obj && "type" in obj && "boundingRect" in obj;
};
/**
* Type guard to check if a string is a valid ResultItemType
* ResultItemType is used for asset categorization (input/output/temp)
*/
var isResultItemType = (value) => {
	return value === "input" || value === "output" || value === "temp";
};
// src/utils/graphTraversalUtil.ts
function isSubgraphNode(node) {
	return node.isSubgraphNode?.call(node) ?? false;
}
/**
* The containing subgraph's id, or `null` when the node belongs to the root
* graph. Locator/execution ids key root nodes by bare id, so a root-owned node —
* or one whose root graph is not yet known — must map to `null`.
*/
function subgraphIdFromState(state, rootGraphId) {
	return rootGraphId && state.graphId !== rootGraphId ? state.graphId : null;
}
/**
* The locator id for a node described by its shell state.
*/
function locatorIdFromState(state, rootGraphId) {
	return createNodeLocatorId(subgraphIdFromState(state, rootGraphId), state.id);
}
function parseNodeIdPath(path) {
	const nodeIds = path.map(parseNodeId);
	return nodeIds.every((nodeId) => nodeId !== null) ? nodeIds : null;
}
function createExecutionIdFromPath(parentPath, nodeId) {
	const parentNodeIds = parseNodeIdPath(parentPath.split(":"));
	if (!parentNodeIds) return null;
	return createNodeExecutionId([...parentNodeIds, nodeId]);
}
/**
* Parses an execution ID into its component parts.
*
* @param executionId - The execution ID (e.g., "123:456:789" or "789")
* @returns Array of node IDs in the path, or null if invalid
*/
function parseExecutionId(executionId) {
	if (!executionId || typeof executionId !== "string") return null;
	return executionId.split(":").filter((part) => part.length > 0);
}
/**
* Visits each node in a graph (non-recursive, single level).
*
* @param graph - The graph to visit nodes from
* @param visitor - Function called for each node
*/
function visitGraphNodes(graph, visitor) {
	for (const node of graph.nodes) visitor(node);
}
/**
* Traverses a path of subgraphs to reach a target graph.
*
* @param startGraph - The graph to start from
* @param path - Array of subgraph node IDs to traverse
* @returns The target graph or null if path is invalid
*/
function traverseSubgraphPath(startGraph, path) {
	let currentGraph = startGraph;
	for (const nodeId of path) {
		const localNodeId = parseNodeId(nodeId);
		if (!localNodeId) return null;
		const node = currentGraph.getNodeById(localNodeId);
		if (!node || !isSubgraphNode(node)) return null;
		currentGraph = node.subgraph;
	}
	return currentGraph;
}
/**
* Traverses all nodes in a graph hierarchy (including subgraphs) and invokes
* a callback on each node that has the specified property.
*
* @param graph - The root graph to start traversal from
* @param callbackProperty - The name of the callback property to invoke on each node
*/
function triggerCallbackOnAllNodes(graph, callbackProperty) {
	forEachNode(graph, (node) => {
		const callback = node[callbackProperty];
		if (typeof callback === "function") callback.call(node);
	});
}
/**
* Maps a function over all nodes in a graph hierarchy (including subgraphs).
* This is a pure functional traversal that doesn't mutate the graph.
*
* @param graph - The root graph to traverse
* @param mapFn - Function to apply to each node
* @returns Array of mapped results (excluding undefined values)
*/
function mapAllNodes(graph, mapFn) {
	return mapAllNodesWithVisited(graph, mapFn, /* @__PURE__ */ new Set());
}
function mapAllNodesWithVisited(graph, mapFn, visited) {
	if (visited.has(graph)) return [];
	visited.add(graph);
	const results = [];
	visitGraphNodes(graph, (node) => {
		if (isSubgraphNode(node)) results.push(...mapAllNodesWithVisited(node.subgraph, mapFn, visited));
		const result = mapFn(node);
		if (result !== void 0) results.push(result);
	});
	visited.delete(graph);
	return results;
}
/**
* Maps a function over each unique node in a graph hierarchy. Subgraph
* instances share their definition's nodes, so unlike {@link mapAllNodes}
* each subgraph definition is visited once and cyclic subgraphs terminate.
*
* @param graph - The root graph to traverse
* @param mapFn - Function to apply to each node
* @returns Array of mapped results (excluding undefined values)
*/
function mapUniqueNodes(graph, mapFn) {
	return mapUnvisitedNodes(graph, mapFn, /* @__PURE__ */ new Set([graph.id]));
}
function mapUnvisitedNodes(graph, mapFn, visited) {
	const results = [];
	visitGraphNodes(graph, (node) => {
		if (isSubgraphNode(node)) {
			const subgraphId = node.subgraph.id;
			if (!visited.has(subgraphId)) {
				visited.add(subgraphId);
				results.push(...mapUnvisitedNodes(node.subgraph, mapFn, visited));
			}
		}
		const result = mapFn(node);
		if (result !== void 0) results.push(result);
	});
	return results;
}
/**
* Executes a side-effect function on all nodes in a graph hierarchy.
* This is for operations that modify nodes or perform side effects.
*
* @param graph - The root graph to traverse
* @param fn - Function to execute on each node
*/
function forEachNode(graph, fn) {
	forEachNodeWithVisited(graph, fn, /* @__PURE__ */ new Set());
}
function forEachNodeWithVisited(graph, fn, visited) {
	if (visited.has(graph)) return;
	visited.add(graph);
	visitGraphNodes(graph, (node) => {
		if (isSubgraphNode(node)) forEachNodeWithVisited(node.subgraph, fn, visited);
		fn(node);
	});
	visited.delete(graph);
}
/**
* Collects all nodes in a graph hierarchy (including subgraphs) into a flat array.
*
* @param graph - The root graph to collect nodes from
* @param filter - Optional filter function to include only specific nodes
* @returns Array of all nodes in the graph hierarchy
*/
function collectAllNodes(graph, filter) {
	return mapAllNodes(graph, (node) => {
		if (!filter || filter(node)) return node;
	});
}
/**
* Finds a node by ID anywhere in the graph hierarchy.
*
* @param graph - The root graph to search
* @param nodeId - The ID of the node to find
* @returns The node if found, null otherwise
*/
function findNodeInHierarchy(graph, nodeId) {
	const localNodeId = parseNodeId(nodeId);
	if (!localNodeId) return null;
	const node = graph.getNodeById(localNodeId);
	if (node) return node;
	for (const node of graph.nodes) if (isSubgraphNode(node)) {
		const found = findNodeInHierarchy(node.subgraph, nodeId);
		if (found) return found;
	}
	return null;
}
/**
* Find a subgraph by its UUID anywhere in the graph hierarchy.
*
* @param graph - The root graph to search
* @param targetUuid - The UUID of the subgraph to find
* @returns The subgraph if found, null otherwise
*/
function findSubgraphByUuid(graph, targetUuid) {
	if ("subgraphs" in graph && graph.subgraphs instanceof Map) return graph.subgraphs.get(targetUuid) ?? null;
	for (const node of graph.nodes) if (isSubgraphNode(node)) {
		if (node.subgraph.id === targetUuid) return node.subgraph;
		const found = findSubgraphByUuid(node.subgraph, targetUuid);
		if (found) return found;
	}
	return null;
}
/**
* Iteratively finds the path of subgraph IDs to a target subgraph.
* @param rootGraph The graph to start searching from.
* @param targetId The ID of the subgraph to find.
* @returns An array of subgraph IDs representing the path, or `null` if not found.
*/
function findSubgraphPathById(rootGraph, targetId) {
	const stack = [{
		graph: rootGraph,
		path: []
	}];
	while (stack.length > 0) {
		const { graph, path } = stack.pop();
		for (const node of graph._nodes) if (isSubgraphNode(node)) {
			const newPath = [...path, node.subgraph.id];
			if (node.subgraph.id === targetId) return newPath;
			stack.push({
				graph: node.subgraph,
				path: newPath
			});
		}
	}
	return null;
}
/**
* Iteratively finds the path of subgraph NODE ids (not subgraph UUIDs) to a
* target subgraph - the address form node-scoped consumers need (e.g. the
* agent write leg's interior `set_widget`, whose wire `path` is a resolved
* node-id chain).
* @param rootGraph The graph to start searching from.
* @param targetUuid The UUID of the subgraph to find.
* @returns Subgraph-node ids from the root down to the node whose definition
* is the target, or `null` if not found.
*/
function findSubgraphNodePathById(rootGraph, targetUuid) {
	const stack = [{
		graph: rootGraph,
		path: []
	}];
	while (stack.length > 0) {
		const { graph, path } = stack.pop();
		for (const node of graph._nodes) if (isSubgraphNode(node)) {
			const newPath = [...path, String(node.id)];
			if (node.subgraph.id === targetUuid) return newPath;
			stack.push({
				graph: node.subgraph,
				path: newPath
			});
		}
	}
	return null;
}
/**
* Gets the root parent node associated with a hierarchical execution ID.
* Both Group Nodes and Subgraph Nodes use hierarchical IDs (e.g. "rootId:childId:...").
* The root parent is always located in the rootGraph.
*
* @param rootGraph - The root graph to search from
* @param executionId - The execution ID (e.g., "123:456")
* @returns The root parent node if found, null otherwise
*/
function getRootParentNode(rootGraph, executionId) {
	const parts = parseExecutionId(executionId);
	if (!parts || parts.length < 2) return null;
	const parentId = parts[0];
	const localParentId = parseNodeId(parentId);
	if (!localParentId) return null;
	return rootGraph.getNodeById(localParentId) || null;
}
/**
* Get a node by its execution ID from anywhere in the graph hierarchy.
* Execution IDs use hierarchical format like "123:456:789" for nested nodes.
*
* @param rootGraph - The root graph to search from
* @param executionId - The execution ID (e.g., "123:456:789" or "789")
* @returns The node if found, null otherwise
*/
function getNodeByExecutionId(rootGraph, executionId) {
	return resolveExecutionNode(rootGraph, executionId)?.node ?? null;
}
function resolveExecutionNode(graph, executionId) {
	for (let end = executionId.indexOf(":"); end !== -1; end = executionId.indexOf(":", end + 1)) {
		const host = graph.getNodeById(toNodeId(executionId.slice(0, end)));
		if (!host || !isSubgraphNode(host)) continue;
		const nested = resolveExecutionNode(host.subgraph, executionId.slice(end + 1));
		if (nested) return nested;
	}
	const node = executionId ? graph.getNodeById(toNodeId(executionId)) : null;
	return node ? {
		graph,
		node
	} : null;
}
/**
* Returns the execution ID for a node relative to the root graph.
*
* Root-level nodes return their ID directly (e.g. "42").
* Nodes inside subgraphs return a colon-separated chain (e.g. "65:70:63").
*
* @param rootGraph - The root graph to resolve from
* @param node - The node whose execution ID to compute
* @returns The execution ID string, or null if the node has no graph
*/
function getExecutionIdByNode(rootGraph, node) {
	if (!node.graph) return null;
	if (node.graph === rootGraph || node.graph.isRootGraph) return createNodeExecutionId([node.id]);
	const parentPath = findPartialExecutionPathToGraph(node.graph, rootGraph);
	if (parentPath === void 0) return null;
	return createExecutionIdFromPath(parentPath, node.id);
}
/**
* True when every ancestor container in the execution path is active
* (not muted, not bypassed). Self is not checked — caller is expected to
* have already verified the target node's own mode.
*
* For root-level nodes (single-segment execution ID) there are no
* ancestors and the result is always true.
*
* Use after an initial full-graph scan to suppress missing-asset entries
* whose enclosing subgraph is muted/bypassed. At scan time only each
* node's own mode is checked; ancestor context is applied here so the
* effect cascades to interior nodes without requiring every scanner to
* carry the ancestor flag.
*/
function isAncestorPathActive(rootGraph, executionId) {
	if (!rootGraph) return true;
	for (const ancestorId of getParentExecutionIds(executionId)) {
		const ancestor = getNodeByExecutionId(rootGraph, ancestorId);
		if (!ancestor) continue;
		if (ancestor.mode === LGraphEventMode.NEVER || ancestor.mode === LGraphEventMode.BYPASS) return false;
	}
	return true;
}
function isExecutionPathActive(rootGraph, executionId) {
	if (!rootGraph) return true;
	const node = getNodeByExecutionId(rootGraph, executionId);
	if (!node) return false;
	if (node.mode === LGraphEventMode.NEVER || node.mode === LGraphEventMode.BYPASS) return false;
	return isAncestorPathActive(rootGraph, executionId);
}
function getCandidateActivityExecutionId(candidate) {
	const executionId = candidate.sourceExecutionId ?? candidate.nodeId;
	return executionId == null ? null : String(executionId);
}
function isCandidateScopeActive(rootGraph, candidate) {
	if (candidate.promotedSources) return candidate.promotedSources.some((source) => isExecutionPathActive(rootGraph, source.executionId));
	const executionId = getCandidateActivityExecutionId(candidate);
	return executionId == null || isExecutionPathActive(rootGraph, executionId);
}
/**
* Predicate used after async verification resolves: a missing-asset
* candidate is surfaceable when it is confirmed missing and its
* enclosing subgraph is still active. Null `nodeId` (workflow-level
* models) bypasses the ancestor check since it has no scope to
* validate. Shared by the missing-model pipeline post-filter and its
* async-resolution call site; missing media resolves scope through the
* promoted-widget-aware `isMissingMediaCandidateActive` instead.
*/
function isMissingCandidateActive(rootGraph, candidate) {
	if (candidate.isMissing !== true) return false;
	return isCandidateScopeActive(rootGraph, candidate);
}
/**
* Returns the execution ID for a node identified by its (graph, nodeId) pair.
*
* Unlike {@link getExecutionIdByNode}, this does not rely on `node.graph`.
* Use this when the node reference may be detached (e.g. inside
* `onNodeRemoved`, which LiteGraph fires after clearing `node.graph`).
*
* @param rootGraph - The root graph to resolve from
* @param graph     - The graph the node currently lives in (or lived in)
* @param nodeId    - The local node ID within `graph`
*/
function getExecutionIdForNodeInGraph(rootGraph, graph, nodeId) {
	const localNodeId = parseNodeId(nodeId);
	if (!localNodeId) return null;
	const localExecutionId = createNodeExecutionId([localNodeId]);
	if (graph === rootGraph || graph.isRootGraph) return localExecutionId;
	const parentPath = findPartialExecutionPathToGraph(graph, rootGraph);
	if (parentPath === void 0) return localExecutionId;
	return createExecutionIdFromPath(parentPath, localNodeId) ?? localExecutionId;
}
/**
* Returns the execution ID for a node described by its shell state, without
* requiring a pre-existing {@link LGraphNode} reference. Subgraph nodes return
* the full colon-separated path (e.g. `"65:70:63"`). Falls back to the local id
* if the node cannot be resolved.
*/
function executionIdFromState(rootGraph, state) {
	const localNodeId = parseNodeId(state.id);
	if (!localNodeId) return null;
	const fallback = subgraphIdFromState(state, rootGraph.id) ? createNodeExecutionId([localNodeId]) : createLeafNodeExecutionId(localNodeId);
	const locatorId = locatorIdFromState(state, rootGraph.id);
	const node = locatorId && getNodeByLocatorId(rootGraph, locatorId);
	if (!node) return fallback;
	return getExecutionIdByNode(rootGraph, node) ?? fallback;
}
function getNodeByState(rootGraph, state) {
	return (state.graphId === rootGraph.id ? rootGraph : findSubgraphByUuid(rootGraph, state.graphId))?.getNodeById(state.id) ?? null;
}
/**
* Get a node by its locator ID from anywhere in the graph hierarchy.
* For subgraph nodes, the format is `<subgraph-definition-uuid>:<node-id>` where
* the node ID is a sequential integer, not a UUID.
*
* @param rootGraph - The root graph to search from
* @param locatorId - The locator ID (e.g., "a1b2c3d4-e5f6-7890-abcd-ef1234567890:123" or "123")
* @returns The node if found, null otherwise
*/
function getNodeByLocatorId(rootGraph, locatorId) {
	const parsedIds = parseNodeLocatorId(locatorId);
	if (!parsedIds) {
		const leafNodeId = parseNodeId(locatorId);
		return leafNodeId ? rootGraph.getNodeById(leafNodeId) || null : null;
	}
	const { subgraphUuid, localNodeId } = parsedIds;
	if (!subgraphUuid) return rootGraph.getNodeById(localNodeId) || null;
	const targetSubgraph = findSubgraphByUuid(rootGraph, subgraphUuid);
	if (!targetSubgraph) return null;
	return targetSubgraph.getNodeById(localNodeId) || null;
}
/**
* Convert execution context node IDs to NodeLocatorIds.
* Uses traverseSubgraphPath to resolve the subgraph chain.
*
* @param rootGraph - The root graph to resolve against
* @param nodeId - The node ID from execution context (could be execution ID like "123:456:789")
* @returns The NodeLocatorId, or undefined if resolution fails
*/
function executionIdToNodeLocatorId(rootGraph, nodeId) {
	const nodeIdStr = String(nodeId);
	if (!nodeIdStr.includes(":")) {
		const localNodeId = parseNodeId(nodeIdStr);
		if (!localNodeId) return void 0;
		return createNodeLocatorId(null, localNodeId);
	}
	if (!rootGraph) return void 0;
	const resolved = resolveExecutionNode(rootGraph, nodeIdStr);
	if (!resolved) return void 0;
	return createNodeLocatorId(resolved.graph === rootGraph ? null : resolved.graph.id, resolved.node.id);
}
/**
* Applies a function to all nodes whose type matches a subgraph ID.
* Operates on the entire graph hierarchy starting from the root.
*
* @param rootGraph - The root graph to search in
* @param subgraphId - The ID/type of the subgraph to match nodes against
* @param fn - Function to apply to each matching node
*/
function forEachSubgraphNode(rootGraph, subgraphId, fn) {
	if (!rootGraph || !subgraphId) return;
	forEachNode(rootGraph, (node) => {
		if (node.type === subgraphId) fn(node);
	});
}
/**
* Gets all non-IO nodes from a subgraph (excludes SubgraphInputNode and SubgraphOutputNode).
* These are the user-created nodes that can be safely removed when clearing a subgraph.
*
* @param subgraph - The subgraph to get non-IO nodes from
* @returns Array of non-IO nodes (user-created nodes)
*/
function getAllNonIoNodesInSubgraph(subgraph) {
	return subgraph.nodes.filter((node) => !isSubgraphIoNode(node));
}
/**
* Performs depth-first traversal of nodes and their subgraphs.
* Generic visitor pattern that can be used for various node processing tasks.
*
* @param nodes - Starting nodes for traversal
* @param options - Optional traversal configuration
*/
function traverseNodesDepthFirst(nodes, options) {
	const visitor = options?.visitor ?? (() => void 0);
	const initialContext = options?.initialContext === void 0 ? void 0 : options.initialContext;
	const expandSubgraphs = options?.expandSubgraphs ?? true;
	const stack = [];
	for (const node of nodes) stack.push({
		node,
		context: initialContext
	});
	while (stack.length > 0) {
		const { node, context } = stack.pop();
		const childContext = visitor(node, context);
		if (expandSubgraphs && isSubgraphNode(node)) {
			const children = node.subgraph.nodes;
			for (let i = children.length - 1; i >= 0; i--) stack.push({
				node: children[i],
				context: childContext
			});
		}
	}
}
/**
* Reduces all nodes in a graph hierarchy to a single value using a reducer function.
* Single-pass traversal for efficient aggregation.
*
* @param graph - The root graph to traverse
* @param reducer - Function that reduces each node into the accumulator
* @param initialValue - The initial accumulator value
* @returns The final reduced value
*/
function reduceAllNodes(graph, reducer, initialValue) {
	let result = initialValue;
	forEachNode(graph, (node) => {
		result = reducer(result, node);
	});
	return result;
}
/**
* Collects nodes with custom data during depth-first traversal.
* Generic collector that can gather any type of data per node.
*
* @param nodes - Starting nodes for traversal
* @param options - Optional collection configuration
* @returns Array of collected data
*/
function collectFromNodes(nodes, options) {
	const { collector = (node) => node, contextBuilder = () => void 0, initialContext, expandSubgraphs = true } = options || {};
	const results = [];
	traverseNodesDepthFirst(nodes, {
		visitor: (node, context) => {
			const data = collector(node, context);
			if (data !== null) results.push(data);
			return contextBuilder(node, context);
		},
		initialContext,
		expandSubgraphs
	});
	return results;
}
/**
* Collects execution IDs for selected nodes and all their descendants.
* Uses the generic DFS traversal with optimized string building.
*
* @param selectedNodes - The selected nodes to process
* @returns Array of execution IDs for selected nodes and all nodes within selected subgraphs
*/
function getExecutionIdsForSelectedNodes(selectedNodes, startGraph = selectedNodes[0]?.graph) {
	if (!startGraph) return [];
	const rootGraph = startGraph.rootGraph;
	const parentPath = startGraph.isRootGraph ? "" : findPartialExecutionPathToGraph(startGraph, rootGraph);
	if (parentPath === void 0) return [];
	function buildExecId(node, parentExecutionId) {
		if (!parentExecutionId) return createLeafNodeExecutionId(node.id);
		return createExecutionIdFromPath(parentExecutionId, node.id);
	}
	return collectFromNodes(selectedNodes, {
		collector: buildExecId,
		contextBuilder: buildExecId,
		initialContext: parentPath,
		expandSubgraphs: true
	});
}
/**
* Returns the set of local graph node IDs (as strings) for nodes that live in
* `activeGraph` and whose execution ID appears in `executionIds`.
*
* @param rootGraph - The root graph used to resolve execution IDs
* @param activeGraph - The currently-visible graph scope
* @param executionIds - Set of execution IDs to look up
* @returns Set of stringified local node IDs belonging to activeGraph
*/
function getActiveGraphNodeIds(rootGraph, activeGraph, executionIds) {
	const ids = /* @__PURE__ */ new Set();
	for (const executionId of executionIds) {
		const graphNode = getNodeByExecutionId(rootGraph, executionId);
		if (graphNode?.graph === activeGraph) ids.add(String(graphNode.id));
	}
	return ids;
}
function findPartialExecutionPathToGraph(target, root) {
	for (const node of root.nodes) {
		if (!node.isSubgraphNode()) continue;
		if (node.subgraph === target) return node.id;
		const subpath = findPartialExecutionPathToGraph(target, node.subgraph);
		if (subpath !== void 0) return node.id + ":" + subpath;
	}
}
function resolveInputSourceNode(node, slot, host) {
	const link = node.getInputLink(slot);
	if (link?.origin_id === SUBGRAPH_INPUT_ID) return host?.subgraph === node.graph ? resolveHostInputSourceNode(host, link.origin_slot) : void 0;
	return followSubgraphOutputs(node.getInputNode(slot), link);
}
function resolveHostInputSourceNode(host, slot) {
	const graph = host.graph;
	const link = graph ? inputLink(graph, host.id, slot) : void 0;
	if (!graph || !link) return void 0;
	return followSubgraphOutputs(graph.getNodeById(link.origin_id), link);
}
function followSubgraphOutputs(source, sourceLink) {
	let upstream = source;
	let link = sourceLink;
	const visited = /* @__PURE__ */ new Set();
	while (upstream?.isSubgraphNode()) {
		if (!link || visited.has(upstream)) return void 0;
		visited.add(upstream);
		const resolved = upstream.resolveSubgraphOutputLink(link.origin_slot);
		if (!resolved) return void 0;
		upstream = resolved.outputNode ?? null;
		link = resolved.link;
	}
	return upstream ?? void 0;
}
export { resolveLinkTopology as $, parseNodeId as $t, traverseSubgraphPath as A, hasFlag as At, inputHasLink as B, getParentExecutionIds as Bt, isMissingCandidateActive as C, LGraphEventMode as Ct, mapUniqueNodes as D, NodeSlotType as Dt, mapAllNodes as E, LinkRenderType as Et, isResultItemType as F, compareExecutionId as Ft, outputLinkIds as G, graphScopeOf as Gt, inputLinkId as H, parseNodeExecutionId as Ht, isSlotObject as I, createLeafNodeExecutionId as It, slotLinkIds as J, useLinkStore as Jt, outputLinks as K, toOwningGraphId as Kt, isSubgraph as L, createNodeExecutionId as Lt, visitGraphNodes as M, litegraph as Mt, isAbortError as N, registerLiteGraphInstance as Nt, reduceAllNodes as O, RenderShape as Ot, isNonNullish as P, appendNodeExecutionId as Pt, replaceLinkTopology as Q, compareNodeIds as Qt, captureInputLayout as R, createNodeLocatorId as Rt, isExecutionPathActive as S, CanvasItem as St, locatorIdFromState as T, LinkMarkerShape as Tt, nodeLinkIds as U, parseNodeLocatorId as Ut, inputLink as V, isNodeLocatorId as Vt, outputHasLinks as W, tryNormalizeNodeExecutionId as Wt, LLink as X, isFloatingTopology as Xt, updateLinkEndpoints as Y, pureRead as Yt, registerLinkTopology as Z, UNASSIGNED_NODE_ID as Zt, getNodeByLocatorId as _, applyViewport as _t, findNodeInHierarchy as a, SUBGRAPH_INPUT_ID as at, isAncestorPathActive as b, readBrowserDpr as bt, findSubgraphPathById as c, pointInBounds as ct, getActiveGraphNodeIds as d, toPoint as dt, serializeNodeId as en, serialisableLinkType as et, getAllNonIoNodesInSubgraph as f, LayoutSource as ft, getNodeByExecutionId as g, applyLogicalCanvasStyle as gt, getExecutionIdsForSelectedNodes as h, require_loglevel as ht, executionIdToNodeLocatorId as i, useLinkPresentationStore as it, triggerCallbackOnAllNodes as j, LiteGraph as jt, resolveInputSourceNode as k, TitleMode as kt, forEachNode as l, polylineIntersectsBounds as lt, getExecutionIdForNodeInGraph as m, toGroupId as mt, collectFromNodes as n, unregisterAllLinkTopologies as nt, findSubgraphByUuid as o, SUBGRAPH_OUTPUT_ID as ot, getExecutionIdByNode as p, removeNodeTitleHeight as pt, replaceNodeInputs as q, toRootGraphId as qt, executionIdFromState as r, unregisterLinkTopology as rt, findSubgraphNodePathById as s, layoutStore as st, collectAllNodes as t, toNodeId as tn, slotFloatingLinks as tt, forEachSubgraphNode as u, isBoundsObject as ut, getNodeByState as v, measureViewport as vt, isSubgraphNode as w, LinkDirection as wt, isCandidateScopeActive as x, Alignment as xt, getRootParentNode as y, measureViewportFromElement as yt, finalizeInputLinkRemoval as z, getAncestorExecutionIds as zt };
