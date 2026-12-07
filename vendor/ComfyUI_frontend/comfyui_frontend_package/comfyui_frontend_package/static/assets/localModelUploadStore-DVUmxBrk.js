import "./rolldown-runtime-BRpiWFbD.js";
import { $ as createTimeoutSignal, Q as combineAbortSignals, Z as awaitWithAbort, et as throwIfAborted, n as api } from "./api-DTnuz4nY.js";
import { _t as ExecutableNodeDTO, en as isComboWidget } from "./litegraph-CwPlehmj.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { t as debounce } from "./debounce-DL1bmSwE.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { Bt as shallowRef, Ft as reactive, Lt as ref, P as computed, Pt as onScopeDispose, St as watch, d as defineStore, tt as nextTick } from "./vendor-vue-core-xxWoVcO6.js";
import { ur as useEventListener } from "./vendor-reka-ui-CdjMsLQH.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { A as uuid, O as unknown, S as object, T as string, a as _enum, h as int, l as array, u as boolean, w as record, x as number } from "./vendor-zod-D92eNrQO.js";
import { At as zGetFeaturesResponse$1, Nt as zGetTaskResponse, at as zCheckCloudCompatibilityResponse } from "./requestTimeout-GIQqyddr.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { t as safeLocalStorage } from "./safeStorage-BBAnGJwN.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { Ct as LGraphEventMode } from "./graphTraversalUtil-DQ0GPUCP.js";
import { i as bindLocalOpenOnCloudGrant, o as getBuildTimeComfyCloudBaseUrl, r as UPLOAD_ROLLOUT_REFRESH_MS, t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { s as desktopHostUser } from "./desktopHostSession-CnllDGOS.js";
import "./deploymentPickStore-B7S3usnZ.js";
import { i as useAuthStore } from "./authStore-DmAXxuET.js";
import { t as useCurrentUser } from "./useCurrentUser-DZl2tIO8.js";
import { M as assetService, N as useModelToNodeStore, P as matchesWidgetName } from "./assetsStore-l_XrSCSE.js";
import { r as isModelFileName } from "./missingModelScan-Go0nj2oh.js";
import { p as trustedCloudHandoffOrigin } from "./desktopWorkflowHandoff-CTLEEQb8.js";
import { i as modelFileUploadApi, r as isSupportedModelFileName, t as ModelUploadRolloutDisabled } from "./modelFileUploadApi-DQCGBSyd.js";
// src/platform/openOnCloud/cloudCheckConsent.ts
var ASK_BEFORE_CLOUD_CHECK = "Comfy.Cloud.AskBeforeCompatibilityCheck";
var CLOUD_CHECK_CONSENT_SAVE_TIMEOUT_MS = 1e4;
var PENDING_ASK_AGAIN_KEY = "Comfy.Cloud.AskBeforeCompatibilityCheck.PendingRestore";
var LATEST_CHOICE_KEY = "Comfy.Cloud.AskBeforeCompatibilityCheck.LatestChoice";
var pendingSave = Promise.resolve();
var unsettledLateWrites = 0;
var choicesInThisTab = /* @__PURE__ */ new Map();
function currentProfile() {
	return api.user;
}
function keyForCurrentProfile(key) {
	const profile = currentProfile();
	return profile ? `${key}.${profile}` : key;
}
function choiceInThisTab() {
	return choicesInThisTab.get(currentProfile());
}
function parseLatestChoice(raw) {
	if (!raw) return void 0;
	try {
		const parsed = JSON.parse(raw);
		if (typeof parsed === "object" && parsed !== null && "askBeforeCheck" in parsed && "revision" in parsed && typeof parsed.askBeforeCheck === "boolean" && typeof parsed.revision === "number") return {
			askBeforeCheck: parsed.askBeforeCheck,
			revision: parsed.revision
		};
	} catch {
		return;
	}
}
function readLatestChoice() {
	const shared = parseLatestChoice(safeLocalStorage.getItem(keyForCurrentProfile(LATEST_CHOICE_KEY)));
	const inThisTab = choiceInThisTab();
	if (!shared) return inThisTab;
	if (!inThisTab || shared.revision >= inThisTab.revision) return shared;
	return inThisTab;
}
function recordNewChoice(askBeforeCheck) {
	const previousRevision = readLatestChoice()?.revision ?? 0;
	const choice = {
		askBeforeCheck,
		revision: Math.max(Date.now(), previousRevision + 1)
	};
	choicesInThisTab.set(currentProfile(), choice);
	safeLocalStorage.setItem(keyForCurrentProfile(LATEST_CHOICE_KEY), JSON.stringify(choice));
	return choice;
}
function hasPendingAskAgain() {
	const forProfile = safeLocalStorage.getItem(keyForCurrentProfile(PENDING_ASK_AGAIN_KEY));
	if (forProfile !== null) return forProfile === "true";
	return safeLocalStorage.getItem(PENDING_ASK_AGAIN_KEY) === "true";
}
function setPendingAskAgain(pending) {
	const key = keyForCurrentProfile(PENDING_ASK_AGAIN_KEY);
	if (pending) safeLocalStorage.setItem(key, "true");
	else if (currentProfile()) safeLocalStorage.setItem(key, "false");
	else safeLocalStorage.removeItem(key);
}
function skipsCloudCheckQuestion() {
	if (hasPendingAskAgain()) {
		saveAskBeforeCloudCheck(true);
		return false;
	}
	const savedAsk = useSettingStore().get(ASK_BEFORE_CLOUD_CHECK);
	const latestAsk = readLatestChoice()?.askBeforeCheck ?? false;
	return savedAsk === false && !latestAsk;
}
function isLatestChoice(askBeforeCheck, revision) {
	const latest = readLatestChoice();
	return latest?.revision === revision && latest.askBeforeCheck === askBeforeCheck;
}
function isCurrentChoice(askBeforeCheck) {
	const latest = readLatestChoice();
	if (latest) return latest.askBeforeCheck === askBeforeCheck;
	return useSettingStore().get(ASK_BEFORE_CLOUD_CHECK) === askBeforeCheck;
}
var TIMED_OUT = Symbol("timed out");
function queueSave(askBeforeCheck, revision, appliedLocally) {
	setPendingAskAgain(askBeforeCheck);
	pendingSave = pendingSave.then(() => persistAskBeforeCloudCheck(askBeforeCheck, revision, appliedLocally));
	return pendingSave;
}
function resendLatestChoice() {
	const latest = readLatestChoice();
	if (!latest) return;
	const appliedLocally = useSettingStore().applySettingLocally(ASK_BEFORE_CLOUD_CHECK, latest.askBeforeCheck);
	queueSave(latest.askBeforeCheck, latest.revision, appliedLocally);
}
async function storeAskBeforeCloudCheck(askBeforeCheck, revision) {
	const request = api.storeSetting(ASK_BEFORE_CLOUD_CHECK, askBeforeCheck);
	let timer;
	const result = await Promise.race([request, new Promise((resolve) => {
		timer = setTimeout(() => resolve(TIMED_OUT), CLOUD_CHECK_CONSENT_SAVE_TIMEOUT_MS);
	})]).finally(() => clearTimeout(timer));
	if (result === TIMED_OUT) {
		unsettledLateWrites += 1;
		const settleLateWrite = (landed) => {
			unsettledLateWrites -= 1;
			if (!isLatestChoice(askBeforeCheck, revision)) {
				resendLatestChoice();
				return;
			}
			if (landed && askBeforeCheck && unsettledLateWrites === 0) setPendingAskAgain(false);
		};
		request.then((response) => settleLateWrite(response.ok), () => settleLateWrite(false));
		return /* @__PURE__ */ new Error(`Timed out storing ${ASK_BEFORE_CLOUD_CHECK} after ${CLOUD_CHECK_CONSENT_SAVE_TIMEOUT_MS} ms`);
	}
	if (result.ok) return void 0;
	return /* @__PURE__ */ new Error(`Failed to store ${ASK_BEFORE_CLOUD_CHECK}: ${result.status} ${result.statusText || "Request failed"}`);
}
function reportSaveFailure(cause, askBeforeCheck) {
	reportError(cause, {
		surface: "platform",
		errorType: "error_saving_cloud_check_consent",
		level: "warning"
	});
	if (!isCurrentChoice(askBeforeCheck)) return;
	useToast().error(t("openOnCloud.runDialog.consentNotSaved"), { description: askBeforeCheck ? t("openOnCloud.runDialog.askAgainNotSaved") : t("openOnCloud.runDialog.dontAskAgainNotSaved") });
}
function settleSavedChoice(askBeforeCheck, revision) {
	if (!isLatestChoice(askBeforeCheck, revision)) {
		if (readLatestChoice()?.revision !== choiceInThisTab()?.revision) resendLatestChoice();
		return;
	}
	if (askBeforeCheck && unsettledLateWrites === 0) setPendingAskAgain(false);
}
async function persistAskBeforeCloudCheck(askBeforeCheck, revision, appliedLocally) {
	try {
		await appliedLocally;
		if (!isLatestChoice(askBeforeCheck, revision)) return;
		const failure = await storeAskBeforeCloudCheck(askBeforeCheck, revision);
		if (failure) {
			reportSaveFailure(failure, askBeforeCheck);
			return;
		}
		settleSavedChoice(askBeforeCheck, revision);
	} catch (cause) {
		reportSaveFailure(cause, askBeforeCheck);
	}
}
function saveAskBeforeCloudCheck(askBeforeCheck) {
	setPendingAskAgain(askBeforeCheck);
	const appliedLocally = useSettingStore().applySettingLocally(ASK_BEFORE_CLOUD_CHECK, askBeforeCheck);
	const { revision } = recordNewChoice(askBeforeCheck);
	return queueSave(askBeforeCheck, revision, appliedLocally);
}
// src/stores/modelStore.ts
/** (Internal helper) finds a value in a metadata object from any of a list of keys. */
function _findInMetadata(metadata, ...keys) {
	for (const key of keys) {
		if (key in metadata) return metadata[key] || null;
		for (const k in metadata) if (k.endsWith(key)) return metadata[k] || null;
	}
	return null;
}
/** Defines and holds metadata for a model */
var ComfyModelDef = class {
	/** Path to the model */
	path_index;
	/** Proper filename of the model */
	file_name;
	/** Normalized filename of the model, with all backslashes replaced with forward slashes */
	normalized_file_name;
	/** Directory containing the model, eg 'checkpoints' */
	directory;
	/** Simplified copy of name, used as a default title. Excludes the directory and the '.safetensors' file extension */
	simplified_file_name;
	/** Key for the model, used to uniquely identify the model. */
	key;
	/** Title / display name of the model, sometimes same as the name but not always */
	title;
	/** Metadata: architecture ID for the model, such as 'stable-diffusion-xl-v1-base' */
	architecture_id = "";
	/** Metadata: author of the model */
	author = "";
	/** Metadata: resolution of the model, eg '1024x1024' */
	resolution = "";
	/** Metadata: description of the model */
	description = "";
	/** Metadata: usage hint for the model */
	usage_hint = "";
	/** Metadata: trigger phrase for the model */
	trigger_phrase = "";
	/** Metadata: tags list for the model */
	tags = [];
	/** Metadata: image for the model */
	image = "";
	/** Whether the model metadata has been loaded from the server, used for `load()` */
	has_loaded_metadata = false;
	/** If true, a metadata load request has been triggered, but may or may not yet have finished loading */
	is_load_requested = false;
	/** A string full of auto-computed lowercase-only searchable text for this model */
	searchable = "";
	constructor(name, directory, pathIndex) {
		this.path_index = pathIndex;
		this.file_name = name;
		this.normalized_file_name = name.replaceAll("\\", "/");
		this.simplified_file_name = this.normalized_file_name.split("/").pop() ?? "";
		if (this.simplified_file_name.endsWith(".safetensors")) this.simplified_file_name = this.simplified_file_name.slice(0, -12);
		this.title = this.simplified_file_name;
		this.directory = directory;
		this.key = `${directory}/${this.normalized_file_name}`;
		this.updateSearchable();
	}
	updateSearchable() {
		this.searchable = [
			this.file_name,
			this.title,
			this.author,
			this.description,
			this.trigger_phrase,
			this.tags.join(", ")
		].join("\n").toLowerCase();
	}
	/** Loads the model metadata from the server, filling in this object if data is available */
	async load() {
		if (this.has_loaded_metadata || this.is_load_requested) return;
		this.is_load_requested = true;
		try {
			const metadata = await api.viewMetadata(this.directory, this.file_name);
			if (!metadata) return;
			this.title = _findInMetadata(metadata, "modelspec.title", "title", "display_name", "name") || this.title;
			this.architecture_id = _findInMetadata(metadata, "modelspec.architecture", "architecture") || "";
			this.author = _findInMetadata(metadata, "modelspec.author", "author") || "";
			this.description = _findInMetadata(metadata, "modelspec.description", "description") || "";
			this.resolution = _findInMetadata(metadata, "modelspec.resolution", "resolution") || "";
			this.usage_hint = _findInMetadata(metadata, "modelspec.usage_hint", "usage_hint") || "";
			this.trigger_phrase = _findInMetadata(metadata, "modelspec.trigger_phrase", "trigger_phrase") || "";
			this.image = _findInMetadata(metadata, "modelspec.thumbnail", "thumbnail", "image", "icon") || "";
			const tagsCommaSeparated = _findInMetadata(metadata, "modelspec.tags", "tags") || "";
			this.tags = tagsCommaSeparated.split(",").map((tag) => tag.trim());
			this.has_loaded_metadata = true;
			this.updateSearchable();
		} catch (error) {
			console.error("Error loading model metadata", this.file_name, this, error);
		}
	}
};
var ResourceState = /* @__PURE__ */ function(ResourceState) {
	ResourceState[ResourceState["Uninitialized"] = 0] = "Uninitialized";
	ResourceState[ResourceState["Loading"] = 1] = "Loading";
	ResourceState[ResourceState["Loaded"] = 2] = "Loaded";
	return ResourceState;
}({});
/**
* Resolves the preview image for a model: embedded metadata thumbnail when
* loaded, otherwise the server-rendered `.webp` preview. The preview endpoint
* reads a rendered thumbnail off local disk, which is unavailable on Cloud
* (model bytes live in object storage), so Cloud resolves to no preview.
*/
function getModelPreviewUrl(model) {
	if (model.image) return model.image;
	const extension = model.file_name.split(".").pop();
	const filename = model.file_name.replace(`.${extension}`, ".webp");
	const encodedFilename = encodeURIComponent(filename).replace(/%2F/g, "/");
	return `/api/experiment/models/preview/${encodeURIComponent(model.directory)}/${model.path_index}/${encodedFilename}`;
}
/**
* FE-owned copy of core's default `supported_pt_extensions`, applied to
* match-all folders (empty registered allowlist) so they don't surface
* README/config noise. Accepted to go stale across core version bumps; the
* whole surface is expected to be short-lived.
*/
var DEFAULT_MODEL_EXTENSIONS = [
	".ckpt",
	".pt",
	".pt2",
	".bin",
	".pth",
	".safetensors",
	".pkl",
	".sft"
];
/**
* Real (`.`-prefixed) entries of a registered allowlist. Non-prefixed
* entries (`'folder'`, `''`) are backend sentinels, not extensions — a list
* containing only sentinels means match-all, the same as an empty list.
*/
function realExtensions(extensions) {
	return extensions.filter((ext) => ext.startsWith("."));
}
/**
* Resolves a folder's display allowlist from its raw registered `extensions`
* (`/experiment/models`): a list with real extensions is used verbatim; a
* match-all list (empty, sentinel-only, or absent on older backends) takes
* the FE default list, reproducing the legacy sidebar's global-set behavior
* so nothing that used to be hidden starts showing.
*/
function effectiveModelExtensions(extensions) {
	if (extensions && realExtensions(extensions).length > 0) return extensions;
	return DEFAULT_MODEL_EXTENSIONS;
}
/**
* Whether a model file belongs in a folder given its display allowlist. A
* list with no real extensions leaves the folder unfiltered.
*/
function matchesModelExtension(fileName, extensions) {
	const real = realExtensions(extensions);
	if (real.length === 0) return true;
	const lower = fileName.toLowerCase();
	return real.some((ext) => lower.endsWith(ext.toLowerCase()));
}
var ModelFolder = class {
	directory;
	getModelsFunc;
	extensions;
	/** Models in this folder */
	models = {};
	state = 0;
	constructor(directory, getModelsFunc, extensions = []) {
		this.directory = directory;
		this.getModelsFunc = getModelsFunc;
		this.extensions = extensions;
	}
	get key() {
		return this.directory + "/";
	}
	/**
	* Loads the models in this folder from the server
	*/
	async load() {
		if (this.state !== 0) return this;
		this.state = 1;
		try {
			const models = await this.getModelsFunc(this.directory);
			for (const model of models) {
				if (!matchesModelExtension(model.name, this.extensions)) continue;
				this.models[`${model.pathIndex}/${model.name}`] = new ComfyModelDef(model.name, this.directory, model.pathIndex);
			}
			this.state = 2;
			return this;
		} catch (error) {
			this.state = 0;
			throw error;
		}
	}
};
/** Model store handler, wraps individual per-folder model stores */
var useModelStore = defineStore("models", () => {
	const { flags } = useFeatureFlags();
	const useAssetModels = computed(() => flags.assetsEnabled && true);
	const modelFolderNames = ref([]);
	const modelFolderByName = ref({});
	const modelFolders = computed(() => modelFolderNames.value.map((folderName) => modelFolderByName.value[folderName]));
	const models = computed(() => modelFolders.value.flatMap((folder) => Object.values(folder.models)));
	/**
	* Folders worth showing in the sidebar. Asset mode hides folders that
	* loaded empty — the registry lists every registered folder type, most of
	* which have no models on a given install; they reappear live when a scan
	* discovers a first model. The legacy path keeps its historical
	* all-registered-folders view.
	*/
	const visibleModelFolders = computed(() => useAssetModels.value ? modelFolders.value.filter((folder) => folder.state !== 2 || Object.keys(folder.models).length > 0) : modelFolders.value);
	function createGetModelsFunc() {
		return useAssetModels.value ? (folder) => assetService.getAssetModels(folder) : (folder) => api.getModels(folder);
	}
	const modelSource = computed(() => !useAssetModels.value ? "legacy-api" : flags.supportsModelTypeTags ? "asset-model-type-tags" : "asset-legacy-tags");
	let committedSource = modelSource.value;
	let modelFoldersRequestId = 0;
	/**
	* Whether anything has consumed this store's model data (sidebar loads,
	* folder refreshes). The boot-registered scan subscription uses this to
	* skip background reloads nothing is displaying.
	*/
	let modelDataConsumed = false;
	/**
	* Fetches the folder structure and builds a fresh, uncommitted folder map.
	*
	* The folder list (and its registration order) always comes from
	* `/experiment/models`, the source of truth for which model folders exist;
	* only the per-folder contents differ between the asset API and legacy paths.
	* Concurrent loads (manual refresh racing the scan-complete reload) commit
	* only the newest request, so returns null when superseded — a slow stale
	* response cannot overwrite a fresher folder structure.
	*/
	async function prepareModelFolders() {
		const requestId = ++modelFoldersRequestId;
		const resData = await api.getModelFolders();
		if (requestId !== modelFoldersRequestId) return null;
		const getModelsFunc = createGetModelsFunc();
		const folders = reactive({});
		for (const folder of resData) folders[folder.name] = new ModelFolder(folder.name, getModelsFunc, useAssetModels.value ? effectiveModelExtensions(folder.extensions) : []);
		return {
			requestId,
			source: modelSource.value,
			names: resData.map((folder) => folder.name),
			folders
		};
	}
	function commitModelFolders({ names, folders, source }) {
		modelFolderNames.value = names;
		modelFolderByName.value = folders;
		committedSource = source;
	}
	/** Loads the model folder structure from the server; false when superseded. */
	async function loadModelFolders() {
		const prepared = await prepareModelFolders();
		if (!prepared) return false;
		while (prepared.requestId === modelFoldersRequestId) {
			const pendingFolders = modelFolders.value.filter((folder) => folder.state !== 0 && folder.directory in prepared.folders).map((folder) => prepared.folders[folder.directory]).filter((folder) => folder.state === 0);
			if (pendingFolders.length === 0) {
				commitModelFolders(prepared);
				return true;
			}
			if (prepared.source !== committedSource) commitModelFolders(prepared);
			await Promise.all(pendingFolders.map((folder) => folder.load()));
		}
		return false;
	}
	async function getLoadedModelFolder(folderName) {
		modelDataConsumed = true;
		const folder = Object.hasOwn(modelFolderByName.value, folderName) ? modelFolderByName.value[folderName] : void 0;
		return folder ? await folder.load() : null;
	}
	/**
	* Loads all model folders' contents from the server. Loads the folder
	* structure first when it has not arrived yet — eager loading can run
	* before app boot's own loadModelFolders call resolves, and iterating an
	* empty folder list would silently load nothing.
	*/
	async function loadModels() {
		modelDataConsumed = true;
		for (let attempt = 0; attempt < 3; attempt++) {
			if (modelFolderNames.value.length > 0) break;
			if (await loadModelFolders()) break;
		}
		return Promise.all(modelFolders.value.map((folder) => folder.load()));
	}
	/**
	* Discards the cache for a single folder and re-loads its contents.
	* Use when on-disk contents of that folder have changed (e.g. after upload).
	* Falls back to refreshing the whole library when the folder is unknown so
	* a newly-introduced folder type is picked up without dropping other
	* folders' loaded contents.
	*/
	const folderRefreshIds = /* @__PURE__ */ new Map();
	async function refreshModelFolder(folderName) {
		modelDataConsumed = true;
		assetService.invalidateModelBuckets();
		if (!(folderName in modelFolderByName.value)) {
			await refresh();
			return;
		}
		const requestId = modelFoldersRequestId;
		const refreshId = (folderRefreshIds.get(folderName) ?? 0) + 1;
		folderRefreshIds.set(folderName, refreshId);
		const priorFolder = modelFolderByName.value[folderName];
		const folder = new ModelFolder(folderName, createGetModelsFunc(), priorFolder.extensions);
		await folder.load();
		if (requestId !== modelFoldersRequestId) return;
		if (folderRefreshIds.get(folderName) !== refreshId) return;
		if (modelFolderByName.value[folderName] !== priorFolder) return;
		modelFolderByName.value[folderName] = folder;
	}
	async function reloadModels() {
		assetService.invalidateModelBuckets();
		return loadModelFolders();
	}
	/**
	* Asks the backend to rescan the model roots so files added on disk since
	* startup become assets. Skipped on Cloud (models are ingested via uploads,
	* not scanned from disk) and on the legacy listing path (which reads the
	* filesystem live on every request).
	*/
	async function requestModelScan() {
		if (!flags.assetsEnabled) return;
		try {
			await assetService.seedModelAssets();
		} catch (error) {
			console.warn("Unable to start model asset scan", error);
		}
	}
	/**
	* Manual refresh ("r" key, sidebar refresh button): kicks off a backend
	* rescan and immediately re-loads the currently known server state; the
	* scan completion subscription below re-loads again with whatever the
	* scan discovered. The scan is deliberately not awaited so it runs
	* concurrently with the reload. False means a newer concurrent load
	* superseded this one, not a failure.
	*/
	async function refresh() {
		modelDataConsumed = true;
		requestModelScan();
		return await reloadModels();
	}
	const scheduleModelReload = debounce(async () => {
		try {
			await reloadModels();
		} catch (error) {
			console.error("Failed to reload the model library", error);
		}
	}, 500);
	const unsubscribeModelsScanned = assetService.onModelsScanned(() => {
		assetService.invalidateModelBuckets();
		if (!modelDataConsumed) return;
		scheduleModelReload();
	});
	onScopeDispose(() => {
		scheduleModelReload.cancel();
		unsubscribeModelsScanned();
	});
	/**
	* The deployment listing and feature handshake can arrive after a folder
	* captured its source, so reload when the source changes.
	*/
	watch(modelSource, () => scheduleModelReload());
	return {
		models,
		modelFolders,
		visibleModelFolders,
		loadModelFolders,
		loadModels,
		getLoadedModelFolder,
		refreshModelFolder,
		refresh
	};
});
// src/platform/openOnCloud/cloudCompatibilityApi.ts
var LINKED = Symbol("linked");
var PICKER_WIDGET_TYPES = /* @__PURE__ */ new Set(["combo", "asset"]);
function isSkippedByExecution(mode) {
	return mode === LGraphEventMode.NEVER || mode === LGraphEventMode.BYPASS;
}
function executableNodes(graph) {
	const byId = /* @__PURE__ */ new Map();
	for (const node of graph.nodes) {
		const dto = new ExecutableNodeDTO(node, [], byId);
		byId.set(dto.id, dto);
		if (isSkippedByExecution(node.mode)) continue;
		for (const inner of dto.getInnerNodes()) byId.set(inner.id, inner);
	}
	return [...byId.values()].filter((node) => !node.isVirtualNode && !isSkippedByExecution(node.mode));
}
function nodeType(node) {
	return (node instanceof ExecutableNodeDTO ? node.node : null)?.last_serialization?.type ?? node.comfyClass ?? node.type;
}
function nodeInputs(node) {
	const widgets = (node.widgets ?? []).filter((widget) => widget.name && widget.options.serialize !== false);
	const inputs = Object.fromEntries(widgets.map((widget) => [widget.name, widget.value]));
	for (const [slot, input] of node.inputs.entries()) {
		const resolved = node.resolveInput(slot);
		if (!resolved) continue;
		inputs[input.name] = resolved.widgetInfo ? resolved.widgetInfo.value : LINKED;
	}
	return inputs;
}
function pickerInputs(node) {
	const widgets = (node.widgets ?? []).filter((widget) => PICKER_WIDGET_TYPES.has(widget.type));
	return new Map(widgets.map((widget) => [widget.name, widget]));
}
function isPossibleLinkedModel(widget) {
	if (!widget) return false;
	if (!isComboWidget(widget)) return true;
	const { values } = widget.options;
	return !(Array.isArray(values) && values.length > 0 && values.every((option) => typeof option === "number" || typeof option === "string" && !isModelFileName(option)));
}
function hasUnreadableModels(node) {
	if (node.comfyClass || !(node instanceof ExecutableNodeDTO)) return false;
	const values = node.node.last_serialization?.widgets_values;
	return (Array.isArray(values) ? values : values && typeof values === "object" ? Object.values(values) : []).some((value) => typeof value === "string" && isModelFileName(value));
}
function checkedNodes(graph) {
	return executableNodes(graph).map((node) => ({
		class_type: nodeType(node),
		inputs: nodeInputs(node),
		pickerInputs: pickerInputs(node),
		hasUnreadableModels: hasUnreadableModels(node)
	}));
}
function modelInputsByNodeType() {
	const store = useModelToNodeStore();
	store.registerDefaults();
	const inputs = /* @__PURE__ */ new Map();
	for (const [folder, providers] of Object.entries(store.modelToNodeMap)) for (const { nodeDef, key } of providers ?? []) {
		const entries = inputs.get(nodeDef.name) ?? [];
		inputs.set(nodeDef.name, [...entries, [folder, key]]);
	}
	return inputs;
}
async function localModelFolders() {
	const folders = await useModelStore().loadModels();
	const folderByName = /* @__PURE__ */ new Map();
	for (const folder of folders) for (const model of Object.values(folder.models)) {
		const known = folderByName.get(model.file_name);
		folderByName.set(model.file_name, known === void 0 || known === folder.directory ? folder.directory : null);
	}
	return folderByName;
}
function loaderFolders(loaderInputs, input) {
	return loaderInputs.filter(([, key]) => matchesWidgetName(input, key)).map(([folder]) => folder);
}
function markUnchecked(scan, { nodeType, input }) {
	scan.unchecked.set(JSON.stringify([nodeType, input]), {
		nodeType,
		input
	});
}
function scanNode(node, loaderInputs, scan) {
	for (const [input, value] of Object.entries(node.inputs)) {
		const folders = loaderFolders(loaderInputs, input);
		const picker = node.pickerInputs.get(input);
		if (value === LINKED) {
			if (folders.length || isPossibleLinkedModel(picker)) markUnchecked(scan, {
				nodeType: node.class_type,
				input
			});
			continue;
		}
		if (typeof value !== "string") continue;
		scan.mapped.push(...folders.map((folder) => ({
			folder,
			name: value
		})));
		if (!folders.length && picker && isModelFileName(value)) scan.unmapped.push({
			nodeType: node.class_type,
			input,
			name: value
		});
	}
}
function scanModelInputs(nodes) {
	const inputsByType = modelInputsByNodeType();
	const scan = {
		mapped: [],
		unmapped: [],
		unchecked: /* @__PURE__ */ new Map()
	};
	for (const node of nodes) scanNode(node, inputsByType.get(node.class_type) ?? [], scan);
	return scan;
}
async function resolveUnmapped(scan) {
	if (!scan.unmapped.length) return [];
	const folderByName = await localModelFolders();
	return scan.unmapped.flatMap((model) => {
		const folder = folderByName.get(model.name);
		if (folder) return [{
			folder,
			name: model.name
		}];
		markUnchecked(scan, model);
		return [];
	});
}
async function collectModels(nodes) {
	const scan = scanModelInputs(nodes);
	const resolved = await resolveUnmapped(scan);
	const models = /* @__PURE__ */ new Map();
	for (const model of [...scan.mapped, ...resolved]) models.set(JSON.stringify([model.folder, model.name]), model);
	return {
		models: [...models.values()],
		unchecked: [...scan.unchecked.values()]
	};
}
async function compatibilityAuth(expectedWorkspaceId) {
	const authStore = useAuthStore();
	const { flags } = useFeatureFlags();
	if (!expectedWorkspaceId && !flags.openOnCloudModelUploadEnabled) return {
		ok: true,
		headers: await authStore.getAuthHeader(),
		workspaceId: void 0
	};
	const { isApiKeyLogin, isLoggedIn } = useCurrentUser();
	const requireWorkspace = !!expectedWorkspaceId || isLoggedIn.value && !isApiKeyLogin.value;
	const { headers, workspaceId } = await authStore.getWorkspaceAuthContext({ requireWorkspace });
	if (expectedWorkspaceId && workspaceId !== expectedWorkspaceId) return { ok: false };
	if (requireWorkspace && !workspaceId || !headers && (requireWorkspace || isLoggedIn.value)) return { ok: false };
	return {
		ok: true,
		headers,
		workspaceId: headers ? workspaceId : void 0
	};
}
async function readJson(response, signal) {
	try {
		return await response.json();
	} catch (error) {
		if (signal.aborted || !(error instanceof SyntaxError)) throw error;
		return;
	}
}
function stringField(body, field) {
	if (!body || typeof body !== "object" || !(field in body)) return void 0;
	const value = Reflect.get(body, field);
	return typeof value === "string" ? value : void 0;
}
function authFailureReason(cause) {
	return cause instanceof TypeError || stringField(cause, "code") === "auth/network-request-failed" ? "unreachable" : "workspace";
}
var statusReasons = {
	401: "workspace",
	403: "workspace",
	408: "busy",
	413: "tooBig",
	429: "busy"
};
function badRequestReason(body) {
	if (stringField(body, "code") === "workspace_id_invalid") return "workspace";
	return stringField(body, "message")?.startsWith("at most ") ? "tooBig" : "outdated";
}
function notFoundReason(body) {
	return stringField(body, "code") === "NOT_FOUND" ? "switchedOff" : "busy";
}
var bodyReasons = {
	400: badRequestReason,
	404: notFoundReason
};
async function refusalReason(response, signal) {
	const { status } = response;
	if (status >= 500) return "busy";
	const fromBody = bodyReasons[status];
	if (fromBody) return fromBody(await readJson(response, signal));
	return statusReasons[status] ?? "outdated";
}
async function authorize(workspaceId, signal) {
	const auth = await awaitWithAbort(compatibilityAuth(workspaceId).catch((cause) => ({
		ok: false,
		cause
	})), signal);
	throwIfAborted(signal);
	if (auth.ok) return auth;
	if ("cause" in auth) return giveUp(authFailureReason(auth.cause), auth.cause);
	return giveUp(navigator.onLine ? "workspace" : "unreachable", /* @__PURE__ */ new Error("Workspace authorization unavailable"));
}
async function readAnswer(response, signal, workspaceId) {
	if (!response.ok) return giveUp(await refusalReason(response, signal), /* @__PURE__ */ new Error(`Cloud compatibility returned ${response.status}`));
	const parsed = zCheckCloudCompatibilityResponse.safeParse(await readJson(response, signal));
	if (!parsed.success) return giveUp("outdated", parsed.error);
	return {
		cloud: parsed.data.cloud,
		workspaceId
	};
}
function isCheckFailure(value) {
	return "kind" in value && value.kind === "checkFailed";
}
async function requestCompatibility(nodeTypes, models, { workspaceId, signal } = {}) {
	const timeout = createTimeoutSignal(1e4);
	const requestSignal = signal ? combineAbortSignals([signal, timeout]) : timeout;
	try {
		const origin = trustedCloudHandoffOrigin();
		if (!origin) return giveUp("unreachable", /* @__PURE__ */ new Error("Cloud API origin unavailable"));
		throwIfAborted(requestSignal);
		const auth = await authorize(workspaceId, requestSignal);
		if (isCheckFailure(auth)) return auth;
		return await readAnswer(await fetch(new URL("/api/cloud/compatibility", origin), {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				...auth.headers
			},
			body: JSON.stringify({
				node_types: nodeTypes,
				models
			}),
			redirect: "error",
			signal: requestSignal
		}), requestSignal, auth.workspaceId);
	} catch (error) {
		if (signal?.aborted) return null;
		return giveUp(timeout.aborted ? "busy" : "unreachable", error);
	}
}
async function readCloudMissingModels(models, workspaceId, signal) {
	const verdict = await requestCompatibility([], models, {
		workspaceId,
		signal
	});
	return verdict && "cloud" in verdict ? verdict.cloud.missing_models ?? null : null;
}
function giveUp(reason, cause) {
	reportError(cause, {
		errorType: "failure_checking_cloud_compatibility",
		surface: "platform"
	});
	return {
		kind: "checkFailed",
		reason
	};
}
function workflowVerdict(verdict, requireModelVerdict, unchecked, workspaceId) {
	const { missing_node_types: nodePacks, missing_models: models } = verdict;
	if (nodePacks.length || models?.length) return {
		kind: "missing",
		gaps: {
			nodePacks,
			models: models ?? []
		}
	};
	if (requireModelVerdict && models === void 0) return giveUp("outdated", /* @__PURE__ */ new Error("Cloud compatibility omitted the model verdict"));
	return {
		kind: "canOpen",
		...workspaceId && { workspaceId },
		...unchecked.length > 0 && { uncheckedInputs: unchecked }
	};
}
/** Resolves null when no verdict is available. */
async function checkCloudCompatibility(confirmedUploads, signal) {
	try {
		throwIfAborted(signal);
		const nodes = checkedNodes(useApp().rootGraph);
		if (!nodes.length) return { kind: "emptyWorkflow" };
		const unreadableLoader = nodes.find((node) => node.hasUnreadableModels);
		if (unreadableLoader) return {
			kind: "unreadableModelLoader",
			nodeType: unreadableLoader.class_type
		};
		const { models, unchecked } = await awaitWithAbort(collectModels(nodes), signal);
		throwIfAborted(signal);
		const verdict = await requestCompatibility([...new Set(nodes.map((node) => node.class_type))], models, {
			workspaceId: confirmedUploads?.models.some((uploaded) => models.some(({ folder, name }) => folder === uploaded.folder && name === uploaded.name)) ? confirmedUploads.workspaceId : void 0,
			signal
		});
		if (!verdict || !("cloud" in verdict)) return verdict;
		const requireModelVerdict = models.length > 0 && (verdict.workspaceId !== void 0 || useFeatureFlags().flags.openOnCloudModelUploadEnabled);
		return workflowVerdict(verdict.cloud, requireModelVerdict, unchecked, verdict.workspaceId);
	} catch (error) {
		if (signal?.aborted) return null;
		return giveUp("unreadable", error);
	}
}
// src/platform/openOnCloud/cloudWorkflowCheck.ts
function reduceCloudWorkflowCheck(state, event) {
	switch (event.type) {
		case "invalidated": return state.phase === "idle" ? state : { phase: "idle" };
		case "started": return {
			phase: "checking",
			run: event.run
		};
		case "failed": return state.phase === "checking" && state.run === event.run ? {
			phase: "failed",
			blocker: event.blocker
		} : state;
		case "answered": return state.phase === "checking" && state.run === event.run ? {
			phase: "answered",
			verdict: event.verdict
		} : state;
	}
}
// src/platform/openOnCloud/stores/cloudWorkflowCheckStore.ts
var useCloudWorkflowCheckStore = defineStore("cloudWorkflowCheck", () => {
	const { isApiKeyLogin, isLoggedIn, resolvedUserInfo } = useCurrentUser();
	const { flags } = useFeatureFlags();
	const workspaces = useTeamWorkspaceStore();
	const state = shallowRef({ phase: "idle" });
	const isSwitchedOffOnCloud = shallowRef(false);
	const workflowRevision = shallowRef(0);
	let lastRun = 0;
	let identityRevision = 0;
	let activeCheck;
	let confirmedUploads;
	function dispatch(event) {
		state.value = reduceCloudWorkflowCheck(state.value, event);
	}
	async function check({ refreshUploadGrant = false, canRequest, signal } = {}) {
		if (signal?.aborted) return;
		activeCheck?.controller.abort();
		const controller = new AbortController();
		const pending = {
			controller,
			refreshingGrant: refreshUploadGrant
		};
		activeCheck = pending;
		const cancelPendingCheck = () => {
			if (activeCheck === pending) invalidate();
		};
		signal?.addEventListener("abort", cancelPendingCheck, { once: true });
		try {
			const run = ++lastRun;
			dispatch({
				type: "started",
				run
			});
			if (refreshUploadGrant) {
				await bindLocalOpenOnCloudGrant().revalidate();
				pending.refreshingGrant = false;
				if (controller.signal.aborted) return;
				if (canRequest && !canRequest()) {
					invalidate();
					return;
				}
			}
			const result = await checkCloudCompatibility(confirmedUploads, controller.signal);
			if (controller.signal.aborted) return;
			await settle(run, result);
		} finally {
			signal?.removeEventListener("abort", cancelPendingCheck);
			if (activeCheck === pending) activeCheck = void 0;
		}
	}
	async function settle(run, result) {
		if (result?.kind === "canOpen" || result?.kind === "missing") {
			isSwitchedOffOnCloud.value = false;
			dispatch({
				type: "answered",
				run,
				verdict: result
			});
			return;
		}
		dispatch({
			type: "failed",
			run,
			blocker: result
		});
		if (result?.kind === "checkFailed" && result.reason === "switchedOff") await hideAfterFailureIsShown(run);
	}
	async function hideAfterFailureIsShown(run) {
		const identity = identityRevision;
		await nextTick();
		if (run === lastRun && identity === identityRevision) isSwitchedOffOnCloud.value = true;
	}
	function invalidate() {
		activeCheck?.controller.abort();
		activeCheck = void 0;
		dispatch({ type: "invalidated" });
	}
	function rememberConfirmedUploads({ workspaceId, models }) {
		const existing = confirmedUploads?.workspaceId === workspaceId ? confirmedUploads.models : [];
		confirmedUploads = {
			workspaceId,
			models: [...new Map([...existing, ...models].map((model) => [JSON.stringify([model.folder, model.name]), model])).values()]
		};
	}
	function invalidateWorkflow() {
		workflowRevision.value++;
		invalidate();
	}
	function bindWorkflowRevision() {
		const revision = workflowRevision.value;
		return () => revision === workflowRevision.value;
	}
	const workflowStore = useWorkflowStore();
	useEventListener(api, "graphChanged", invalidateWorkflow);
	watch(() => workflowStore.activeWorkflow, invalidateWorkflow, { flush: "sync" });
	watch([
		isLoggedIn,
		() => resolvedUserInfo.value?.id,
		() => workspaces.activeWorkspaceId ?? desktopHostUser.value?.workspaceId
	], ([signedIn, userId, workspaceId], [wasSignedIn, previousUser, previousWorkspace]) => {
		const identityChanged = signedIn !== wasSignedIn || userId !== previousUser;
		if (identityChanged || workspaceId !== previousWorkspace) {
			confirmedUploads = void 0;
			identityRevision++;
			isSwitchedOffOnCloud.value = false;
		}
		if (!(!identityChanged && !previousWorkspace && !!workspaceId && signedIn && !isApiKeyLogin.value && flags.openOnCloudModelUploadEnabled && workspaces.initState === "loading" && state.value.phase === "checking")) invalidate();
	}, { flush: "sync" });
	watch(() => flags.openOnCloudModelUploadEnabled, () => {
		if (!activeCheck?.refreshingGrant) invalidate();
	}, { flush: "sync" });
	return {
		state,
		isSwitchedOffOnCloud,
		check,
		invalidate,
		bindWorkflowRevision,
		rememberConfirmedUploads
	};
});
object({
	node_errors: record(string(), unknown()).optional(),
	number: number().optional(),
	prompt_id: uuid().optional()
});
object({
	extra_data: record(string(), unknown()).optional(),
	front: boolean().optional(),
	number: number().optional(),
	partial_execution_targets: array(string()).optional(),
	prompt: record(string(), unknown()),
	workflow_id: string().optional(),
	workflow_metadata: record(string(), string()).optional(),
	workflow_version_id: string().optional()
});
record(string(), unknown());
/**
* Represents a model file with metadata
*/
var zModelFile = object({
	name: string(),
	pathIndex: int(),
	size: int().gte(0)
});
object({
	code: string(),
	details: record(string(), unknown()).optional(),
	message: string()
});
object({ folder: string() });
/**
* Success - List of models in the folder
*/
var zGetModelsInFolderResponse = array(zModelFile);
object({
	agent: object({
		reason: string().optional(),
		state: _enum([
			"starting",
			"ready",
			"failed"
		])
	}).optional(),
	deploy_to_cloud: boolean().optional(),
	free_tier_balance: object({
		allowance: int(),
		remaining: int(),
		used: int()
	}).optional(),
	max_upload_size: int().optional(),
	supports_preview_metadata: boolean().optional()
});
// src/platform/openOnCloud/localModelUploadApi.ts
var TASK_POLL_MS = 2e3;
var READ_TIMEOUT_MS = 1e4;
var STORE_DEADLINE_MS = 18e5;
var zUploadFolders = zGetFeaturesResponse$1.pick({ model_upload_folders: true });
async function cloudHeaders(headers, expectedWorkspaceId, signal) {
	throwIfAborted(signal);
	const { headers: auth, workspaceId } = await awaitWithAbort(useAuthStore().getWorkspaceAuthContext(), signal);
	if (!auth || !workspaceId || expectedWorkspaceId && workspaceId !== expectedWorkspaceId) return;
	const merged = new Headers(headers);
	for (const [name, value] of Object.entries(auth)) merged.set(name, value);
	return merged;
}
function cloudUploadUrl(route) {
	try {
		const base = new URL(getBuildTimeComfyCloudBaseUrl());
		if (base.protocol === "https:") return new URL(`/api${route}`, base.origin).href;
	} catch {
		return;
	}
}
/** Sends an upload route to Comfy Cloud as the signed-in workspace. */
async function cloudUploadRequest(route, init, workspaceId) {
	const url = cloudUploadUrl(route);
	if (!url) return new Response(null, { status: 503 });
	const signal = init.signal ?? void 0;
	const headers = await cloudHeaders(init.headers, workspaceId, signal);
	if (!headers) return new Response(null, { status: 401 });
	if (route === "/assets/uploads") {
		const grant = bindLocalOpenOnCloudGrant();
		if (!await awaitWithAbort(grant.allowsModelTransfer({ refresh: true }), signal) || !grant.isCurrent() || !useFeatureFlags().flags.openOnCloudModelUploadEnabled) throw new ModelUploadRolloutDisabled();
	}
	throwIfAborted(signal);
	return fetch(url, {
		...init,
		headers,
		redirect: "error"
	});
}
/** The model folders Comfy Cloud takes uploads into; empty when it takes none. */
async function readCloudUploadFolders() {
	try {
		const url = cloudUploadUrl("/features");
		if (!url) return [];
		const signal = createTimeoutSignal(READ_TIMEOUT_MS);
		const headers = await cloudHeaders(void 0, void 0, signal);
		if (!headers) return [];
		const response = await fetch(url, {
			cache: "no-store",
			headers,
			redirect: "error",
			signal
		});
		if (!response.ok) return [];
		const body = zUploadFolders.safeParse(await response.json());
		return body.success ? body.data.model_upload_folders ?? [] : [];
	} catch {
		return [];
	}
}
/** Each model file's size in a local model folder, by its name there. */
async function readLocalModelSizes(folder) {
	try {
		const response = await api.fetchApi(`/experiment/models/${encodeURIComponent(folder)}`, { signal: createTimeoutSignal(READ_TIMEOUT_MS) });
		if (!response.ok) return /* @__PURE__ */ new Map();
		const files = zGetModelsInFolderResponse.safeParse(await response.json());
		if (!files.success) return /* @__PURE__ */ new Map();
		const firstSizeByName = /* @__PURE__ */ new Map();
		for (const file of files.data) {
			const name = file.name.replaceAll("\\", "/");
			if (!firstSizeByName.has(name)) firstSizeByName.set(name, file.size);
		}
		return firstSizeByName;
	} catch {
		return /* @__PURE__ */ new Map();
	}
}
function wait(ms, signal) {
	if (signal.aborted) return Promise.resolve(false);
	return new Promise((resolve) => {
		const done = () => {
			clearTimeout(timer);
			signal.removeEventListener("abort", done);
			resolve(!signal.aborted);
		};
		const timer = setTimeout(done, ms);
		signal.addEventListener("abort", done, { once: true });
	});
}
var TASK_OUTCOMES = {
	completed: { ok: true },
	cancelled: {
		ok: false,
		reason: "cancelled"
	}
};
async function readTaskOutcome(response, signal) {
	if (response.status >= 500 || response.status === 429) return;
	if (response.status === 404) return {
		ok: false,
		reason: "taskUnavailable"
	};
	if (!response.ok) return {
		ok: false,
		reason: "storagePending"
	};
	const task = zGetTaskResponse.safeParse(await response.json());
	if (signal.aborted) return;
	if (!task.success) return {
		ok: false,
		reason: "storagePending"
	};
	if (task.data.status === "failed") return {
		ok: false,
		reason: "failed",
		message: task.data.error_message
	};
	return TASK_OUTCOMES[task.data.status];
}
async function readStoredTask(taskId, signal, request) {
	const timeout = new AbortController();
	const timer = setTimeout(() => timeout.abort(), READ_TIMEOUT_MS);
	const pollSignal = combineAbortSignals([signal, timeout.signal]);
	let response;
	try {
		response = await request(`/tasks/${encodeURIComponent(taskId)}`, { signal: pollSignal });
		return await readTaskOutcome(response, pollSignal);
	} catch {
		if (!response || pollSignal.aborted) return;
		return {
			ok: false,
			reason: "storagePending"
		};
	} finally {
		clearTimeout(timer);
	}
}
/** Polls the Comfy Cloud task that stores an uploaded file until it ends. */
async function waitForStoredModel(taskId, signal, request = cloudUploadRequest) {
	const deadline = Date.now() + STORE_DEADLINE_MS;
	while (await wait(TASK_POLL_MS, signal)) {
		const outcome = await readStoredTask(taskId, signal, request);
		if (signal.aborted) break;
		if (outcome) return outcome;
		if (Date.now() >= deadline) return {
			ok: false,
			reason: "storagePending"
		};
	}
	return {
		ok: false,
		reason: "cancelled"
	};
}
// src/platform/openOnCloud/stores/localModelUploadStore.ts
function isUploadablePick(pick) {
	return pick.status === "chosen" || isPendingPick(pick);
}
function isPendingPick(pick) {
	return pick.status === "staged" || pick.status === "submitted";
}
var COMPLETION_TIMEOUT_MS = 2e4;
var UPLOAD_START_TIMEOUT_MS = 2e4;
var COMPLETION_RETRY_REASONS = /* @__PURE__ */ new Set([
	"featureDisabled",
	"storageLimit",
	"planUnavailable",
	"accessDenied"
]);
function reportUploadFailure(cause) {
	reportError(cause, {
		surface: "platform",
		errorType: "error_uploading_local_model_to_cloud",
		level: "warning"
	});
}
/** Keys a missing model the way the check names it. */
function modelKey({ folder, name }) {
	return `${folder}/${name}`;
}
function matchesModel(file, model, size) {
	return file.name === model.name && file.size === size;
}
function useUploadScope() {
	const { resolvedUserInfo } = useCurrentUser();
	const workspaces = useTeamWorkspaceStore();
	const workspaceId = computed(() => workspaces.activeWorkspaceId ?? desktopHostUser.value?.workspaceId);
	return {
		workspaceId,
		owner: computed(() => `${resolvedUserInfo.value?.id ?? ""}|${workspaceId.value ?? ""}`)
	};
}
/** Uploads the models Comfy Cloud lacks into the workspace library. */
var useLocalModelUploadStore = defineStore("localModelUpload", () => {
	const { workspaceId, owner } = useUploadScope();
	const { flags } = useFeatureFlags();
	const uploadFolders = shallowRef(null);
	const sizes = shallowRef(/* @__PURE__ */ new Map());
	const picks = shallowRef(/* @__PURE__ */ new Map());
	const upload = shallowRef({ phase: "idle" });
	const retryBatches = shallowRef([]);
	let batch;
	let preparation = 0;
	let modelSnapshot;
	const isUploading = computed(() => upload.value.phase === "uploading");
	const activeModels = computed(() => {
		const current = upload.value;
		if (current.phase === "uploading" || current.phase === "failed" && current.models) return current.models;
		return retryBatches.value[0];
	});
	const canCancel = computed(() => upload.value.phase === "uploading" && upload.value.canCancel);
	const percent = computed(() => {
		const current = upload.value;
		if (current.phase !== "uploading" || current.total === 0) return 0;
		return Math.min(100, Math.round(current.sent / current.total * 100));
	});
	watch(owner, () => {
		if (batch) {
			batch.ownerChanged = true;
			batch.controller.abort();
		}
		picks.value = /* @__PURE__ */ new Map();
		retryBatches.value = [];
		if (upload.value.phase === "failed" && upload.value.models) upload.value = {
			phase: "failed",
			reason: "accountChanged"
		};
		clearPreparation();
	}, { flush: "sync" });
	function clearPreparation() {
		preparation++;
		uploadFolders.value = null;
		sizes.value = /* @__PURE__ */ new Map();
	}
	async function prepare(models) {
		if (isUploading.value) return;
		clearPreparation();
		const currentPreparation = preparation;
		const folders = [...new Set(models.map((model) => model.folder))];
		const [served, ...localSizes] = await Promise.all([readCloudUploadFolders(), ...folders.map(readLocalModelSizes)]);
		if (currentPreparation !== preparation) return;
		const next = /* @__PURE__ */ new Map();
		folders.forEach((folder, index) => {
			for (const [name, size] of localSizes[index]) next.set(`${folder}/${name}`, size);
		});
		sizes.value = next;
		uploadFolders.value = served;
	}
	function sizeOf(model) {
		return sizes.value.get(`${model.folder}/${model.name.replaceAll("\\", "/")}`);
	}
	function blockedBy(model) {
		const pick = pickOf(model);
		if (isPendingPick(pick)) return;
		if (!uploadFolders.value?.includes(model.folder)) return "folder";
		if (/[\\/]/.test(model.name)) return "subfolder";
		if (!isSupportedModelFileName(model.name)) return "fileType";
		if (sizeOf(model) === void 0 && pick.status !== "stored") return "size";
	}
	function canTake(model) {
		return pickOf(model).status === "stored" || blockedBy(model) === void 0;
	}
	function pickOf(model) {
		const pick = picks.value.get(modelKey(model));
		if (pick?.status !== "chosen") return pick ?? { status: "unchosen" };
		return matchesModel(pick.file, model, sizeOf(model)) ? pick : {
			status: "wrongFile",
			file: pick.file
		};
	}
	function setPick(model, pick) {
		picks.value = new Map(picks.value).set(modelKey(model), pick);
	}
	function choose(model, file) {
		if (isUploading.value || blockedBy(model) || isPendingPick(pickOf(model))) return;
		setPick(model, {
			status: "chosen",
			file
		});
		if (upload.value.phase === "failed" && !upload.value.models) upload.value = { phase: "idle" };
	}
	function canFinish(models) {
		const picks = models.map(pickOf);
		return picks.some(isPendingPick) || picks.length > 0 && picks.every((pick) => pick.status === "stored");
	}
	function canSendAll(models) {
		if (!workspaceId.value || !flags.openOnCloudModelUploadEnabled) return false;
		const statuses = models.map((model) => canTake(model) && pickOf(model));
		return statuses.length > 0 && statuses.every((pick) => pick && (isUploadablePick(pick) || pick.status === "stored"));
	}
	function canUpload(models) {
		return !!workspaceId.value && (canSendAll(models) || canFinish(models));
	}
	function boundRequest(startedBy, targetWorkspaceId) {
		return (route, init) => owner.value === startedBy ? cloudUploadRequest(route, init, targetWorkspaceId) : Promise.reject(new DOMException("Account changed", "AbortError"));
	}
	function disableCancel() {
		if (upload.value.phase === "uploading") upload.value = {
			...upload.value,
			canCancel: false
		};
	}
	function handleUploadFailure(model, file, result, staged, signal) {
		if (result.reason === "failed") {
			reportUploadFailure(result.cause);
			if (staged) return {
				phase: "failed",
				reason: "storagePending"
			};
		}
		if (staged && !signal.aborted && !COMPLETION_RETRY_REASONS.has(result.reason)) setPick(model, {
			status: "chosen",
			file
		});
		return {
			phase: "failed",
			reason: result.reason,
			message: result.message
		};
	}
	async function submitModel(model, pick, progress, signal, request) {
		if (pick.status === "chosen" && !flags.openOnCloudModelUploadEnabled) return {
			phase: "failed",
			reason: "featureDisabled"
		};
		const { file } = pick;
		let staged = pick.status === "staged" ? pick.staged : void 0;
		const grant = bindLocalOpenOnCloudGrant();
		const result = await modelFileUploadApi.uploadModelFile(file, {
			tags: ["models", model.folder],
			signal,
			request,
			onProgress: progress,
			resumeFrom: staged,
			startTimeoutMs: UPLOAD_START_TIMEOUT_MS,
			completionTimeoutMs: COMPLETION_TIMEOUT_MS,
			canStartTransfer: () => flags.openOnCloudModelUploadEnabled,
			canSendBytes: async () => await grant.allowsModelTransfer() && grant.isCurrent() && flags.openOnCloudModelUploadEnabled,
			onCompleting: (upload) => {
				disableCancel();
				staged = upload;
				if (!signal.aborted) setPick(model, {
					status: "staged",
					file,
					staged
				});
			}
		});
		if (!result.ok) return handleUploadFailure(model, file, result, staged, signal);
		const submitted = {
			status: "submitted",
			file,
			taskId: result.taskId
		};
		if (!signal.aborted) setPick(model, submitted);
		return submitted;
	}
	async function sendOne(model, pick, progress, { controller, owner: startedBy, workspaceId }) {
		const { signal } = controller;
		const request = boundRequest(startedBy, workspaceId);
		const submitted = pick.status === "submitted" ? pick : await submitModel(model, pick, progress, signal, request);
		if ("phase" in submitted) return submitted;
		disableCancel();
		const stored = await waitForStoredModel(submitted.taskId, signal, request);
		if (stored.ok) return;
		if (stored.reason === "taskUnavailable") return await recheckMissingTask(model, submitted, workspaceId, signal);
		if (!signal.aborted && stored.reason !== "storagePending") setPick(model, {
			status: "chosen",
			file: submitted.file
		});
		return {
			phase: "failed",
			reason: stored.reason,
			message: stored.message
		};
	}
	async function recheckMissingTask(model, submitted, workspaceId, signal) {
		const missing = await readCloudMissingModels([model], workspaceId, signal);
		if (signal.aborted) return {
			phase: "failed",
			reason: "cancelled"
		};
		if (missing?.length === 0) return;
		if (missing) {
			setPick(model, {
				status: "chosen",
				file: submitted.file
			});
			return {
				phase: "failed",
				reason: "sessionExpired"
			};
		}
		return {
			phase: "failed",
			reason: "storagePending"
		};
	}
	async function sendAll(models, queue, current) {
		const total = queue.reduce((sum, { pick }) => sum + (pick.status === "chosen" ? pick.file.size : 0), 0);
		let done = 0;
		const { signal } = current.controller;
		for (const { model, pick } of queue) {
			upload.value = {
				phase: "uploading",
				sent: done,
				total,
				models,
				canCancel: pick.status === "chosen"
			};
			const stop = await sendOne(model, pick, (sent) => {
				const state = upload.value;
				if (!signal.aborted && state.phase === "uploading") upload.value = {
					...state,
					sent: done + sent
				};
			}, current);
			if (signal.aborted) return {
				phase: "failed",
				reason: "cancelled",
				...models.some((model) => {
					const pick = pickOf(model);
					return pick.status === "stored" || isPendingPick(pick);
				}) ? { models } : {}
			};
			if (stop) return {
				...stop,
				models
			};
			setPick(model, { status: "stored" });
			if (pick.status === "chosen") done += pick.file.size;
		}
	}
	function recordBatchResult(models, needsRetry) {
		const keys = new Set(models.map(modelKey));
		const otherBatches = retryBatches.value.filter((batch) => batch.length !== keys.size || batch.some((model) => !keys.has(modelKey(model))));
		retryBatches.value = needsRetry ? [models, ...otherBatches] : otherBatches;
	}
	async function confirmBatch(models, workspaceId, signal) {
		if (signal.aborted) return;
		upload.value = {
			phase: "uploading",
			sent: 0,
			total: 0,
			models,
			canCancel: false
		};
		const missing = await readCloudMissingModels(models, workspaceId, signal);
		if (missing?.length === 0) return;
		const missingKeys = new Set(missing?.map(modelKey));
		return {
			phase: "failed",
			reason: "confirmationPending",
			models,
			unconfirmedModels: models.filter((model) => missingKeys.has(modelKey(model)))
		};
	}
	function reselectUnconfirmedFiles() {
		const current = upload.value;
		if (!flags.openOnCloudModelUploadEnabled || current.phase !== "failed" || !current.unconfirmedModels?.length) return;
		const next = new Map(picks.value);
		for (const model of current.unconfirmedModels) next.delete(modelKey(model));
		picks.value = next;
		upload.value = { phase: "idle" };
	}
	function finishBatch(models, stop, ownerChanged, waitingForFiles = false) {
		if (ownerChanged) {
			upload.value = {
				phase: "failed",
				reason: "accountChanged"
			};
			return false;
		}
		recordBatchResult(models, !!stop?.models || waitingForFiles);
		upload.value = stop ?? { phase: waitingForFiles ? "idle" : "done" };
		return !stop && !waitingForFiles;
	}
	function refreshCompatibility(models, workspaceId, shouldCheck) {
		const workflowCheck = useCloudWorkflowCheckStore();
		workflowCheck.rememberConfirmedUploads({
			workspaceId,
			models
		});
		if (shouldCheck) workflowCheck.check();
		else workflowCheck.invalidate();
	}
	async function start(models, { refreshWorkflow = true } = {}) {
		const targetWorkspaceId = workspaceId.value;
		if (!targetWorkspaceId || batch || isUploading.value || !canUpload(models)) return;
		const isSameWorkflow = useCloudWorkflowCheckStore().bindWorkflowRevision();
		const sendNewFiles = canSendAll(models);
		const queue = models.flatMap((model) => {
			const pick = pickOf(model);
			return isUploadablePick(pick) && (pick.status !== "chosen" || sendNewFiles) ? [{
				model,
				pick
			}] : [];
		});
		const pending = queue.filter(({ pick }) => pick.status !== "chosen");
		const newTransfers = queue.filter(({ pick }) => pick.status === "chosen");
		const current = {
			controller: new AbortController(),
			owner: owner.value,
			workspaceId: targetWorkspaceId,
			ownerChanged: false
		};
		batch = current;
		const grant = bindLocalOpenOnCloudGrant();
		const rolloutRefresh = newTransfers.length ? setInterval(() => void grant.revalidate(), UPLOAD_ROLLOUT_REFRESH_MS) : void 0;
		try {
			const transferStop = await sendAll(models, [...pending, ...newTransfers], current);
			const allStored = models.every((model) => pickOf(model).status === "stored");
			const waitingForFiles = !transferStop && !allStored && flags.openOnCloudModelUploadEnabled;
			if (finishBatch(models, transferStop ?? (allStored ? await confirmBatch(models, current.workspaceId, current.controller.signal) : waitingForFiles ? void 0 : {
				phase: "failed",
				reason: "featureDisabled",
				models
			}), current.ownerChanged, waitingForFiles)) refreshCompatibility(models, current.workspaceId, refreshWorkflow && isSameWorkflow());
		} catch (cause) {
			reportUploadFailure(cause);
			finishBatch(models, {
				phase: "failed",
				reason: "failed",
				models
			}, current.ownerChanged);
		} finally {
			clearInterval(rolloutRefresh);
			if (batch === current) batch = void 0;
		}
	}
	function cancel() {
		if (canCancel.value) batch?.controller.abort();
	}
	function reset(models, { freshVerdict = false } = {}) {
		if (isUploading.value) return;
		clearPreparation();
		const current = upload.value;
		if (current.phase === "failed" && modelSnapshot === models) return;
		if (!(current.phase === "failed" ? current.models : void 0)) upload.value = { phase: "idle" };
		const keys = new Set(models.map(modelKey));
		const recoverableKeys = new Set(retryBatches.value.flatMap((batch) => batch.map(modelKey)));
		const confirmations = new Set(retryBatches.value.filter((batch) => batch.every((model) => pickOf(model).status === "stored")).flatMap((batch) => batch.map(modelKey)));
		picks.value = new Map([...picks.value].filter(([key, pick]) => {
			const wasStored = keys.has(key) && pick.status === "stored";
			if (freshVerdict && wasStored && !confirmations.has(key)) return false;
			return recoverableKeys.has(key) || isPendingPick(pick) || wasStored;
		}));
		modelSnapshot = models;
	}
	return {
		owner,
		upload,
		uploadFolders,
		isUploading,
		activeModels,
		retryBatches,
		canCancel,
		percent,
		prepare,
		sizeOf,
		blockedBy,
		canTake,
		pickOf,
		choose,
		canUpload,
		canSendAll,
		canFinish,
		reselectUnconfirmedFiles,
		start,
		cancel,
		reset
	};
});
export { ModelFolder as a, useModelStore as c, skipsCloudCheckQuestion as d, ComfyModelDef as i, ASK_BEFORE_CLOUD_CHECK as l, useLocalModelUploadStore as n, ResourceState as o, useCloudWorkflowCheckStore as r, getModelPreviewUrl as s, modelKey as t, saveAskBeforeCloudCheck as u };
