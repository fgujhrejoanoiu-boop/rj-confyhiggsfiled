import "./rolldown-runtime-BRpiWFbD.js";
import { Mr as useResizeObserver, Tr as useMutationObserver, ri as whenever, ur as useEventListener } from "./vendor-reka-ui-CdjMsLQH.js";
import { Bt as shallowRef, Lt as ref, P as computed, St as watch, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { t as useWorkflowStore, w as createPositionBounds } from "./workflowStore-m2IvrHtU.js";
import { Ot as resolveSelectable, dt as useLayoutMutations, ur as useSelectionStore } from "./litegraph-CwPlehmj.js";
import { Gt as graphScopeOf, ft as LayoutSource } from "./graphTraversalUtil-DQ0GPUCP.js";
import { d as isLGraphNode } from "./litegraphUtil-DXmsMHBb.js";
// packages/graph-model/src/appMode.ts
function getWorkflowMode(workflow) {
	return workflow?.activeMode ?? workflow?.initialMode ?? "graph";
}
function isAppModeValue(mode) {
	return mode === "app" || mode === "builder:arrange";
}
// src/composables/useAppMode.ts
var enableAppBuilder = ref(true);
function useAppMode() {
	const workflowStore = useWorkflowStore();
	const mode = computed(() => getWorkflowMode(workflowStore.activeWorkflow));
	const isBuilderMode = computed(() => isSelectMode.value || isArrangeMode.value);
	const isSelectInputsMode = computed(() => mode.value === "builder:inputs");
	const isSelectOutputsMode = computed(() => mode.value === "builder:outputs");
	const isSelectMode = computed(() => isSelectInputsMode.value || isSelectOutputsMode.value);
	const isArrangeMode = computed(() => mode.value === "builder:arrange");
	const isAppMode = computed(() => isAppModeValue(mode.value));
	const isGraphMode = computed(() => mode.value === "graph" || isSelectMode.value);
	function setMode(newMode) {
		const workflow = workflowStore.activeWorkflow;
		if (workflow) workflow.activeMode = newMode;
	}
	return {
		mode,
		enableAppBuilder,
		isBuilderMode,
		isSelectMode,
		isSelectInputsMode,
		isSelectOutputsMode,
		isArrangeMode,
		isAppMode,
		isGraphMode,
		setMode
	};
}
// src/composables/canvas/visibleCanvasViewport.ts
var leftPanel = "#first-side-panel";
var rightPanels = ["#last-side-panel", "[data-testid=\"docked-agent-panel\"]"];
function useCanvasViewportObserver(element, update) {
	const panels = shallowRef([]);
	const refresh = () => {
		const current = [...document.querySelectorAll([leftPanel, ...rightPanels].join(","))];
		if (current.length === panels.value.length && current.every((panel, index) => panel === panels.value[index])) return;
		panels.value = current;
		update();
	};
	watch(element, (canvas) => {
		if (canvas) refresh();
	}, {
		immediate: true,
		flush: "post"
	});
	useResizeObserver(() => {
		const canvas = element();
		return canvas ? [canvas, ...panels.value] : [];
	}, update);
	useMutationObserver(() => element()?.ownerDocument.body, refresh, {
		childList: true,
		subtree: true
	});
}
function renderedRect(selector) {
	const rect = document.querySelector(selector)?.getBoundingClientRect();
	return rect && rect.width > 0 ? rect : void 0;
}
/** The CSS-pixel part of the canvas that no side panel, properties panel or agent panel covers. */
function measuredVisibleCanvasViewport(canvas) {
	const [width, height] = canvas.ds.getViewportSize();
	const leftCover = renderedRect(leftPanel);
	const rightCovers = rightPanels.map(renderedRect).filter((rect) => rect !== void 0);
	if (!leftCover && rightCovers.length === 0) return [
		0,
		0,
		width,
		height
	];
	const canvasLeft = canvas.ds.element.getBoundingClientRect().left;
	const left = Math.max(0, leftCover ? leftCover.right - canvasLeft : 0);
	const right = Math.min(width, ...rightCovers.map((rect) => rect.left - canvasLeft));
	return right > left ? [
		left,
		0,
		right - left,
		height
	] : null;
}
function visibleCanvasViewport(canvas) {
	const [width, height] = canvas.ds.getViewportSize();
	return measuredVisibleCanvasViewport(canvas) ?? [
		0,
		0,
		width,
		height
	];
}
// src/renderer/core/canvas/canvasStore.ts
var promoteRecommendedWidgets;
/** Called by `promotionUtils` when it loads; it imports this store. */
function providePromoteRecommendedWidgets(promote) {
	promoteRecommendedWidgets = promote;
}
var useTitleEditorStore = defineStore("titleEditor", () => {
	return { titleEditorTarget: shallowRef(null) };
});
function belowNodePickingBanner(viewport) {
	const [x, y, width, height] = viewport;
	if (height <= 192) return viewport;
	return [
		x,
		y + 96,
		width,
		height - 96
	];
}
var useCanvasStore = defineStore("canvas", () => {
	/**
	* The LGraphCanvas instance.
	*
	* The root LGraphCanvas object is a shallow ref.
	*/
	const canvas = shallowRef(null);
	const selectionStore = useSelectionStore();
	const appScalePercentage = ref(100);
	const updateAppScalePercentage = (scale) => {
		appScalePercentage.value = Math.round(scale * 100);
	};
	const { isAppMode, setMode } = useAppMode();
	const linearMode = computed({
		get: () => isAppMode.value,
		set: (val) => {
			setMode(val ? "app" : "graph");
		}
	});
	const isReadOnly = ref(false);
	let originalOnChanged = void 0;
	const initScaleSync = () => {
		const ds = canvas.value?.ds;
		if (!ds) return;
		originalOnChanged = ds.onChanged;
		updateAppScalePercentage(ds.scale);
		ds.onChanged = () => {
			if (ds.scale) updateAppScalePercentage(ds.scale);
			originalOnChanged?.(ds.scale, ds.offset);
		};
	};
	const cleanupScaleSync = () => {
		const ds = canvas.value?.ds;
		if (!ds) return;
		ds.onChanged = originalOnChanged;
		originalOnChanged = void 0;
	};
	const getCanvas = () => {
		if (!canvas.value) throw new Error("getCanvas: canvas is null");
		return canvas.value;
	};
	/**
	* Sets the canvas zoom level from a percentage value
	* @param percentage - Zoom percentage value (1-1000, where 1000 = 1000% zoom)
	*/
	const setAppZoomFromPercentage = (percentage) => {
		const currentCanvas = canvas.value;
		if (!currentCanvas || percentage <= 0) return;
		const newScale = percentage / 100;
		const { ds } = currentCanvas;
		const { element } = ds;
		ds.changeScale(newScale, [element.width / 2, element.height / 2]);
		currentCanvas.setDirty(true, true);
		updateAppScalePercentage(newScale);
	};
	const currentGraph = shallowRef(null);
	const rootGraphId = computed(() => currentGraph.value?.rootGraph.id);
	const isInSubgraph = ref(false);
	const isGhostPlacing = ref(false);
	const isPickingNodes = ref(false);
	const toast = useToast();
	function startNodePicking() {
		const currentCanvas = canvas.value;
		if (!currentCanvas || isPickingNodes.value) return;
		isPickingNodes.value = true;
		toast.held = true;
		const selected = [...currentCanvas.selectedItems];
		const bounds = createPositionBounds(selected.length ? selected : currentCanvas.graph?.nodes ?? [], 40);
		if (bounds) currentCanvas.animateToBounds(bounds, { viewport: belowNodePickingBanner(visibleCanvasViewport(currentCanvas)) });
	}
	function stopNodePicking() {
		if (!isPickingNodes.value) return;
		isPickingNodes.value = false;
		toast.held = false;
		canvas.value?.deselectAll();
	}
	/** The selected items of the on-screen graph, derived from the selection store. */
	const selectedItems = computed(() => {
		const graph = currentGraph.value;
		if (!graph) return [];
		return selectionStore.selectedKeys(graphScopeOf(graph)).flatMap((key) => resolveSelectable(graph, key) ?? []);
	});
	const selectedNodeIds = computed(() => new Set(selectedItems.value.filter(isLGraphNode).map((item) => item.id)));
	whenever(() => canvas.value, (newCanvas) => {
		currentGraph.value = newCanvas.graph;
		useEventListener(() => currentGraph.value?.events, "node:before-removed", (e) => {
			newCanvas.deselect(e.detail.node, { notify: false });
		});
		isReadOnly.value = newCanvas.read_only;
		useEventListener(newCanvas.canvas, "litegraph:read-only-changed", (event) => {
			isReadOnly.value = event.detail.readOnly;
		});
		useEventListener(newCanvas.canvas, "litegraph:set-graph", (event) => {
			const newGraph = event.detail.newGraph ?? newCanvas.graph;
			currentGraph.value = newGraph;
			isInSubgraph.value = Boolean(newCanvas.subgraph);
		});
		useEventListener(newCanvas.canvas, "subgraph-opened", () => {
			isInSubgraph.value = true;
		});
		useEventListener(newCanvas.canvas, "subgraph-converted", (e) => promoteRecommendedWidgets(e.detail.subgraphNode));
		useEventListener(newCanvas.canvas, "litegraph:ghost-placement", (e) => {
			isGhostPlacing.value = e.detail.active;
			const graph = currentGraph.value;
			if (e.detail.active && graph) useLayoutMutations(LayoutSource.Canvas).setNodeOrder(graph, e.detail.nodeId, "front");
		});
	}, { immediate: true });
	return {
		canvas,
		selectedItems,
		selectedNodeIds,
		appScalePercentage,
		linearMode,
		isReadOnly,
		getCanvas,
		setAppZoomFromPercentage,
		initScaleSync,
		cleanupScaleSync,
		currentGraph,
		rootGraphId,
		isInSubgraph,
		isGhostPlacing,
		isPickingNodes,
		startNodePicking,
		stopNodePicking
	};
});
export { useCanvasViewportObserver as a, getWorkflowMode as c, measuredVisibleCanvasViewport as i, isAppModeValue as l, useCanvasStore as n, visibleCanvasViewport as o, useTitleEditorStore as r, useAppMode as s, providePromoteRecommendedWidgets as t };
