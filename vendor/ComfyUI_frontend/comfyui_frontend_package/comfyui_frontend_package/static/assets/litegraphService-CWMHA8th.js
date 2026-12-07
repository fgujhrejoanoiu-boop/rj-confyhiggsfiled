import "./rolldown-runtime-BRpiWFbD.js";
import { Ar as outputAsSerialisable, At as getPreviewExposureHostLocator, Br as createBounds, Fn as Reroute, Gt as LGraphNode, Mt as reorderSubgraphInputs, Pn as nextUniqueName, St as CANVAS_IMAGE_PREVIEW_WIDGET, Tt as previewSourceName, dt as useLayoutMutations, gt as SubgraphNode, in as BaseWidget, jt as usePreviewExposureStore, lt as insertItems, n as LGraphCanvas, ot as getNodeMenuSource, qn as useWidgetValueStore, sr as widgetId, t as LiteGraph, tn as toConcreteWidget, ut as serializeItems, vt as hostInputOf, wt as isMediaPreviewWidgetName, xt as ANIM_PREVIEW_WIDGET } from "./litegraph-CwPlehmj.js";
import { $ as applyDynamicInputs, B as useCanvasInteractions, Dt as pick, I as useNodeImage, L as useNodeVideo, Mt as zip, _ as createPromotedMultilineWidget, d as useExtensionService, gt as pasteFromClipspace, ht as copyToClipspace, it as unbindPromotedDynamicInput, mt as clipspace, n as useWorkflowService, p as useWidgetStore, tt as bindPromotedDynamicInput, wt as workflowToClipboardItems, yt as usePropertiesPanelStore } from "./workflowService-D_zplbSg.js";
import { i as openFileInNewTab, n as downloadFile } from "./downloadUtil-BdXvGyyC.js";
import { n as useCanvasStore, o as visibleCanvasViewport, t as providePromoteRecommendedWidgets } from "./canvasStore-DwYa2U-2.js";
import { s as uniq } from "./treeUtil-CvZUKZzY.js";
import { $t as parseNodeId, Ct as LGraphEventMode, Ot as RenderShape, Vt as isNodeLocatorId, Zt as UNASSIGNED_NODE_ID, _ as getNodeByLocatorId, ft as LayoutSource, n as collectFromNodes, tn as toNodeId } from "./graphTraversalUtil-DQ0GPUCP.js";
import { _ as migrateWidgetsValues, d as isLGraphNode, h as isVideoOutput, m as isVideoNode, p as isSelectOnly, s as isAnimatedOutput, u as isLGraphGroup } from "./litegraphUtil-DXmsMHBb.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { a as resolveNodeDefSlotText, f as t, l as st } from "./i18n-OvyeX6hR.js";
import { r as ComfyWorkflow, t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { t as useNodeOutputStore, u as is_all_same_aspect_ratio } from "./nodeOutputStore-CAuJ228u.js";
import { Lt as ref, P as computed, St as watch, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { n as api } from "./api-DTnuz4nY.js";
import { r as useDialogService } from "./dialogService-BYfPDCyq.js";
import { t as useExecutionErrorStore } from "./executionErrorStore-Cin7GTL1.js";
import { i as useNodeDefStore, o as ComfyNodeDefImpl, v as BLUEPRINT_TYPE_PREFIX, y as isBlueprintType } from "./nodeDefStore-Co79OQLa.js";
import { t as getErrorMessage } from "./errorUtil-BGbSgWl-.js";
import { t as useChainCallback } from "./useChainCallback-C6Dt8atY.js";
import { a as isDOMWidget } from "./domWidget-mJUn4zGc.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { t as $el } from "./utils-B4_8RL17.js";
import { t as cloneDeep } from "./cloneDeep-CMKFoWak.js";
import { i as addBreadcrumb } from "./vendor-sentry-CWdnZE7U.js";
import { n as useSubgraphNavigationStore, r as provideLitegraphService } from "./subgraphNavigationStore-DceXBRsK.js";
import { g as GET_CONFIG } from "./workflowSchema-B6huQDkk.js";
import { O as zDynamicGroupInputSpec, p as getInputSpecType, u as transformInputSpecV2ToV1 } from "./inputSpecInterpreter-DKSWh6vk.js";
import { n as useExecutionStore } from "./executionStore-D0-Pdm1A.js";
import { t as resolveNodeDisplayName } from "./nodeTitleUtil-DzAFkqyS.js";
import { r as getImageFileUrl, t as fullResolutionSrc } from "./hdrFormatUtil-CpyXDJMB.js";
import { E as normalizeI18nKey } from "./formatUtil-CVVfOH6u.js";
// src/composables/canvas/useSelectedLiteGraphItems.ts
/**
* Composable for handling selected LiteGraph items filtering and operations.
* This provides utilities for working with selected items on the canvas,
* including filtering out items that should not be included in selection operations.
*/
function useSelectedLiteGraphItems() {
	const canvasStore = useCanvasStore();
	/**
	* Items that should not show in the selection overlay are ignored.
	* @param item - The item to check.
	* @returns True if the item should be ignored, false otherwise.
	*/
	const isIgnoredItem = (item) => {
		return item instanceof Reroute;
	};
	/**
	* Filter out items that should not show in the selection overlay.
	* @param items - The Set of items to filter.
	* @returns The filtered Set of items.
	*/
	const filterSelectableItems = (items) => {
		const result = /* @__PURE__ */ new Set();
		for (const item of items) if (!isIgnoredItem(item)) result.add(item);
		return result;
	};
	/**
	* Get the filtered selected items from the canvas.
	* @returns The filtered Set of selected items.
	*/
	const getSelectableItems = () => {
		const { selectedItems } = canvasStore.getCanvas();
		return filterSelectableItems(selectedItems);
	};
	/**
	* Check if there are any selectable items.
	* @returns True if there are selectable items, false otherwise.
	*/
	const hasSelectableItems = () => {
		return getSelectableItems().size > 0;
	};
	/**
	* Check if there are multiple selectable items.
	* @returns True if there are multiple selectable items, false otherwise.
	*/
	const hasMultipleSelectableItems = () => {
		return getSelectableItems().size > 1;
	};
	/**
	* The top-level selected nodes from the canonical selection set.
	* Shallow — does NOT expand subgraph children, unlike {@link getSelectedNodes}.
	* Mode toggles use this so they apply to the selected subgraph node, not its
	* descendants. Returns `[]` when the canvas is not yet available, preserving
	* the prior null-tolerance for callers wired to early-firing commands.
	*/
	const getSelectedNodesShallow = () => uniq([...canvasStore.canvas?.selectedItems ?? []].flatMap((item) => {
		if (isLGraphNode(item)) return [item];
		if (isLGraphGroup(item)) return [...item.children].filter(isLGraphNode);
		return [];
	}));
	/**
	* Get only the selected nodes (LGraphNode instances) from the canvas.
	* This filters out other types of selected items like groups or reroutes.
	* If a selected node is a subgraph, this also includes all nodes within it.
	* @returns Array of selected LGraphNode instances and their descendants.
	*/
	const getSelectedNodes = () => {
		const nodeArray = getSelectedNodesShallow();
		if (!nodeArray.some((node) => node.isSubgraphNode() && node.subgraph)) return nodeArray;
		return collectFromNodes(nodeArray);
	};
	/**
	* True iff every selected node is in `mode`. Mirrors the predicate used by
	* {@link toggleSelectedNodesMode} so labels match the toggle's effect.
	* An empty selection returns `false` (no node is in the mode).
	*/
	const areAllSelectedNodesInMode = (mode) => {
		const selectedNodeArray = getSelectedNodesShallow();
		return selectedNodeArray.length > 0 && selectedNodeArray.every((node) => node.mode === mode);
	};
	/**
	* Toggle the execution mode of all selected nodes
	*
	* - If any nodes are not already the specified node mode → all are set to specified mode
	* - Otherwise → set all nodes to ALWAYS
	*
	* @param mode - The LGraphEventMode to toggle to (e.g., NEVER for mute, BYPASS for bypass)
	*/
	const toggleSelectedNodesMode = (mode) => {
		const selectedNodeArray = getSelectedNodesShallow();
		const newModeForSelectedNode = areAllSelectedNodesInMode(mode) ? LGraphEventMode.ALWAYS : mode;
		for (const selectedNode of selectedNodeArray) selectedNode.mode = newModeForSelectedNode;
	};
	return {
		isIgnoredItem,
		filterSelectableItems,
		getSelectableItems,
		hasSelectableItems,
		hasMultipleSelectableItems,
		getSelectedNodesShallow,
		getSelectedNodes,
		areAllSelectedNodesInMode,
		toggleSelectedNodesMode
	};
}
// packages/api-client/src/templateTypes.ts
var TemplateIncludeOnDistributionEnum = /* @__PURE__ */ function(TemplateIncludeOnDistributionEnum) {
	TemplateIncludeOnDistributionEnum["Cloud"] = "cloud";
	TemplateIncludeOnDistributionEnum["Local"] = "local";
	TemplateIncludeOnDistributionEnum["Desktop"] = "desktop";
	TemplateIncludeOnDistributionEnum["Mac"] = "mac";
	TemplateIncludeOnDistributionEnum["Windows"] = "windows";
	return TemplateIncludeOnDistributionEnum;
}({});
// src/stores/subgraphStore.ts
async function confirmOverwrite(name) {
	return await useDialogService().confirm({
		title: t("subgraphStore.overwriteBlueprintTitle"),
		type: "overwriteBlueprint",
		message: t("subgraphStore.overwriteBlueprint"),
		itemList: [name]
	});
}
var useSubgraphStore = defineStore("subgraph", () => {
	class SubgraphBlueprint extends ComfyWorkflow {
		static basePath = "subgraphs/";
		tintCanvasBg = "#22227740";
		hasPromptedSave = false;
		constructor(options, confirmFirstSave = false) {
			super(options);
			this.hasPromptedSave = !confirmFirstSave;
		}
		validateSubgraph() {
			if (!this.activeState?.definitions) throw new Error("The root graph of a subgraph blueprint must consist of only a single subgraph node");
			const { subgraphs } = this.activeState.definitions;
			const { nodes } = this.activeState;
			function isSubgraphNode(node) {
				return subgraphs.some((s) => s.id === node.type);
			}
			if (nodes.length == 1 && isSubgraphNode(nodes[0])) return;
			const errors = {};
			let firstSubgraphFound = false;
			for (let i = 0; i < nodes.length; i++) {
				if (!firstSubgraphFound && isSubgraphNode(nodes[i])) {
					firstSubgraphFound = true;
					continue;
				}
				errors[nodes[i].id] = {
					errors: [],
					class_type: nodes[i].type,
					dependent_outputs: []
				};
			}
			useExecutionErrorStore().recordNodeErrors(errors);
			useCanvasStore().getCanvas().draw(true, true);
			throw new Error("The root graph of a subgraph blueprint must consist of only a single subgraph node");
		}
		async save(options) {
			this.validateSubgraph();
			if (!this.hasPromptedSave && useSettingStore().get("Comfy.Workflow.WarnBlueprintOverwrite")) {
				if (!await confirmOverwrite(this.filename)) return this;
				this.hasPromptedSave = true;
			}
			this.extractMetadataToWorkflowExtra();
			const ret = await super.save(options);
			registerNodeDef(await this.load({ force: true }), { category: "Subgraph Blueprints/User" });
			return ret;
		}
		/**
		* Moves all properties (except workflowRendererVersion) from subgraph.extra
		* to workflow.extra, then removes from subgraph.extra to avoid duplication.
		*/
		extractMetadataToWorkflowExtra() {
			if (!this.activeState) return;
			const subgraph = this.activeState.definitions?.subgraphs[0];
			if (!subgraph?.extra) return;
			const sgExtra = subgraph.extra;
			const workflowExtra = this.activeState.extra ??= {};
			for (const key of Object.keys(sgExtra)) {
				if (key === "workflowRendererVersion") continue;
				workflowExtra[key] = sgExtra[key];
				delete sgExtra[key];
			}
		}
		async saveAs(path) {
			this.validateSubgraph();
			this.hasPromptedSave = true;
			this.extractMetadataToWorkflowExtra();
			const ret = await super.saveAs(path);
			registerNodeDef(await this.load({ force: true }), { category: "Subgraph Blueprints/User" });
			return ret;
		}
		async load({ force = false } = {}) {
			if (!force && this.isLoaded) return await super.load({ force });
			const loaded = await super.load({ force });
			const st = loaded.activeState;
			const sg = (st.definitions?.subgraphs ?? []).find((sg) => sg.id == st.nodes[0].type);
			if (!sg) throw new Error("Loaded subgraph blueprint does not contain valid subgraph");
			sg.name = st.nodes[0].title = this.filename;
			if (st.extra) {
				const sgExtra = sg.extra ??= {};
				for (const [key, value] of Object.entries(st.extra)) {
					if (key === "workflowRendererVersion") continue;
					sgExtra[key] = value;
				}
			}
			return loaded;
		}
		saveNamePrompt = {
			title: "subgraphStore.saveBlueprint",
			message: "subgraphStore.blueprintNamePrompt"
		};
		unload() {}
	}
	const subgraphCache = {};
	const nodeDefStore = useNodeDefStore();
	const canvasStore = useCanvasStore();
	async function fetchSubgraphs() {
		async function loadBlueprint(options) {
			options.path = SubgraphBlueprint.basePath + options.path;
			const bp = await new SubgraphBlueprint(options, true).load();
			useWorkflowStore().attachWorkflow(bp);
			registerNodeDef(bp, { category: "Subgraph Blueprints/User" });
		}
		async function loadInstalledBlueprints() {
			async function loadGlobalBlueprint([k, v]) {
				const data = await v.data;
				if (typeof data !== "string" || data.trim().length === 0) throw new Error(`Global blueprint '${v.name}' (${k}) returned empty content`);
				const path = SubgraphBlueprint.basePath + v.name + ".json";
				const blueprint = new SubgraphBlueprint({
					path,
					modified: Date.now(),
					size: -1
				});
				blueprint.originalContent = blueprint.content = data;
				blueprint.filename = v.name;
				useWorkflowStore().attachWorkflow(blueprint);
				const loaded = await blueprint.load();
				const category = v.info.category ? `Subgraph Blueprints/${v.info.category}` : void 0;
				registerNodeDef(loaded, {
					display_name: v.name,
					...category && { category },
					...v.essentials_category && { essentials_category: v.essentials_category },
					search_aliases: v.info.search_aliases,
					isGlobal: true
				}, k);
			}
			const subgraphs = await api.getGlobalSubgraphs();
			const currentDistribution = TemplateIncludeOnDistributionEnum.Local;
			const filteredEntries = Object.entries(subgraphs).filter(([, v]) => {
				if ((v.info.requiresCustomNodes?.length ?? 0) > 0) return false;
				if ((v.info.includeOnDistributions?.length ?? 0) > 0 && !v.info.includeOnDistributions.includes(currentDistribution)) return false;
				return true;
			});
			return Promise.allSettled(filteredEntries.map(loadGlobalBlueprint));
		}
		function isLoadableUserBlueprint(file) {
			if (!file.path.endsWith(".json")) return false;
			if (file.size !== 0) return true;
			console.warn("Skipping empty subgraph blueprint", file.path);
			return false;
		}
		async function loadUserBlueprints() {
			const userSubs = (await api.listUserDataFullInfo(SubgraphBlueprint.basePath)).filter(isLoadableUserBlueprint);
			return Promise.allSettled(userSubs.map(loadBlueprint));
		}
		const errors = (await Promise.allSettled([loadInstalledBlueprints(), loadUserBlueprints()])).flatMap((result) => result.status === "fulfilled" ? result.value : [result]).filter((i) => "reason" in i).map((i) => i.reason);
		errors.forEach((e) => console.error("Failed to load subgraph blueprint", e));
		if (errors.length > 0) useToast().error(t("subgraphStore.loadFailure"), { description: errors.length > 3 ? `x${errors.length}` : errors.map((e) => getErrorMessage(e) ?? t("g.unknownError")).join(", ") });
	}
	function registerNodeDef(workflow, overrides = {}, name = workflow.filename) {
		const subgraphNode = workflow.changeTracker.initialState.nodes[0];
		subgraphNode.inputs ??= [];
		subgraphNode.outputs ??= [];
		const inputs = Object.fromEntries(subgraphNode.inputs.map((i) => [i.name, [`${i.type}`, void 0]]));
		const workflowExtra = workflow.initialState.extra;
		const description = workflowExtra?.BlueprintDescription ?? workflow.initialState.definitions?.subgraphs[0].description ?? "User generated subgraph blueprint";
		const search_aliases = workflowExtra?.BlueprintSearchAliases;
		const subgraphDefCategory = workflow.initialState.definitions?.subgraphs[0]?.category;
		const subgraphDefEssentialsCategory = workflow.initialState.definitions?.subgraphs[0]?.essentials_category;
		const category = subgraphDefCategory ? `Subgraph Blueprints/${subgraphDefCategory}` : "Subgraph Blueprints";
		const nodedefv1 = {
			input: { required: inputs },
			output: subgraphNode.outputs.map((o) => `${o.type}`),
			output_name: subgraphNode.outputs.map((o) => o.name),
			name: BLUEPRINT_TYPE_PREFIX + name,
			display_name: name,
			description,
			category,
			output_node: false,
			python_module: "blueprint",
			search_aliases,
			essentials_category: subgraphDefEssentialsCategory,
			...overrides
		};
		nodeDefStore.registerBlueprintNodeDef(new ComfyNodeDefImpl(nodedefv1, { validateInputs: true }));
		subgraphCache[name] = workflow;
	}
	async function publishSubgraph(providedName) {
		const canvas = canvasStore.getCanvas();
		const subgraphNode = [...canvas.selectedItems][0];
		if (canvas.selectedItems.size !== 1 || !(subgraphNode instanceof SubgraphNode)) throw new TypeError("Must have single SubgraphNode selected to publish");
		const { nodes = [], subgraphs = [] } = serializeItems(canvas, [subgraphNode]);
		if (nodes.length != 1) throw new TypeError("Must have single SubgraphNode selected to publish");
		const workflowData = {
			revision: 0,
			last_node_id: subgraphNode.id,
			last_link_id: 0,
			nodes,
			links: [],
			version: .4,
			definitions: { subgraphs }
		};
		const name = providedName ?? await useDialogService().prompt({
			title: t("subgraphStore.saveBlueprint"),
			message: t("subgraphStore.blueprintNamePrompt"),
			defaultValue: subgraphNode.title
		});
		if (!name) return;
		const savedBlueprints = await api.listUserDataFullInfo(SubgraphBlueprint.basePath).catch((error) => {
			reportError(error, {
				errorType: "error_checking_blueprint_overwrite",
				surface: "graph"
			});
			useToast().error(t("subgraphStore.loadFailure"), { description: getErrorMessage(error) ?? t("g.unknownError") });
		});
		if (!savedBlueprints) return;
		if (savedBlueprints.some((file) => file.path === `${name}.json`) && !await confirmOverwrite(name)) return;
		const path = SubgraphBlueprint.basePath + name + ".json";
		const workflow = new SubgraphBlueprint({
			path,
			size: -1,
			modified: Date.now()
		});
		workflow.originalContent = JSON.stringify(workflowData);
		const loadedWorkflow = await workflow.load();
		workflow.size = 1;
		await workflow.save();
		useWorkflowStore().attachWorkflow(loadedWorkflow);
		useToast().success(t("subgraphStore.publishSuccess"), {
			description: t("subgraphStore.publishSuccessMessage"),
			duration: 4e3
		});
	}
	async function editBlueprint(nodeType) {
		const name = nodeType.slice(BLUEPRINT_TYPE_PREFIX.length);
		if (!(name in subgraphCache)) throw new Error("not yet loaded");
		useWorkflowStore().attachWorkflow(subgraphCache[name]);
		await useWorkflowService().openWorkflow(subgraphCache[name]);
		const canvas = useCanvasStore().getCanvas();
		if (canvas.graph && "subgraph" in canvas.graph.nodes[0]) canvas.setGraph(canvas.graph.nodes[0].subgraph);
	}
	function getBlueprint(nodeType) {
		const name = nodeType.slice(BLUEPRINT_TYPE_PREFIX.length);
		if (!(name in subgraphCache)) throw new Error("not yet loaded");
		return structuredClone(subgraphCache[name].changeTracker.initialState);
	}
	async function deleteBlueprint(nodeType) {
		const name = nodeType.slice(BLUEPRINT_TYPE_PREFIX.length);
		if (!(name in subgraphCache)) throw new Error("not yet loaded");
		if (isGlobalBlueprint(name)) {
			useToast().warning(t("subgraphStore.cannotDeleteGlobal"), { duration: 4e3 });
			return;
		}
		if (!await useDialogService().confirm({
			title: t("subgraphStore.confirmDeleteTitle"),
			type: "delete",
			message: t("subgraphStore.confirmDelete"),
			itemList: [name]
		})) return;
		await subgraphCache[name].delete();
		delete subgraphCache[name];
		nodeDefStore.removeBlueprintNodeDef(nodeType);
	}
	function isSubgraphBlueprint(workflow) {
		return workflow instanceof SubgraphBlueprint;
	}
	function isGlobalBlueprint(name) {
		const nodeDef = nodeDefStore.blueprintNodeDefsByName.get(BLUEPRINT_TYPE_PREFIX + name);
		return nodeDef !== void 0 && nodeDef.isGlobal === true;
	}
	function isUserBlueprint(nodeType) {
		if (!nodeType?.startsWith("SubgraphBlueprint.")) return false;
		const name = nodeType.slice(BLUEPRINT_TYPE_PREFIX.length);
		return name in subgraphCache && !isGlobalBlueprint(name);
	}
	return {
		deleteBlueprint,
		editBlueprint,
		fetchSubgraphs,
		getBlueprint,
		isGlobalBlueprint,
		isSubgraphBlueprint,
		isUserBlueprint,
		publishSubgraph
	};
});
// src/composables/graph/useSubgraphOperations.ts
/**
* Composable for handling subgraph-related operations
*/
function useSubgraphOperations() {
	const { getSelectedNodes } = useSelectedLiteGraphItems();
	const canvasStore = useCanvasStore();
	const workflowStore = useWorkflowStore();
	const nodeOutputStore = useNodeOutputStore();
	const subgraphStore = useSubgraphStore();
	const toast = useToast();
	const convertToSubgraph = () => {
		const canvas = canvasStore.getCanvas();
		const graph = canvas.subgraph ?? canvas.graph;
		if (!graph) return null;
		const { node } = graph.convertToSubgraph(canvas.selectedItems);
		canvas.select(node);
		workflowStore.activeWorkflow?.changeTracker.captureCanvasState();
	};
	const doUnpack = (subgraphNodes, skipMissingNodes) => {
		const canvas = canvasStore.getCanvas();
		const graph = canvas.subgraph ?? canvas.graph;
		if (!graph) return;
		let changed = false;
		let refused = false;
		for (const subgraphNode of subgraphNodes) {
			if (!graph.unpackSubgraph(subgraphNode, { skipMissingNodes })) {
				refused = true;
				continue;
			}
			nodeOutputStore.revokeSubgraphPreviews(subgraphNode, graph);
			changed = true;
		}
		if (refused) toast.error(t("g.error"), { description: t("g.subgraphUnpackFailed") });
		if (changed) workflowStore.activeWorkflow?.changeTracker.captureCanvasState();
	};
	const unpackSubgraph = () => {
		const canvas = canvasStore.getCanvas();
		if (!(canvas.subgraph ?? canvas.graph)) return;
		const subgraphNodes = Array.from(canvas.selectedItems).filter((item) => item instanceof SubgraphNode);
		if (subgraphNodes.length === 0) return;
		doUnpack(subgraphNodes, true);
	};
	const addSubgraphToLibrary = async () => {
		if (Array.from(canvasStore.selectedItems).filter((item) => item instanceof SubgraphNode).length !== 1) return;
		await subgraphStore.publishSubgraph();
	};
	const isSubgraphSelected = () => {
		return Array.from(canvasStore.selectedItems).some((item) => item instanceof SubgraphNode);
	};
	const hasSelectableNodes = () => {
		return getSelectedNodes().length > 0;
	};
	return {
		convertToSubgraph,
		unpackSubgraph,
		addSubgraphToLibrary,
		isSubgraphSelected,
		hasSelectableNodes
	};
}
// src/composables/node/useNodeAnimatedImage.ts
/**
* Composable for handling animated image previews in nodes
*/
function useNodeAnimatedImage() {
	/**
	* Shows animated image preview for a node
	* @param node The graph node to show the preview for
	*/
	function showAnimatedPreview(node) {
		if (!node.imgs?.length) return;
		if (!node.widgets) return;
		const widgetIdx = node.widgets.findIndex((w) => w.name === ANIM_PREVIEW_WIDGET);
		node.imgs[0].classList.value = "block size-full object-contain";
		if (widgetIdx > -1) {
			const widget = node.widgets[widgetIdx];
			if (!isDOMWidget(widget)) return;
			widget.element.replaceChildren(node.imgs[0]);
		} else {
			const element = document.createElement("div");
			element.appendChild(node.imgs[0]);
			const widget = node.addDOMWidget(ANIM_PREVIEW_WIDGET, "img", element, {
				hideOnZoom: false,
				surfaces: {
					canvas: "shown",
					vueNode: "never",
					panel: "never"
				}
			});
			node.overIndex = 0;
			const { handleWheel, handlePointerDown, handlePointerMove, handlePointerUp, forwardEventToCanvas } = useCanvasInteractions();
			node.imgs[0].style.pointerEvents = "none";
			const controller = new AbortController();
			const { signal } = controller;
			element.addEventListener("wheel", handleWheel, { signal });
			element.addEventListener("pointermove", handlePointerMove, { signal });
			element.addEventListener("pointerup", handlePointerUp, { signal });
			element.addEventListener("pointerdown", (e) => e.button !== 2 ? handlePointerDown(e) : forwardEventToCanvas(e), {
				capture: true,
				signal
			});
			widget.onRemove = useChainCallback(widget.onRemove, () => {
				controller.abort();
			});
			widget.serialize = false;
			widget.serializeValue = () => void 0;
		}
	}
	/**
	* Removes animated image preview from a node
	* @param node The graph node to remove the preview from
	*/
	function removeAnimatedPreview(node) {
		if (!node.widgets) return;
		const widgetIdx = node.widgets.findIndex((w) => w.name === ANIM_PREVIEW_WIDGET);
		if (widgetIdx > -1) {
			node.widgets[widgetIdx].onRemove?.();
			node.widgets.splice(widgetIdx, 1);
		}
	}
	return {
		showAnimatedPreview,
		removeAnimatedPreview
	};
}
// src/scripts/ui/imagePreview.ts
function calculateImageGrid(imgs, dw, dh) {
	let best = 0;
	const w = imgs[0].naturalWidth;
	const h = imgs[0].naturalHeight;
	const numImages = imgs.length;
	let cellWidth = 0;
	let cellHeight = 0;
	let cols = 0;
	let rows = 0;
	let shiftX = 0;
	for (let c = 1; c <= numImages; c++) {
		const r = Math.ceil(numImages / c);
		const cW = dw / c;
		const cH = dh / r;
		const scaleX = cW / w;
		const scaleY = cH / h;
		const scale = Math.min(scaleX, scaleY, 1);
		const imageW = w * scale;
		const imageH = h * scale;
		const area = imageW * imageH * numImages;
		if (area > best) {
			best = area;
			cellWidth = imageW;
			cellHeight = imageH;
			cols = c;
			rows = r;
			shiftX = c * ((cW - imageW) / 2);
		}
	}
	return {
		cellWidth,
		cellHeight,
		cols,
		rows,
		shiftX
	};
}
/** @knipIgnoreUnusedButUsedByCustomNodes */
function createImageHost(node) {
	const el = $el("div.comfy-img-preview");
	let currentImgs;
	let first = true;
	function updateSize() {
		if (currentImgs) {
			let elH = el.clientHeight;
			if (first) {
				first = false;
				if (elH < 190) elH = 190;
				el.style.setProperty("--comfy-widget-min-height", elH.toString());
			} else el.style.setProperty("--comfy-widget-min-height", null);
			const nw = node.size[0];
			const { cellWidth, cellHeight } = calculateImageGrid(currentImgs, nw - 20, elH);
			el.style.setProperty("--comfy-img-preview-width", `${cellWidth}px`);
			el.style.setProperty("--comfy-img-preview-height", `${cellHeight}px`);
		}
	}
	return {
		el,
		getCurrentImage() {
			return currentImgs?.[0];
		},
		updateImages(imgs) {
			if (imgs !== currentImgs) {
				if (currentImgs == null) requestAnimationFrame(() => {
					updateSize();
				});
				el.replaceChildren(...imgs);
				currentImgs = imgs;
				node.onResize?.(node.size);
				node.graph?.setDirtyCanvas(true, true);
			}
		},
		getHeight() {
			updateSize();
		},
		onDraw() {
			el.style.pointerEvents = "all";
			const over = document.elementFromPoint(useApp().canvas.mouse[0], useApp().canvas.mouse[1]);
			el.style.pointerEvents = "none";
			if (!over) return;
			node.overIndex = over instanceof HTMLImageElement ? currentImgs?.indexOf(over) ?? -1 : -1;
		}
	};
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.imagePreview = window.comfyAPI.imagePreview || {};
window.comfyAPI.imagePreview.calculateImageGrid = calculateImageGrid;
window.comfyAPI.imagePreview.createImageHost = createImageHost;
// src/renderer/extensions/vueNodes/widgets/composables/useImagePreviewWidget.ts
/**
* Workaround for Chrome GPU bug:
* When Chrome is maximized with GPU acceleration and high DPR, calling
* drawImage(canvas) + drawImage(img) in the same frame causes severe
* performance degradation (FPS drops to 2-10, memory spikes ~18GB).
*
* Solution: Defer image rendering using queueMicrotask to separate
* the two drawImage calls into different tasks.
*
* Note: As tested, requestAnimationFrame delays rendering to the next frame,
* causing visible image flickering. queueMicrotask executes within the same
* frame, avoiding flicker while still separating the drawImage calls.
*/
var deferredImageRenders = [];
var deferredRenderScheduled = false;
function scheduleDeferredImageRender() {
	if (deferredRenderScheduled) return;
	deferredRenderScheduled = true;
	queueMicrotask(() => {
		const renders = deferredImageRenders;
		deferredImageRenders = [];
		deferredRenderScheduled = false;
		for (const render of renders) render();
	});
}
var TWO_PI = Math.PI * 2;
var SPINNER_ARC_LENGTH = Math.PI * 1.5;
function renderUploadSpinner(ctx, node, shiftY, computedHeight) {
	const dw = node.size[0];
	const dh = computedHeight ?? 220;
	const centerX = dw / 2;
	const centerY = shiftY + dh / 2;
	const radius = 16;
	const angle = Date.now() % 1e3 / 1e3 * TWO_PI;
	ctx.save();
	ctx.strokeStyle = LiteGraph.NODE_TEXT_COLOR;
	ctx.lineWidth = 3;
	ctx.lineCap = "round";
	ctx.beginPath();
	ctx.arc(centerX, centerY, radius, angle, angle + SPINNER_ARC_LENGTH);
	ctx.stroke();
	ctx.restore();
	node.graph?.setDirtyCanvas(true);
}
var renderPreview = (ctx, node, shiftY, computedHeight, imgs, width) => {
	if (node.isUploading) {
		renderUploadSpinner(ctx, node, shiftY, computedHeight);
		return;
	}
	const canvas = useCanvasStore().getCanvas();
	const mouse = canvas.graph_mouse;
	if (!canvas.pointer_is_down && node.pointerDown) {
		if (mouse[0] === node.pointerDown.pos[0] && mouse[1] === node.pointerDown.pos[1]) node.imageIndex = node.pointerDown.index;
		node.pointerDown = null;
	}
	if (imgs.length === 0) return;
	let { imageIndex } = node;
	const numImages = imgs.length;
	if (numImages === 1 && !imageIndex) node.imageIndex = imageIndex = 0;
	const allowImageSizeDraw = useSettingStore().get("Comfy.Node.AllowImageSizeDraw");
	const IMAGE_TEXT_SIZE_TEXT_HEIGHT = allowImageSizeDraw ? 15 : 0;
	const dw = width;
	const dh = computedHeight ? computedHeight - IMAGE_TEXT_SIZE_TEXT_HEIGHT : 0;
	if (imageIndex == null) {
		let cellWidth;
		let cellHeight;
		let shiftX;
		let cell_padding;
		let cols;
		const compact_mode = is_all_same_aspect_ratio(imgs);
		if (!compact_mode) {
			cell_padding = 2;
			const largestDimension = imgs.reduce((acc, current) => Math.max(acc, current.naturalWidth, current.naturalHeight), 0);
			const fakeImgs = [];
			fakeImgs.length = imgs.length;
			fakeImgs[0] = {
				naturalWidth: largestDimension,
				naturalHeight: largestDimension
			};
			({cellWidth, cellHeight, cols, shiftX} = calculateImageGrid(fakeImgs, dw, dh));
		} else {
			cell_padding = 0;
			({cellWidth, cellHeight, cols, shiftX} = calculateImageGrid(imgs, dw, dh));
		}
		let anyHovered = false;
		node.imageRects = [];
		for (let i = 0; i < numImages; i++) {
			const img = imgs[i];
			const row = Math.floor(i / cols);
			const col = i % cols;
			const x = col * cellWidth + shiftX;
			const y = row * cellHeight + shiftY;
			if (!anyHovered) {
				anyHovered = LiteGraph.isInsideRectangle(mouse[0], mouse[1], x + node.pos[0], y + node.pos[1], cellWidth, cellHeight);
				if (anyHovered) {
					node.overIndex = i;
					let value = 110;
					if (canvas.pointer_is_down) {
						if (!node.pointerDown || node.pointerDown.index !== i) node.pointerDown = {
							index: i,
							pos: [...mouse]
						};
						value = 125;
					}
					ctx.filter = `contrast(${value}%) brightness(${value}%)`;
					canvas.canvas.style.cursor = "pointer";
				}
			}
			node.imageRects.push([
				x,
				y,
				cellWidth,
				cellHeight
			]);
			const wratio = cellWidth / img.width;
			const hratio = cellHeight / img.height;
			const ratio = Math.min(wratio, hratio);
			const imgHeight = ratio * img.height;
			const imgY = row * cellHeight + shiftY + (cellHeight - imgHeight) / 2;
			const imgWidth = ratio * img.width;
			const imgX = col * cellWidth + shiftX + (cellWidth - imgWidth) / 2;
			const transform = ctx.getTransform();
			const filter = ctx.filter;
			const drawParams = {
				img,
				x: imgX + cell_padding,
				y: imgY + cell_padding,
				w: imgWidth - cell_padding * 2,
				h: imgHeight - cell_padding * 2
			};
			deferredImageRenders.push(() => {
				if (!drawParams.img.naturalWidth || !drawParams.img.naturalHeight) return;
				ctx.save();
				ctx.setTransform(transform);
				ctx.filter = filter;
				ctx.drawImage(drawParams.img, drawParams.x, drawParams.y, drawParams.w, drawParams.h);
				ctx.restore();
			});
			scheduleDeferredImageRender();
			if (!compact_mode) {
				ctx.strokeStyle = "#8F8F8F";
				ctx.lineWidth = 1;
				ctx.strokeRect(x + cell_padding, y + cell_padding, cellWidth - cell_padding * 2, cellHeight - cell_padding * 2);
			}
			ctx.filter = "none";
		}
		if (!anyHovered) {
			node.pointerDown = null;
			node.overIndex = null;
		}
		return;
	}
	const img = imgs.at(imageIndex);
	if (!img) return;
	let w = img.naturalWidth;
	let h = img.naturalHeight;
	const scaleX = dw / w;
	const scaleY = dh / h;
	const scale = Math.min(scaleX, scaleY, 1);
	w *= scale;
	h *= scale;
	const x = (dw - w) / 2;
	const y = (dh - h) / 2 + shiftY;
	const transform = ctx.getTransform();
	deferredImageRenders.push(() => {
		if (!img.naturalWidth || !img.naturalHeight) return;
		ctx.save();
		ctx.setTransform(transform);
		ctx.drawImage(img, x, y, w, h);
		ctx.restore();
	});
	scheduleDeferredImageRender();
	if (allowImageSizeDraw) {
		ctx.fillStyle = LiteGraph.NODE_TEXT_COLOR;
		ctx.textAlign = "center";
		ctx.font = "10px sans-serif";
		const sizeText = `${Math.round(img.naturalWidth)} × ${Math.round(img.naturalHeight)}`;
		const textY = y + h + 10;
		ctx.fillText(sizeText, x + w / 2, textY);
	}
	const drawButton = (x, y, sz, text) => {
		const hovered = LiteGraph.isInsideRectangle(mouse[0], mouse[1], x + node.pos[0], y + node.pos[1], sz, sz);
		let fill = "#333";
		let textFill = "#fff";
		let isClicking = false;
		if (hovered) {
			canvas.canvas.style.cursor = "pointer";
			if (canvas.pointer_is_down) {
				fill = "#1e90ff";
				isClicking = true;
			} else {
				fill = "#eee";
				textFill = "#000";
			}
		}
		deferredImageRenders.push(() => {
			ctx.save();
			ctx.setTransform(transform);
			ctx.fillStyle = fill;
			ctx.beginPath();
			ctx.roundRect(x, y, sz, sz, [4]);
			ctx.fill();
			ctx.fillStyle = textFill;
			ctx.font = "12px Inter, sans-serif";
			ctx.textAlign = "center";
			ctx.fillText(text, x + 15, y + 20);
			ctx.restore();
		});
		return isClicking;
	};
	if (!(numImages > 1)) return;
	const imageNum = (node.imageIndex ?? 0) + 1;
	if (drawButton(dw - 40, dh + shiftY - 40, 30, `${imageNum}/${numImages}`)) {
		const i = imageNum >= numImages ? 0 : imageNum;
		if (!node.pointerDown || node.pointerDown.index !== i) node.pointerDown = {
			index: i,
			pos: [...mouse]
		};
	}
	if (drawButton(dw - 40, shiftY + 10, 30, `x`)) {
		if (!node.pointerDown || node.pointerDown.index !== null) node.pointerDown = {
			index: null,
			pos: [...mouse]
		};
	}
};
var ImagePreviewWidget = class extends BaseWidget {
	constructor(node, name, options) {
		super({
			name,
			options,
			type: "custom",
			/** Dummy value to satisfy type requirements. */
			value: "",
			y: 0
		}, node);
		this.serialize = false;
	}
	drawWidget(ctx, options) {
		const imgs = options.previewImages ?? this.node.imgs ?? [];
		renderPreview(ctx, this.node, this.y, this.computedHeight, imgs, options.width);
	}
	onPointerDown(pointer, node) {
		pointer.onDragStart = () => {
			const { canvas } = useApp();
			const { graph } = canvas;
			canvas.emitBeforeChange();
			graph?.beforeChange();
			pointer.finally = () => {
				canvas.isDragging = false;
				graph?.afterChange();
				canvas.emitAfterChange();
			};
			canvas.processSelect(node, pointer.eDown);
			canvas.isDragging = true;
		};
		pointer.onDragEnd = (e) => {
			const { canvas } = useApp();
			if (e.shiftKey || LiteGraph.alwaysSnapToGrid) canvas.graph?.snapToGrid(canvas.selectedItems);
			canvas.setDirty(true, true);
		};
		return true;
	}
	onClick() {}
	computeLayoutSize() {
		return {
			minHeight: 220,
			minWidth: 1
		};
	}
};
var useImagePreviewWidget = () => {
	const widgetConstructor = (node, inputSpec) => {
		return node.addCustomWidget(new ImagePreviewWidget(node, inputSpec.name, {
			serialize: false,
			surfaces: {
				canvas: "shown",
				vueNode: "never",
				panel: "never"
			}
		}));
	};
	return widgetConstructor;
};
// src/composables/node/useNodeCanvasImagePreview.ts
/**
* Composable for handling canvas image previews in nodes
*/
function useNodeCanvasImagePreview() {
	const imagePreviewWidget = useImagePreviewWidget();
	/**
	* Shows canvas image preview for a node
	* @param node The graph node to show the preview for
	*/
	function showCanvasImagePreview(node) {
		if (!node.imgs?.length) return;
		if (node.isSubgraphNode()) return;
		if (!node.widgets?.find((w) => w.name === "$$canvas-image-preview")) imagePreviewWidget(node, {
			type: "IMAGE_PREVIEW",
			name: CANVAS_IMAGE_PREVIEW_WIDGET
		});
	}
	/**
	* Removes canvas image preview from a node
	* @param node The graph node to remove the preview from
	*/
	function removeCanvasImagePreview(node) {
		if (!node.widgets) return;
		const widgetIdx = node.widgets.findIndex((w) => w.name === CANVAS_IMAGE_PREVIEW_WIDGET);
		if (widgetIdx > -1) {
			node.widgets[widgetIdx].onRemove?.();
			node.widgets.splice(widgetIdx, 1);
		}
	}
	return {
		showCanvasImagePreview,
		removeCanvasImagePreview
	};
}
// src/lib/litegraph/src/types/nodeMenu.ts
var NODE_MENU_SECTIONS = {
	slot: ["hideSlotLinks"],
	media: [
		"openImage",
		"maskEditor",
		"copyImage",
		"pasteImage",
		"saveImage",
		"previewResolution",
		"downloadImages"
	],
	selection: [
		"rename",
		"copy",
		"duplicate"
	],
	actions: [
		"runBranch",
		"pin",
		"bypass",
		"groupAlways",
		"groupNever",
		"groupBypass"
	],
	structure: [
		"convertSubgraph",
		"addSubgraphToLibrary",
		"unpackSubgraph",
		"frameNodes",
		"align",
		"distribute",
		"tidyUp",
		"fitGroup",
		"collapse"
	],
	properties: [
		"nodeInfo",
		"shape",
		"color",
		"advanced"
	],
	legacy: ["editSubgraphWidgets", "pasteClipspace"],
	delete: ["delete"]
};
var callbackIds = /* @__PURE__ */ new WeakMap();
function markNodeMenuCallback(callback, id) {
	callbackIds.set(callback, id);
	return callback;
}
function getNodeMenuCallbackId(callback) {
	return callbackIds.get(callback);
}
// src/composables/node/canvasImagePreviewTypes.ts
var CANVAS_IMAGE_PREVIEW_NODE_TYPES = /* @__PURE__ */ new Set([
	"KSampler",
	"KSamplerAdvanced",
	"PreviewImage",
	"SaveImage",
	"GLSLShader"
]);
function supportsVirtualCanvasImagePreview(node) {
	return CANVAS_IMAGE_PREVIEW_NODE_TYPES.has(node.type);
}
// src/core/graph/subgraph/promotionUtils.ts
function isLinkedPromotion(subgraphNode, sourceNodeId, sourceWidgetName) {
	return findHostInputForPromotion(subgraphNode, sourceNodeId, sourceWidgetName) !== void 0;
}
function findHostInputForPromotion(subgraphNode, rawSourceNodeId, sourceWidgetName) {
	const sourceNodeId = toNodeId(rawSourceNodeId);
	return subgraphNode.inputs.find((input) => {
		const source = input._subgraphSlot ? resolvePromotionSource(subgraphNode, input._subgraphSlot) : void 0;
		return source?.sourceNodeId === sourceNodeId && source.sourceWidgetName === sourceWidgetName;
	});
}
/**
* Host-first resolver for promoted widget value keys.
*
* Anchors on the host `SubgraphNode.inputs` (which own the promoted `widgetId`
* per ADR-SUBGRAPH-PROMOTION-0009) and walks host -> interior only to key each host widget by the
* interior source it projects. Consumers that discover an interior source can
* then look up the host value key without a per-source reverse walk.
*/
function createPromotedHostWidgetIdLookup(subgraphNode) {
	const key = (nodeId, name) => `${toNodeId(nodeId)}\u0000${name}`;
	const hostWidgetIdBySource = /* @__PURE__ */ new Map();
	for (const input of subgraphNode.inputs) {
		const hostWidgetId = input.widgetId;
		const subgraphSlot = input._subgraphSlot;
		if (!hostWidgetId || !subgraphSlot) continue;
		const source = resolvePromotionSource(subgraphNode, subgraphSlot);
		if (!source) continue;
		hostWidgetIdBySource.set(key(source.sourceNodeId, source.sourceWidgetName), hostWidgetId);
	}
	return (sourceNodeId, sourceWidgetName) => hostWidgetIdBySource.get(key(sourceNodeId, sourceWidgetName));
}
function resolvePromotionSource(subgraphNode, subgraphInput) {
	for (const linkId of subgraphInput.linkIds) {
		const link = subgraphNode.subgraph.getLink(linkId);
		if (!link) continue;
		const { inputNode, input: targetInput } = link.resolve(subgraphNode.subgraph);
		if (!inputNode || !targetInput) continue;
		if (inputNode.isSubgraphNode()) return {
			sourceNodeId: inputNode.id,
			sourceWidgetName: targetInput.name
		};
		const targetWidget = inputNode.getWidgetFromSlot(targetInput);
		if (!targetWidget) continue;
		return {
			sourceNodeId: inputNode.id,
			sourceWidgetName: targetWidget.name
		};
	}
}
function reorderSubgraphInputsByWidgetOrder(subgraphNode, orderedWidgets) {
	const remainingIndices = new Set(subgraphNode.subgraph.inputs.keys());
	const orderedIndices = orderedWidgets.flatMap((orderedWidget) => {
		for (const index of remainingIndices) if (isSamePromotedInput(subgraphNode, index, orderedWidget)) {
			remainingIndices.delete(index);
			return [index];
		}
		return [];
	});
	for (const index of remainingIndices) orderedIndices.push(index);
	applySubgraphInputOrder(subgraphNode, orderedIndices);
}
function applySubgraphInputOrder(subgraphNode, orderedIndices) {
	const { subgraph } = subgraphNode;
	const widgetIdOf = (input) => hostInputOf(subgraphNode, input)?.widgetId;
	const widgetValues = new Map(subgraph.inputs.map((input) => {
		const id = widgetIdOf(input);
		return [input, id && useWidgetValueStore().getWidget(id)?.value];
	}));
	if (!reorderSubgraphInputs(subgraph, orderedIndices)) return;
	for (const [input, value] of widgetValues) {
		const id = widgetIdOf(input);
		if (value === void 0 || !id) continue;
		useWidgetValueStore().setValue(id, value);
	}
}
function isSamePromotedInput(subgraphNode, inputIndex, orderedWidget) {
	const linkedInput = subgraphNode.subgraph.inputs.at(inputIndex);
	const input = hostInputOf(subgraphNode, linkedInput);
	if (!input || !linkedInput) return false;
	for (const linkId of linkedInput.linkIds) {
		const link = subgraphNode.subgraph.getLink(linkId);
		if (!link) continue;
		const { inputNode, input: targetInput } = link.resolve(subgraphNode.subgraph);
		if (!inputNode || !targetInput) continue;
		if (inputNode.getWidgetFromSlot(targetInput) === orderedWidget) return true;
		if (input.widgetId && input.widgetId === orderedWidget.widgetId) return true;
	}
	return false;
}
function isPreviewExposed(subgraphNode, source) {
	const hostLocator = getPreviewExposureHostLocator(subgraphNode);
	if (!hostLocator) return false;
	return usePreviewExposureStore().getExposures(subgraphNode.rootGraph.id, hostLocator).some((exposure) => exposure.sourceNodeId === source.sourceNodeId && exposure.sourcePreviewName === exposedPreviewName(subgraphNode, source));
}
function exposedPreviewName(subgraphNode, source) {
	return previewSourceName(subgraphNode.subgraph.getNodeById(source.sourceNodeId) ?? void 0, source.sourceWidgetName);
}
function isWidgetPromotedOnSubgraphNode(subgraphNode, source, widget) {
	if (widget && isPreviewPseudoWidget(widget)) return isPreviewExposed(subgraphNode, source);
	return isLinkedPromotion(subgraphNode, source.sourceNodeId, source.sourceWidgetName) || isPreviewExposed(subgraphNode, source);
}
function toPromotionSource(node, widget) {
	return {
		sourceNodeId: node.id,
		sourceWidgetName: widget.name
	};
}
function refreshPromotedWidgetRendering(parents) {
	for (const parent of parents) {
		parent.expandToFitContent();
		parent.setDirtyCanvas(true, true);
	}
	useCanvasStore().canvas?.setDirty(true, true);
}
function promoteValueWidgetViaSubgraphInput(subgraphNode, sourceNode, sourceWidget) {
	const sourceWidgetName = sourceWidget.name;
	if (isLinkedPromotion(subgraphNode, sourceNode.id, sourceWidgetName)) return { ok: true };
	const sourceSlot = sourceNode.getSlotFromWidget(sourceWidget);
	if (!sourceSlot) return {
		ok: false,
		reason: "missingSourceSlot"
	};
	const existingNames = subgraphNode.subgraph.inputs.map((input) => input.name);
	const inputName = nextUniqueName(sourceWidgetName, existingNames);
	const subgraphInput = subgraphNode.subgraph.addInput(inputName, String(sourceSlot.type ?? "*"));
	subgraphInput.label = sourceSlot.label;
	if (!subgraphInput.connect(sourceSlot, sourceNode)) {
		subgraphNode.subgraph.removeInput(subgraphInput);
		return {
			ok: false,
			reason: "connectFailed"
		};
	}
	const hostInput = subgraphNode.inputs.find((input) => input._subgraphSlot === subgraphInput);
	if (hostInput) {
		hostInput.label = sourceSlot.label;
		if (hostInput.widgetId && sourceSlot.label) useWidgetValueStore().setLabel(hostInput.widgetId, sourceSlot.label);
	}
	seedNestedPromotedInputState(subgraphNode, subgraphInput.name, sourceSlot);
	return { ok: true };
}
function seedNestedPromotedInputState(subgraphNode, inputName, sourceSlot) {
	if (!sourceSlot.widgetId) return;
	if (subgraphNode.id === UNASSIGNED_NODE_ID) return;
	const hostInput = subgraphNode.inputs.find((input) => input._subgraphSlot?.name === inputName);
	if (!hostInput || hostInput.widgetId) return;
	const store = useWidgetValueStore();
	const sourceState = store.getWidget(sourceSlot.widgetId);
	const sourceVisibility = store.getWidgetVisibility(sourceSlot.widgetId);
	if (!sourceState || !sourceVisibility) return;
	const visibility = cloneDeep(sourceVisibility);
	visibility.suppression.byConnection = false;
	const id = widgetId(subgraphNode.rootGraph.id, subgraphNode.id, inputName);
	hostInput.widget ??= { name: inputName };
	hostInput.widget.name = inputName;
	if (!store.registerWidget(id, {
		type: sourceState.type,
		value: sourceState.value,
		options: cloneDeep(sourceState.options),
		label: hostInput.label ?? sourceSlot.label ?? inputName,
		serialize: sourceState.serialize,
		disabled: sourceState.disabled
	}, store.getWidgetRenderState(sourceSlot.widgetId) ?? {}, visibility)) {
		delete hostInput.widget;
		delete hostInput.widgetId;
		hostInput._widget = void 0;
		return;
	}
	hostInput.widgetId = id;
}
function promotePreviewViaExposure(subgraphNode, sourceNode, previewName) {
	const sourcePreviewName = previewSourceName(sourceNode, previewName);
	const store = usePreviewExposureStore();
	const rootGraphId = subgraphNode.rootGraph.id;
	const hostLocator = getPreviewExposureHostLocator(subgraphNode);
	if (!hostLocator) return;
	if (store.getExposures(rootGraphId, hostLocator).some((exposure) => exposure.sourceNodeId === String(sourceNode.id) && exposure.sourcePreviewName === sourcePreviewName)) return;
	store.addExposure(rootGraphId, hostLocator, {
		sourceNodeId: sourceNode.id,
		sourcePreviewName
	});
}
var PREVIEW_WIDGET_TYPES = /* @__PURE__ */ new Set([
	"preview",
	"video",
	"audioUI"
]);
function isPreviewPseudoWidget(widget) {
	if (widget.name.startsWith("$$")) return true;
	if (widget.serialize !== false && widget.options?.serialize !== false) return false;
	if (typeof widget.type === "string" && PREVIEW_WIDGET_TYPES.has(widget.type)) return true;
	return false;
}
function promoteWidget(node, widget, parents) {
	const source = toPromotionSource(node, widget);
	if (!(node instanceof LGraphNode)) return;
	for (const parent of parents) {
		if (isPreviewPseudoWidget(widget)) {
			promotePreviewViaExposure(parent, node, source.sourceWidgetName);
			continue;
		}
		const result = promoteValueWidgetViaSubgraphInput(parent, node, widget);
		if (!result.ok) addBreadcrumb({
			category: "subgraph",
			level: "warning",
			message: `Failed to promote widget "${source.sourceWidgetName}" on node ${node.id}: ${result.reason}`
		});
	}
	refreshPromotedWidgetRendering(parents);
	addBreadcrumb({
		category: "subgraph",
		message: `Promoted widget "${source.sourceWidgetName}" on node ${node.id}`,
		level: "info"
	});
}
/**
* Removes the host input projecting a linked promotion identified by source.
* Returns true when an input was found and demoted.
*/
function demotePromotedInput(subgraphNode, source) {
	const hostInput = findHostInputForPromotion(subgraphNode, source.sourceNodeId, source.sourceWidgetName);
	const linkedInput = hostInput?._subgraphSlot;
	if (!linkedInput) return false;
	const hostWidgetId = hostInput.widgetId;
	if (subgraphNode.isInputConnected(subgraphNode.inputs.indexOf(hostInput))) linkedInput.disconnect();
	else subgraphNode.subgraph.removeInput(linkedInput);
	if (hostWidgetId) useWidgetValueStore().deleteWidget(hostWidgetId);
	return true;
}
/** Removes the exposed preview entity and its components. */
function removePreviewExposure(host, name) {
	const hostLocator = getPreviewExposureHostLocator(host);
	if (!hostLocator) return;
	usePreviewExposureStore().removeExposure(host.rootGraph.id, hostLocator, name);
	useWidgetValueStore().deleteWidget(widgetId(host.rootGraph.id, host.id, name));
}
function demoteWidget(node, widget, parents) {
	const source = toPromotionSource(node, widget);
	for (const parent of parents) {
		if (demotePromotedInput(parent, source)) continue;
		if (isPreviewPseudoWidget(widget)) {
			const previewStore = usePreviewExposureStore();
			const hostLocator = getPreviewExposureHostLocator(parent);
			if (!hostLocator) continue;
			const exposure = previewStore.getExposures(parent.rootGraph.id, hostLocator).find((entry) => entry.sourceNodeId === source.sourceNodeId && entry.sourcePreviewName === exposedPreviewName(parent, source));
			if (exposure) {
				removePreviewExposure(parent, exposure.name);
				continue;
			}
		}
	}
	refreshPromotedWidgetRendering(parents);
	addBreadcrumb({
		category: "subgraph",
		message: `Demoted widget "${source.sourceWidgetName}" on node ${node.id}`,
		level: "info"
	});
}
function getParentNodes() {
	const { navigationStack } = useSubgraphNavigationStore();
	const subgraph = navigationStack.at(-1);
	if (!subgraph) {
		useToast().error(t("g.error"), { description: t("subgraphStore.promoteOutsideSubgraph") });
		return [];
	}
	return (navigationStack.at(-2) ?? subgraph.rootGraph).nodes.filter((node) => node.type === subgraph.id && node.isSubgraphNode());
}
function addWidgetPromotionOptions(options, widget, node) {
	const parents = getParentNodes();
	const source = toPromotionSource(node, widget);
	const promotableParents = parents.filter((parent) => !isWidgetPromotedOnSubgraphNode(parent, source, widget));
	if (promotableParents.length > 0) options.unshift({
		content: t("subgraphStore.promoteWidget", { name: widget.label ?? widget.name }),
		callback: markNodeMenuCallback(() => {
			promoteWidget(node, widget, promotableParents);
			widget.callback?.(widget.value);
		}, `widget:${node.graph?.id}:${node.id}:${widget.name}:promote`)
	});
	else options.unshift({
		content: t("subgraphStore.unpromoteWidget", { name: widget.label ?? widget.name }),
		callback: markNodeMenuCallback(() => {
			demoteWidget(node, widget, parents);
			widget.callback?.(widget.value);
		}, `widget:${node.graph?.id}:${node.id}:${widget.name}:promote`)
	});
}
function tryToggleWidgetPromotion() {
	const canvas = useCanvasStore().getCanvas();
	const [x, y] = canvas.graph_mouse;
	const node = canvas.graph?.getNodeOnPos(x, y, canvas.visible_nodes);
	if (!node) return;
	const widget = node.getWidgetOnPos(x, y, true);
	const parents = getParentNodes();
	if (!parents.length || !widget) return;
	const source = toPromotionSource(node, widget);
	const promotableParents = parents.filter((parent) => !isWidgetPromotedOnSubgraphNode(parent, source, widget));
	if (promotableParents.length > 0) promoteWidget(node, widget, promotableParents);
	else demoteWidget(node, widget, parents);
}
var recommendedNodes = [
	"CLIPTextEncode",
	"LoadImage",
	"SaveImage",
	"PreviewImage"
];
var recommendedWidgetNames = ["seed"];
function isRecommendedWidget([node, widget]) {
	return !widget.computedDisabled && (recommendedNodes.includes(node.type) || recommendedWidgetNames.includes(widget.name));
}
function hasMediaPreview(node) {
	return supportsVirtualCanvasImagePreview(node) || !!node.widgets?.some((widget) => isMediaPreviewWidgetName(widget.name)) || !!useNodeOutputStore().getNodeOutputs(node)?.images?.length;
}
function mediaPreviewWidget(node) {
	return node.widgets?.find((widget) => widget.name === "$$canvas-image-preview") ?? {
		name: "$$canvas-image-preview",
		type: "IMAGE_PREVIEW",
		options: { serialize: false },
		serialize: false,
		y: 0,
		computedDisabled: false
	};
}
/** A node's widgets with its image, animation, or video preview listed once under {@link CANVAS_IMAGE_PREVIEW_WIDGET}, even before the preview is drawn. */
function getPromotableWidgets(node) {
	const widgets = (node.widgets ?? []).filter((widget) => !isMediaPreviewWidgetName(widget.name));
	return hasMediaPreview(node) ? [...widgets, mediaPreviewWidget(node)] : widgets;
}
function nodeWidgets(n) {
	return getPromotableWidgets(n).map((w) => [n, w]);
}
function autoExposeKnownPreviewNodes(subgraphNode) {
	if (subgraphNode.properties.previewExposures !== void 0) return;
	for (const node of subgraphNode.subgraph.nodes) {
		node.updateComputedDisabled();
		const preview = node.widgets?.find(isPreviewPseudoWidget)?.name ?? (hasMediaPreview(node) ? "$$canvas-image-preview" : void 0);
		if (preview) promotePreviewViaExposure(subgraphNode, node, preview);
	}
}
function promoteRecommendedWidgets(subgraphNode) {
	autoExposeKnownPreviewNodes(subgraphNode);
	const filteredWidgets = subgraphNode.subgraph.nodes.flatMap(nodeWidgets).filter(isRecommendedWidget).filter(([, widget]) => !isPreviewPseudoWidget(widget));
	for (const [n, w] of filteredWidgets) {
		const result = promoteValueWidgetViaSubgraphInput(subgraphNode, n, w);
		if (!result.ok) addBreadcrumb({
			category: "subgraph",
			level: "warning",
			message: `Failed to promote widget "${w.name}" on node ${n.id}: ${result.reason}`
		});
	}
	subgraphNode.expandToFitContent();
}
function pruneDisconnected(subgraphNode) {
	const subgraph = subgraphNode.subgraph;
	const removedEntries = [];
	const staleInputs = subgraph.inputs.filter((input) => {
		if (resolvePromotionSource(subgraphNode, input)) return false;
		const hostInput = subgraphNode.inputs.find((entry) => entry._subgraphSlot === input);
		if (!hostInput?.widgetId && !hostInput?._widget) return false;
		removedEntries.push({
			sourceNodeId: subgraphNode.id,
			sourceWidgetName: input.name
		});
		return true;
	});
	for (const input of staleInputs) subgraph.removeInput(input);
	if (removedEntries.length > 0 && false);
	refreshPromotedWidgetRendering([subgraphNode]);
	addBreadcrumb({
		category: "subgraph",
		message: `Pruned ${removedEntries.length} disconnected promoted widget input(s) from subgraph node ${subgraphNode.id}`,
		level: "info"
	});
}
function hasUnpromotedWidgets(subgraphNode) {
	if (subgraphNode.isDetached) return false;
	const { subgraph } = subgraphNode;
	return subgraph.nodes.some((interiorNode) => getPromotableWidgets(interiorNode).some((widget) => !widget.computedDisabled && !isWidgetPromotedOnSubgraphNode(subgraphNode, {
		sourceNodeId: interiorNode.id,
		sourceWidgetName: widget.name
	}, widget)));
}
providePromoteRecommendedWidgets(promoteRecommendedWidgets);
// src/services/subgraphPseudoWidgetCache.ts
function isPseudoPromotion(widgetName, widgets, isPreviewPseudoWidget) {
	const widget = widgets?.find((candidate) => candidate.name === widgetName);
	if (widget) return isPreviewPseudoWidget(widget);
	return widgetName.startsWith("$$");
}
function isCacheStillValid(cache, getNodeById, isPreviewPseudoWidget) {
	return cache.entries.every((entry) => {
		const currentNode = getNodeById(entry.sourceNodeId);
		if (!currentNode || currentNode !== entry.node) return false;
		return isPseudoPromotion(entry.sourceWidgetName, currentNode.widgets, isPreviewPseudoWidget);
	});
}
function resolveSubgraphPseudoWidgetCache(args) {
	const { cache, promotions, getNodeById, isPreviewPseudoWidget } = args;
	if (cache && cache.promotions === promotions && isCacheStillValid(cache, getNodeById, isPreviewPseudoWidget)) return {
		cache,
		nodes: cache.nodes
	};
	const entries = promotions.flatMap((promotion) => {
		const node = getNodeById(promotion.sourceNodeId);
		if (!node) return [];
		if (!isPseudoPromotion(promotion.sourceWidgetName, node.widgets, isPreviewPseudoWidget)) return [];
		return [{
			...promotion,
			node
		}];
	});
	const nextCache = {
		promotions,
		entries,
		nodes: entries.map((entry) => entry.node)
	};
	return {
		cache: nextCache,
		nodes: nextCache.nodes
	};
}
// src/renderer/extensions/propertiesPanel/favoritedWidgetsStore.ts
/**
* Store for managing favorited/starred widgets.
*
* Favorited widgets can be accessed and edited from the properties panel
* without needing to select the corresponding node. This store manages:
* - Persisting favorited widget IDs per workflow
* - Resolving widget IDs to actual widget instances
* - Handling cases where nodes/widgets are deleted
*
* Design decisions:
* - Scope: Per-workflow (not global user preference)
* - Identifier: node locator ID + widget.name
* - Persistence: Stored in workflow.extra.favoritedWidgets (serialized with workflow)
* - Future: Can be extended for Linear Mode
*/
var useFavoritedWidgetsStore = defineStore("favoritedWidgets", () => {
	const workflowStore = useWorkflowStore();
	const canvasStore = useCanvasStore();
	/** In-memory array of favorited widget IDs, ordered for display */
	const favoritedIds = ref([]);
	/**
	* Generate a unique string key for a favorited widget ID.
	*/
	function getFavoriteKey(id) {
		return JSON.stringify([id.nodeLocatorId, id.widgetName]);
	}
	/**
	* Parse a favorite key back into a FavoritedWidgetId.
	*/
	function parseFavoriteKey(key) {
		try {
			const [nodeLocatorId, widgetName] = JSON.parse(key);
			if (!isNodeLocatorId(nodeLocatorId) || !widgetName) return null;
			return {
				nodeLocatorId,
				widgetName
			};
		} catch {
			const separatorIndex = key.indexOf(":");
			if (separatorIndex === -1) return null;
			const nodeLocatorId = key.slice(0, separatorIndex);
			const widgetName = key.slice(separatorIndex + 1);
			if (!isNodeLocatorId(nodeLocatorId) || !widgetName) return null;
			return {
				nodeLocatorId,
				widgetName
			};
		}
	}
	function normalizeFavoritedId(id) {
		if (!id || !id.widgetName) return null;
		if ("nodeLocatorId" in id && id.nodeLocatorId) {
			if (!isNodeLocatorId(id.nodeLocatorId)) return null;
			return {
				nodeLocatorId: id.nodeLocatorId,
				widgetName: id.widgetName
			};
		}
		if ("nodeId" in id && id.nodeId !== void 0) {
			const parsedNodeId = parseNodeId(id.nodeId);
			if (!parsedNodeId) return null;
			return {
				nodeLocatorId: workflowStore.nodeIdToNodeLocatorId(parsedNodeId),
				widgetName: String(id.widgetName)
			};
		}
		return null;
	}
	function createFavoriteId(node, widgetName) {
		return {
			nodeLocatorId: workflowStore.nodeToNodeLocatorId(node),
			widgetName
		};
	}
	/**
	* Load favorited widgets from the current workflow's extra data.
	*/
	function loadFromWorkflow() {
		const graph = useApp().rootGraphOrUndefined;
		if (!graph) return;
		try {
			const storedData = graph.extra.favoritedWidgets;
			if (storedData?.favorites) {
				const normalized = storedData.favorites.map((fav) => normalizeFavoritedId(fav)).filter((fav) => fav !== null);
				favoritedIds.value = normalized.map(getFavoriteKey);
			} else favoritedIds.value = [];
		} catch (error) {
			console.error("Failed to load favorited widgets from workflow:", error);
			favoritedIds.value = [];
		}
	}
	/**
	* Save favorited widgets to the current workflow's extra data.
	* Marks the workflow as modified.
	*/
	function saveToWorkflow() {
		const graph = useApp().rootGraphOrUndefined;
		if (!graph) return;
		try {
			const data = { favorites: favoritedIds.value.map(parseFavoriteKey).filter((id) => id !== null) };
			graph.extra.favoritedWidgets = data;
			canvasStore.canvas?.setDirty(true, true);
		} catch (error) {
			console.error("Failed to save favorited widgets to workflow:", error);
		}
	}
	/**
	* Resolve a favorited widget ID to its actual widget instance.
	* Returns null if the node or widget no longer exists.
	*/
	function resolveWidget(id) {
		const graph = useApp().rootGraphOrUndefined;
		if (!graph) return {
			...id,
			node: null,
			widget: null,
			label: id.widgetName
		};
		const node = getNodeByLocatorId(graph, id.nodeLocatorId);
		if (!node) return {
			...id,
			node: null,
			widget: null,
			label: `${id.widgetName} (node deleted)`
		};
		const widget = node.widgets?.find((w) => w.name === id.widgetName);
		if (!widget) return {
			...id,
			node,
			widget: null,
			label: `${id.widgetName} (widget not found)`
		};
		const fallbackNodeTitle = st("rightSidePanel.fallbackNodeTitle", "Node");
		const nodeTitle = resolveNodeDisplayName(node, {
			emptyLabel: fallbackNodeTitle,
			untitledLabel: fallbackNodeTitle
		});
		const widgetLabel = widget.label || widget.name;
		return {
			...id,
			node,
			widget,
			label: `${nodeTitle} / ${widgetLabel}`
		};
	}
	/**
	* Get all favorited widgets with their resolved instances.
	* Widgets that no longer exist will have null node/widget properties.
	*/
	const favoritedWidgets = computed(() => {
		return favoritedIds.value.map(parseFavoriteKey).filter((id) => id !== null).map(resolveWidget);
	});
	/**
	* Get only the valid favorited widgets (where both node and widget exist).
	*/
	const validFavoritedWidgets = computed(() => {
		return favoritedWidgets.value.filter((fw) => fw.node !== null && fw.widget !== null);
	});
	/**
	* Check if a widget is favorited.
	*/
	function isFavorited(node, widgetName) {
		return favoritedIds.value.includes(getFavoriteKey(createFavoriteId(node, widgetName)));
	}
	/**
	* Add a widget to favorites.
	*/
	function addFavorite(node, widgetName) {
		const key = getFavoriteKey(createFavoriteId(node, widgetName));
		if (favoritedIds.value.includes(key)) return;
		favoritedIds.value.push(key);
		saveToWorkflow();
	}
	/**
	* Remove a widget from favorites.
	*/
	function removeFavorite(node, widgetName) {
		const key = getFavoriteKey(createFavoriteId(node, widgetName));
		const index = favoritedIds.value.indexOf(key);
		if (index === -1) return;
		favoritedIds.value.splice(index, 1);
		saveToWorkflow();
	}
	/**
	* Toggle a widget's favorite status.
	*/
	function toggleFavorite(node, widgetName) {
		if (isFavorited(node, widgetName)) removeFavorite(node, widgetName);
		else addFavorite(node, widgetName);
	}
	/**
	* Clear all favorites for the current workflow.
	*/
	function clearFavorites() {
		favoritedIds.value = [];
		saveToWorkflow();
	}
	/**
	* Remove invalid favorites (where node or widget no longer exists).
	* Useful for cleanup after loading a workflow.
	*/
	function pruneInvalidFavorites() {
		const validKeys = validFavoritedWidgets.value.map((fw) => getFavoriteKey({
			nodeLocatorId: fw.nodeLocatorId,
			widgetName: fw.widgetName
		}));
		const validSet = new Set(validKeys);
		const filteredIds = favoritedIds.value.filter((key) => validSet.has(key));
		if (filteredIds.length !== favoritedIds.value.length) {
			favoritedIds.value = filteredIds;
			saveToWorkflow();
		}
	}
	/**
	* Reorder favorites based on the provided array of widgets.
	* Used when dragging and dropping favorites to reorder them.
	*/
	function reorderFavorites(reorderedWidgets) {
		favoritedIds.value = reorderedWidgets.map((fw) => getFavoriteKey({
			nodeLocatorId: fw.nodeLocatorId,
			widgetName: fw.widgetName
		}));
		saveToWorkflow();
	}
	watch(() => workflowStore.activeWorkflow?.path, () => {
		loadFromWorkflow();
	}, { immediate: true });
	return {
		favoritedWidgets,
		validFavoritedWidgets,
		isFavorited,
		addFavorite,
		removeFavorite,
		toggleFavorite,
		clearFavorites,
		pruneInvalidFavorites,
		reorderFavorites
	};
});
// src/renderer/extensions/vueNodes/composables/useNodeZIndex.ts
function useNodeZIndex() {
	const layoutMutations = useLayoutMutations(LayoutSource.Vue);
	const canvasStore = useCanvasStore();
	function bringNodeToFront(nodeId) {
		const { currentGraph } = canvasStore;
		if (!currentGraph) return;
		layoutMutations.setNodeOrder(currentGraph, nodeId, "front");
	}
	return { bringNodeToFront };
}
// src/utils/createNode.ts
/**
* Extract & Promisify Litegraph.createNode to allow for positioning
* @param canvas
* @param name
*/
async function createNode(canvas, name) {
	if (!name) return null;
	if (isSelectOnly(canvas)) return null;
	const { graph, graph_mouse: [posX, posY] } = canvas;
	const newNode = LiteGraph.createNode(name);
	await new Promise((r) => setTimeout(r, 0));
	if (newNode && graph) {
		newNode.pos = [posX, posY];
		const addedNode = graph.add(newNode) ?? null;
		if (addedNode) {
			useNodeZIndex().bringNodeToFront(addedNode.id);
			graph.change();
		}
		return addedNode;
	} else {
		useToast().warning(t("assetBrowser.failedToCreateNode"));
		return null;
	}
}
// src/renderer/core/clipboard/mediaClipboard.ts
async function decodeImage(blob) {
	if (typeof createImageBitmap !== "undefined") return createImageBitmap(blob);
	const img = new Image();
	const url = URL.createObjectURL(blob);
	img.src = url;
	try {
		await img.decode();
		return img;
	} finally {
		URL.revokeObjectURL(url);
	}
}
async function fetchClipboardPng(url) {
	const response = await fetch(url);
	if (!response.ok) return Promise.reject(/* @__PURE__ */ new TypeError(`Image request failed (${response.status})`));
	const blob = await response.blob();
	if (blob.type === "image/png") return blob;
	const image = await decodeImage(blob);
	const canvas = document.createElement("canvas");
	canvas.width = image.width;
	canvas.height = image.height;
	try {
		const context = canvas.getContext("2d");
		if (!context) return Promise.reject(/* @__PURE__ */ new TypeError("Canvas unavailable"));
		context.drawImage(image, 0, 0);
	} finally {
		if ("close" in image) image.close();
	}
	return new Promise((resolve, reject) => {
		canvas.toBlob((png) => {
			if (png) resolve(png);
			else reject(/* @__PURE__ */ new TypeError("PNG conversion failed"));
		}, "image/png");
	});
}
async function copyImageToClipboard(img) {
	const toast = useToast();
	if (typeof navigator.clipboard === "undefined" || typeof ClipboardItem === "undefined") {
		toast.warning(t("clipboard.errorNotSupported"));
		return;
	}
	try {
		const url = new URL(fullResolutionSrc(img), img.baseURI);
		url.searchParams.delete("preview");
		const png = fetchClipboardPng(url);
		const write = async () => navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
		await Promise.all([png, write()]);
	} catch (error) {
		toast.warning(t("toastMessages.errorCopyImage", { error: getErrorMessage(error) ?? t("g.unknownError") }));
	}
}
function pasteItemsOnNode(items, node, contentType) {
	if (!node) return;
	const filteredItems = Array.from(items).filter((item) => item.type.startsWith(contentType));
	const blob = filteredItems[0]?.getAsFile();
	if (!blob) return;
	node.pasteFile?.(blob);
	node.pasteFiles?.(filteredItems.map((item) => item.getAsFile()).filter((file) => file !== null));
}
async function pasteImageNode(canvas, items, imageNode = null) {
	const node = imageNode ?? await createNode(canvas, "LoadImage");
	pasteItemsOnNode(items, node, "image");
	return node;
}
async function pasteImageNodes(canvas, fileList) {
	const nodes = [];
	for (const file of fileList) {
		const transfer = new DataTransfer();
		transfer.items.add(file);
		const node = await pasteImageNode(canvas, transfer.items);
		if (node) nodes.push(node);
	}
	return nodes;
}
async function pasteAudioNode(canvas, items, audioNode = null) {
	const node = audioNode ?? await createNode(canvas, "LoadAudio");
	pasteItemsOnNode(items, node, "audio");
	return node;
}
async function pasteAudioNodes(canvas, fileList) {
	const nodes = [];
	for (const file of fileList) {
		const transfer = new DataTransfer();
		transfer.items.add(file);
		const node = await pasteAudioNode(canvas, transfer.items);
		if (node) nodes.push(node);
	}
	return nodes;
}
async function pasteVideoNode(canvas, items, videoNode = null) {
	const node = videoNode ?? await createNode(canvas, "LoadVideo");
	pasteItemsOnNode(items, node, "video");
	return node;
}
async function pasteVideoNodes(canvas, fileList) {
	const nodes = [];
	for (const file of fileList) {
		const transfer = new DataTransfer();
		transfer.items.add(file);
		const node = await pasteVideoNode(canvas, transfer.items);
		if (node) nodes.push(node);
	}
	return nodes;
}
// src/workbench/utils/nodeDefOrderingUtil.ts
/**
* Gets an ordered array of InputSpec objects based on input_order.
* This is designed to work with V2 format used by litegraphService.
*
* @param nodeDefImpl - The ComfyNodeDefImpl containing both V1 and V2 formats
* @param inputs - The V2 format inputs (flat Record<string, InputSpec>)
* @returns Array of InputSpec objects in the correct order
*/
function getOrderedInputSpecs(nodeDefImpl, inputs) {
	const orderedInputSpecs = [];
	if (!nodeDefImpl.input_order) return Object.values(inputs).filter((input) => input !== void 0);
	const requiredOrder = Object.hasOwn(nodeDefImpl.input_order, "required") ? nodeDefImpl.input_order.required : [];
	for (const name of requiredOrder) {
		const inputSpec = inputs[name];
		if (inputSpec && !inputSpec.isOptional) orderedInputSpecs.push(inputSpec);
	}
	const optionalOrder = Object.hasOwn(nodeDefImpl.input_order, "optional") ? nodeDefImpl.input_order.optional : [];
	for (const name of optionalOrder) {
		const inputSpec = inputs[name];
		if (inputSpec?.isOptional) orderedInputSpecs.push(inputSpec);
	}
	const processedNames = new Set(orderedInputSpecs.map((spec) => spec.name));
	for (const inputSpec of Object.values(inputs)) if (inputSpec && !processedNames.has(inputSpec.name)) orderedInputSpecs.push(inputSpec);
	return orderedInputSpecs;
}
// src/services/litegraphService.ts
function getExtraOptionsForWidget(node, widget) {
	const options = [];
	const input = node.inputs.find((inp) => inp.widget?.name === widget.name);
	if (input) options.unshift({
		content: `${t("contextMenu.RenameWidget")}: ${widget.label ?? widget.name}`,
		callback: markNodeMenuCallback(async () => {
			const newLabel = await useDialogService().prompt({
				title: t("g.rename"),
				message: t("g.enterNewNamePrompt"),
				defaultValue: widget.label,
				placeholder: widget.name
			});
			if (newLabel === null) return;
			widget.label = newLabel || void 0;
			input.label = newLabel || void 0;
			widget.callback?.(widget.value);
			useCanvasStore().canvas?.setDirty(true);
		}, `widget:${node.graph?.id}:${node.id}:${widget.name}:rename`)
	});
	const favoritedWidgetsStore = useFavoritedWidgetsStore();
	const isFavorited = favoritedWidgetsStore.isFavorited(node, widget.name);
	options.unshift({
		content: isFavorited ? `${t("contextMenu.UnfavoriteWidget")}: ${widget.label ?? widget.name}` : `${t("contextMenu.FavoriteWidget")}: ${widget.label ?? widget.name}`,
		callback: markNodeMenuCallback(() => {
			favoritedWidgetsStore.toggleFavorite(node, widget.name);
		}, `widget:${node.graph?.id}:${node.id}:${widget.name}:favorite`)
	});
	if (node.graph && !node.graph.isRootGraph) addWidgetPromotionOptions(options, widget, node);
	return options;
}
function getMinSize(node) {
	node._initialMinSize ??= {
		width: 1,
		height: 1
	};
	return node._initialMinSize;
}
/**
* Service that augments litegraph with ComfyUI specific functionality.
*/
var useLitegraphService = () => {
	const extensionService = useExtensionService();
	const widgetStore = useWidgetStore();
	const canvasStore = useCanvasStore();
	const { toggleSelectedNodesMode } = useSelectedLiteGraphItems();
	const subgraphPseudoWidgetCache = /* @__PURE__ */ new WeakMap();
	function invalidateSubgraphPseudoWidgetCache(node) {
		subgraphPseudoWidgetCache.delete(node);
	}
	function getPseudoWidgetPreviewTargets(node) {
		const hostLocator = getPreviewExposureHostLocator(node);
		if (!hostLocator) return [];
		const promotions = usePreviewExposureStore().getExposuresAsPromotionShape(node.rootGraph.id, hostLocator);
		const resolved = resolveSubgraphPseudoWidgetCache({
			cache: subgraphPseudoWidgetCache.get(node) ?? null,
			promotions,
			getNodeById: (nodeId) => node.subgraph.getNodeById(nodeId) ?? void 0,
			isPreviewPseudoWidget
		});
		subgraphPseudoWidgetCache.set(node, resolved.cache);
		return resolved.nodes;
	}
	/**
	* @internal The node definition name used to resolve the node's i18n text.
	*/
	function nodeDefName(node) {
		return node.constructor.nodeData?.name ?? "";
	}
	/**
	* @internal Add input sockets to the node. (No widget)
	*/
	function addInputSocket(node, inputSpec) {
		const inputName = inputSpec.name;
		if (widgetStore.widgets.get(inputSpec.widgetType ?? inputSpec.type) && !inputSpec.forceInput || applyDynamicInputs(node, inputSpec)) return;
		node.addInput(inputName, inputSpec.type, {
			shape: inputSpec.isOptional ? RenderShape.HollowCircle : void 0,
			localized_name: resolveNodeDefSlotText("name", nodeDefName(node), inputName, inputSpec.display_name, inputName)
		});
	}
	/**
	* @internal Setup stroke styles for the node under various conditions.
	*/
	function setupStrokeStyles(node) {
		node.strokeStyles["running"] = function() {
			const nodeLocatorId = useWorkflowStore().nodeIdToNodeLocatorId(this.id);
			if (useExecutionStore().nodeLocationProgressStates[nodeLocatorId]?.state === "running") return {
				color: "#0f0",
				lineWidth: 3
			};
		};
		node.strokeStyles["dragOver"] = function() {
			if (useApp().dragOverNode?.id == this.id) return { color: "dodgerblue" };
		};
		node.strokeStyles["executionError"] = function() {
			if (useApp().lastExecutionError?.node_id == this.id) return {
				color: LiteGraph.NODE_ERROR_COLOUR,
				lineWidth: 3
			};
		};
	}
	/**
	* Utility function. Implemented for use with dynamic widgets
	*/
	function addNodeInput(node, inputSpec) {
		addInputSocket(node, inputSpec);
		addInputWidget(node, inputSpec, { dynamic: true });
	}
	function validateDynamicGroupWidgets(inputData, name) {
		const { template } = zDynamicGroupInputSpec.parse(inputData)[1];
		const fields = {
			...template.required,
			...template.optional
		};
		for (const [field, spec] of Object.entries(fields)) if (!widgetStore.widgets.has(spec[1]?.widgetType ?? getInputSpecType(spec))) throw new TypeError(`DynamicGroup field '${name}.${field}' requires a registered widget`);
	}
	/**
	* @internal Add a widget to the node. For both primitive types and custom widgets
	* (unless `socketless`), an input socket is also added.
	*/
	function addInputWidget(node, inputSpec, { dynamic } = {}) {
		const widgetInputSpec = { ...inputSpec };
		if (inputSpec.widgetType) widgetInputSpec.type = inputSpec.widgetType;
		const inputName = inputSpec.name;
		const resolveLabel = (fallback) => resolveNodeDefSlotText("name", nodeDefName(node), inputName, widgetInputSpec.display_name, fallback);
		const widgetConstructor = widgetStore.widgets.get(widgetInputSpec.type);
		if (!widgetConstructor || inputSpec.forceInput) return;
		const inputData = transformInputSpecV2ToV1(widgetInputSpec);
		if (widgetInputSpec.type === "COMFY_DYNAMICGROUP_V3") validateDynamicGroupWidgets(inputData, inputName);
		const widgetsBefore = new Set(node.widgets ?? []);
		const result = widgetConstructor(node, inputName, inputData, useApp());
		const { minWidth = 1, minHeight = 1 } = (result && !("type" in result) ? result : void 0) ?? {};
		const returnedWidget = result && "type" in result ? result : result?.widget;
		if (returnedWidget) returnedWidget.options ??= {};
		const widget = (node.widgets ?? []).find((candidate) => candidate === returnedWidget || !widgetsBefore.has(candidate) && (!returnedWidget || candidate.name === returnedWidget.name)) ?? (returnedWidget ? toConcreteWidget(returnedWidget, node) : void 0);
		if (!widget) return;
		widget.label = resolveLabel(widget.label ?? widgetInputSpec.display_name ?? inputName);
		Object.assign(widget.options, { advanced: inputSpec.advanced });
		if (inputSpec.hidden !== void 0) widget.hidden = inputSpec.hidden;
		if (dynamic) widget.tooltip = inputSpec.tooltip;
		if (!widget.options.socketless) {
			const inputSpecV1 = transformInputSpecV2ToV1(widgetInputSpec);
			node.addInput(inputName, inputSpec.type, {
				shape: inputSpec.isOptional ? RenderShape.HollowCircle : void 0,
				localized_name: resolveLabel(inputName),
				widget: {
					name: inputName,
					[GET_CONFIG]: () => inputSpecV1
				}
			});
		}
		const minSize = getMinSize(node);
		minSize.width = Math.max(minSize.width, minWidth);
		minSize.height = Math.max(minSize.height, minHeight);
	}
	/**
	* @internal Add inputs to the node.
	*/
	function addInputs(node, inputs) {
		const orderedInputSpecs = getOrderedInputSpecs(node.constructor.nodeData ?? {}, inputs);
		for (const inputSpec of orderedInputSpecs) {
			addInputSocket(node, inputSpec);
			addInputWidget(node, inputSpec);
		}
	}
	/**
	* @internal Add outputs to the node.
	*/
	function addOutputs(node, outputs) {
		for (const output of outputs) {
			const { name, is_list } = output;
			const type = output.type === "COMFY_MATCHTYPE_V3" ? "*" : output.type;
			const shapeOptions = is_list ? { shape: LiteGraph.GRID_SHAPE } : {};
			const typeKey = `dataTypes.${normalizeI18nKey(type)}`;
			const outputOptions = {
				...shapeOptions,
				localized_name: type !== name ? resolveNodeDefSlotText("name", nodeDefName(node), output.index, name) : st(typeKey, name)
			};
			node.addOutput(name, type, outputOptions);
		}
	}
	/**
	* @internal Set the initial size of the node.
	*/
	function setInitialSize(node) {
		const s = node.computeSize();
		const pad = node.widgets?.length && !useSettingStore().get("LiteGraph.Node.DefaultPadding");
		const minSize = getMinSize(node);
		s[0] = Math.max(minSize.width, s[0] + (pad ? 60 : 0));
		s[1] = Math.max(minSize.height, s[1]);
		node.setSize(s);
	}
	function registerSubgraphNodeDef(nodeDefV1, subgraph, instanceData) {
		const node = class ComfyNode extends SubgraphNode {
			static comfyClass;
			static title;
			static category;
			static nodeData;
			constructor() {
				super(useApp().rootGraphOrUndefined ?? subgraph.rootGraph, subgraph, instanceData);
				subgraph.events.addEventListener("widget-promoted", () => {
					invalidateSubgraphPseudoWidgetCache(this);
				});
				subgraph.events.addEventListener("widget-demoted", () => {
					invalidateSubgraphPseudoWidgetCache(this);
				});
				setupStrokeStyles(this);
				addInputs(this, ComfyNode.nodeData.inputs);
				addOutputs(this, ComfyNode.nodeData.outputs);
				setInitialSize(this);
				this.serialize_widgets = true;
				extensionService.invokeExtensionsAsync("nodeCreated", this);
			}
			createPromotedHostWidget(input, widgetId, sourceWidget) {
				return createPromotedMultilineWidget({
					subgraphNode: this,
					input,
					widgetId,
					sourceWidget
				});
			}
			bindDynamicInput(input, interiorNode, interiorInput) {
				return bindPromotedDynamicInput(this, input, interiorNode, interiorInput);
			}
			unbindDynamicInput(input) {
				return unbindPromotedDynamicInput(this, input);
			}
			/**
			* Configure the node from a serialised node. Keep 'name', 'type', 'shape',
			* and 'localized_name' information from the original node definition.
			*/
			configure(data) {
				const RESERVED_KEYS = [
					"name",
					"type",
					"shape",
					"localized_name"
				];
				const inputByName = new Map(data.inputs?.map((input) => [input.name, input]) ?? []);
				const definedInputNames = new Set(this.inputs.map((input) => input.name));
				const definedInputs = this.inputs.map((input) => {
					const inputData = inputByName.get(input.name);
					return inputData ? {
						...inputData,
						...pick(input, RESERVED_KEYS.concat("widget"))
					} : input;
				});
				const extraInputs = data.inputs?.filter((input) => !definedInputNames.has(input.name));
				data.inputs = [...definedInputs, ...extraInputs ?? []];
				data.outputs = zip(this.outputs, data.outputs ?? []).map(([output, outputData], index) => {
					if (!output) return outputData;
					return outputData ? {
						...outputData,
						...pick(output, RESERVED_KEYS)
					} : outputAsSerialisable(output, this, index);
				});
				data.widgets_values = migrateWidgetsValues(ComfyNode.nodeData.inputs, this.widgets, data.widgets_values ?? []);
				super.configure(data);
			}
		};
		addNodeContextMenuHandler(node);
		addDrawBackgroundHandler(node);
		addNodeKeyHandler(node);
		node.prototype.comfyClass = nodeDefV1.name;
		node.comfyClass = nodeDefV1.name;
		const nodeDef = new ComfyNodeDefImpl(nodeDefV1);
		node.nodeData = nodeDef;
		LiteGraph.registerNodeType(subgraph.id, node);
		node.category = nodeDef.category;
		node.skip_list = true;
		node.title = nodeDef.display_name || nodeDef.name;
	}
	async function registerNodeDef(nodeId, nodeDefV1) {
		const node = class ComfyNode extends LGraphNode {
			static comfyClass;
			static title;
			static category;
			static nodeData;
			constructor(title) {
				super(title);
				setupStrokeStyles(this);
				addInputs(this, ComfyNode.nodeData.inputs);
				addOutputs(this, ComfyNode.nodeData.outputs);
				setInitialSize(this);
				this.serialize_widgets = true;
				if (ComfyNode.nodeData.api_node) {
					this.color = LGraphCanvas.node_colors.yellow.color;
					this.bgcolor = LGraphCanvas.node_colors.yellow.bgcolor;
				}
				extensionService.invokeExtensionsAsync("nodeCreated", this);
			}
			/**
			* Configure the node from a serialised node. Keep 'name', 'type', 'shape',
			* and 'localized_name' information from the original node definition.
			*/
			configure(data) {
				const RESERVED_KEYS = [
					"name",
					"type",
					"shape",
					"localized_name"
				];
				const inputByName = new Map(data.inputs?.map((input) => [input.name, input]) ?? []);
				const definedInputNames = new Set(this.inputs.map((input) => input.name));
				const definedInputs = this.inputs.map((input) => {
					const inputData = inputByName.get(input.name);
					return inputData ? {
						...inputData,
						...pick(input, RESERVED_KEYS.concat("widget"))
					} : input;
				});
				const extraInputs = data.inputs?.filter((input) => !definedInputNames.has(input.name));
				data.inputs = [...definedInputs, ...extraInputs ?? []];
				data.outputs = zip(this.outputs, data.outputs ?? []).map(([output, outputData], index) => {
					if (!output) return outputData;
					return outputData ? {
						...outputData,
						...pick(output, RESERVED_KEYS)
					} : outputAsSerialisable(output, this, index);
				});
				data.widgets_values = migrateWidgetsValues(ComfyNode.nodeData.inputs, this.widgets ?? [], data.widgets_values ?? []);
				super.configure(data);
			}
		};
		addNodeContextMenuHandler(node);
		addDrawBackgroundHandler(node);
		addNodeKeyHandler(node);
		node.prototype.comfyClass = nodeDefV1.name;
		node.comfyClass = nodeDefV1.name;
		await extensionService.invokeExtensionsAsync("beforeRegisterNodeDef", node, nodeDefV1);
		const nodeDef = new ComfyNodeDefImpl(nodeDefV1);
		node.nodeData = nodeDef;
		LiteGraph.registerNodeType(nodeId, node);
		node.category = nodeDef.category;
		node.title = nodeDef.display_name || nodeDef.name;
		if (nodeDef.dev_only) node.skip_list = !useSettingStore().get("Comfy.DevMode");
	}
	function addNodeContextMenuHandler(node) {
		function getCopyImageOption(img) {
			if (typeof window.ClipboardItem === "undefined") return [];
			return [{
				content: "Copy Image",
				callback: () => copyImageToClipboard(img)
			}];
		}
		node.prototype.getExtraMenuOptions = function(canvas, options) {
			if (getNodeMenuSource(canvas)) return [];
			if (this.imgs) {
				let img;
				if (this.imageIndex != null) img = this.imgs[this.imageIndex];
				else if (this.overIndex != null) img = this.imgs[this.overIndex];
				if (img) options.unshift({
					content: "Open Image",
					callback: () => {
						const url = getImageFileUrl(img);
						openFileInNewTab(url.toString());
					}
				}, ...getCopyImageOption(img), {
					content: "Save Image",
					callback: () => {
						const url = getImageFileUrl(img);
						const filename = new URLSearchParams(url.search).get("filename");
						downloadFile(url.toString(), filename ?? void 0, "canvas_menu");
					}
				});
			}
			options.push({
				content: "Bypass",
				callback: () => {
					toggleSelectedNodesMode(LGraphEventMode.BYPASS);
					canvas.setDirty(true, true);
				}
			});
			if (!clipspace.returnNode) {
				options.push({
					content: "Copy (Clipspace)",
					callback: () => {
						copyToClipspace(this);
					}
				});
				if (clipspace.current != null) options.push({
					content: "Paste (Clipspace)",
					callback: () => {
						pasteFromClipspace(this);
					}
				});
			}
			if (this instanceof SubgraphNode) options.unshift({
				content: "Edit Subgraph Widgets",
				callback: () => {
					usePropertiesPanelStore().openPanel("subgraph");
				}
			}, {
				content: "Unpack Subgraph",
				callback: () => {
					const { unpackSubgraph } = useSubgraphOperations();
					unpackSubgraph();
				}
			});
			const [x, y] = canvas.graph_mouse;
			const overWidget = this.getWidgetOnPos(x, y, true);
			if (overWidget) options.unshift(...getExtraOptionsForWidget(this, overWidget));
			return [];
		};
	}
	function updatePreviews(node, callback) {
		try {
			unsafeUpdatePreviews.call(node, callback);
		} catch (error) {
			console.error("Error drawing node background", error);
		}
	}
	function unsafeUpdatePreviews(callback) {
		if (this.flags.collapsed) return;
		const nodeOutputStore = useNodeOutputStore();
		const { showAnimatedPreview, removeAnimatedPreview } = useNodeAnimatedImage();
		const { showCanvasImagePreview, removeCanvasImagePreview } = useNodeCanvasImagePreview();
		const output = nodeOutputStore.getNodeOutputs(this);
		const preview = nodeOutputStore.getNodePreviews(this);
		const isNewOutput = output && this.images !== output.images;
		const isNewPreview = preview && this.preview !== preview;
		if (isNewPreview) this.preview = preview;
		if (isNewOutput) this.images = output.images;
		if (isNewOutput || isNewPreview) {
			this.animatedImages = isAnimatedOutput(output);
			if (isVideoOutput(output) || isVideoNode(this)) useNodeVideo(this, callback).showPreview();
			else useNodeImage(this, callback).showPreview();
		}
		if (!this.imgs?.length) return;
		if (this.animatedImages) {
			removeCanvasImagePreview(this);
			showAnimatedPreview(this);
		} else {
			removeAnimatedPreview(this);
			showCanvasImagePreview(this);
		}
	}
	function addDrawBackgroundHandler(node) {
		node.prototype.hideOutputImages = false;
		node.prototype.setSizeForImage = function() {
			console.warn("node.setSizeForImage is deprecated. Now it has no effect. Please remove the call to it.");
		};
		node.prototype.onDrawBackground = function() {
			updatePreviews(this);
			if (this instanceof SubgraphNode) {
				const parentGraph = this.graph;
				for (const interiorNode of getPseudoWidgetPreviewTargets(this)) updatePreviews(interiorNode, () => {
					parentGraph?.setDirtyCanvas(true);
				});
			}
		};
	}
	function addNodeKeyHandler(node) {
		const origNodeOnKeyDown = node.prototype.onKeyDown;
		node.prototype.onKeyDown = function(e) {
			if (origNodeOnKeyDown?.call(this, e) === false) return false;
			if (this.flags.collapsed || !this.imgs || this.imageIndex === null) return;
			let handled = false;
			if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
				const imageIndex = this.imageIndex;
				if (imageIndex === void 0) return;
				if (e.key === "ArrowLeft") this.imageIndex = imageIndex - 1;
				else this.imageIndex = imageIndex + 1;
				this.imageIndex %= this.imgs.length;
				if (this.imageIndex < 0) this.imageIndex = this.imgs.length + this.imageIndex;
				handled = true;
			} else if (e.key === "Escape") {
				this.imageIndex = null;
				handled = true;
			}
			if (handled) {
				e.preventDefault();
				e.stopImmediatePropagation();
				return false;
			}
		};
	}
	function addNodeOnGraph(nodeDef, options = {}, addOptions) {
		options.pos ??= getCanvasCenter();
		if (isBlueprintType(nodeDef.name)) {
			const canvas = canvasStore.getCanvas();
			const bp = useSubgraphStore().getBlueprint(nodeDef.name);
			const { nodes, subgraphs } = workflowToClipboardItems(bp);
			const results = insertItems(canvas, {
				nodes,
				subgraphs
			}, { position: options.pos });
			if (!results) throw new Error("Failed to add subgraph blueprint");
			const node = results.nodes.values().next().value;
			if (!node) throw new Error("Subgraph blueprint was added, but failed to resolve a subgraph Node");
			if (addOptions?.ghost) {
				node.flags.ghost = true;
				canvas.graph?.trigger("node:property:changed", {
					nodeId: node.id,
					property: "flags.ghost",
					oldValue: false,
					newValue: true
				});
				canvas.startGhostPlacement(node, addOptions.dragEvent);
			}
			return node;
		}
		const graph = useWorkflowStore().activeSubgraph ?? useApp().rootGraphOrUndefined;
		if (!graph) return null;
		const node = LiteGraph.createNode(nodeDef.name, nodeDef.display_name, options);
		if (!node) return null;
		graph.add(node, addOptions);
		return node;
	}
	function getCanvasCenter() {
		if (!useApp().isGraphReady) return [0, 0];
		const [x, y, w, h] = useApp().canvas.ds.visible_area;
		return [x + w / 2, y + h / 2];
	}
	function goToNode(nodeId) {
		const parsedNodeId = parseNodeId(nodeId);
		if (!parsedNodeId) return;
		const graphNode = useApp().canvas.graph?.getNodeById(parsedNodeId);
		if (!graphNode) return;
		useApp().canvas.animateToBounds(graphNode.boundingRect);
	}
	function ensureBounds(nodes) {
		for (const node of nodes) {
			if (!node.boundingRect.every((i) => i === 0)) continue;
			node.updateArea();
		}
	}
	/**
	* Resets the canvas view to the default
	*/
	function resetView() {
		const canvas = canvasStore.canvas;
		if (!canvas) return;
		canvas.ds.scale = 1;
		canvas.ds.offset = [0, 0];
		canvas.setDirty(true, true);
	}
	function fitView() {
		const canvas = canvasStore.getCanvas();
		const nodes = canvas.graph?.nodes;
		if (!nodes) return;
		ensureBounds(nodes);
		const bounds = createBounds(nodes);
		if (!bounds) return;
		canvas.ds.fitToBounds(bounds, { viewport: visibleCanvasViewport(canvas) });
		canvas.setDirty(true, true);
	}
	return {
		registerNodeDef,
		registerSubgraphNodeDef,
		addNodeOnGraph,
		addNodeInput,
		getCanvasCenter,
		getExtraOptionsForWidget,
		goToNode,
		resetView,
		fitView,
		updatePreviews
	};
};
provideLitegraphService(useLitegraphService);
export { useSubgraphOperations as A, pruneDisconnected as C, tryToggleWidgetPromotion as D, reorderSubgraphInputsByWidgetOrder as E, TemplateIncludeOnDistributionEnum as M, useSelectedLiteGraphItems as N, NODE_MENU_SECTIONS as O, promoteWidget as S, removePreviewExposure as T, getPromotableWidgets as _, pasteAudioNodes as a, isRecommendedWidget as b, pasteVideoNode as c, useNodeZIndex as d, useFavoritedWidgetsStore as f, findHostInputForPromotion as g, demoteWidget as h, pasteAudioNode as i, useSubgraphStore as j, getNodeMenuCallbackId as k, pasteVideoNodes as l, createPromotedHostWidgetIdLookup as m, useLitegraphService as n, pasteImageNode as o, autoExposeKnownPreviewNodes as p, copyImageToClipboard as r, pasteImageNodes as s, getExtraOptionsForWidget as t, createNode as u, hasUnpromotedWidgets as v, refreshPromotedWidgetRendering as w, isWidgetPromotedOnSubgraphNode as x, isPreviewPseudoWidget as y };
