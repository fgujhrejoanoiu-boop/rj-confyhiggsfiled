import "./rolldown-runtime-BRpiWFbD.js";
import { o as flattenWorkflowNodes, t as getComboWidgetInventory } from "./comboWidgetInventory-DdlVeZs0.js";
import { Bt as getParentExecutionIds, Ct as LGraphEventMode, S as isExecutionPathActive, p as getExecutionIdByNode, t as collectAllNodes } from "./graphTraversalUtil-DQ0GPUCP.js";
import { a as zDeclaredModelFile } from "./workflowSchema-B6huQDkk.js";
import { l as getAssetFilename } from "./metadata-BhFZHsYK.js";
import { dn as resolveActivePromotedWidgetConsumers, gn as promotedInputWidgets, ln as buildPromotedWidgetExecutionSources, pn as inputForWidget, sn as resolvePromotedWidgetSource } from "./litegraph-CwPlehmj.js";
import { t as useAssetsStore } from "./assetsStore-l_XrSCSE.js";
import { v as resolveComboValues } from "./litegraphUtil-DXmsMHBb.js";
// src/platform/workflow/core/utils/modelRequirements.ts
function getModelFileKey(model) {
	return JSON.stringify([model.name, model.directory]);
}
function declaredModels(models) {
	if (!Array.isArray(models)) return [];
	return models.flatMap((entry) => {
		const model = zDeclaredModelFile.safeParse(entry);
		return model.success ? [model.data] : [];
	});
}
/**
* The declared models a node actually has selected in its widgets.
*
* Returns `undefined` when there is nothing to match against - the node
* declares no models, or carries no widget values to select them with - and
* an empty array when it declares models but none of them are selected.
* Callers that only care whether a node contributes requirements can treat
* both as "nothing"; callers that distinguish "no metadata" from "metadata
* that matched nothing" have to check for `undefined`.
*/
function getSelectedModelsMetadata(node) {
	const models = declaredModels(node.properties?.models);
	if (!models.length || !node.widgets_values) return;
	const widgetValues = Array.isArray(node.widgets_values) ? node.widgets_values : Object.values(node.widgets_values);
	if (!widgetValues.length) return;
	const selectedNames = new Set(widgetValues.filter((value) => typeof value === "string" && value.trim().length > 0));
	return models.filter((model) => selectedNames.has(model.name));
}
function isInactiveWorkflowNodeMode(mode) {
	return mode === LGraphEventMode.NEVER || mode === LGraphEventMode.BYPASS;
}
function isNodeAndAncestorsActive(node, nodesById) {
	if (isInactiveWorkflowNodeMode(node.mode)) return false;
	return getParentExecutionIds(String(node.id)).every((ancestorId) => !isInactiveWorkflowNodeMode(nodesById.get(ancestorId)?.mode));
}
// src/platform/workflowErrors/missingModel/modelReplacements.ts
var MAX_REPLACEMENTS = 3;
var QUANTIZATION_TAG = new RegExp(String.raw`(?<![a-z0-9])(?:` + [
	String.raw`(?:nv|mx)?fp\d+(?:[_-]?e\d+m\d+(?:fn)?(?:uz)?)?`,
	String.raw`e\d+m\d+(?:fn)?(?:uz)?`,
	String.raw`bf16`,
	String.raw`f(?:16|32)`,
	String.raw`u?int\d+`,
	String.raw`\d+bit`,
	String.raw`nf4`,
	String.raw`w\d+a\d+`,
	String.raw`a\d+w\d+`,
	String.raw`[it]?q\d+(?:[_-](?:k|\d|xxs|xs|nl|s|m|l))*`,
	String.raw`gptq|awq|bnb|svdq|convrot`
].join("|") + String.raw`)(?:[_-]?(?:mixed|scaled|quant(?:ized)?))*(?![a-z0-9])`, "g");
function parseModelPath(path) {
	const parts = path.toLowerCase().replace(/\\/g, "/").split("/");
	const fileName = parts.pop() ?? "";
	const dot = fileName.lastIndexOf(".");
	const stem = dot > 0 ? fileName.slice(0, dot) : fileName;
	const extension = dot > 0 ? fileName.slice(dot) : "";
	const stemKey = stem.replace(QUANTIZATION_TAG, " ").split(/[^a-z0-9.]+/).map((part) => part.replace(/^\.+|\.+$/g, "")).filter(Boolean).join("_");
	return {
		fileName,
		folder: parts.join("/"),
		variantKey: stemKey && stemKey + extension
	};
}
function isSameFolderOrUnfoldered(a, b) {
	return !a.folder || !b.folder || a.folder === b.folder;
}
/**
* Available options likely meant by a missing model value: the same file in
* another folder first, then the same model at a different quantization.
*/
function findModelReplacements(missingName, options) {
	const missing = parseModelPath(missingName);
	const candidates = options.flatMap((option) => {
		if (typeof option !== "string" || option === missingName) return [];
		const path = parseModelPath(option);
		return isSameFolderOrUnfoldered(missing, path) ? [{
			option,
			path
		}] : [];
	});
	const sameFile = candidates.filter(({ path }) => path.fileName === missing.fileName);
	const sameModel = missing.variantKey ? candidates.filter(({ path }) => path.fileName !== missing.fileName && path.variantKey === missing.variantKey) : [];
	return [...new Set([...sameFile, ...sameModel].map(({ option }) => option))].slice(0, MAX_REPLACEMENTS);
}
// src/platform/workflowErrors/missingModel/missingModelScan.ts
var pendingVerifications = /* @__PURE__ */ new WeakMap();
function hasPendingVerification(candidate) {
	return pendingVerifications.has(candidate);
}
function copyCandidate(candidate, overrides = {}) {
	const copy = {
		...candidate,
		...overrides
	};
	const verify = pendingVerifications.get(candidate);
	if (verify) pendingVerifications.set(copy, verify);
	return copy;
}
function isComboWidget(widget) {
	return widget.type === "combo";
}
/**
* Fills url/hash/directory onto a candidate from the node's embedded
* `properties.models` metadata when the names match. The full pipeline
* does this via enrichWithEmbeddedMetadata + graphData.models, but the
* realtime single-node scan (paste, un-bypass) otherwise loses these
* fields — making the Missing Model row's download/copy-url buttons
* disappear after a bypass/un-bypass cycle.
*/
function enrichCandidateFromNodeProperties(candidate, embeddedModels) {
	if (!embeddedModels?.length) return candidate;
	const match = embeddedModels.find((m) => m.name === candidate.name && (!candidate.directory || candidate.directory === m.directory));
	if (!match) return candidate;
	return copyCandidate(candidate, {
		directory: candidate.directory ?? match.directory,
		url: candidate.url ?? match.url,
		hash: candidate.hash ?? match.hash,
		hashType: candidate.hashType ?? match.hash_type
	});
}
function isAssetWidget(widget) {
	return widget.type === "asset";
}
var MODEL_FILE_EXTENSIONS = /* @__PURE__ */ new Set([
	".safetensors",
	".ckpt",
	".pt",
	".pth",
	".bin",
	".sft",
	".onnx",
	".gguf"
]);
function isModelFileName(name) {
	const lower = name.toLowerCase();
	return Array.from(MODEL_FILE_EXTENSIONS).some((ext) => lower.endsWith(ext));
}
/**
* Scan COMBO and asset widgets on configured graph nodes for model-like values.
* Must be called after `graph.configure()` so widget name/value mappings are accurate.
*
* `isMissing` resolves immediately from static combo options and stays
* `undefined` for asset-supported nodes and loading remote combos.
*/
function scanAllModelCandidates(rootGraph, isAssetSupported, getDirectory, releaseModelOptions) {
	const allNodes = collectAllNodes(rootGraph);
	const candidates = [];
	for (const node of allNodes) {
		if (isInactiveWorkflowNodeMode(node.mode)) continue;
		candidates.push(...scanNodeModelCandidates(rootGraph, node, isAssetSupported, getDirectory, releaseModelOptions));
	}
	return candidates;
}
/** Scan a single node's widgets for missing model candidates (OSS immediate resolution). */
function scanNodeModelCandidates(rootGraph, node, isAssetSupported, getDirectory, releaseModelOptions) {
	const widgets = typeof node.isSubgraphNode === "function" && node.isSubgraphNode() ? promotedInputWidgets(node) : node.widgets ?? [];
	if (!widgets.length) return [];
	const executionId = getExecutionIdByNode(rootGraph, node);
	if (!executionId) return [];
	const candidates = [];
	for (const widget of widgets) {
		const target = getModelWidgetScanTarget(rootGraph, node, widget, executionId);
		if (!target) continue;
		let candidate = null;
		if (isAssetScanTarget(target)) candidate = scanAssetWidget(target, getDirectory, releaseModelOptions);
		else if (isComboScanTarget(target)) candidate = scanComboWidget(target, isAssetSupported, getDirectory, releaseModelOptions);
		if (!candidate) continue;
		if (target.promotedSources) candidate.promotedSources = target.promotedSources;
		candidates.push(enrichCandidateFromNodeProperties(candidate, target.embeddedModels));
	}
	return candidates;
}
function getModelWidgetScanTarget(rootGraph, node, widget, executionId) {
	const input = getInputForWidget(node, widget);
	if (input && node.isInputConnected(node.inputs.indexOf(input))) return null;
	if (!(typeof node.isSubgraphNode === "function" && node.isSubgraphNode())) return {
		executionId,
		nodeType: node.type,
		candidateWidgetName: widget.name,
		definitionWidgetName: widget.name,
		valueWidget: widget,
		definitionWidget: widget,
		embeddedModels: getEmbeddedModels(node)
	};
	if (!input) return null;
	const source = resolvePromotedWidgetSource(rootGraph, node, widget);
	const sourceExecutionId = source?.sourceExecutionId;
	if (!sourceExecutionId) return null;
	const consumers = resolveActivePromotedWidgetConsumers(node, widget.name);
	const promotedSources = buildPromotedWidgetExecutionSources(executionId, consumers);
	if (!promotedSources.some((source) => isExecutionPathActive(rootGraph, source.executionId))) return null;
	return {
		executionId,
		nodeType: source.sourceNode.type,
		candidateWidgetName: widget.name,
		definitionWidgetName: source.sourceWidgetName,
		sourceExecutionId,
		promotedSources,
		valueWidget: widget,
		definitionWidget: source.sourceWidget,
		embeddedModels: getEmbeddedModels(source.sourceNode)
	};
}
function getInputForWidget(node, widget) {
	if (typeof node.getSlotFromWidget !== "function") return void 0;
	return inputForWidget(node, widget);
}
function getEmbeddedModels(node) {
	return node.properties?.models;
}
function isAssetScanTarget(target) {
	return isAssetWidget(target.definitionWidget);
}
function isComboScanTarget(target) {
	return isComboWidget(target.definitionWidget);
}
/**
* Verification then takes a model the deployment's Release lists for this
* loader as present, whatever Cloud's model library holds. A model the
* Release does not list, and every model on Comfy Cloud, falls through to
* the library check.
*/
function deferToReleaseOptions(candidate, target, releaseModelOptions) {
	if (!releaseModelOptions) return;
	pendingVerifications.set(candidate, async (signal) => {
		return { isMissing: (await releaseModelOptions(target.nodeType, target.definitionWidgetName, signal))?.includes(candidate.name) ? false : void 0 };
	});
}
function scanAssetWidget(target, getDirectory, releaseModelOptions) {
	const value = target.valueWidget.value;
	if (typeof value !== "string" || !value.trim()) return null;
	if (!isModelFileName(value)) return null;
	const candidate = {
		nodeId: target.executionId,
		...target.sourceExecutionId && { sourceExecutionId: target.sourceExecutionId },
		nodeType: target.nodeType,
		widgetName: target.candidateWidgetName,
		isAssetSupported: true,
		name: value,
		directory: getDirectory?.(target.nodeType),
		isMissing: void 0
	};
	deferToReleaseOptions(candidate, target, releaseModelOptions);
	return candidate;
}
function scanComboWidget(target, isAssetSupported, getDirectory, releaseModelOptions) {
	const value = target.valueWidget.value;
	if (typeof value !== "string" || !value.trim()) return null;
	if (!isModelFileName(value)) return null;
	const nodeIsAssetSupported = isAssetSupported(target.nodeType, target.definitionWidgetName);
	const candidate = {
		nodeId: target.executionId,
		...target.sourceExecutionId && { sourceExecutionId: target.sourceExecutionId },
		nodeType: target.nodeType,
		widgetName: target.candidateWidgetName,
		isAssetSupported: nodeIsAssetSupported,
		name: value,
		directory: getDirectory?.(target.nodeType),
		isMissing: void 0
	};
	if (nodeIsAssetSupported) {
		deferToReleaseOptions(candidate, target, releaseModelOptions);
		return candidate;
	}
	const verifyAgainstOptions = () => {
		const options = resolveComboValues(target.definitionWidget);
		if (options.includes(value)) return { isMissing: false };
		const replacements = findModelReplacements(value, options);
		return replacements.length ? {
			isMissing: true,
			replacements
		} : { isMissing: true };
	};
	const inventory = getComboWidgetInventory(target.definitionWidget);
	if (inventory && inventory.getStatus() !== "ready") {
		pendingVerifications.set(candidate, async (signal) => {
			await untilSettledOrAborted(inventory.waitForSettled(signal), signal);
			if (signal?.aborted || inventory.getStatus() !== "ready") return { isMissing: void 0 };
			if (target.valueWidget.value !== value) return { isMissing: void 0 };
			return verifyAgainstOptions();
		});
		return candidate;
	}
	return Object.assign(candidate, verifyAgainstOptions());
}
async function untilSettledOrAborted(settled, signal) {
	if (!signal) return settled;
	if (signal.aborted) return;
	let onAbort = () => {};
	const aborted = new Promise((resolve) => {
		onAbort = resolve;
		signal.addEventListener("abort", onAbort, { once: true });
	});
	try {
		await Promise.race([settled, aborted]);
	} finally {
		signal.removeEventListener("abort", onAbort);
	}
}
function enrichWithEmbeddedMetadata(candidates, graphData) {
	const embeddedModels = collectEmbeddedModels(flattenWorkflowNodes(graphData), graphData);
	const enriched = candidates.map((c) => copyCandidate(c));
	const candidatesByKey = /* @__PURE__ */ new Map();
	for (const c of enriched) {
		const dirKey = `${c.name}::${c.directory ?? ""}`;
		const dirList = candidatesByKey.get(dirKey);
		if (dirList) dirList.push(c);
		else candidatesByKey.set(dirKey, [c]);
		const nameKey = c.name;
		const nameList = candidatesByKey.get(nameKey);
		if (nameList) nameList.push(c);
		else candidatesByKey.set(nameKey, [c]);
	}
	const deduped = [];
	const enrichedKeys = /* @__PURE__ */ new Set();
	for (const model of embeddedModels) {
		const dedupeKey = `${model.name}::${model.directory}`;
		if (enrichedKeys.has(dedupeKey)) continue;
		enrichedKeys.add(dedupeKey);
		deduped.push(model);
	}
	for (const model of deduped) {
		const dirKey = `${model.name}::${model.directory}`;
		const exact = candidatesByKey.get(dirKey);
		const fallback = candidatesByKey.get(model.name);
		const existing = exact?.length ? exact : fallback;
		if (!existing) continue;
		for (const c of existing) {
			if (c.directory && c.directory !== model.directory) continue;
			c.directory ??= model.directory;
			c.url ??= model.url;
			c.hash ??= model.hash;
			c.hashType ??= model.hash_type;
		}
	}
	return enriched;
}
function collectEmbeddedModels(allNodes, graphData) {
	const result = [];
	const nodesById = new Map(allNodes.map((node) => [String(node.id), node]));
	for (const node of allNodes) {
		if (!isNodeAndAncestorsActive(node, nodesById)) continue;
		const selected = getSelectedModelsMetadata(node);
		if (!selected?.length) continue;
		result.push(...selected);
	}
	if (graphData.models?.length) result.push(...graphData.models);
	return result;
}
var ASSET_LOAD_ATTEMPTS = 2;
async function loadAssetsOrFailure(store, nodeType) {
	try {
		await store.updateModelsForNodeType(nodeType);
		return store.getError(nodeType);
	} catch (err) {
		return err ?? /* @__PURE__ */ new Error("asset load failed");
	}
}
async function verifyAssetSupportedCandidates(candidates, signal) {
	if (signal?.aborted) return;
	await Promise.all(candidates.map(async (candidate) => {
		const verify = pendingVerifications.get(candidate);
		if (!verify) return;
		pendingVerifications.delete(candidate);
		const verification = await verify(signal);
		if (!signal?.aborted) Object.assign(candidate, verification);
	}));
	if (signal?.aborted) return;
	const pendingCandidates = candidates.filter((c) => c.isAssetSupported && c.isMissing === void 0);
	if (pendingCandidates.length === 0) return;
	const pendingNodeTypes = new Set(pendingCandidates.map((candidate) => candidate.nodeType));
	const store = useAssetsStore();
	const failedNodeTypes = /* @__PURE__ */ new Set();
	await Promise.allSettled([...pendingNodeTypes].map(async (nodeType) => {
		for (let attempt = 1; !signal?.aborted; attempt++) {
			const failure = await loadAssetsOrFailure(store, nodeType);
			if (failure === void 0) return;
			if (attempt < ASSET_LOAD_ATTEMPTS && !signal?.aborted) continue;
			failedNodeTypes.add(nodeType);
			console.warn(`[Missing Model Pipeline] Failed to load assets for ${nodeType}:`, failure);
			return;
		}
	}));
	if (signal?.aborted) return;
	for (const c of candidates) {
		if (!c.isAssetSupported || c.isMissing !== void 0) continue;
		if (failedNodeTypes.has(c.nodeType)) continue;
		c.isMissing = !isAssetInstalled(c, store.getAssets(c.nodeType));
	}
}
function normalizePath(path) {
	return path.replace(/\\/g, "/");
}
function isAssetInstalled(candidate, assets) {
	if (candidate.hash && candidate.hashType) {
		const candidateHash = `${candidate.hashType}:${candidate.hash}`;
		if (assets.some((a) => a.hash === candidateHash)) return true;
	}
	const normalizedName = normalizePath(candidate.name);
	return assets.some((a) => {
		const f = normalizePath(getAssetFilename(a));
		return f === normalizedName || f.endsWith("/" + normalizedName);
	});
}
export { scanNodeModelCandidates as a, getSelectedModelsMetadata as c, scanAllModelCandidates as i, isNodeAndAncestorsActive as l, hasPendingVerification as n, verifyAssetSupportedCandidates as o, isModelFileName as r, getModelFileKey as s, enrichWithEmbeddedMetadata as t };
