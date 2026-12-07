import { a as __toESM } from "./rolldown-runtime-BRpiWFbD.js";
import { t as require_quick_lru } from "./quick-lru-YztcFUna.js";
import { n as useRouteHash } from "./vendor-vueuse-qu2e9WpZ.js";
import { Bt as shallowRef, P as computed, St as watch, d as defineStore, l as useRouter, o as NavigationFailureType, s as isNavigationFailure } from "./vendor-vue-core-xxWoVcO6.js";
import { Hr as createSharedComposable, ur as useEventListener } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { n as useCanvasStore } from "./canvasStore-DwYa2U-2.js";
import { Nr as useNodeDataStore, er as isUuidShapedSubgraphId } from "./litegraph-CwPlehmj.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { L as isSubgraph, P as isNonNullish, c as findSubgraphPathById } from "./graphTraversalUtil-DQ0GPUCP.js";
// src/renderer/core/canvas/useCanvasScheduler.ts
var import_quick_lru = /* @__PURE__ */ __toESM(require_quick_lru(), 1);
function createCanvasScheduler() {
	const canvasStore = useCanvasStore();
	const queue = [];
	function targetOf(operation) {
		return operation.element ?? canvasStore.canvas?.canvas;
	}
	function isVisible(element) {
		return element?.offsetParent != null && element.offsetWidth > 0 && element.offsetHeight > 0;
	}
	function isStale(operation) {
		if (operation.isCurrent?.() === false) return true;
		const { element } = operation;
		return Boolean(element && element !== canvasStore.canvas?.canvas && !element.isConnected);
	}
	function run(operation) {
		try {
			operation.run();
		} catch (error) {
			reportError(error, {
				errorType: "canvas_scheduled_operation_failed",
				surface: "graph"
			});
		}
	}
	function flush() {
		for (const operation of queue.splice(0)) {
			if (isStale(operation)) continue;
			if (isVisible(targetOf(operation))) run(operation);
			else queue.push(operation);
		}
	}
	function schedule(operation) {
		if (operation.isCurrent?.() === false) return;
		const existingIndex = operation.key ? queue.findIndex(({ key }) => key === operation.key) : -1;
		if (existingIndex === -1) queue.push(operation);
		else queue[existingIndex] = operation;
		if (isVisible(targetOf(operation))) flush();
	}
	function cancel(key) {
		const index = queue.findIndex((operation) => operation.key === key);
		if (index !== -1) queue.splice(index, 1);
	}
	return {
		schedule,
		flush,
		cancel
	};
}
var useCanvasScheduler = createSharedComposable(createCanvasScheduler);
// src/core/graph/litegraphServiceAccess.ts
/** `useLitegraphService` for the modules it imports, which cannot import it back. */
var useLitegraphServiceAccess;
/** Called by `litegraphService` when it loads. */
function provideLitegraphService(useService) {
	useLitegraphServiceAccess = useService;
}
// src/stores/subgraphNavigationStore.ts
var useWorkflowService;
/** Called by `workflowService` when it loads; it imports this store. */
function provideWorkflowService(useService) {
	useWorkflowService = useService;
}
/**
* Stores the current subgraph navigation state; a stack representing subgraph
* navigation history from the root graph to the subgraph that is currently
* open.
*/
var useSubgraphNavigationStore = defineStore("subgraphNavigation", () => {
	const workflowStore = useWorkflowStore();
	const canvasStore = useCanvasStore();
	const canvasScheduler = useCanvasScheduler();
	const router = useRouter();
	const routeHash = useRouteHash();
	/** The currently opened subgraph. */
	const activeSubgraph = shallowRef();
	const entries = shallowRef([]);
	/** LRU cache for viewport states. Key: `workflowPath:graphId` */
	const viewportCache = new import_quick_lru.default({ maxSize: 32 });
	/** Get the ID of the root graph for the currently active workflow. */
	const getCurrentRootGraphId = () => {
		return canvasStore.canvas?.graph?.rootGraph.id ?? "root";
	};
	/**
	* Set by saveCurrentViewport() (called from beforeLoadNewGraph) to
	* prevent onNavigated from re-saving a stale viewport during the
	* workflow switch transition. Uses setTimeout instead of rAF so the
	* flag resets even when the tab is backgrounded.
	*/
	let isWorkflowSwitching = false;
	/** Build a workflow-scoped cache key. */
	function buildCacheKey(graphId, workflowRef) {
		return `${(workflowRef ?? workflowStore.activeWorkflow)?.path ?? ""}:${graphId}`;
	}
	/** ID of the graph currently shown on the canvas. */
	function getActiveGraphId() {
		return canvasStore.canvas?.subgraph?.id ?? getCurrentRootGraphId();
	}
	/**
	* A stack representing subgraph navigation history from the root graph to
	* the current opened subgraph.
	*/
	const navigationStack = computed(() => entries.value.map(({ subgraphId }) => useApp().rootGraph.subgraphs.get(subgraphId)).filter(isNonNullish));
	function withSharedPrefixHosts(subgraphIds) {
		const current = entries.value;
		const firstChange = current.findIndex((entry, index) => entry.subgraphId !== subgraphIds[index]);
		const shared = firstChange === -1 ? current.length : firstChange;
		return subgraphIds.map((subgraphId, index) => index < shared ? current[index] : { subgraphId });
	}
	/**
	* Restore the navigation stack from a list of subgraph IDs.
	* @see exportState
	*/
	const restoreState = (subgraphIds) => {
		entries.value = withSharedPrefixHosts(subgraphIds);
	};
	/**
	* Export the navigation stack as a list of subgraph IDs.
	* @see restoreState
	*/
	const exportState = () => entries.value.map(({ subgraphId }) => subgraphId);
	function pathThrough(parent, subgraph) {
		const ids = exportState();
		const index = ids.indexOf(subgraph.id);
		if (index !== -1) return ids.slice(0, index + 1);
		const parentPath = parent === subgraph.rootGraph ? [] : ids.includes(parent.id) ? ids.slice(0, ids.indexOf(parent.id) + 1) : void 0;
		const isChild = parent.nodes.some((node) => node.isSubgraphNode() && node.subgraph === subgraph);
		if (parentPath && isChild) return [...parentPath, subgraph.id];
		return findSubgraphPathById(subgraph.rootGraph, subgraph.id) ?? [subgraph.id];
	}
	/** The SubgraphNode the open subgraph edits values for: the one it was entered through, or its only instance. */
	const currentHost = computed(() => {
		const current = canvasStore.currentGraph;
		if (!isSubgraph(current)) return void 0;
		const root = current.rootGraph;
		const nodes = useNodeDataStore();
		const stack = entries.value;
		const index = stack.findIndex(({ subgraphId }) => subgraphId === current.id);
		const hostId = stack[index]?.hostId;
		if (hostId !== void 0) {
			const graphId = stack[index - 1]?.subgraphId ?? root.id;
			const host = nodes.getNode(root.id, hostId);
			return host?.graphId === graphId && host.type === current.id ? host : void 0;
		}
		const instances = [root.id, ...root.subgraphs.keys()].flatMap((graphId) => nodes.getGraphNodesFor(root.id, graphId).filter((node) => node.type === current.id));
		return instances.length === 1 ? instances[0] : void 0;
	});
	useEventListener(() => canvasStore.canvas?.canvas, "subgraph-opened", (event) => {
		const { subgraph, fromNode } = event.detail;
		const stack = entries.value;
		if (stack.at(-1)?.subgraphId !== subgraph.id) return;
		entries.value = [...stack.slice(0, -1), {
			subgraphId: subgraph.id,
			hostId: fromNode.id
		}];
	});
	/** Get the current viewport state, or null if the canvas is not available. */
	const getCurrentViewport = () => {
		const canvas = canvasStore.canvas;
		if (!canvas) return null;
		return {
			scale: canvas.ds.state.scale,
			offset: [...canvas.ds.state.offset]
		};
	};
	/** Save the current viewport state for a graph. */
	function saveViewport(graphId, workflowRef) {
		const viewport = getCurrentViewport();
		if (!viewport) return;
		viewportCache.set(buildCacheKey(graphId, workflowRef), viewport);
	}
	/** Apply a viewport state to the canvas. */
	function applyViewport(viewport) {
		const canvas = canvasStore.canvas;
		if (!canvas) return;
		canvas.ds.scale = viewport.scale;
		canvas.ds.offset[0] = viewport.offset[0];
		canvas.ds.offset[1] = viewport.offset[1];
		canvas.setDirty(true, true);
	}
	function restoreViewport(graphId) {
		const canvas = canvasStore.canvas;
		if (!canvas) return;
		if (getActiveGraphId() === graphId) canvasScheduler.cancel("subgraph-navigation-fit");
		const workflow = workflowStore.activeWorkflow;
		const expectedKey = buildCacheKey(graphId, workflow);
		const viewport = viewportCache.get(expectedKey);
		if (viewport) {
			applyViewport(viewport);
			return;
		}
		canvasScheduler.schedule({
			key: "subgraph-navigation-fit",
			isCurrent: () => getActiveGraphId() === graphId && workflowStore.activeWorkflow === workflow,
			run: () => {
				if (!canvas.graph?.nodes.length) return;
				useLitegraphServiceAccess().fitView();
			}
		});
	}
	function onNavigated(subgraph, prevSubgraph) {
		if (!isWorkflowSwitching) {
			if (prevSubgraph) saveViewport(prevSubgraph.id);
			else if (subgraph) saveViewport(getCurrentRootGraphId());
		}
		if (!subgraph) {
			entries.value = [];
			restoreViewport(getCurrentRootGraphId());
			return;
		}
		entries.value = withSharedPrefixHosts(pathThrough(prevSubgraph ?? subgraph.rootGraph, subgraph));
		restoreViewport(subgraph.id);
	}
	watch(() => workflowStore.activeSubgraph, (newValue, oldValue) => {
		onNavigated(newValue, oldValue);
	}, { flush: "sync" });
	let blockNavDepth = 0;
	let initialLoad = true;
	let hashUpdateTail = Promise.resolve();
	const routeWriteStateKey = "comfySubgraphNavigationWrite";
	const pendingRouteWrites = /* @__PURE__ */ new Map();
	let deferredNavigationIntent;
	let latestNavigationIntent;
	let navigationIntentId = 0;
	let routeWriteId = 0;
	let blockedRouteHash;
	let pendingWorkflowResetGraph;
	function createNavigationIntent(hash, source) {
		const intent = {
			id: ++navigationIntentId,
			hash,
			source
		};
		latestNavigationIntent = intent;
		return intent;
	}
	function beginWorkflowNavigation() {
		const intent = {
			id: ++navigationIntentId,
			source: "workflow"
		};
		latestNavigationIntent = intent;
		return intent.id;
	}
	/**
	* Releases a workflow-load intent whose load FAILED: while it stays the
	* newest intent it suppresses the surviving graph's hash forever, so
	* clear it and republish the live graph.
	*/
	function endWorkflowNavigation(navigationId) {
		if (latestNavigationIntent?.source !== "workflow" || latestNavigationIntent.id !== navigationId) return;
		latestNavigationIntent = void 0;
		updateHash("graph");
	}
	async function withNavBlocked(op, blockedHash) {
		const previousBlockedRouteHash = blockedRouteHash;
		blockedRouteHash = blockedHash;
		blockNavDepth++;
		try {
			return await op();
		} finally {
			blockNavDepth--;
			blockedRouteHash = previousBlockedRouteHash;
		}
	}
	function ensureCanvasOnRoot() {
		const root = useApp().rootGraphOrUndefined;
		const canvas = canvasStore.canvas;
		if (!root || !canvas) return;
		if (canvas.graph?.id !== root.id) canvas.setGraph(root);
	}
	async function redirectToRoot(reason, navigationId) {
		if (navigationId !== navigationIntentId) return;
		const rootHash = "#" + useApp().rootGraph.id;
		console.warn(`[subgraphNavigation] ${reason}; redirecting to root graph`);
		try {
			await withNavBlocked(() => writeRouteHash(rootHash, true), rootHash);
		} finally {
			if (navigationId === navigationIntentId) ensureCanvasOnRoot();
		}
	}
	async function navigateToHash(newHash, navigationId, initiator) {
		const root = useApp().rootGraph;
		const locatorId = newHash.slice(1) || root.id;
		const canvas = canvasStore.getCanvas();
		const targetGraph = locatorId === root.id ? root : isUuidShapedSubgraphId(locatorId) ? root.subgraphs.get(locatorId) : void 0;
		if (targetGraph) {
			if (canvas.graph?.id === targetGraph.id) return;
			return withNavBlocked(async () => {
				canvas.setGraph(targetGraph);
			}, newHash);
		}
		for (const workflow of workflowStore.openWorkflows) {
			const { activeState } = workflow;
			if (!activeState) continue;
			const subgraphs = activeState.definitions?.subgraphs ?? [];
			for (const graph of [activeState, ...subgraphs]) {
				if (graph.id !== locatorId) continue;
				try {
					await withNavBlocked(() => useWorkflowService().openWorkflow(workflow, {
						navigationIntentId: navigationId,
						initiator
					}), newHash);
				} catch (err) {
					if (navigationId !== navigationIntentId) return;
					reportError(err, {
						surface: "graph",
						errorType: "workflow_navigation_failure",
						level: "warning",
						context: { stage: "recovery" }
					});
					return redirectToRoot("workflow load failed", navigationId);
				}
				if (navigationId !== navigationIntentId) return;
				const loadedGraph = useApp().rootGraph.id === locatorId ? useApp().rootGraph : useApp().rootGraph.subgraphs.get(locatorId);
				if (!loadedGraph) return redirectToRoot("subgraph not found after workflow load", navigationId);
				if (canvas.graph?.id === loadedGraph.id) return;
				return withNavBlocked(async () => {
					canvas.setGraph(loadedGraph);
				}, newHash);
			}
		}
		await redirectToRoot(`subgraph not found: ${locatorId}`, navigationId);
	}
	async function safeRouterCall(op, label) {
		try {
			return !isNavigationFailure(await op());
		} catch (err) {
			if (!isNavigationFailure(err, NavigationFailureType.duplicated) && !isNavigationFailure(err, NavigationFailureType.cancelled)) console.warn(`[subgraphNavigation] ${label} rejected`, err);
			return false;
		}
	}
	async function writeRouteHash(hash, replace) {
		const writeId = ++routeWriteId;
		pendingRouteWrites.set(writeId, hash);
		const target = {
			hash,
			state: { [routeWriteStateKey]: writeId }
		};
		try {
			return await safeRouterCall(() => replace ? router.replace(target) : router.push(target), replace ? "router.replace" : "router.push");
		} finally {
			pendingRouteWrites.delete(writeId);
		}
	}
	async function syncGraphHash(intent) {
		if (intent.id !== navigationIntentId) return false;
		if (!routeHash.value) {
			if (!await writeRouteHash("#" + useApp().rootGraph.id, true)) return false;
			if (intent.id !== navigationIntentId) return false;
		}
		const currentId = routeHash.value?.slice(1);
		if (intent.hash.slice(1) === currentId) return true;
		return writeRouteHash(intent.hash, false);
	}
	function queueGraphHash(intent) {
		const result = hashUpdateTail.then(() => syncGraphHash(intent));
		hashUpdateTail = result.then(() => void 0, () => void 0);
		return result;
	}
	async function applyNavigationIntent(intent) {
		await navigateToHash(intent.hash, intent.id, intent.source === "route" ? "user" : void 0);
		if (blockNavDepth > 0) return;
		const deferredIntent = deferredNavigationIntent;
		if (deferredIntent?.id === navigationIntentId) {
			deferredNavigationIntent = void 0;
			return applyNavigationIntent(deferredIntent);
		}
		if (intent.source === "graph" && intent.id === navigationIntentId) await queueGraphHash(intent);
	}
	async function navigateToGraph(targetGraph) {
		const canvas = canvasStore.canvas;
		const targetId = targetGraph.id;
		const belongsToCurrentWorkflow = targetGraph === useApp().rootGraph || targetGraph.rootGraph === useApp().rootGraph && useApp().rootGraph.subgraphs.get(targetId) === targetGraph;
		if (!canvas?.graph || !targetId || !belongsToCurrentWorkflow) return false;
		if (canvas.graph === targetGraph) return true;
		const previousGraph = canvas.graph;
		const intent = createNavigationIntent("#" + targetId, "graph");
		await withNavBlocked(async () => canvas.setGraph(targetGraph), intent.hash);
		if (intent.id !== navigationIntentId) return false;
		const hashWritten = await queueGraphHash(intent);
		if (!hashWritten && intent.id === navigationIntentId && canvas.graph === targetGraph) await withNavBlocked(async () => canvas.setGraph(previousGraph), "#" + previousGraph.id);
		return hashWritten && intent.id === navigationIntentId && canvas.graph === targetGraph;
	}
	async function updateHash(source = "graph", workflowNavigationId, currentGraph) {
		const graph = currentGraph ?? canvasStore.getCanvas().graph;
		if (source === "workflow-load") {
			pendingWorkflowResetGraph = void 0;
			if (blockNavDepth > 0 && workflowNavigationId === navigationIntentId && latestNavigationIntent?.source === "workflow" && graph?.id) {
				deferredNavigationIntent = {
					id: workflowNavigationId,
					hash: "#" + graph.id,
					source: "graph"
				};
				return Promise.resolve();
			}
			if (blockNavDepth > 0) return Promise.resolve();
			if (workflowNavigationId !== void 0) {
				if (workflowNavigationId !== navigationIntentId) {
					const latestIntent = latestNavigationIntent;
					return latestIntent && latestIntent.source !== "workflow" ? applyNavigationIntent(latestIntent) : Promise.resolve();
				}
			}
		}
		if (graph === pendingWorkflowResetGraph) {
			pendingWorkflowResetGraph = void 0;
			return Promise.resolve();
		}
		const newId = graph?.id ?? "";
		if (initialLoad) {
			initialLoad = false;
			if (!routeHash.value) return Promise.resolve();
			return applyNavigationIntent(createNavigationIntent(routeHash.value, "restore")).then(() => {
				const activeGraph = canvasStore.getCanvas().graph;
				if (isSubgraph(activeGraph)) workflowStore.activeSubgraph = activeGraph;
			});
		}
		if (!newId) return Promise.resolve();
		const newHash = "#" + newId;
		if (newHash === routeHash.value) return Promise.resolve();
		if (blockNavDepth > 0 && newHash === blockedRouteHash) return Promise.resolve();
		const intent = createNavigationIntent(newHash, "graph");
		if (blockNavDepth > 0) {
			deferredNavigationIntent = intent;
			return Promise.resolve();
		}
		await queueGraphHash(intent);
	}
	watch(() => canvasStore.currentGraph, (graph) => void updateHash("graph", void 0, graph), { flush: "sync" });
	watch(routeHash, (newHash) => {
		initialLoad = false;
		const hash = String(newHash);
		const stateWriteId = router.options.history.state[routeWriteStateKey];
		if (typeof stateWriteId === "number" && pendingRouteWrites.get(stateWriteId) === hash) {
			pendingRouteWrites.delete(stateWriteId);
			return;
		}
		const intent = createNavigationIntent(hash, "route");
		if (blockNavDepth > 0) {
			deferredNavigationIntent = intent;
			return;
		}
		applyNavigationIntent(intent);
	}, { flush: "sync" });
	/** Save the current viewport for the active graph/workflow. Called by
	*  workflowService.beforeLoadNewGraph() before the canvas is overwritten. */
	function saveCurrentViewport(suppressWorkflowReset = true) {
		saveViewport(getActiveGraphId());
		const graph = canvasStore.getCanvas().graph;
		pendingWorkflowResetGraph = suppressWorkflowReset && graph !== useApp().rootGraph ? useApp().rootGraph : void 0;
		isWorkflowSwitching = true;
		setTimeout(() => {
			isWorkflowSwitching = false;
		}, 0);
	}
	/** Swallow the hash write caused by moving the canvas onto `graph`; the
	*  workflow load that follows publishes the real hash. */
	function suppressRootGraphHash(graph) {
		pendingWorkflowResetGraph = graph;
	}
	return {
		activeSubgraph,
		navigationStack,
		currentHost,
		restoreState,
		exportState,
		saveViewport,
		restoreViewport,
		saveCurrentViewport,
		suppressRootGraphHash,
		beginWorkflowNavigation,
		endWorkflowNavigation,
		navigateToGraph,
		updateHash,
		/** @internal Exposed for test assertions only. */
		viewportCache
	};
});
export { useCanvasScheduler as a, useLitegraphServiceAccess as i, useSubgraphNavigationStore as n, provideLitegraphService as r, provideWorkflowService as t };
