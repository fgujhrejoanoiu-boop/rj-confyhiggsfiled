import "./rolldown-runtime-BRpiWFbD.js";
import { Lt as ref, P as computed, St as watch, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { ur as useEventListener } from "./vendor-reka-ui-CdjMsLQH.js";
import { n as useCanvasStore, s as useAppMode } from "./canvasStore-DwYa2U-2.js";
import { _n as resolveSubgraphInputTarget, ar as isWidgetId, gt as SubgraphNode, or as parseWidgetId } from "./litegraph-CwPlehmj.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { t as useSidebarTabStore } from "./sidebarTabStore-DtXPd1ib.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { i as isGraphLoading } from "./graphLoadState-x6Aix297.js";
import { b as resolveNodeWidget, o as getWidgetIdForNode, y as resolveNode } from "./litegraphUtil-DXmsMHBb.js";
import { $t as parseNodeId } from "./graphTraversalUtil-DQ0GPUCP.js";
// src/stores/appModeStore.ts
function findWidgetByEntityId(rootGraph, widgetId) {
	for (const node of rootGraph.nodes) {
		const widget = node.widgets?.find((w) => getWidgetIdForNode(node, w) === widgetId);
		if (widget) return widget;
	}
}
function nodeTypeValidForApp(type) {
	return !["Note", "MarkdownNote"].includes(type);
}
var useAppModeStore = defineStore("appMode", () => {
	const { getCanvas } = useCanvasStore();
	const settingStore = useSettingStore();
	const workflowStore = useWorkflowStore();
	const { mode, setMode, isAppMode, isBuilderMode, isSelectMode } = useAppMode();
	const showVueNodeSwitchPopup = ref(false);
	const viewMode = computed(() => isAppMode.value ? "app" : "graph");
	/**
	* Frame-lagged mirror of {@link viewMode} driving the view-mode toggle's
	* segment morph. The two-frame lag lets a toggle that mounts mid-switch
	* render the previous mode first, then animate in. Kept in the store so it
	* outlives the graph-mode toggle unmounting as the app toggle replaces it.
	*/
	const displayViewMode = ref(viewMode.value);
	let outerFrame;
	let innerFrame;
	watch(viewMode, (next) => {
		if (outerFrame !== void 0) cancelAnimationFrame(outerFrame);
		if (innerFrame !== void 0) cancelAnimationFrame(innerFrame);
		outerFrame = requestAnimationFrame(() => {
			innerFrame = requestAnimationFrame(() => {
				displayViewMode.value = next;
			});
		});
	});
	const selectedInputs = ref([]);
	const selectedOutputs = ref([]);
	const hasOutputs = computed(() => !!selectedOutputs.value.length);
	const hasNodes = computed(() => {
		workflowStore.activeWorkflow;
		mode.value;
		const app = useApp();
		return app.isGraphReady && app.rootGraph.nodes.length > 0;
	});
	function pruneLinearData(data) {
		const rawInputs = data?.inputs ?? [];
		const rawOutputs = data?.outputs ?? [];
		const app = useApp();
		const rootGraph = app.isGraphReady ? app.rootGraph : void 0;
		if (!rootGraph) return {
			inputs: rawInputs,
			outputs: rawOutputs.flatMap((nodeId) => {
				const parsedNodeId = parseNodeId(nodeId);
				return parsedNodeId ? [parsedNodeId] : [];
			})
		};
		return {
			inputs: rawInputs.map((input) => upgradeAndValidateInput(input, rootGraph)).filter((entry) => entry !== null),
			outputs: rawOutputs.flatMap((nodeId) => {
				const parsedNodeId = parseNodeId(nodeId);
				if (!parsedNodeId) return [];
				return isGraphLoading(rootGraph) || resolveNode(parsedNodeId) ? [parsedNodeId] : [];
			})
		};
	}
	function buildEntry(widgetId, name, config) {
		return config === void 0 ? [widgetId, name] : [
			widgetId,
			name,
			config
		];
	}
	function upgradeAndValidateInput(input, rootGraph) {
		const [storedId, widgetName, config] = input;
		if (typeof storedId === "string" && isWidgetId(storedId)) {
			if (findWidgetByEntityId(rootGraph, storedId)) return buildEntry(storedId, widgetName, config);
			const { nodeId } = parseWidgetId(storedId);
			if (rootGraph.getNodeById(nodeId)) return buildEntry(storedId, widgetName, config);
			return null;
		}
		if (typeof storedId === "string" && storedId.includes(":")) {
			const [, widget] = resolveNodeWidget(storedId, widgetName);
			if (!widget?.widgetId) return null;
			return buildEntry(widget.widgetId, widgetName, config);
		}
		const directNodeId = parseNodeId(storedId);
		const directNode = directNodeId ? rootGraph.getNodeById(directNodeId) : null;
		const directWidget = directNode?.widgets?.find((w) => w.name === widgetName);
		if (directNode && directWidget) {
			const derivedId = getWidgetIdForNode(directNode, directWidget);
			if (derivedId) return buildEntry(derivedId, widgetName, config);
		}
		const matches = rootGraph.nodes.flatMap((node) => {
			if (!(node instanceof SubgraphNode)) return [];
			return node.inputs.flatMap((inputSlot) => {
				if (!inputSlot.widgetId) return [];
				const target = resolveSubgraphInputTarget(node, inputSlot.name);
				if (target?.nodeId !== String(storedId) || target.widgetName !== widgetName) return [];
				return [buildEntry(inputSlot.widgetId, inputSlot.name, config)];
			});
		});
		if (matches.length === 1) return matches[0];
		if (matches.length > 1) {
			console.warn("[appModeStore] dropping ambiguous legacy selectedInput tuple", {
				storedId,
				widgetName
			});
			return null;
		}
		console.warn("[appModeStore] dropping legacy selectedInput tuple — no canonical identity available", {
			storedId,
			widgetName
		});
		return null;
	}
	function warnOnUninterpretableAppConfig(data, resolvedInputs, resolvedOutputs) {
		const app = useApp();
		if (!app.isGraphReady || isGraphLoading(app.rootGraph) || !app.rootGraph.nodes.length) return;
		if (!!!(data?.inputs?.length || data?.outputs?.length) || resolvedInputs.length || resolvedOutputs.length) return;
		console.warn("[appModeStore] app config could not be interpreted; no inputs or outputs resolved from linearData", {
			inputs: data.inputs,
			outputs: data.outputs
		});
	}
	function loadSelections(data) {
		const { inputs, outputs } = pruneLinearData(data);
		selectedInputs.value = inputs;
		selectedOutputs.value = outputs;
		warnOnUninterpretableAppConfig(data, inputs, outputs);
	}
	function resetSelectedToWorkflow() {
		const { activeWorkflow } = workflowStore;
		if (!activeWorkflow) return;
		loadSelections(activeWorkflow.changeTracker.activeState.extra?.linearData ?? activeWorkflow.initialState.extra?.linearData);
	}
	useEventListener(() => {
		const app = useApp();
		return app.isGraphReady ? app.rootGraph.events : void 0;
	}, "configured", resetSelectedToWorkflow);
	function writeLinearData(inputs, outputs) {
		const app = useApp();
		if (!app.isGraphReady || isGraphLoading(app.rootGraph)) return;
		app.rootGraph.extra.linearData = {
			inputs: inputs.map(([id, name, config]) => config ? [
				id,
				name,
				JSON.parse(JSON.stringify(config))
			] : [id, name]),
			outputs: [...outputs]
		};
		workflowStore.activeWorkflow?.changeTracker.captureCanvasState();
	}
	watch(() => isBuilderMode.value ? {
		inputs: selectedInputs.value,
		outputs: selectedOutputs.value
	} : null, (data) => data && writeLinearData(data.inputs, data.outputs), { deep: true });
	let unwatchReadOnly;
	function enforceReadOnly(inSelect) {
		const canvas = getCanvas();
		canvas.read_only = inSelect;
		unwatchReadOnly?.();
		if (inSelect) unwatchReadOnly = watch(() => canvas.read_only, () => canvas.read_only = true);
	}
	function autoEnableVueNodes(inSelect) {
		if (!inSelect) return;
		if (!settingStore.get("Comfy.VueNodes.Enabled")) {
			settingStore.set("Comfy.VueNodes.Enabled", true);
			if (!settingStore.get("Comfy.AppBuilder.VueNodeSwitchDismissed")) showVueNodeSwitchPopup.value = true;
		}
	}
	watch(isSelectMode, (inSelect) => {
		enforceReadOnly(inSelect);
		autoEnableVueNodes(inSelect);
	});
	function enterBuilder() {
		resetSelectedToWorkflow();
		useSidebarTabStore().activeSidebarTabId = null;
		setMode(mode.value === "app" && hasOutputs.value ? "builder:arrange" : "builder:inputs");
	}
	function exitBuilder() {
		resetSelectedToWorkflow();
		setMode("graph");
	}
	function removeSelectedInput(widget) {
		const targetEntityId = widget.widgetId;
		if (!targetEntityId) return;
		const index = selectedInputs.value.findIndex(([id]) => id === targetEntityId);
		if (index !== -1) selectedInputs.value.splice(index, 1);
	}
	function updateInputConfig(widget, config) {
		const targetEntityId = widget.widgetId;
		if (!targetEntityId) return;
		const index = selectedInputs.value.findIndex(([id]) => id === targetEntityId);
		if (index === -1) return;
		const [id, type, options] = selectedInputs.value[index];
		selectedInputs.value.splice(index, 1, [
			id,
			type,
			{
				...options,
				...config
			}
		]);
		if (!isBuilderMode.value) writeLinearData(selectedInputs.value, selectedOutputs.value);
	}
	return {
		enterBuilder,
		exitBuilder,
		hasNodes,
		hasOutputs,
		loadSelections,
		pruneLinearData,
		removeSelectedInput,
		resetSelectedToWorkflow,
		selectedInputs,
		selectedOutputs,
		updateInputConfig,
		showVueNodeSwitchPopup,
		viewMode,
		displayViewMode
	};
});
export { useAppModeStore as n, nodeTypeValidForApp as t };
