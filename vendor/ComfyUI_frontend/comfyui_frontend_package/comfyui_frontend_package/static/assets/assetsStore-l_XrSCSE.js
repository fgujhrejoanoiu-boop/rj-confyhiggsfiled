import { a as __toESM } from "./rolldown-runtime-BRpiWFbD.js";
import { Hr as createSharedComposable, Kr as refAutoReset, Qn as useAsyncState, Qr as useIntervalFn, Xr as until, ri as whenever, ur as useEventListener } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as delay } from "./delay-B4tJnmgk.js";
import { $r as partition, Xr as uniqBy, ti as difference } from "./litegraph-CwPlehmj.js";
import { At as effectScope, Ft as reactive, Lt as ref, P as computed, Pt as onScopeDispose, Rt as shallowReactive, St as watch, Wt as toValue, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { f as t, l as st } from "./i18n-OvyeX6hR.js";
import { t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { s as uniq } from "./treeUtil-CvZUKZzY.js";
import { D as union, O as unknown, S as object, T as string, a as _enum, f as discriminatedUnion, l as array, r as datetime, t as fromZodError, u as boolean, v as literal, w as record, x as number } from "./vendor-zod-D92eNrQO.js";
import { V as zAssetUpdated$1, Wt as zListAssetsResponse, _n as zTaskResponse$1, z as zAsset$1 } from "./requestTimeout-GIQqyddr.js";
import { f as getAssetSubfolder, l as getAssetFilename, m as getAssetType$1, n as MODELS_TAG, o as getAssetCategories, t as MISSING_TAG, v as getOutputSubfolder, x as isModelTypeCovered } from "./metadata-BhFZHsYK.js";
import { t as useDeploymentPickStore } from "./deploymentPickStore-B7S3usnZ.js";
import { J as isMediaRoute, N as webSessionRequests, Y as scopeMediaRoute, f as extractApiPrompt, n as api, p as extractWorkflow } from "./api-DTnuz4nY.js";
import { i as useNodeDefStore } from "./nodeDefStore-Co79OQLa.js";
import { r as parseErrorResponse } from "./errors-DUzXSAQw.js";
import { r as pendingServerFact } from "./currentUserAccess-C16fB32U.js";
import { n as toError } from "./errorUtil-BGbSgWl-.js";
import { t as require_quick_lru } from "./quick-lru-YztcFUna.js";
import { t as TaskItemImpl } from "./taskItem-Yy7EL3K0.js";
import { h as parseTaskOutput, n as resultItemPreviewUrl, o as filterPreviewableResults, r as resultItemUrl, t as findResultIndexByUrl } from "./resultItemUrl-vskUnnaC.js";
import { F as isResultItemType } from "./graphTraversalUtil-DQ0GPUCP.js";
import { O as parseFilePath, h as getMediaTypeFromFilename, x as isPreviewableMediaType } from "./formatUtil-CVVfOH6u.js";
import { n as parseAnnotatedPath } from "./createAnnotatedPath-D5CVF9Gx.js";
// src/platform/assets/constants/assetEvents.ts
/**
* Wire-level websocket event the backend broadcasts when a seed scan's fast
* (insert) phase completes — the moment newly scanned files' tags and loader
* paths become queryable.
*/
var ASSETS_SEED_FAST_COMPLETE_EVENT = "assets.seed.fast_complete";
// packages/assets-core/src/schema.ts
var zAsset = object({
	...zAsset$1.shape,
	created_at: datetime({ local: true }),
	hash: string().optional(),
	id: string(),
	last_access_time: datetime({ local: true }).optional(),
	preview_url: string().optional(),
	size: zAsset$1.shape.size.unwrap().transform(Number).optional(),
	tags: zAsset$1.shape.tags.default([]),
	thumbnail_url: string().optional(),
	updated_at: datetime({ local: true }),
	user_metadata: zAsset$1.shape.user_metadata.nullable().transform((value) => value ?? void 0).optional()
});
var zAssetUpdated = zAssetUpdated$1.extend({
	hash: zAsset.shape.hash,
	id: zAsset.shape.id,
	updated_at: zAsset.shape.updated_at,
	user_metadata: zAsset.shape.user_metadata
});
var zAssetResponse = zListAssetsResponse.pick({
	total: true,
	has_more: true,
	next_cursor: true
}).extend({ assets: array(zAsset) });
object({
	name: string(),
	pathIndex: number()
});
var zValidationError = object({
	code: string(),
	message: string(),
	field: string()
});
var zValidationResult = object({
	is_valid: boolean(),
	errors: array(zValidationError).optional(),
	warnings: array(zValidationError).optional()
});
object({
	content_length: number(),
	final_url: string(),
	content_type: string().optional(),
	filename: string().optional(),
	name: string().optional(),
	tags: array(string()).optional(),
	preview_url: string().optional(),
	preview_image: string().optional(),
	validation: zValidationResult.optional()
});
var zAsyncUploadTask = object({
	task_id: string(),
	status: _enum([
		"created",
		"running",
		"completed",
		"failed"
	]),
	message: string().optional()
});
var zAsyncUploadResponse = discriminatedUnion("type", [object({
	type: literal("sync"),
	asset: zAsset
}), object({
	type: literal("async"),
	task: zAsyncUploadTask
})]);
var assetFilenameSchema = string().trim().min(1, "Filename cannot be empty").regex(/^[^\\:*?"<>|]+$/, "Invalid filename characters").regex(/^(?!\/)/, "Path must not be absolute").refine((value) => !value.split("/").includes(".."), "Path must not contain \"..\" segments");
var assetItemSchema = zAsset;
var assetResponseSchema = zAssetResponse;
var assetUpdatedSchema = zAssetUpdated;
var asyncUploadResponseSchema = zAsyncUploadResponse;
object({
	name: string().optional(),
	base_model: array(string()).optional(),
	additional_tags: array(string()).optional(),
	user_description: string().optional()
});
var tagsOperationResultSchema = object({
	total_tags: array(string()),
	added: array(string()).optional(),
	removed: array(string()).optional(),
	already_present: array(string()).optional(),
	not_present: array(string()).optional()
});
// src/platform/assets/utils/cappedTotalParams.ts
/** Asks Cloud's asset list for a total that stops at the server's cap. */
function cappedTotalParams() {
	return {};
}
// src/stores/modelNodeMappings.ts
var loraStackFilename = /^loras\.(?:0|[1-9]\d*)\.lora_name$/;
/**
* Default mappings from model directories to loader nodes.
*
* Each entry maps a model folder (as it appears in the model browser)
* to the node class that loads models from that folder and the
* input name or pattern used to select the model widget.
*
* An empty key ('') means the node auto-loads models without a widget
* selector, so no widget value is assigned when the node is added.
*
* Hierarchical fallback is handled by the store: "a/b/c" tries
* "a/b/c" → "a/b" → "a", so registering a parent directory covers
* all its children unless a more specific entry exists.
*
* Patterns enable the picker on every matching widget. Model drops populate
* the first matching widget.
*
* Format: [modelDirectory, nodeClass, inputNameOrPattern]
*/
var MODEL_NODE_MAPPINGS = [
	[
		"checkpoints",
		"CheckpointLoaderSimple",
		"ckpt_name"
	],
	[
		"checkpoints",
		"ImageOnlyCheckpointLoader",
		"ckpt_name"
	],
	[
		"loras",
		"LoraLoader",
		"lora_name"
	],
	[
		"loras",
		"LoraLoaderModelOnly",
		"lora_name"
	],
	[
		"loras",
		"LoadLoraModel",
		loraStackFilename
	],
	[
		"loras",
		"LoadLoraTextEncoder",
		loraStackFilename
	],
	[
		"vae",
		"VAELoader",
		"vae_name"
	],
	[
		"controlnet",
		"ControlNetLoader",
		"control_net_name"
	],
	[
		"diffusion_models",
		"UNETLoader",
		"unet_name"
	],
	[
		"upscale_models",
		"UpscaleModelLoader",
		"model_name"
	],
	[
		"style_models",
		"StyleModelLoader",
		"style_model_name"
	],
	[
		"gligen",
		"GLIGENLoader",
		"gligen_name"
	],
	[
		"clip_vision",
		"CLIPVisionLoader",
		"clip_name"
	],
	[
		"text_encoders",
		"CLIPLoader",
		"clip_name"
	],
	[
		"audio_encoders",
		"AudioEncoderLoader",
		"audio_encoder_name"
	],
	[
		"model_patches",
		"ModelPatchLoader",
		"name"
	],
	[
		"latent_upscale_models",
		"LatentUpscaleModelLoader",
		"model_name"
	],
	[
		"animatediff_models",
		"ADE_LoadAnimateDiffModel",
		"model_name"
	],
	[
		"animatediff_motion_lora",
		"ADE_AnimateDiffLoRALoader",
		"name"
	],
	[
		"chatterbox/chatterbox",
		"FL_ChatterboxTTS",
		""
	],
	[
		"chatterbox/chatterbox_turbo",
		"FL_ChatterboxTurboTTS",
		""
	],
	[
		"chatterbox/chatterbox_multilingual",
		"FL_ChatterboxMultilingualTTS",
		""
	],
	[
		"chatterbox/chatterbox_vc",
		"FL_ChatterboxVC",
		""
	],
	[
		"sam2",
		"DownloadAndLoadSAM2Model",
		"model"
	],
	[
		"sams",
		"SAMLoader",
		"model_name"
	],
	[
		"depthanything3",
		"DownloadAndLoadDepthAnythingV3Model",
		"model"
	],
	[
		"ipadapter",
		"IPAdapterModelLoader",
		"ipadapter_file"
	],
	[
		"nlf",
		"LoadNLFModel",
		"nlf_model"
	],
	[
		"FlashVSR",
		"FlashVSRNode",
		""
	],
	[
		"FlashVSR-v1.1",
		"FlashVSRNode",
		""
	],
	[
		"SEEDVR2",
		"SeedVR2LoadDiTModel",
		"model"
	],
	[
		"LLM/checkpoints",
		"LoadChatGLM3",
		"chatglm3_checkpoint"
	],
	[
		"liveportrait",
		"DownloadAndLoadLivePortraitModels",
		""
	],
	[
		"mimicmotion",
		"DownloadAndLoadMimicMotionModel",
		"model"
	],
	[
		"dwpose",
		"MimicMotionGetPoses",
		""
	],
	[
		"face_parsing",
		"FaceParsingModelLoader(FaceParsing)",
		""
	],
	[
		"rife",
		"RIFE VFI",
		"ckpt_name"
	],
	[
		"UltraShape",
		"UltraShapeLoadModel",
		"checkpoint"
	],
	[
		"detection",
		"OnnxDetectionModelLoader",
		"yolo_model"
	],
	[
		"CogVideo",
		"DownloadAndLoadCogVideoModel",
		""
	],
	[
		"CogVideo/ControlNet",
		"DownloadAndLoadCogVideoControlNet",
		""
	],
	[
		"checkpoints",
		"DynamiCrafterModelLoader",
		"ckpt_name"
	],
	[
		"controlnet",
		"DynamiCrafterCNLoader",
		"ckpt_name"
	],
	[
		"inpaint",
		"INPAINT_LoadInpaintModel",
		"model_name"
	],
	[
		"inpaint",
		"INPAINT_LoadFooocusInpaint",
		"head"
	],
	[
		"inpaint",
		"INPAINT_LoadFooocusInpaint",
		"patch"
	],
	[
		"yolo",
		"LayerMask: ObjectDetectorYOLO8",
		"yolo_model"
	],
	[
		"mediapipe",
		"LivePortraitLoadMediaPipeCropper",
		""
	],
	[
		"superprompt-v1",
		"Superprompt",
		""
	],
	[
		"background_removal",
		"LoadBackgroundRemovalModel",
		"bg_removal_name"
	],
	[
		"frame_interpolation",
		"FrameInterpolationModelLoader",
		"model_name"
	],
	[
		"film",
		"FILM VFI",
		"ckpt_name"
	],
	[
		"atm",
		"ATM VFI",
		"ckpt_name"
	],
	[
		"momo",
		"MOMO VFI",
		"ckpt_name"
	],
	[
		"diffusion_models",
		"MelBandRoFormerModelLoader",
		"model_name"
	],
	[
		"geometry_estimation",
		"LoadMoGeModel",
		"model_name"
	],
	[
		"optical_flow",
		"OpticalFlowLoader",
		"model_name"
	],
	[
		"loras",
		"WanVideoLoraSelect",
		"lora"
	],
	[
		"loras",
		"LTXICLoRALoaderModelOnly",
		"lora_name"
	]
];
// src/utils/widgetBinding.ts
function matchesWidgetName(name, selector) {
	return name !== "" && (typeof selector === "string" ? name === selector : name.search(selector) !== -1);
}
// src/stores/modelToNodeStore.ts
var LEGACY_MODEL_FOLDERS = {
	unet: "diffusion_models",
	clip: "text_encoders",
	t2i_adapter: "controlnet"
};
/** Helper class that defines how to construct a node from a model. */
var ModelNodeProvider = class {
	/** The node definition to use for this model. */
	nodeDef;
	/** The input name or pattern used to select the model widget. */
	key;
	constructor(nodeDef, key) {
		this.nodeDef = nodeDef;
		this.key = key;
	}
};
/** Service for mapping model types (by folder name) to nodes. */
var useModelToNodeStore = defineStore("modelToNode", () => {
	const modelToNodeMap = ref({});
	const nodeDefStore = useNodeDefStore();
	const isReady = computed(() => Object.keys(nodeDefStore.nodeDefsByName).length > 0);
	let registeredNodeDefs;
	const registeredNodeTypes = computed(() => Object.fromEntries(Object.values(modelToNodeMap.value).filter((providers) => providers !== void 0).flat().map((provider) => [provider.nodeDef.name, provider.key])));
	/** Internal computed for efficient reverse lookup: nodeType -> category */
	const nodeTypeToCategory = computed(() => {
		const lookup = {};
		for (const [category, providers] of Object.entries(modelToNodeMap.value)) {
			if (!providers) continue;
			for (const provider of providers) if (!lookup[provider.nodeDef.name]) lookup[provider.nodeDef.name] = category;
		}
		return lookup;
	});
	/** Get set of all registered node types for efficient lookup */
	function getRegisteredNodeTypes() {
		registerDefaults();
		return registeredNodeTypes.value;
	}
	function isModelWidget(nodeType, widgetName) {
		const key = getRegisteredNodeTypes()[nodeType];
		return key !== void 0 && matchesWidgetName(widgetName, key);
	}
	/**
	* Get the category for a given node type.
	* Performs efficient O(1) lookup using cached reverse map.
	* @param nodeType The node type name to find the category for
	* @returns The category name, or undefined if not found
	*/
	function getCategoryForNodeType(nodeType) {
		registerDefaults();
		if (!nodeType || typeof nodeType !== "string") return;
		return nodeTypeToCategory.value[nodeType];
	}
	function findProvidersAlongPath(segments) {
		for (let i = segments.length; i >= 1; i--) {
			const path = segments.slice(0, i).join("/");
			const providers = modelToNodeMap.value[path];
			if (providers && providers.length > 0) return providers;
		}
	}
	function findProvidersWithFallback(modelType) {
		if (!modelType || typeof modelType !== "string") return;
		const [folder, ...rest] = modelType.split("/");
		const mappedFolder = LEGACY_MODEL_FOLDERS[folder];
		return findProvidersAlongPath([folder, ...rest]) ?? (mappedFolder ? findProvidersAlongPath([mappedFolder, ...rest]) : void 0);
	}
	/**
	* Get the node provider for the given model type name.
	* Supports hierarchical lookups: if "parent/child" has no match, falls back to "parent".
	* @param modelType The name of the model type to get the node provider for.
	* @returns The node provider for the given model type name.
	*/
	function getNodeProvider(modelType) {
		if (typeof modelType !== "string") return void 0;
		registerDefaults();
		return findProvidersWithFallback(modelType)?.[0];
	}
	function hasNodeProvider(modelType) {
		return findProvidersWithFallback(modelType)?.[0] !== void 0;
	}
	/**
	* Get the list of all valid node providers for the given model type name.
	* Supports hierarchical lookups: if "parent/child" has no match, falls back to "parent".
	* @param modelType The name of the model type to get the node providers for.
	* @returns The list of all valid node providers for the given model type name.
	*/
	function getAllNodeProviders(modelType) {
		if (typeof modelType !== "string") return [];
		registerDefaults();
		return findProvidersWithFallback(modelType) ?? [];
	}
	/**
	* Register a node provider for the given model type name.
	* @param modelType The name of the model type to register the node provider for.
	* @param nodeProvider The node provider to register.
	*/
	function registerNodeProvider(modelType, nodeProvider) {
		registerDefaults();
		if (!nodeProvider.nodeDef) return;
		(modelToNodeMap.value[modelType] ??= []).push(nodeProvider);
	}
	/**
	* Register a node provider for the given simple names.
	* @param modelType The name of the model type to register the node provider for.
	* @param nodeClass The node class name to register.
	* @param key The key to use for the node input.
	*/
	function quickRegister(modelType, nodeClass, key) {
		registerNodeProvider(modelType, new ModelNodeProvider(nodeDefStore.nodeDefsByName[nodeClass], key));
	}
	function registerDefaults() {
		const { nodeDefsByName } = nodeDefStore;
		if (nodeDefsByName === registeredNodeDefs || Object.keys(nodeDefsByName).length === 0) return;
		registeredNodeDefs = nodeDefsByName;
		for (const [modelType, nodeClass, key] of MODEL_NODE_MAPPINGS) {
			if (!Object.hasOwn(nodeDefsByName, nodeClass)) continue;
			const nodeDef = nodeDefsByName[nodeClass];
			const providers = modelToNodeMap.value[modelType] ??= [];
			if (!providers.some((provider) => provider.nodeDef.name === nodeDef.name && provider.key === key)) providers.push(new ModelNodeProvider(nodeDef, key));
		}
	}
	return {
		modelToNodeMap,
		isReady,
		getRegisteredNodeTypes,
		isModelWidget,
		getCategoryForNodeType,
		getNodeProvider,
		hasNodeProvider,
		getAllNodeProviders,
		registerNodeProvider,
		quickRegister,
		registerDefaults
	};
});
// src/platform/assets/services/assetService.ts
/**
* Maps CivitAI validation error codes to localized error messages
*/
function getLocalizedErrorMessage(errorCode) {
	return {
		FILE_TOO_LARGE: st("assetBrowser.errorFileTooLarge", "File too large"),
		FORMAT_NOT_ALLOWED: st("assetBrowser.errorFormatNotAllowed", "Format not allowed"),
		UNSAFE_PICKLE_SCAN: st("assetBrowser.errorUnsafePickleScan", "Unsafe pickle scan"),
		UNSAFE_VIRUS_SCAN: st("assetBrowser.errorUnsafeVirusScan", "Unsafe virus scan"),
		MODEL_TYPE_NOT_SUPPORTED: st("assetBrowser.errorModelTypeNotSupported", "Model type not supported"),
		INVALID_URL: st("assetBrowser.errorInvalidUrl", "Please provide a URL."),
		INVALID_URL_FORMAT: st("assetBrowser.errorInvalidUrlFormat", "The URL format is invalid. Please check and try again."),
		UNSUPPORTED_SOURCE: st("assetBrowser.errorUnsupportedSource", "This URL is not supported. Only Hugging Face and Civitai URLs are allowed."),
		UNAUTHORIZED: st("assetBrowser.errorUnauthorized", "Please sign in to continue."),
		USER_TOKEN_INVALID: st("assetBrowser.errorUserTokenInvalid", "Your stored API token is invalid or expired. Please update your token in settings."),
		USER_TOKEN_ACCESS_DENIED: st("assetBrowser.errorUserTokenAccessDenied", "Your API token does not have access to this resource. Please check your token permissions."),
		UNAUTHORIZED_SOURCE: st("assetBrowser.errorUnauthorizedSource", "This resource requires authentication. Please add your API token in settings."),
		ACCESS_FORBIDDEN: st("assetBrowser.errorAccessForbidden", "Access to this resource is forbidden."),
		RESOURCE_NOT_FOUND: st("assetBrowser.errorResourceNotFound", "The file was not found. Please check the URL and try again."),
		RATE_LIMITED: st("assetBrowser.errorRateLimited", "Too many requests. Please try again in a few minutes."),
		SOURCE_SERVER_ERROR: st("assetBrowser.errorSourceServerError", "The source server is experiencing issues. Please try again later."),
		NETWORK_TIMEOUT: st("assetBrowser.errorNetworkTimeout", "Request timed out. Please try again."),
		CONNECTION_REFUSED: st("assetBrowser.errorConnectionRefused", "Unable to connect to the source. Please try again later."),
		INVALID_HOST: st("assetBrowser.errorInvalidHost", "The source URL hostname could not be resolved."),
		NETWORK_ERROR: st("assetBrowser.errorNetworkError", "A network error occurred. Please check your connection and try again."),
		REQUEST_CANCELLED: st("assetBrowser.errorRequestCancelled", "Request was cancelled."),
		DOWNLOAD_CANCELLED: st("assetBrowser.errorDownloadCancelled", "Download was cancelled."),
		METADATA_FETCH_FAILED: st("assetBrowser.errorMetadataFetchFailed", "Failed to fetch file information from the source."),
		HTTP_ERROR: st("assetBrowser.errorHttpError", "An error occurred while fetching metadata."),
		SERVICE_UNAVAILABLE: st("assetBrowser.errorServiceUnavailable", "Service temporarily unavailable. Please try again later."),
		INTERNAL_ERROR: st("assetBrowser.errorInternalError", "An unexpected error occurred. Please try again.")
	}[errorCode] || st("assetBrowser.errorUnknown", "Unknown error") || "Unknown error";
}
var ASSETS_ENDPOINT = "/assets";
var ASSETS_SEED_ENDPOINT = "/assets/seed";
var ASSETS_DOWNLOAD_ENDPOINT = "/assets/download";
var ASSETS_EXPORT_ENDPOINT = "/assets/export";
var DEFAULT_LIMIT = 500;
var MAX_PAGINATION_BATCHES = 1e3;
var DEFAULT_EXCLUDED_ASSET_TAGS = [MISSING_TAG];
var EMPTY_PAGE = {
	assets: [],
	total: 0,
	has_more: false
};
var uploadedAssetResponseSchema = assetItemSchema.extend({ created_new: boolean() });
function normalizeAssetTags(tags) {
	return tags.map((tag) => tag.trim()).filter(Boolean);
}
/**
* Orders loader paths as subdirectories before files at every level,
* alphabetical within each group. The asset API returns models in storage
* order, which would otherwise interleave root-level files with folder
* contents in the sidebar tree.
*/
function compareLoaderPaths(a, b) {
	const aSegments = a.split("/");
	const bSegments = b.split("/");
	const sharedDepth = Math.min(aSegments.length, bSegments.length);
	for (let i = 0; i < sharedDepth; i++) {
		const aIsFile = i === aSegments.length - 1;
		if (aIsFile !== (i === bSegments.length - 1)) return aIsFile ? 1 : -1;
		const order = aSegments[i].localeCompare(bSegments[i], void 0, { numeric: true });
		if (order !== 0) return order;
	}
	return 0;
}
var WORKSPACE_LIBRARY_PARAM = "workspace_library";
/**
* Validates asset response data using Zod schema
*/
function validateAssetResponse(data) {
	const result = assetResponseSchema.safeParse(data);
	if (result.success) return result.data;
	const error = fromZodError(result.error);
	throw new Error(`Invalid asset response against zod schema:\n${error}`);
}
function validateUploadedAssetResponse(data) {
	const result = uploadedAssetResponseSchema.safeParse(data);
	if (result.success) return result.data;
	console.error("Invalid asset upload response:", fromZodError(result.error));
	throw new Error(st("assetBrowser.errorUploadFailed", "Failed to upload asset. Please try again."));
}
/**
* Private service for asset-related network requests
* Not exposed globally - used internally by ComfyApi
*/
function createAssetService() {
	const assetChangeListeners = /* @__PURE__ */ new Set();
	/**
	* Model assets bucketed by folder category, built from a single walk of the
	* `models` tag rather than a fetch per category. Shared by the folder list
	* and per-folder listings so the sidebar loads every model in one pass.
	*/
	let modelBuckets = null;
	let modelBucketsRequestId = 0;
	let pendingModelBuckets = null;
	let modelBucketsMode = null;
	/**
	* Discards the cached model buckets so the next read re-walks the models
	* tag. Bumping the request id keeps a walk that was already in flight from
	* repopulating the cache with pre-invalidation data.
	*/
	function invalidateModelBuckets() {
		modelBucketsRequestId++;
		modelBuckets = null;
		pendingModelBuckets = null;
	}
	/**
	* Handles API response with consistent error handling and Zod validation
	*/
	async function handleAssetRequest(options, context) {
		const { includeTags, excludeTags = DEFAULT_EXCLUDED_ASSET_TAGS, limit = DEFAULT_LIMIT, offset, after, includePublic, workspaceLibrary, signal } = options;
		const normalizedIncludeTags = normalizeAssetTags(includeTags);
		const normalizedExcludeTags = normalizeAssetTags(excludeTags);
		const queryParams = new URLSearchParams({
			include_tags: normalizedIncludeTags.join(","),
			limit: limit.toString(),
			...cappedTotalParams()
		});
		if (normalizedExcludeTags.length > 0) queryParams.set("exclude_tags", normalizedExcludeTags.join(","));
		if (after !== void 0) queryParams.set("after", after);
		else if (offset !== void 0 && offset > 0) queryParams.set("offset", offset.toString());
		if (includePublic !== void 0) queryParams.set("include_public", includePublic ? "true" : "false");
		if (workspaceLibrary) queryParams.set(WORKSPACE_LIBRARY_PARAM, "true");
		const url = `${ASSETS_ENDPOINT}?${queryParams.toString()}`;
		const res = signal ? await api.fetchApi(url, { signal }) : await api.fetchApi(url);
		if (!res.ok) throw new Error(`Unable to load ${context}: Server returned ${res.status}. Please try again.`);
		return validateAssetResponse(await res.json());
	}
	/**
	* Walks every `models`-tagged asset once and buckets each into the folder
	* categories `getAssetCategories` resolves for it. A single asset lands in
	* every category it is tagged with (e.g. a shared-root model in both
	* `checkpoints` and `diffusion_models`); an asset covered by `model_type:`
	* tags is grouped by those alone, so a legacy bare-tag twin left over from a
	* partial re-tagging cannot also cross-list it into another folder. Which
	* folders are actually shown is decided by `/experiment/models`; models with
	* no category tag are dropped with a warning rather than hidden silently.
	*/
	async function buildModelBuckets(modelTypeMode) {
		const assets = await getAllAssetsByTag(MODELS_TAG, false);
		const buckets = /* @__PURE__ */ new Map();
		for (const asset of assets) {
			const folders = [...new Set(getAssetCategories(asset, modelTypeMode))];
			if (folders.length === 0) {
				console.warn(`Asset ${asset.id} (${asset.name}) is tagged '${MODELS_TAG}' but has no model category; skipping.`);
				continue;
			}
			if (modelTypeMode && !asset.loader_path) {
				console.warn(`Asset ${asset.id} (${asset.name}) has no loader_path; skipping.`);
				continue;
			}
			const loaderValue = asset.loader_path ?? getAssetFilename(asset);
			if (!assetFilenameSchema.safeParse(loaderValue).success) {
				console.warn(`Asset ${asset.id} (${asset.name}) has an unsafe loader path ('${loaderValue}'); skipping.`);
				continue;
			}
			for (const folder of folders) {
				const bucket = buckets.get(folder);
				if (bucket) bucket.push(asset);
				else buckets.set(folder, [asset]);
			}
		}
		for (const bucket of buckets.values()) bucket.sort((a, b) => compareLoaderPaths(a.loader_path ?? getAssetFilename(a), b.loader_path ?? getAssetFilename(b)));
		return buckets;
	}
	/** Returns the memoized model buckets, walking the models tag on first read. */
	async function loadModelBuckets() {
		const modelTypeMode = useFeatureFlags().flags.supportsModelTypeTags;
		if (modelBucketsMode !== modelTypeMode) invalidateModelBuckets();
		if (modelBuckets) return modelBuckets;
		if (pendingModelBuckets) return pendingModelBuckets;
		modelBucketsMode = modelTypeMode;
		const requestId = ++modelBucketsRequestId;
		const walk = async () => {
			try {
				const buckets = await buildModelBuckets(modelTypeMode);
				if (requestId === modelBucketsRequestId) modelBuckets = buckets;
				return buckets;
			} finally {
				if (requestId === modelBucketsRequestId) pendingModelBuckets = null;
			}
		};
		pendingModelBuckets = walk();
		return pendingModelBuckets;
	}
	/**
	* Gets the models in the specified folder from the single models walk.
	* @param folder The folder to list models from, such as 'checkpoints'
	* @returns The list of model filenames within the specified folder
	*/
	async function getAssetModels(folder) {
		const modelTypeMode = useFeatureFlags().flags.supportsModelTypeTags;
		const buckets = await loadModelBuckets();
		return (buckets.get(folder) ?? buckets.get(folder.split("/")[0])?.filter((asset) => !(modelTypeMode && isModelTypeCovered(asset)) && asset.tags.some((tag) => tag === folder || tag.startsWith(`${folder}/`))) ?? []).map((asset) => ({
			name: asset.loader_path ?? getAssetFilename(asset),
			pathIndex: 0
		}));
	}
	/**
	* Asks the backend to rescan the model roots on disk so newly added files
	* become assets. Fire-and-forget: the scan's fast (insert) phase already
	* writes the category tags and filenames the sidebar needs and is announced
	* by an `assets.seed.fast_complete` websocket event. A 409 means a scan is
	* already running, which will emit the same event, so it is not an error.
	*/
	async function seedModelAssets() {
		const res = await api.fetchApi(ASSETS_SEED_ENDPOINT, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ roots: ["models"] })
		});
		if (!res.ok && res.status !== 409) throw new Error(`Unable to start asset scan: Server returned ${res.status}`);
	}
	/**
	* Subscribes to the backend's scan fast-phase completion broadcast — the
	* moment newly scanned files' tags and loader paths become queryable. The
	* wire-level event name is shared via `ASSETS_SEED_FAST_COMPLETE_EVENT`;
	* consumers receive a callback and an unsubscribe function.
	*/
	function onModelsScanned(callback) {
		const handler = () => {
			callback();
		};
		api.addCustomEventListener(ASSETS_SEED_FAST_COMPLETE_EVENT, handler);
		return () => {
			api.removeCustomEventListener(ASSETS_SEED_FAST_COMPLETE_EVENT, handler);
		};
	}
	/**
	* Checks if a widget input should use the asset browser based on both input name and node comfyClass
	*
	* @param nodeType - The ComfyUI node comfyClass (e.g., 'CheckpointLoaderSimple', 'LoraLoader')
	* @param widgetName - The name of the widget to check (e.g., 'ckpt_name')
	* @returns true if this input should use asset browser
	*/
	function isAssetBrowserEligible(nodeType, widgetName) {
		if (!nodeType || !widgetName) return false;
		return useModelToNodeStore().isModelWidget(nodeType, widgetName);
	}
	/**
	* Whether widget-embedded asset pickers (canvas + Vue node model widgets) are
	* enabled on Comfy Cloud without a deployment: MODEL_NODE_MAPPINGS is maintained for
	* cloud asset tagging. NOT the asset-API gate — that is
	* useFeatureFlags().flags.assetsEnabled.
	*/
	function isWidgetAssetPickerEnabled() {
		return false;
	}
	/**
	* Checks if the asset browser should be used for a given node input.
	* Combines the cloud environment check, user setting, and eligibility check.
	*
	* @param nodeType - The ComfyUI node comfyClass
	* @param widgetName - The name of the widget to check
	* @returns true if this input should use the asset browser
	*/
	function shouldUseWidgetAssetPicker(nodeType, widgetName) {
		return isWidgetAssetPickerEnabled() && isAssetBrowserEligible(nodeType, widgetName);
	}
	/**
	* Gets assets for a specific node type by finding the matching category
	* and fetching all assets with that category tag
	*
	* @param nodeType - The ComfyUI node type (e.g., 'CheckpointLoaderSimple')
	* @param options - Pagination options
	* @param options.limit - Maximum number of assets to return (default: 500)
	* @param options.offset - Number of assets to skip (default: 0)
	* @returns Promise<AssetItem[]> - Full asset objects with preserved metadata
	*/
	async function getAssetsForNodeType(nodeType, options = {}) {
		return (await getAssetsPageForNodeType(nodeType, options)).assets;
	}
	/**
	* Gets one paginated asset response for a specific node type by finding the
	* matching category and fetching assets with that category tag.
	*
	* Unlike {@link getAssetsForNodeType}, the full response envelope is
	* returned so callers can drive keyset cursor pagination from
	* `next_cursor`/`has_more`.
	*
	* @param nodeType - The ComfyUI node type (e.g., 'CheckpointLoaderSimple')
	* @param options - Pagination options
	* @param options.limit - Maximum number of assets to return (default: 500)
	* @param options.offset - Number of assets to skip (ignored when `after` is set)
	* @param options.after - Keyset cursor from a prior response's `next_cursor`
	* @param options.signal - Optional abort signal for cancelling the request
	* @returns Promise<AssetResponse> - Page of assets plus pagination metadata
	*/
	async function getAssetsPageForNodeType(nodeType, { limit = DEFAULT_LIMIT, offset = 0, after, signal } = {}) {
		if (!nodeType || typeof nodeType !== "string") return EMPTY_PAGE;
		const category = useModelToNodeStore().getCategoryForNodeType(nodeType);
		if (!category) return EMPTY_PAGE;
		return await handleAssetRequest({
			includeTags: [MODELS_TAG, category],
			limit,
			offset,
			after,
			includePublic: true,
			signal
		}, `assets for ${nodeType}`);
	}
	/**
	* Gets complete details for a specific asset by ID
	* Calls the detail endpoint which includes user_metadata and all fields
	*
	* @param id - The asset ID
	* @returns Promise<AssetItem> - Complete asset object with user_metadata
	*/
	async function getAssetDetails(id) {
		const res = await api.fetchApi(`${ASSETS_ENDPOINT}/${id}`);
		if (!res.ok) throw new Error(`Unable to load asset details for ${id}: Server returned ${res.status}. Please try again.`);
		const data = await res.json();
		const result = assetItemSchema.safeParse(data);
		if (result.success) return result.data;
		const error = fromZodError(result.error);
		throw new Error(`Invalid asset response against zod schema:\n${error}`);
	}
	/**
	* Gets assets filtered by a specific tag
	*
	* @param tag - The tag to filter by (e.g., 'models', 'input')
	* @param includePublic - Whether to include public assets (default: true)
	* @param options - Pagination options
	* @param options.limit - Maximum number of assets to return (default: 500)
	* @param options.offset - Number of assets to skip (default: 0)
	* @param options.signal - Optional abort signal for cancelling the request
	* @returns Promise<AssetItem[]> - Full asset objects filtered by tag, excluding missing assets
	*/
	async function getAssetsByTag(tag, includePublic = true, { limit = DEFAULT_LIMIT, offset = 0, after, signal } = {}) {
		return (await getAssetsPageByTag(tag, includePublic, {
			limit,
			offset,
			after,
			signal
		})).assets;
	}
	/**
	* Gets one paginated asset response filtered by a specific tag.
	*/
	async function getAssetsPageByTag(tag, includePublic = true, { limit = DEFAULT_LIMIT, offset = 0, after, signal } = {}) {
		return await handleAssetRequest({
			includeTags: [tag],
			limit,
			offset,
			after,
			includePublic,
			signal
		}, `assets for tag ${tag}`);
	}
	async function getWorkspaceLibraryAssetsPage(options = {}) {
		return handleAssetRequest({
			...options,
			includeTags: [MODELS_TAG],
			includePublic: false,
			workspaceLibrary: true
		}, "workspace library models");
	}
	/**
	* Gets every asset for a tag by walking paginated asset API responses.
	*
	* Uses keyset (cursor) pagination: each page is fetched with the prior
	* response's `next_cursor`, which is stable under concurrent inserts/deletes
	* and avoids the duplicate/skip drift that offset paging exhibits when the
	* underlying set changes mid-walk. Falls back to terminating on `has_more`
	* when the server omits `next_cursor`.
	*
	* @param tag - The tag to filter by (e.g., 'models', 'input')
	* @param includePublic - Whether to include public assets (default: true)
	* @param options - Pagination options
	* @param options.limit - Page size for each request (default: 500)
	* @param options.signal - Optional abort signal for cancelling requests
	* @returns Promise<AssetItem[]> - Full asset objects filtered by tag
	*/
	async function getAllAssetsByTag(tag, includePublic = true, { limit = DEFAULT_LIMIT, signal } = {}) {
		return walkAssetPages(`tag '${tag}'`, signal, (after) => getAssetsPageByTag(tag, includePublic, {
			limit: limit > 0 ? limit : DEFAULT_LIMIT,
			after,
			signal
		}));
	}
	async function walkAssetPages(label, signal, fetchPage) {
		const assets = [];
		let after;
		let batchCount = 0;
		for (;;) {
			if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
			if (batchCount++ >= MAX_PAGINATION_BATCHES) {
				console.warn(`Paginated walk for ${label} hit the ${MAX_PAGINATION_BATCHES}-batch backstop; returning a truncated listing.`);
				return assets;
			}
			const data = await fetchPage(after);
			const batch = data.assets;
			if (batch.length === 0) return assets;
			assets.push(...batch);
			if (!data.has_more || !data.next_cursor || data.next_cursor === after) return assets;
			after = data.next_cursor;
		}
	}
	/**
	* Lists the unique loader names in one folder of the workspace library, the ones this deployment's Build runs apart from the ones its model rules block.
	*/
	async function getWorkspaceLibraryModels(folder) {
		const assets = await walkAssetPages(`workspace library folder '${folder}'`, void 0, (after) => handleAssetRequest({
			includeTags: [MODELS_TAG, folder],
			includePublic: false,
			workspaceLibrary: true,
			limit: DEFAULT_LIMIT,
			after
		}, `workspace library models in ${folder}`));
		const [blocked, runnable] = partition(assets, (asset) => asset.blocked_by_model_policy === true);
		return {
			names: loaderNames(runnable),
			blocked: loaderNames(blocked)
		};
	}
	function loaderNames(assets) {
		return uniq(assets.map((asset) => asset.loader_path ?? getAssetFilename(asset)).filter((name) => assetFilenameSchema.safeParse(name).success));
	}
	async function deleteAsset(id) {
		const res = await api.fetchApi(`${ASSETS_ENDPOINT}/${id}`, { method: "DELETE" });
		if (!res.ok && res.status !== 404) throw new Error(`Unable to delete asset ${id}: Server returned ${res.status}`);
		notifyAssetsChanged();
	}
	function notifyAssetsChanged() {
		for (const listener of assetChangeListeners) listener();
	}
	/**
	* Calls back after this client deletes an asset, adds or removes an asset's tags, or an import finishes at once; returns the unsubscribe.
	*/
	function onAssetsChanged(callback) {
		assetChangeListeners.add(callback);
		return () => {
			assetChangeListeners.delete(callback);
		};
	}
	/**
	* Update metadata of an asset by ID
	* Only available in cloud environment
	*
	* @param id - The asset ID (UUID)
	* @param newData - The data to update
	* @returns Promise<AssetUpdated>
	* @throws Error if update fails
	*/
	async function updateAsset(id, newData) {
		const res = await api.fetchApi(`${ASSETS_ENDPOINT}/${id}`, {
			method: "PUT",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(newData)
		});
		if (!res.ok) throw new Error(`Unable to update asset ${id}: Server returned ${res.status}`);
		const newAsset = assetUpdatedSchema.safeParse(await res.json());
		if (newAsset.success) return newAsset.data;
		throw new Error(`Unable to update asset ${id}: Invalid response - ${newAsset.error}`);
	}
	/**
	* Retrieves metadata from a download URL without downloading the file
	*
	* @param url - Download URL to retrieve metadata from (will be URL-encoded)
	* @returns Promise with metadata including content_length, final_url, filename, etc.
	* @throws Error if metadata retrieval fails
	*/
	async function getAssetMetadata(url) {
		const encodedUrl = encodeURIComponent(url);
		const res = await api.fetchApi(`${ASSETS_ENDPOINT}/remote-metadata?url=${encodedUrl}`);
		if (!res.ok) {
			const { code } = await parseErrorResponse(res);
			throw new Error(getLocalizedErrorMessage(code));
		}
		const data = await res.json();
		if (data.validation?.is_valid === false) throw new Error(getLocalizedErrorMessage(data.validation.errors?.[0]?.code || "UNKNOWN_ERROR"));
		return data;
	}
	/**
	* Uploads an asset by providing a URL to download from
	*
	* @param params - Upload parameters
	* @param params.url - HTTP/HTTPS URL to download from
	* @param params.name - Display name (determines extension)
	* @param params.tags - Optional freeform tags
	* @param params.user_metadata - Optional custom metadata object
	* @param params.preview_id - Optional UUID for preview asset
	* @returns Promise<AssetItem & { created_new: boolean }> - Asset object with created_new flag
	* @throws Error if upload fails
	*/
	async function uploadAssetFromUrl(params) {
		const res = await api.fetchApi(ASSETS_ENDPOINT, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(params)
		});
		if (!res.ok) throw new Error(st("assetBrowser.errorUploadFailed", "Failed to upload asset. Please try again."));
		return validateUploadedAssetResponse(await res.json());
	}
	/**
	* Uploads an asset from base64 data
	*
	* @param params - Upload parameters
	* @param params.data - Base64 data URL (e.g., "data:image/png;base64,...")
	* @param params.name - Display name (determines extension)
	* @param params.tags - Optional freeform tags
	* @param params.user_metadata - Optional custom metadata object
	* @returns Promise<AssetItem & { created_new: boolean }> - Asset object with created_new flag
	* @throws Error if upload fails
	*/
	async function uploadAssetFromBase64(params) {
		if (!params.data || !params.data.startsWith("data:")) throw new Error("Invalid data URL: expected a string starting with \"data:\"");
		const blob = await fetch(params.data).then((r) => r.blob());
		const formData = new FormData();
		formData.append("file", blob, params.name);
		if (params.tags) formData.append("tags", JSON.stringify(params.tags));
		if (params.user_metadata) formData.append("user_metadata", JSON.stringify(params.user_metadata));
		const res = await api.fetchApi(ASSETS_ENDPOINT, {
			method: "POST",
			body: formData
		});
		if (!res.ok) throw new Error(`Failed to upload asset from base64: ${res.status} ${res.statusText}`);
		return validateUploadedAssetResponse(await res.json());
	}
	/**
	* Add tags to an asset
	* @param id - The asset ID (UUID)
	* @param tags - Tags to add
	* @returns Promise<TagsOperationResult>
	*/
	async function addAssetTags(id, tags) {
		const res = await api.fetchApi(`${ASSETS_ENDPOINT}/${id}/tags`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ tags })
		});
		if (!res.ok) throw new Error(`Unable to add tags to asset ${id}: Server returned ${res.status}`);
		notifyAssetsChanged();
		const result = await res.json();
		const parseResult = tagsOperationResultSchema.safeParse(result);
		if (!parseResult.success) throw fromZodError(parseResult.error);
		return parseResult.data;
	}
	/**
	* Remove tags from an asset
	* @param id - The asset ID (UUID)
	* @param tags - Tags to remove
	* @returns Promise<TagsOperationResult>
	*/
	async function removeAssetTags(id, tags) {
		const res = await api.fetchApi(`${ASSETS_ENDPOINT}/${id}/tags`, {
			method: "DELETE",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ tags })
		});
		if (!res.ok) throw new Error(`Unable to remove tags from asset ${id}: Server returned ${res.status}`);
		notifyAssetsChanged();
		const result = await res.json();
		const parseResult = tagsOperationResultSchema.safeParse(result);
		if (!parseResult.success) throw fromZodError(parseResult.error);
		return parseResult.data;
	}
	/**
	* Uploads an asset asynchronously using the /api/assets/download endpoint
	* Returns immediately with either the asset (if already exists) or a task to track
	*
	* @param params - Upload parameters
	* @param params.source_url - HTTP/HTTPS URL to download from
	* @param params.tags - Optional freeform tags
	* @param params.user_metadata - Optional custom metadata object
	* @param params.preview_id - Optional UUID for preview asset
	* @returns Promise<AsyncUploadResponse> - Either sync asset or async task info
	* @throws Error if upload fails
	*/
	async function uploadAssetAsync(params) {
		const res = await api.fetchApi(ASSETS_DOWNLOAD_ENDPOINT, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(params)
		});
		if (!res.ok) throw new Error(st("assetBrowser.errorUploadFailed", "Failed to upload asset. Please try again."));
		const data = await res.json();
		if (res.status === 202) {
			const result = asyncUploadResponseSchema.safeParse({
				type: "async",
				task: data
			});
			if (!result.success) throw new Error(st("assetBrowser.errorUploadFailed", "Failed to parse async upload response. Please try again."));
			if (result.data.type === "async" && result.data.task.status === "completed") notifyAssetsChanged();
			return result.data;
		}
		const result = asyncUploadResponseSchema.safeParse({
			type: "sync",
			asset: data
		});
		if (!result.success) throw new Error(st("assetBrowser.errorUploadFailed", "Failed to parse sync upload response. Please try again."));
		notifyAssetsChanged();
		return result.data;
	}
	async function importPublishedAssets(body) {
		let response;
		try {
			response = await api.fetchApi("/assets/import", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(body)
			});
		} catch (error) {
			reportError(error, {
				errorType: "failure_importing_published_assets",
				surface: "assets"
			});
			return {
				ok: false,
				status: null
			};
		}
		return response.ok ? { ok: true } : {
			ok: false,
			status: response.status
		};
	}
	async function createAssetExport(params) {
		const res = await api.fetchApi(ASSETS_EXPORT_ENDPOINT, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(params)
		});
		if (!res.ok) throw new Error(`Failed to create asset export: ${res.status}`);
		return await res.json();
	}
	async function getExportDownloadUrl(exportName) {
		const res = await api.fetchApi(`/assets/exports/${exportName}`);
		if (!res.ok) throw new Error(`Failed to get export download URL: ${res.status}`);
		return await res.json();
	}
	return {
		getAssetModels,
		invalidateModelBuckets,
		onModelsScanned,
		seedModelAssets,
		isWidgetAssetPickerEnabled,
		isAssetBrowserEligible,
		shouldUseWidgetAssetPicker,
		getAssetsForNodeType,
		getAssetsPageForNodeType,
		getAssetDetails,
		getAssetsByTag,
		getAssetsPageByTag,
		getAllAssetsByTag,
		getWorkspaceLibraryModels,
		getWorkspaceLibraryAssetsPage,
		deleteAsset,
		onAssetsChanged,
		updateAsset,
		addAssetTags,
		removeAssetTags,
		getAssetMetadata,
		uploadAssetFromUrl,
		uploadAssetFromBase64,
		uploadAssetAsync,
		importPublishedAssets,
		createAssetExport,
		getExportDownloadUrl
	};
}
var assetService = createAssetService();
// packages/api-client/src/taskSchema.ts
var zTaskStatus = union([zTaskResponse$1.shape.status, literal("cancelled")]);
var zTaskResponse = zTaskResponse$1.extend({ status: zTaskStatus });
// src/platform/tasks/services/taskService.ts
var TASKS_ENDPOINT = "/tasks";
/**
* Result payload of a `task:download_file` task.
*
* `/tasks` is shared by every task type, so `TaskResponse.result` stays the
* generated opaque record and each caller parses the shape its own task type
* produces. Narrowing `result` on the shared response instead makes `getTask`
* reject every other task type's result, which silently disables
* reconciliation for those callers.
*/
var zDownloadFileResult = object({
	success: boolean(),
	file_path: string().optional(),
	bytes_downloaded: number().optional(),
	content_type: string().optional(),
	hash: string().optional(),
	filename: string().optional(),
	asset_id: string().optional(),
	metadata: record(string(), unknown()).optional(),
	error: string().optional()
});
/** Returns the download-file result, or `undefined` if it is absent or malformed. */
function parseDownloadFileResult(result) {
	const parsed = zDownloadFileResult.safeParse(result);
	return parsed.success ? parsed.data : void 0;
}
/**
* A `getTask` failure that proves the task row no longer exists, as opposed to
* a transient failure worth retrying. Callers tracking a task that can never
* reach a terminal status need to tell those apart to stop polling it.
*/
var TaskNotFoundError = class extends Error {
	constructor(taskId) {
		super(`Task not found: ${taskId}`);
		this.name = "TaskNotFoundError";
	}
};
function createTaskService() {
	async function getTask(taskId) {
		try {
			const res = await api.fetchApi(`${TASKS_ENDPOINT}/${encodeURIComponent(taskId)}`);
			if (!res.ok) return {
				ok: false,
				error: res.status === 404 ? new TaskNotFoundError(taskId) : /* @__PURE__ */ new Error(`Failed to get task ${taskId}: ${res.status}`)
			};
			const data = await res.json();
			const result = zTaskResponse.safeParse(data);
			if (!result.success) return {
				ok: false,
				error: new Error(fromZodError(result.error).message)
			};
			return {
				ok: true,
				value: result.data
			};
		} catch (error) {
			return {
				ok: false,
				error: toError(error)
			};
		}
	}
	async function cancelTask(taskId) {
		try {
			const res = await api.fetchApi(`${TASKS_ENDPOINT}/${encodeURIComponent(taskId)}`, { method: "DELETE" });
			if (res.status === 404) return {
				ok: true,
				value: "missing"
			};
			if (res.status === 409) return {
				ok: true,
				value: "not-cancellable"
			};
			if (!res.ok) return {
				ok: false,
				error: /* @__PURE__ */ new Error(`Failed to cancel task ${taskId}: ${res.status}`)
			};
			return {
				ok: true,
				value: "cancelling"
			};
		} catch (error) {
			return {
				ok: false,
				error: toError(error)
			};
		}
	}
	return {
		getTask,
		cancelTask
	};
}
var taskService = createTaskService();
// src/platform/assets/stores/assetDownloadStore.ts
var activeStatuses = /* @__PURE__ */ new Set(["created", "running"]);
var finishedStatuses = /* @__PURE__ */ new Set([
	"completed",
	"failed",
	"cancelled",
	"cancellation_unconfirmed"
]);
var recheckableStatuses = /* @__PURE__ */ new Set([
	"created",
	"running",
	"failed",
	"cancellation_pending"
]);
var reconcilableTaskStatuses = /* @__PURE__ */ new Set([
	"completed",
	"failed",
	"cancelled"
]);
var wireTaskStatuses = /* @__PURE__ */ new Set([
	"created",
	"running",
	"completed",
	"failed",
	"cancelled"
]);
function isDownloadActive(status) {
	return activeStatuses.has(status);
}
function isDownloadCancelled(status) {
	return status === "cancellation_pending" || status === "cancellation_unconfirmed" || status === "cancelled";
}
function isDownloadFinished(status) {
	return finishedStatuses.has(status);
}
function isDownloadRecheckable(status) {
	return recheckableStatuses.has(status);
}
var STALE_THRESHOLD_MS = 1e4;
var POLL_INTERVAL_MS = 1e4;
/**
* `cancellation_pending` is not a finished status, so the dialog withholds its
* Close control while a download is in it. Bounding how long we wait for the
* backend to confirm keeps a backend that accepts the DELETE and then never
* reports a terminal status from pinning the toast open until a page reload.
*/
var MAX_CANCELLATION_RECONCILE_ATTEMPTS = 6;
var MAX_TASK_NOT_FOUND_ATTEMPTS = 2;
var MAX_FAILED_RECONCILE_ATTEMPTS = 30;
var MAX_DISMISSED_DOWNLOADS = 256;
function generateDownloadTrackingPlaceholder(taskId, modelType, assetName, source) {
	return {
		taskId,
		modelType,
		source,
		assetName,
		bytesTotal: 0,
		bytesDownloaded: 0,
		progress: 0,
		status: "created",
		lastUpdate: Date.now()
	};
}
function trackedFields(existing) {
	return {
		modelType: existing?.modelType,
		source: existing?.source
	};
}
function shouldIgnoreDownloadUpdate(currentStatus, nextStatus) {
	if (currentStatus === "completed") return true;
	if (currentStatus === "cancelled") return nextStatus !== "completed";
	if (currentStatus === "cancellation_pending") return !reconcilableTaskStatuses.has(nextStatus);
	if (currentStatus === "cancellation_unconfirmed") return activeStatuses.has(nextStatus);
	return false;
}
/**
* Settle a cancellation the backend will never confirm. `cancelled` is not
* immutable in `shouldIgnoreDownloadUpdate`, so a later authoritative
* `completed` still replaces it; the stale error from any premature `failed`
* message is dropped because it no longer describes this entry.
*/
function finalizeCancellation(download) {
	download.status = "cancelled";
	download.error = void 0;
	download.lastUpdate = Date.now();
}
/**
* Record a reconciliation attempt that left a pending cancellation unresolved,
* exposing an unconfirmed but dismissible state once the attempts are
* exhausted. A later WebSocket completion can still replace it, but polling
* stops once the bounded reconciliation window is exhausted.
*/
function noteAuthoritativePendingCancellation(download) {
	if (download.status !== "cancellation_pending") return;
	const attempts = (download.cancellationReconcileAttempts ?? 0) + 1;
	download.cancellationReconcileAttempts = attempts;
	if (attempts >= MAX_CANCELLATION_RECONCILE_ATTEMPTS) {
		download.status = "cancellation_unconfirmed";
		download.lastUpdate = Date.now();
	}
}
function resultValue(value, fallback) {
	return value === void 0 ? fallback : value;
}
function requiredResultValue(value, fallback) {
	return value === void 0 ? fallback : value;
}
function createReconciledDownloadMessage(download, task) {
	const reconciledResult = parseDownloadFileResult(task.result) ?? {};
	const assetId = resultValue(reconciledResult.asset_id, download.assetId);
	const assetName = requiredResultValue(reconciledResult.filename, download.assetName);
	const bytesDownloaded = requiredResultValue(reconciledResult.bytes_downloaded, download.bytesDownloaded);
	const error = resultValue(task.error_message, reconciledResult.error);
	return {
		task_id: download.taskId,
		asset_id: assetId,
		asset_name: assetName,
		bytes_total: download.bytesTotal,
		bytes_downloaded: bytesDownloaded,
		progress: task.status === "completed" ? 100 : download.progress,
		status: task.status,
		error
	};
}
function canCancelDownload(download, isCancelling) {
	if (!download || isCancelling || download.source === "build") return false;
	return activeStatuses.has(download.status) || download.status === "failed";
}
function isSettledDownload(download) {
	return download.status === "completed" || download.status === "cancelled" || download.status === "cancellation_unconfirmed";
}
function beginPendingCancellation(download) {
	download.status = "cancellation_pending";
	download.error = void 0;
	download.cancellationReconcileAttempts = 0;
	download.lastUpdate = Date.now();
}
function settleUnknownDownloadStatus(existing, data) {
	if (!existing || isSettledDownload(existing) || existing.status === "cancellation_pending" || existing.status === "failed") return;
	existing.status = "failed";
	existing.error = data.error || `Unknown task status: ${data.status}`;
	existing.lastUpdate = Date.now();
}
var useAssetDownloadStore = defineStore("assetDownload", () => {
	const downloads = ref(/* @__PURE__ */ new Map());
	const cancellingTaskIds = ref(/* @__PURE__ */ new Set());
	const reconcilingTasks = /* @__PURE__ */ new Map();
	const dismissedPendingDownloads = /* @__PURE__ */ new Map();
	const taskNotFoundAttempts = /* @__PURE__ */ new Map();
	const unavailableTaskIds = reactive(/* @__PURE__ */ new Set());
	const failedReconcileAttempts = reactive(/* @__PURE__ */ new Map());
	const settledFailureTaskIds = reactive(/* @__PURE__ */ new Set());
	const lastCompletedDownload = ref(null);
	const downloadList = computed(() => Array.from(downloads.value.values()));
	const activeDownloads = computed(() => downloadList.value.filter((download) => isDownloadActive(download.status)));
	const finishedDownloads = computed(() => downloadList.value.filter((download) => isDownloadFinished(download.status)));
	const unacknowledgedDownloads = computed(() => finishedDownloads.value.filter((d) => d.status === "completed" && d.assetId && !d.acknowledged));
	const sessionDownloadCount = computed(() => unacknowledgedDownloads.value.length);
	const hasActiveDownloads = computed(() => activeDownloads.value.length > 0);
	const hasDownloads = computed(() => downloads.value.size > 0);
	const hasPendingCancellation = computed(() => downloadList.value.some((download) => download.status === "cancellation_pending"));
	const recheckableDownloads = computed(() => downloadList.value.filter((download) => download.source !== "build" && isDownloadRecheckable(download.status) && !unavailableTaskIds.has(download.taskId) && !settledFailureTaskIds.has(download.taskId)));
	const hasRecheckableDownloads = computed(() => recheckableDownloads.value.length > 0);
	function isDownloadedThisSession(assetId) {
		return unacknowledgedDownloads.value.some((d) => d.assetId === assetId);
	}
	function acknowledgeAsset(assetId) {
		for (const download of downloads.value.values()) if (download.assetId === assetId) download.acknowledged = true;
	}
	function trackDownload(taskId, modelType, assetName, { source } = {}) {
		const existing = downloads.value.get(taskId);
		if (existing) {
			if (existing.modelType) return;
			existing.modelType = modelType;
			existing.source = source;
			if (existing.status === "completed") lastCompletedDownload.value = {
				taskId,
				modelType,
				timestamp: Date.now()
			};
			return;
		}
		dismissedPendingDownloads.delete(taskId);
		taskNotFoundAttempts.delete(taskId);
		unavailableTaskIds.delete(taskId);
		failedReconcileAttempts.delete(taskId);
		settledFailureTaskIds.delete(taskId);
		downloads.value.set(taskId, generateDownloadTrackingPlaceholder(taskId, modelType, assetName, source));
	}
	function rememberDismissedDownload(download) {
		dismissedPendingDownloads.delete(download.taskId);
		dismissedPendingDownloads.set(download.taskId, {
			modelType: download.modelType,
			completionNotified: download.status === "completed"
		});
		while (dismissedPendingDownloads.size > MAX_DISMISSED_DOWNLOADS) {
			const oldestTaskId = dismissedPendingDownloads.keys().next().value;
			if (oldestTaskId === void 0) break;
			dismissedPendingDownloads.delete(oldestTaskId);
		}
	}
	function consumeDismissedDownload(data) {
		if (!dismissedPendingDownloads.has(data.task_id)) return false;
		const dismissed = dismissedPendingDownloads.get(data.task_id);
		if (data.status === "completed" && dismissed?.modelType && !dismissed.completionNotified) {
			lastCompletedDownload.value = {
				taskId: data.task_id,
				modelType: dismissed.modelType,
				timestamp: Date.now()
			};
			dismissed.completionNotified = true;
		}
		return true;
	}
	function handleAssetDownload(e) {
		const data = e.detail;
		if (consumeDismissedDownload(data)) return;
		const existing = downloads.value.get(data.task_id);
		if (!wireTaskStatuses.has(data.status)) {
			settleUnknownDownloadStatus(existing, data);
			return;
		}
		if (shouldIgnoreDownloadUpdate(existing?.status, data.status)) return;
		if (activeStatuses.has(data.status)) {
			taskNotFoundAttempts.delete(data.task_id);
			unavailableTaskIds.delete(data.task_id);
			failedReconcileAttempts.delete(data.task_id);
			settledFailureTaskIds.delete(data.task_id);
		}
		const download = {
			taskId: data.task_id,
			assetId: data.asset_id,
			assetName: data.asset_name,
			bytesTotal: data.bytes_total,
			bytesDownloaded: data.bytes_downloaded,
			progress: data.progress,
			status: data.status,
			error: data.error,
			lastUpdate: Date.now(),
			...trackedFields(existing)
		};
		downloads.value.set(data.task_id, download);
		if (data.status === "completed" && download.modelType) lastCompletedDownload.value = {
			taskId: data.task_id,
			modelType: download.modelType,
			timestamp: Date.now()
		};
	}
	function handleTaskNotFound(download) {
		if (download.status === "cancellation_pending") {
			taskNotFoundAttempts.delete(download.taskId);
			finalizeCancellation(download);
			return;
		}
		const attempts = (taskNotFoundAttempts.get(download.taskId) ?? 0) + 1;
		taskNotFoundAttempts.set(download.taskId, attempts);
		if (attempts < MAX_TASK_NOT_FOUND_ATTEMPTS) {
			download.lastUpdate = Date.now();
			return;
		}
		taskNotFoundAttempts.delete(download.taskId);
		unavailableTaskIds.add(download.taskId);
		download.status = "failed";
		download.error = t("progressToast.taskUnavailable");
		download.lastUpdate = Date.now();
	}
	async function runReconciliation(download) {
		const result = await taskService.getTask(download.taskId);
		if (downloads.value.get(download.taskId) !== download) return;
		if (!result.ok) {
			if (result.error instanceof TaskNotFoundError) handleTaskNotFound(download);
			else taskNotFoundAttempts.delete(download.taskId);
			return;
		}
		taskNotFoundAttempts.delete(download.taskId);
		unavailableTaskIds.delete(download.taskId);
		const task = result.value;
		if (download.status === "cancellation_pending" && activeStatuses.has(task.status)) {
			noteAuthoritativePendingCancellation(download);
			return;
		}
		const message = createReconciledDownloadMessage(download, task);
		if (!message) {
			download.lastUpdate = Date.now();
			noteAuthoritativePendingCancellation(download);
			return;
		}
		if (task.status === "failed") {
			const attempts = (failedReconcileAttempts.get(download.taskId) ?? 0) + 1;
			failedReconcileAttempts.set(download.taskId, attempts);
			if (attempts >= MAX_FAILED_RECONCILE_ATTEMPTS) settledFailureTaskIds.add(download.taskId);
		} else {
			failedReconcileAttempts.delete(download.taskId);
			settledFailureTaskIds.delete(download.taskId);
		}
		handleAssetDownload(new CustomEvent("asset_download", { detail: message }));
	}
	async function reconcileDownload(download, rereadAfterInFlight = false) {
		const inFlight = reconcilingTasks.get(download.taskId);
		if (inFlight) {
			if (!rereadAfterInFlight) return;
			await inFlight;
			const latest = downloads.value.get(download.taskId);
			if (!latest || isSettledDownload(latest)) return;
			download = latest;
		}
		const reconciliation = runReconciliation(download);
		reconcilingTasks.set(download.taskId, reconciliation);
		try {
			await reconciliation;
		} finally {
			if (reconcilingTasks.get(download.taskId) === reconciliation) reconcilingTasks.delete(download.taskId);
		}
	}
	async function pollStaleDownloads() {
		const now = Date.now();
		const staleDownloads = recheckableDownloads.value.filter((d) => now - d.lastUpdate >= STALE_THRESHOLD_MS);
		if (staleDownloads.length === 0) return;
		await Promise.all(staleDownloads.map((download) => reconcileDownload(download)));
	}
	const { pause, resume } = useIntervalFn(() => void pollStaleDownloads(), POLL_INTERVAL_MS, { immediate: false });
	watch(hasRecheckableDownloads, (hasRecheckable) => {
		if (hasRecheckable) resume();
		else pause();
	}, { immediate: true });
	api.addEventListener("asset_download", handleAssetDownload);
	function clearFinishedDownloads() {
		for (const download of finishedDownloads.value) {
			rememberDismissedDownload(download);
			taskNotFoundAttempts.delete(download.taskId);
			unavailableTaskIds.delete(download.taskId);
			failedReconcileAttempts.delete(download.taskId);
			settledFailureTaskIds.delete(download.taskId);
			downloads.value.delete(download.taskId);
		}
	}
	function clearDismissibleDownloads() {
		for (const download of downloadList.value) if (isDownloadFinished(download.status) || download.status === "cancellation_pending") {
			rememberDismissedDownload(download);
			taskNotFoundAttempts.delete(download.taskId);
			unavailableTaskIds.delete(download.taskId);
			failedReconcileAttempts.delete(download.taskId);
			settledFailureTaskIds.delete(download.taskId);
			downloads.value.delete(download.taskId);
		}
	}
	function buildModelsOf(releaseId) {
		return downloadList.value.filter((download) => download.source === "build" && download.releaseId === releaseId);
	}
	function trackBuildModels(releaseId, names, buildStep = { kind: "building" }) {
		for (const name of new Set(names)) {
			const taskId = `build:${releaseId}:${name}`;
			if (downloads.value.has(taskId)) continue;
			downloads.value.set(taskId, {
				taskId,
				assetName: name,
				bytesTotal: 0,
				bytesDownloaded: 0,
				progress: 0,
				status: "running",
				source: "build",
				releaseId,
				buildStep,
				lastUpdate: Date.now()
			});
		}
	}
	function updateBuildModels(releaseId, update) {
		for (const download of buildModelsOf(releaseId)) {
			download.status = update.status;
			download.buildStep = "buildStep" in update ? update.buildStep : void 0;
			download.error = "error" in update ? update.error : void 0;
			download.progress = update.status === "completed" ? 1 : 0;
			download.lastUpdate = Date.now();
		}
	}
	function dropBuildModels(releaseId) {
		for (const download of buildModelsOf(releaseId)) if (isDownloadActive(download.status)) downloads.value.delete(download.taskId);
	}
	function forgetBuildModels(releaseId) {
		for (const download of downloadList.value) if (download.source === "build" && (releaseId === void 0 || download.releaseId === releaseId)) downloads.value.delete(download.taskId);
	}
	async function cancelDownload(taskId) {
		if (!canCancelDownload(downloads.value.get(taskId), cancellingTaskIds.value.has(taskId))) return {
			ok: true,
			value: false
		};
		cancellingTaskIds.value.add(taskId);
		try {
			const result = await taskService.cancelTask(taskId);
			if (!result.ok) return result;
			const current = downloads.value.get(taskId);
			if (!current) return {
				ok: true,
				value: false
			};
			if (isSettledDownload(current)) return {
				ok: true,
				value: result.value === "cancelling"
			};
			unavailableTaskIds.delete(taskId);
			failedReconcileAttempts.delete(taskId);
			settledFailureTaskIds.delete(taskId);
			if (result.value === "missing") {
				beginPendingCancellation(current);
				await reconcileDownload(current, true);
				const latest = downloads.value.get(taskId);
				if (!latest) return {
					ok: true,
					value: false
				};
				if (latest.status === "cancelled") return {
					ok: true,
					value: true
				};
				return {
					ok: true,
					value: false
				};
			}
			if (result.value === "not-cancellable") {
				await reconcileDownload(current, true);
				return {
					ok: true,
					value: false
				};
			}
			beginPendingCancellation(current);
			return {
				ok: true,
				value: true
			};
		} finally {
			cancellingTaskIds.value.delete(taskId);
		}
	}
	return {
		trackBuildModels,
		updateBuildModels,
		dropBuildModels,
		forgetBuildModels,
		activeDownloads,
		finishedDownloads,
		hasActiveDownloads,
		hasDownloads,
		hasPendingCancellation,
		downloadList,
		lastCompletedDownload,
		sessionDownloadCount,
		trackDownload,
		cancellingTaskIds,
		cancelDownload,
		clearDismissibleDownloads,
		clearFinishedDownloads,
		isDownloadedThisSession,
		acknowledgeAsset
	};
});
// src/platform/workspace/stores/deploymentLibraryModelsStore.ts
var NO_NAMES = [];
var UNREAD_FOLDER = {
	names: NO_NAMES,
	blocked: NO_NAMES,
	status: "loading"
};
var WORKER_MODEL_FOLDERS = /* @__PURE__ */ new Set([
	"checkpoints",
	"loras",
	"vae",
	"vae_approx",
	"controlnet",
	"t2i_adapter",
	"clip",
	"clip_vision",
	"text_encoders",
	"diffusion_models",
	"unet",
	"upscale_models",
	"latent_upscale_models",
	"embeddings",
	"hypernetworks",
	"style_models",
	"gligen",
	"photomaker",
	"model_patches",
	"audio_encoders",
	"background_removal",
	"frame_interpolation",
	"geometry_estimation",
	"optical_flow",
	"detection"
]);
function deploymentDownloads(folder, name) {
	return pendingServerFact("BE-24448", !!useDeploymentPickStore().bootDeployment && WORKER_MODEL_FOLDERS.has(folder) && (name === void 0 || !name.startsWith(".") && !/[/\\\0]/.test(name) && !name.includes("..") && name.toLowerCase().endsWith(".safetensors")));
}
/** The workspace library's model names by folder, offered after the Release's in a deployment's loader dropdowns, and apart from them the names the Build's model rules block. */
var useDeploymentLibraryModelsStore = defineStore("deploymentLibraryModels", () => {
	const { flags } = useFeatureFlags();
	const workspaceStore = useTeamWorkspaceStore();
	const downloads = useAssetDownloadStore();
	const folders = shallowReactive(/* @__PURE__ */ new Map());
	const watchedFolders = /* @__PURE__ */ new Map();
	const latestRequest = /* @__PURE__ */ new Map();
	const listeners = effectScope();
	let generation = 0;
	function loadWatchedFolders() {
		for (const folder of watchedFolders.keys()) if (!folders.has(folder)) refresh(folder);
	}
	watch(() => workspaceStore.workspaceId, () => {
		generation++;
		folders.clear();
		latestRequest.clear();
		loadWatchedFolders();
	}, { flush: "sync" });
	watch(() => flags.runtimeLibraryModelsEnabled, (enabled) => {
		if (enabled) {
			loadWatchedFolders();
			return;
		}
		generation++;
		folders.clear();
		latestRequest.clear();
	}, { flush: "sync" });
	watch(() => downloads.lastCompletedDownload, (completed) => {
		if (!completed || !folders.has(completed.modelType)) return;
		refresh(completed.modelType);
	});
	onScopeDispose(assetService.onAssetsChanged(refreshLoaded));
	function folderFor(nodeType, widgetName) {
		if (!assetService.isAssetBrowserEligible(nodeType, widgetName)) return;
		const folder = useModelToNodeStore().getCategoryForNodeType(nodeType);
		return folder && deploymentDownloads(folder) ? folder : void 0;
	}
	function refresh(folder) {
		if (!flags.runtimeLibraryModelsEnabled || !workspaceStore.workspaceId) return;
		const startedIn = generation;
		const request = (latestRequest.get(folder) ?? 0) + 1;
		latestRequest.set(folder, request);
		const isCurrent = () => startedIn === generation && latestRequest.get(folder) === request;
		const previous = folders.get(folder) ?? UNREAD_FOLDER;
		const entry = {
			...previous,
			status: previous.status === "ready" ? "ready" : "loading"
		};
		folders.set(folder, entry);
		assetService.getWorkspaceLibraryModels(folder).then(({ names, blocked }) => {
			if (!isCurrent()) return;
			const downloadable = (name) => deploymentDownloads(folder, name);
			folders.set(folder, {
				names: names.filter(downloadable),
				blocked: blocked.filter(downloadable),
				status: "ready"
			});
		}, (err) => {
			if (!isCurrent()) return;
			folders.set(folder, {
				...entry,
				status: "error"
			});
			reportError(err, {
				surface: "workspace",
				errorType: "error_loading_library_models",
				level: "warning",
				tags: { folder }
			});
		});
	}
	function refreshLoaded() {
		for (const folder of folders.keys()) refresh(folder);
	}
	function loaded(folder) {
		return flags.runtimeLibraryModelsEnabled ? folders.get(folder) : void 0;
	}
	function namesIn(folder) {
		return loaded(folder)?.names ?? NO_NAMES;
	}
	function blockedIn(folder) {
		return loaded(folder)?.blocked ?? NO_NAMES;
	}
	function statusOf(folder) {
		return loaded(folder)?.status ?? "ready";
	}
	function hasLoaded(folder) {
		return loaded(folder)?.status === "ready";
	}
	/**
	* Loads the folder and calls back each time its names change, until the returned stop is called.
	*/
	function watchFolder(folder, onChange) {
		watchedFolders.set(folder, (watchedFolders.get(folder) ?? 0) + 1);
		if (!folders.has(folder)) refresh(folder);
		const stopWatch = listeners.run(() => watch(() => namesIn(folder), onChange));
		let stopped = false;
		return () => {
			if (stopped) return;
			stopped = true;
			stopWatch?.();
			const count = (watchedFolders.get(folder) ?? 1) - 1;
			if (count > 0) watchedFolders.set(folder, count);
			else watchedFolders.delete(folder);
		};
	}
	function waitForSettled(folder) {
		if (statusOf(folder) !== "loading") return Promise.resolve();
		return new Promise((resolve) => {
			const stop = listeners.run(() => watch(() => [flags.runtimeLibraryModelsEnabled, folders.get(folder)], () => {
				if (statusOf(folder) === "loading") return;
				stop?.();
				resolve();
			}));
			if (!stop) resolve();
		});
	}
	return {
		folderFor,
		watchFolder,
		namesIn,
		blockedIn,
		statusOf,
		hasLoaded,
		waitForSettled,
		refresh,
		refreshLoaded
	};
});
// src/platform/assets/types/outputAssetMetadata.ts
/**
* Type guard to check if metadata is OutputAssetMetadata
*/
function isOutputAssetMetadata(metadata) {
	return !!metadata && typeof metadata.jobId === "string" && typeof metadata.subfolder === "string";
}
/**
* Safely extract output asset metadata
*/
function getOutputAssetMetadata(userMetadata) {
	if (isOutputAssetMetadata(userMetadata)) return userMetadata;
	return null;
}
// src/platform/assets/utils/outputKeyUtil.ts
function getOutputKey({ nodeId, subfolder, filename }) {
	if (nodeId == null || subfolder == null || !filename) return null;
	return JSON.stringify([
		String(nodeId),
		subfolder,
		filename
	]);
}
// src/platform/queue/services/jobOutputCache.ts
var import_quick_lru = /* @__PURE__ */ __toESM(require_quick_lru(), 1);
var MAX_TASK_CACHE_SIZE = 50;
var MAX_JOB_DETAIL_CACHE_SIZE = 50;
var MAX_JOB_ASSETS_CACHE_SIZE = 50;
var taskCache = new import_quick_lru.default({ maxSize: MAX_TASK_CACHE_SIZE });
var jobDetailCache = new import_quick_lru.default({ maxSize: MAX_JOB_DETAIL_CACHE_SIZE });
new import_quick_lru.default({ maxSize: MAX_JOB_ASSETS_CACHE_SIZE });
var inFlightJobDetails = /* @__PURE__ */ new Map();
var latestTaskRequestId = null;
function findActiveIndex(items, url) {
	return findResultIndexByUrl(items, url);
}
/**
* Gets previewable outputs for a task, with lazy loading, caching, and request deduping.
* Returns null if a newer request superseded this one while loading.
*/
async function getOutputsForTask(task) {
	const requestId = task.jobId;
	latestTaskRequestId = requestId;
	const outputsCount = task.outputsCount ?? 0;
	if (!(task.isHistory && outputsCount > 1)) return [...task.previewableOutputs];
	const cached = taskCache.get(requestId);
	if (cached) return [...cached.previewableOutputs];
	try {
		const detail = await getJobDetail(task.jobId);
		if (!detail?.outputs || Object.keys(detail.outputs).length === 0) {
			jobDetailCache.delete(requestId);
			return latestTaskRequestId === requestId ? [...task.previewableOutputs] : null;
		}
		if (latestTaskRequestId !== requestId) return null;
		const loadedTask = new TaskItemImpl(task.job, detail.outputs);
		taskCache.set(requestId, loadedTask);
		return [...loadedTask.previewableOutputs];
	} catch (error) {
		if (latestTaskRequestId !== requestId) return null;
		console.warn("Failed to load full outputs, using preview:", error);
		return [...task.previewableOutputs];
	}
}
function getPreviewableOutputs(outputs) {
	if (!outputs) return [];
	return filterPreviewableResults(parseTaskOutput(outputs));
}
function getPreviewableOutputsFromJobDetail(jobDetail) {
	return getPreviewableOutputs(jobDetail?.outputs);
}
async function getJobDetail(jobId) {
	const cached = jobDetailCache.get(jobId);
	if (cached) return cached;
	const inFlight = inFlightJobDetails.get(jobId);
	if (inFlight) return inFlight;
	const request = api.getJobDetail(jobId).then((detail) => {
		if (detail) jobDetailCache.set(jobId, detail);
		return detail;
	}).catch((error) => {
		console.warn("Failed to fetch job detail:", error);
	}).finally(() => inFlightJobDetails.delete(jobId));
	inFlightJobDetails.set(jobId, request);
	return request;
}
async function getJobWorkflow(jobId) {
	const detail = await getJobDetail(jobId);
	return await extractWorkflow(detail);
}
/**
* The API-format graph a job stores, available only for jobs that embed no
* editor workflow. Returned unvalidated — see `extractApiPrompt`.
*/
async function getJobApiPrompt(jobId) {
	const detail = await getJobDetail(jobId);
	return extractApiPrompt(detail);
}
// src/platform/assets/adapters/outputAssetResolver.ts
var storedOutputIdentityKey = Symbol("storedOutputIdentity");
function withStoredOutputIdentity(item, { type, hash }) {
	if (!type) return item;
	const identity = {
		type,
		hash
	};
	return Object.assign(item, { [storedOutputIdentityKey]: identity });
}
/** Root and stored hash of the grouped output an expanded stack item was built from. */
function getStoredOutputIdentity(asset) {
	return asset[storedOutputIdentityKey];
}
function shouldLoadFullOutputs(outputCount, outputsLength) {
	return typeof outputCount === "number" && outputCount > 1 && outputsLength < outputCount;
}
/**
* Maps a job's outputs to AssetItems with ids derived from the composite
* `[nodeId, subfolder, filename]` key. Records sharing a composite key are
* dropped after the first to keep `:key` unique in VirtualGrid — colliding
* ids cause Vue to reuse one DOM node and visibly duplicate the asset on
* scroll.
*
* The dedupe key ignores `type`/`mediaType`/`format`/`frame_rate` because
* those fields don't appear in `AssetItem.id`, so widening the key would
* just let the collision propagate. The kept copy is the first one seen;
* callers that reverse the input (e.g. `resolveOutputAssetItems`) retain
* the last record in the API's original order.
*/
function mapOutputsToAssetItems({ jobId, outputs, createdAt, executionTimeInSeconds, workflow, excludeOutputKey }) {
	const createdAtValue = createdAt ?? (/* @__PURE__ */ new Date()).toISOString();
	const seenOutputKeys = /* @__PURE__ */ new Set();
	return outputs.reduce((items, output) => {
		const outputKey = getOutputKey(output);
		if (!output.filename || !outputKey || outputKey === excludeOutputKey) return items;
		if (seenOutputKeys.has(outputKey)) return items;
		seenOutputKeys.add(outputKey);
		const item = {
			id: output.assetId || `${jobId}-${outputKey}`,
			name: output.filename,
			display_name: output.display_name,
			size: 0,
			created_at: createdAtValue,
			updated_at: createdAtValue,
			tags: ["output"],
			thumbnail_url: resultItemPreviewUrl(output),
			preview_url: resultItemUrl(output),
			user_metadata: {
				jobId,
				nodeId: output.nodeId,
				subfolder: output.subfolder,
				executionTimeInSeconds,
				workflow
			}
		};
		items.push(withStoredOutputIdentity(item, output));
		return items;
	}, []);
}
async function resolveOutputAssetItems(metadata, { createdAt, excludeOutputKey, fallbackItems } = {}) {
	let outputsToDisplay = metadata.allOutputs ?? [];
	if (shouldLoadFullOutputs(metadata.outputCount, outputsToDisplay.length)) {
		const jobDetail = await getJobDetail(metadata.jobId);
		if (!jobDetail && fallbackItems) return fallbackItems;
		const previewableOutputs = getPreviewableOutputsFromJobDetail(jobDetail);
		if (previewableOutputs.length) outputsToDisplay = previewableOutputs;
	}
	return mapOutputsToAssetItems({
		jobId: metadata.jobId,
		outputs: [...outputsToDisplay].reverse(),
		createdAt,
		executionTimeInSeconds: metadata.executionTimeInSeconds,
		workflow: metadata.workflow,
		excludeOutputKey
	});
}
// src/platform/assets/utils/assetUrlUtil.ts
/**
* Utilities for constructing asset URLs
*/
/**
* Get the download/view URL for an asset
* Constructs the proper URL with filename encoding, type, and subfolder parameters
*
* @param asset The asset to get URL for
* @param defaultType Default type if asset doesn't have tags (default: 'output')
* @returns Full URL for viewing/downloading the asset
*
* @example
* const url = getAssetUrl(asset)
* downloadFile(url, asset.name)
*/
function getAssetUrl(asset, defaultType = "output") {
	const assetType = getAssetType$1(asset, defaultType);
	const subfolder = getAssetSubfolder(asset);
	const params = new URLSearchParams();
	params.set("filename", asset.name);
	params.set("type", assetType);
	if (subfolder) params.set("subfolder", subfolder);
	return api.apiURL(`/view?${params}`);
}
/** `/view` URL of the asset's own file, not its preview. */
function getAssetViewUrl(asset) {
	const root = asset.tags.find(isResultItemType);
	if (!asset.loader_path || !root) return getAssetUrl(asset);
	const slash = asset.loader_path.lastIndexOf("/");
	const params = new URLSearchParams({
		filename: asset.loader_path.slice(slash + 1),
		type: root
	});
	if (slash > 0) params.set("subfolder", asset.loader_path.slice(0, slash));
	return api.apiURL(`/view?${params}`);
}
/**
* Id of the assets-API asset holding this item's own file. A card grouped per
* job carries the job id as its `id` and keeps its own asset id in metadata.
*/
function getAssetContentId(asset) {
	return getOutputAssetMetadata(asset.user_metadata)?.assetId || asset.id;
}
/**
* URL of the asset's own file, for downloading or loading it whole.
*
* With the assets API enabled the file is served by id, so no path inference
* is needed and a preview that is only a thumbnail is never mistaken for the
* file. Otherwise the item came from the history API, whose `preview_url`
* already points at the file, with a `/view` URL as fallback.
*
* `disposition: 'inline'` asks the assets-API content endpoint to serve the
* file for in-page rendering (e.g. a `<video>` source) instead of its
* default `attachment` disposition, which browsers try to save rather than
* play. It has no effect on the history-backed fallback, whose `/view`
* endpoint has no such distinction.
*/
function getAssetFileUrl(asset, options) {
	if (useFeatureFlags().flags.assetsEnabled) {
		const query = options?.disposition ? `?disposition=${options.disposition}` : "";
		return api.apiURL(`/assets/${getAssetContentId(asset)}/content${query}`);
	}
	return asset.preview_url || getAssetUrl(asset);
}
/**
* URL for loading the asset's own video or audio file into a `<video>` or
* `<audio>` `src`, which sends cookies but no headers.
*
* On Cloud, a cookie-authenticated `/assets/:id/content` request is looked up
* in the session's default workspace only, so it 404s for an asset that lives
* in another workspace. `/view` looks across the user's workspaces, so an
* asset with a content hash is loaded through `/view?filename=<hash>`, the same
* way image previews are. Without a hash (or off Cloud) this falls back to
* {@link getAssetFileUrl} with an inline disposition.
*
* @param asset The asset whose file should be played
* @returns The URL to set as the media element's `src`
*/
function getAssetInlineMediaUrl(asset) {
	return getAssetFileUrl(asset, { disposition: "inline" });
}
/**
* Prepares a server-supplied media URL (e.g. `thumbnail_url`/`preview_url`)
* for an `<img>`, `<video>` or `<audio>` `src`, which sends cookies but no
* headers.
*
* Root-relative media routes go through `api.apiURL` so a web session names
* its workspace on them, as do absolute URLs on this page's own origin. Any
* other URL is returned as is: other-origin and signed external URLs, `blob:`
* and `data:` URLs, protocol-relative URLs and non-media routes.
*
* @param url The URL the server supplied, if any
* @returns The URL to load, or an empty string when there is none
*/
function resolveMediaSrc(url) {
	if (!url) return "";
	if (url.startsWith("//")) return url;
	if (url.startsWith("/")) return isMediaRoute(url) ? api.apiURL(url) : url;
	return scopeSameOriginMediaUrl(url);
}
function scopeSameOriginMediaUrl(url) {
	const requests = webSessionRequests();
	if (!requests || !/^https?:\/\//i.test(url)) return url;
	try {
		const parsed = new URL(url);
		if (parsed.origin !== window.location.origin) return url;
		const route = `${parsed.pathname}${parsed.search}${parsed.hash}`;
		const scoped = scopeMediaRoute(route, requests.workspaceId());
		return scoped === route ? url : `${parsed.origin}${scoped}`;
	} catch {
		return url;
	}
}
// src/platform/assets/adapters/outputAssetMappers.ts
/**
* Extract asset type from tags array
* @param tags The tags array from AssetItem
* @returns The asset type ('input' or 'output')
*/
function getAssetType(tags) {
	if (tags?.[0] === "output") return "output";
	return "input";
}
function mapTaskOutputToAssetItem(taskItem, output) {
	const metadata = {
		jobId: taskItem.jobId,
		nodeId: output.nodeId,
		subfolder: output.subfolder,
		executionTimeInSeconds: taskItem.executionTimeInSeconds,
		format: output.format,
		create_time: taskItem.createTime
	};
	const executionTime = taskItem.executionStartTimestamp ? new Date(taskItem.executionStartTimestamp).toISOString() : (/* @__PURE__ */ new Date()).toISOString();
	return {
		id: taskItem.jobId,
		name: output.filename,
		display_name: output.display_name,
		size: 0,
		created_at: executionTime,
		updated_at: executionTime,
		tags: ["output"],
		thumbnail_url: resultItemPreviewUrl(output),
		preview_url: resultItemUrl(output),
		user_metadata: metadata
	};
}
var byCreatedAtAsc = (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime() || a.name.localeCompare(b.name);
var byCreatedAtDesc = (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
function isTempOutput(asset) {
	return asset.tags.includes("temp") || getAssetType$1(asset) === "temp";
}
var NON_OUTPUT_TAGS = /* @__PURE__ */ new Set(["input", "models"]);
/** Whether an asset added to a workflow lives in the temp root: its stored output identity, else temp evidence on a generated output. */
function isGeneratedTempOutput(asset) {
	const storedType = getStoredOutputIdentity(asset)?.type;
	if (storedType) return storedType === "temp";
	if (getAssetType$1(asset) === "input") return false;
	return !asset.tags.some((tag) => NON_OUTPUT_TAGS.has(tag)) && isTempOutput(asset);
}
var byIsTemp = (a, b) => Number(isTempOutput(b)) - Number(isTempOutput(a));
function flatAssetToResultItem(asset) {
	const metadata = getOutputAssetMetadata(asset.user_metadata);
	const url = asset.preview_url ?? "";
	return {
		assetId: asset.id,
		hash: asset.hash,
		display_name: asset.display_name ?? void 0,
		filename: asset.name,
		format: metadata?.format,
		mediaType: getMediaTypeFromFilename(asset.name),
		nodeId: metadata?.nodeId ?? "",
		subfolder: getOutputSubfolder(asset) ?? "",
		type: isTempOutput(asset) ? "temp" : "output",
		url,
		previewUrl: asset.thumbnail_url ?? url
	};
}
/**
* Group flat per-file output assets into one asset per job, mirroring the
* grouped shape produced from the history API: the group id is the job id and
* user_metadata carries outputCount/allOutputs. Assets without output job
* metadata pass through ungrouped.
*/
function unflattenOutputAssets(flatAssets) {
	const assetsByJob = /* @__PURE__ */ new Map();
	const ungrouped = [];
	for (const asset of flatAssets) {
		const { job_id } = asset;
		if (!job_id) {
			ungrouped.push(asset);
			continue;
		}
		const group = assetsByJob.get(job_id);
		if (group) group.push(asset);
		else assetsByJob.set(job_id, [asset]);
	}
	return [...[...assetsByJob.entries()].map(([job_id, assets]) => {
		const ordered = [...assets].sort(byCreatedAtAsc);
		const representative = [...ordered].sort(byIsTemp).findLast((asset) => isPreviewableMediaType(getMediaTypeFromFilename(asset.name))) ?? ordered.at(-1);
		return {
			...representative,
			id: job_id,
			created_at: ordered.at(-1).created_at,
			user_metadata: {
				jobId: job_id,
				...representative.user_metadata,
				subfolder: getOutputSubfolder(representative) ?? "",
				assetId: representative.id,
				outputCount: ordered.length,
				allOutputs: ordered.map(flatAssetToResultItem)
			}
		};
	}), ...ungrouped].sort(byCreatedAtDesc);
}
/**
* Maps input directory file to AssetItem format
* @param filename The filename
* @param index File index for unique ID
* @param directory The directory type
* @returns AssetItem formatted object
*/
function mapInputFileToAssetItem(filename, index, directory = "input") {
	const { filepath } = parseAnnotatedPath(filename);
	const { filename: name, subfolder } = parseFilePath(filepath);
	const created_at = (/* @__PURE__ */ new Date()).toISOString();
	const asset = {
		id: `${directory}-${index}-${filepath}`,
		name,
		loader_path: subfolder ? `${subfolder}/${name}` : name,
		size: 0,
		created_at,
		updated_at: created_at,
		tags: [directory]
	};
	const preview_url = getAssetViewUrl(asset);
	return {
		...asset,
		preview_url,
		thumbnail_url: preview_url
	};
}
// src/utils/pagedList.ts
function isPaged(list) {
	return !Array.isArray(list);
}
function pagedItems(list) {
	return isPaged(list) ? toValue(list.items) : list;
}
var WrappedList = class {
	childList;
	transform;
	items;
	constructor(childList, transform) {
		this.childList = childList;
		this.transform = transform;
		this.items = computed(() => this.transform(toValue(this.childList.items)));
	}
	get hasMore() {
		return this.childList.hasMore;
	}
	async invalidate(stale) {
		await this.childList.invalidate(stale);
	}
	get isLoading() {
		return this.childList.isLoading;
	}
	loadMore() {
		return this.childList.loadMore();
	}
	async loadNew() {
		await this.childList.loadNew();
	}
};
function getPagedList(params, state) {
	const key = state.paramKeyFn(params);
	const entry = state.cache.get(key) ?? {
		list: state.factory(params),
		refCount: 0
	};
	state.cache.set(key, entry);
	entry.refCount++;
	onScopeDispose(() => --entry.refCount || state.cache.delete(key));
	return new SharedPagedList(entry.list, state.cache, state.itemKeyFn);
}
var SharedPagedList = class {
	childList;
	cache;
	itemKeyFn;
	constructor(childList, cache, itemKeyFn) {
		this.childList = childList;
		this.cache = cache;
		this.itemKeyFn = itemKeyFn;
	}
	overlapping() {
		const snapshot = toValue(this.childList.items);
		if (snapshot.length === 0) return [this.childList];
		const staleKeys = new Set(snapshot.map(this.itemKeyFn));
		return [...this.cache.values()].filter((e) => toValue(e.list.items).some((item) => staleKeys.has(this.itemKeyFn(item)))).map((e) => e.list);
	}
	get hasMore() {
		return this.childList.hasMore;
	}
	async invalidate(stale) {
		const toInvalidate = stale ? [...this.cache.values()].map((l) => l.list) : this.overlapping();
		await Promise.all(toInvalidate.map((l) => l.invalidate(stale)));
	}
	get isLoading() {
		return this.childList.isLoading;
	}
	get items() {
		return this.childList.items;
	}
	loadMore() {
		return this.childList.loadMore();
	}
	async loadNew() {
		await Promise.all(this.overlapping().map((l) => l.loadNew()));
	}
};
var PREEMPT_KIND = Symbol();
function usePreemptableQueue() {
	const queue = [];
	const running = ref(false);
	let controller = new AbortController();
	function makeTask(kind, runner) {
		let resolve;
		const promise = new Promise((r) => resolve = r);
		const start = () => runner(controller.signal).catch(() => void 0).then(resolve);
		return {
			kind,
			promise,
			resolve,
			start
		};
	}
	function enqueue(kind, runner) {
		if (queue[0]?.kind === PREEMPT_KIND) return queue[0].promise;
		const existing = queue.find((task) => task.kind === kind);
		if (existing) return existing.promise;
		const task = makeTask(kind, runner);
		queue.push(task);
		if (queue.length === 1) startQueue();
		return task.promise;
	}
	async function preempt(runner) {
		if (queue[0]?.kind === PREEMPT_KIND) return queue[0].promise;
		const task = makeTask(PREEMPT_KIND, runner);
		controller.abort();
		controller = new AbortController();
		const active = queue.at(0);
		const existing = queue.splice(0, queue.length, task);
		if (active) {
			await active.promise;
			queue.push(task);
			for (const task of existing) task.resolve();
		} else startQueue();
		await task.promise;
	}
	async function startQueue() {
		running.value = true;
		while (queue.length) {
			await queue[0].start();
			queue.shift();
		}
		running.value = false;
	}
	return {
		enqueue,
		preempt,
		running
	};
}
// packages/assets-core/src/query.ts
function sortedParams(params = {}) {
	const keys = Object.keys(params).sort();
	const obj = {};
	for (const k of keys) {
		const v = params[k];
		if (v === void 0) continue;
		obj[k] = Array.isArray(v) ? [...v].sort((a, b) => a.localeCompare(b)) : v;
	}
	return obj;
}
function encodeParams(params = {}) {
	const sorted = sortedParams(params);
	return Object.entries(sorted).map(([key, value]) => {
		const encoded = Array.isArray(value) ? value.map(String).map(encodeURIComponent).join(",") : encodeURIComponent(String(value));
		return `${encodeURIComponent(key)}=${encoded}`;
	}).join("&");
}
// src/platform/assets/composables/useAssetsQuery.ts
var BASE_PARAMS = {
	include_public: false,
	include_total: false,
	limit: 100,
	sort: "created_at",
	tags_none: ["missing"]
};
function assetsQueryInternal(params = {}, options = {}) {
	const onError = options.onError ?? console.error;
	let nextCursor;
	const seenCursors = /* @__PURE__ */ new Set();
	let loadGeneration = 0;
	const morePages = ref(true);
	const backingOff = refAutoReset(false, 2e3);
	const hasMore = computed(() => morePages.value && !backingOff.value);
	const items = ref([]);
	const { enqueue, preempt, running: isLoading } = usePreemptableQueue();
	let loadMorePromise;
	let invalidationQueue = Promise.resolve();
	async function doLoadMore(signal) {
		if (!hasMore.value) return;
		const requestedCursor = nextCursor ?? params.after;
		if (seenCursors.has(requestedCursor)) return;
		const assetResponse = await doQuery({ after: requestedCursor }, signal);
		if (!assetResponse) return;
		const knownIds = new Set(items.value.map(({ id }) => id));
		const newItems = assetResponse.assets.filter(({ id }) => {
			if (knownIds.has(id)) return false;
			knownIds.add(id);
			return true;
		});
		seenCursors.add(requestedCursor);
		nextCursor = assetResponse.next_cursor;
		morePages.value = assetResponse.has_more && nextCursor !== void 0 && !seenCursors.has(nextCursor);
		items.value.push(...newItems);
		loadGeneration++;
	}
	function loadMore() {
		if (!loadMorePromise) {
			const startingGeneration = loadGeneration;
			loadMorePromise = enqueue("loadMore", doLoadMore).then(() => loadGeneration > startingGeneration).finally(() => {
				loadMorePromise = void 0;
			});
		}
		return loadMorePromise;
	}
	function loadNew() {
		return enqueue("loadNew", async function(signal) {
			const knownIds = new Set(items.value.map((item) => item.id));
			const seenIds = new Set(knownIds);
			const newItems = [];
			let headCursor;
			const seenHeadCursors = /* @__PURE__ */ new Set();
			for (;;) {
				if (seenHeadCursors.has(headCursor)) break;
				seenHeadCursors.add(headCursor);
				const assetResponse = await doQuery(headCursor ? { after: headCursor } : {
					after: headCursor,
					limit: 10
				}, signal);
				if (!assetResponse) return;
				const { assets, has_more, next_cursor } = assetResponse;
				if (assets.some((asset) => {
					if (knownIds.has(asset.id)) return true;
					if (!seenIds.has(asset.id)) {
						seenIds.add(asset.id);
						newItems.push(asset);
					}
					return false;
				}) || !has_more || next_cursor === void 0) break;
				headCursor = next_cursor;
			}
			items.value.splice(0, 0, ...newItems);
		});
	}
	async function applyInvalidation(stale) {
		if (stale) {
			await preempt(() => Promise.resolve());
			const ids = new Set(stale);
			items.value = items.value.filter((item) => !ids.has(item.id));
			return;
		}
		await preempt(async () => {
			morePages.value = true;
			nextCursor = void 0;
			seenCursors.clear();
			items.value = [];
			await until(backingOff).toBe(false);
			await doLoadMore();
		});
	}
	function invalidate(stale) {
		const operation = invalidationQueue.then(() => applyInvalidation(stale));
		invalidationQueue = operation;
		return operation;
	}
	async function doQuery(overrideParams, signal) {
		const requestOptions = { signal };
		const query = encodeParams({
			...BASE_PARAMS,
			...params,
			...overrideParams,
			...cappedTotalParams()
		});
		const resp = await api.fetchApi(`/assets?${query}`, requestOptions).catch((e) => onError("asset fetch failed", e));
		if (!resp) {
			if (!signal?.aborted) backingOff.value = true;
			return;
		}
		if (!resp.ok) {
			onError("asset request failed", resp);
			if (resp.status === 429 || resp.status >= 500) backingOff.value = true;
			else morePages.value = false;
			return;
		}
		const jsonresp = await resp.json().catch((e) => onError("failed to decode asset json response", e));
		if (!jsonresp) {
			morePages.value = false;
			return;
		}
		const parseResult = assetResponseSchema.safeParse(jsonresp);
		if (!parseResult.success) {
			onError("Failed to parse asset response", fromZodError(parseResult.error));
			morePages.value = false;
			return;
		}
		return parseResult.data;
	}
	loadMore();
	return {
		hasMore,
		invalidate,
		isLoading,
		items,
		loadMore,
		loadNew
	};
}
var sharedState = {
	cache: /* @__PURE__ */ new Map(),
	factory: assetsQueryInternal,
	paramKeyFn: encodeParams,
	itemKeyFn: (item) => item.id
};
function useAssetsQuery(params) {
	const list = getPagedList(params, sharedState);
	return {
		hasMore: list.hasMore,
		isLoading: list.isLoading,
		items: list.items,
		loadMore: () => list.loadMore(),
		invalidate: invalidateAll,
		loadNew: loadNewAll
	};
}
async function invalidateAll(stale) {
	await Promise.all([...sharedState.cache.values()].map((e) => e.list.invalidate(stale)));
}
async function loadNewAll() {
	await Promise.all([...sharedState.cache.values()].map((e) => e.list.loadNew()));
}
// src/platform/assets/composables/useJobOutputHistory.ts
function mapHistoryToAssets(historyItems) {
	const assetItems = [];
	for (const job of historyItems) {
		if (job.status !== "completed" || !job.preview_output) continue;
		const task = new TaskItemImpl(job);
		if (!task.previewOutput) continue;
		const assetItem = mapTaskOutputToAssetItem(task, task.previewOutput);
		assetItem.user_metadata = {
			...assetItem.user_metadata,
			outputCount: task.previewableOutputsCount ?? task.outputsCount ?? task.previewableOutputs.length,
			allOutputs: task.previewableOutputs
		};
		assetItems.push(assetItem);
	}
	return assetItems.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}
var BATCH_SIZE = 200;
var MAX_HISTORY_ITEMS = 1e3;
var useJobOutputHistory = createSharedComposable(() => {
	const historyOffset = ref(0);
	const hasMoreHistory = ref(true);
	const isLoadingMore = ref(false);
	const historyAssets = ref([]);
	const fetchHistoryAssets = async (loadMore = false) => {
		const offset = loadMore ? historyOffset.value : 0;
		const history = await api.getHistory(BATCH_SIZE, {
			offset,
			throwOnError: true
		});
		const newAssets = mapHistoryToAssets(history);
		const items = loadMore ? [...historyAssets.value] : [];
		const loadedIds = new Set(items.map(({ id }) => id));
		for (const asset of newAssets) {
			if (loadedIds.has(asset.id)) continue;
			loadedIds.add(asset.id);
			const assetTime = new Date(asset.created_at).getTime();
			const insertIndex = items.findIndex((item) => new Date(item.created_at).getTime() < assetTime);
			if (insertIndex === -1) items.push(asset);
			else items.splice(insertIndex, 0, asset);
		}
		historyOffset.value = offset + BATCH_SIZE;
		hasMoreHistory.value = history.length === BATCH_SIZE;
		return items.slice(0, MAX_HISTORY_ITEMS);
	};
	const historyLoading = ref(false);
	let historyQueue = Promise.resolve();
	let refreshPromise;
	let loadMorePromise;
	let refreshRequest = 0;
	const doUpdateHistory = async () => {
		historyLoading.value = true;
		try {
			let refreshedRequest;
			do {
				refreshedRequest = refreshRequest;
				try {
					historyAssets.value = await fetchHistoryAssets(false);
				} catch (err) {
					reportError(err, {
						errorType: "failure_loading_job_history",
						surface: "assets"
					});
				}
			} while (refreshedRequest !== refreshRequest);
		} finally {
			historyLoading.value = false;
		}
	};
	const updateHistory = () => {
		refreshRequest++;
		if (!refreshPromise) {
			refreshPromise = historyQueue.then(doUpdateHistory).finally(() => {
				refreshPromise = void 0;
			});
			historyQueue = refreshPromise;
		}
		return refreshPromise;
	};
	const doLoadMoreHistory = async () => {
		isLoadingMore.value = true;
		try {
			historyAssets.value = await fetchHistoryAssets(true);
			return true;
		} catch (err) {
			reportError(err, {
				errorType: "failure_loading_job_history",
				surface: "assets"
			});
			return false;
		} finally {
			isLoadingMore.value = false;
		}
	};
	const loadMoreHistory = () => {
		if (!loadMorePromise) {
			const operation = historyQueue.then(() => hasMoreHistory.value ? doLoadMoreHistory() : false);
			loadMorePromise = operation.finally(() => {
				loadMorePromise = void 0;
			});
			historyQueue = operation.then(() => void 0);
		}
		return loadMorePromise;
	};
	const outputAssets = {
		hasMore: hasMoreHistory,
		invalidate: updateHistory,
		isLoading: computed(() => historyLoading.value || isLoadingMore.value),
		items: historyAssets,
		loadMore: loadMoreHistory,
		loadNew: updateHistory
	};
	useEventListener(api, "execution_success", updateHistory);
	loadMoreHistory();
	return outputAssets;
});
// src/platform/assets/stores/assetsStore.ts
/**
* Fetch input files from the internal API (OSS version)
*/
async function fetchInputFilesFromAPI() {
	const response = await fetch(api.internalURL("/files/input"), { headers: { "Comfy-User": api.user } });
	if (!response.ok) throw new Error("Failed to fetch input files");
	return (await response.json()).map((name, index) => mapInputFileToAssetItem(name, index, "input"));
}
var MAX_OUTPUT_LOOKUP_PAGES = 20;
var useAssetsStore = defineStore("assets", () => {
	const assetDownloadStore = useAssetDownloadStore();
	const modelToNodeStore = useModelToNodeStore();
	const { flags } = useFeatureFlags();
	const workspaceStore = useTeamWorkspaceStore();
	const toast = useToast();
	const deletingAssetIds = shallowReactive(/* @__PURE__ */ new Set());
	const setAssetDeleting = (assetId, isDeleting) => {
		if (isDeleting) deletingAssetIds.add(assetId);
		else deletingAssetIds.delete(assetId);
	};
	const isAssetDeleting = (assetId) => {
		return deletingAssetIds.has(assetId);
	};
	const { state: rawInputAssets, isLoading: inputLoading, execute: executeUpdateInputs } = useAsyncState(fetchInputFilesFromAPI, [], {
		immediate: false,
		resetOnExecute: false,
		onError: (err) => {
			console.error("Error fetching input assets:", err);
		}
	});
	const historyInputs = {
		hasMore: false,
		invalidate: async () => {
			await executeUpdateInputs();
		},
		isLoading: inputLoading,
		items: rawInputAssets,
		loadMore: async () => false,
		loadNew: async () => void 0
	};
	function useHistoryAssets() {
		const history = useJobOutputHistory();
		const resolvedAssetsCache = ref({});
		watch(() => toValue(history.items), (items, previousItems) => {
			const currentAssetsCache = resolvedAssetsCache.value;
			const currentIds = new Set(items.map(({ id }) => id));
			for (const jobId of Object.keys(currentAssetsCache)) if (!currentIds.has(jobId)) delete currentAssetsCache[jobId];
			for (const asset of items) {
				const metadata = getOutputAssetMetadata(asset.user_metadata);
				const jobId = metadata?.jobId;
				if (!jobId || previousItems?.includes(asset)) continue;
				resolveOutputAssetItems(metadata, {
					createdAt: asset.created_at,
					fallbackItems: currentAssetsCache[jobId]
				}).then((assets) => {
					if (toValue(history.items).includes(asset)) currentAssetsCache[jobId] = assets;
				});
			}
		}, { immediate: true });
		return [history, new WrappedList(history, (items) => items.flatMap((asset) => {
			const jobId = getOutputAssetMetadata(asset.user_metadata)?.jobId;
			if (!jobId) return [asset];
			return resolvedAssetsCache.value[jobId] ?? [asset];
		}))];
	}
	const inputAssets = ref(void 0);
	const outputAssets = ref(void 0);
	const flatOutputAssets = ref(void 0);
	const allAssets = ref(void 0);
	let assetsScope;
	onScopeDispose(() => assetsScope?.stop());
	watch(() => flags.assetsEnabled, (isAssets) => {
		assetsScope?.stop();
		assetsScope = effectScope();
		assetsScope.run(() => {
			if (isAssets) {
				inputAssets.value = useAssetsQuery({ tags_any: ["input"] });
				flatOutputAssets.value = useAssetsQuery({ tags_any: ["output", "temp"] });
				outputAssets.value = new WrappedList(flatOutputAssets.value, unflattenOutputAssets);
				allAssets.value = useAssetsQuery({ tags_any: [
					"input",
					"output",
					"temp"
				] });
			} else {
				inputAssets.value = historyInputs;
				[outputAssets.value, flatOutputAssets.value] = useHistoryAssets();
				allAssets.value = new WrappedList(flatOutputAssets.value, (outputItems) => [...toValue(historyInputs.items), ...outputItems]);
				executeUpdateInputs();
			}
		});
	}, { immediate: true });
	async function loadOutputAsset(assetId) {
		const assets = outputAssets.value;
		const hasAsset = () => toValue(assets.items).some(({ id }) => id === assetId);
		let pagesLoaded = 0;
		while (!hasAsset() && toValue(assets.hasMore) && pagesLoaded++ < MAX_OUTPUT_LOOKUP_PAGES) if (!await assets.loadMore()) break;
		return hasAsset();
	}
	useEventListener(api, "assets.seed.completed", async ({ detail }) => {
		if (flags.assetsEnabled) {
			if (detail.phase !== "fast") await invalidateAll();
			else if (detail.created) await loadNewAll();
			return;
		}
		if (detail.phase !== "fast") {
			await outputAssets.value.invalidate();
			await inputAssets.value.invalidate();
		} else if (detail.created) {
			await outputAssets.value.loadNew();
			await inputAssets.value.loadNew();
		}
	});
	/**
	* Map of asset hash filename to asset item for O(1) lookup
	* Cloud assets use hash for the hash-based filename
	*/
	const inputAssetsByFilename = computed(() => {
		const map = /* @__PURE__ */ new Map();
		for (const asset of toValue(inputAssets.value.items)) {
			const hash = asset.hash;
			if (hash) map.set(hash, asset);
		}
		return map;
	});
	/**
	* @param filename Hash-based filename (e.g., "72e786ff...efb7.png")
	* @returns Human-readable asset name or original filename if not found
	*/
	function getInputName(filename) {
		return inputAssetsByFilename.value.get(filename)?.name ?? filename;
	}
	const MODEL_BATCH_SIZE = 500;
	const MAX_PAGINATION_BATCHES = 1e3;
	/**
	* Model assets cached by category (e.g., 'checkpoints', 'loras')
	* Multiple node types sharing the same category share the same cache entry.
	* Public API accepts nodeType for backwards compatibility but translates
	* to category internally using modelToNodeStore.getCategoryForNodeType().
	*
	* Runs on every distribution; whether anything fetches through it is
	* decided by consumers via `assetService.isWidgetAssetPickerEnabled()`,
	* which hard-gates widget surfaces to cloud.
	*/
	const getModelState = () => {
		const libraryCategory = "library:models";
		const modelStateByCategory = ref(/* @__PURE__ */ new Map());
		function includesLibrary() {
			return false;
		}
		const mergedAssets = computed(() => {
			const release = Array.from(modelStateByCategory.value.get("tag:models")?.assets.values() ?? []);
			const library = Array.from(modelStateByCategory.value.get(libraryCategory)?.assets.values() ?? []).sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at) || (a.id < b.id ? 1 : a.id > b.id ? -1 : 0));
			const keyFor = (category, asset) => JSON.stringify([category, asset.loader_path ?? getAssetFilename(asset)]);
			const releaseKeys = new Set(release.flatMap((asset) => getAssetCategories(asset, flags.supportsModelTypeTags).map((category) => keyFor(category, asset))));
			const releaseIds = new Set(release.map((asset) => asset.id));
			const libraryKeys = /* @__PURE__ */ new Set();
			const visibleLibrary = library.flatMap((asset) => {
				if (releaseIds.has(asset.id)) return [];
				const filename = asset.loader_path ?? getAssetFilename(asset);
				const categories = getAssetCategories(asset, flags.supportsModelTypeTags);
				const browserCategories = categories.filter((category) => {
					const key = keyFor(category, asset);
					return deploymentDownloads(category, filename) && !releaseKeys.has(key) && !libraryKeys.has(key);
				});
				if (browserCategories.length === 0) return [];
				browserCategories.forEach((category) => libraryKeys.add(keyFor(category, asset)));
				return [{
					...asset,
					isWorkspaceLibrary: true,
					...browserCategories.length < categories.length ? { browserCategories } : {}
				}];
			});
			return [...release, ...visibleLibrary];
		});
		const assetsArrayCache = /* @__PURE__ */ new Map();
		const pendingRequestByCategory = /* @__PURE__ */ new Map();
		const pendingPromiseByCategory = /* @__PURE__ */ new Map();
		const abortByCategory = /* @__PURE__ */ new Map();
		const replacementBySupersededFetch = /* @__PURE__ */ new WeakMap();
		watch([() => workspaceStore.workspaceId, () => workspaceStore.identityGeneration], () => {
			for (const controller of abortByCategory.values()) controller.abort();
			abortByCategory.clear();
			pendingRequestByCategory.clear();
			pendingPromiseByCategory.clear();
			assetsArrayCache.clear();
			modelStateByCategory.value.clear();
		}, { flush: "sync" });
		watch(() => flags.runtimeLibraryModelsEnabled, () => invalidateCategory(libraryCategory), { flush: "sync" });
		function createState(existingAssets) {
			const assets = new Map(existingAssets);
			return reactive({
				assets,
				offset: 0,
				nextCursor: void 0,
				hasMore: true,
				isLoading: true
			});
		}
		function isStale(category, state) {
			const committed = modelStateByCategory.value.get(category);
			const pending = pendingRequestByCategory.get(category);
			return committed !== state && pending !== state;
		}
		const EMPTY_ASSETS = [];
		/**
		* Resolve a key to a category. Handles both nodeType and tag:xxx formats.
		* @param key Either a nodeType (e.g., 'CheckpointLoaderSimple') or tag key (e.g., 'tag:models')
		* @returns The category or undefined if not resolvable
		*/
		function resolveCategory(key) {
			if (key.startsWith("tag:")) return key;
			if (key === libraryCategory) return key;
			return modelToNodeStore.getCategoryForNodeType(key);
		}
		/**
		* Get assets by nodeType or tag key.
		* Translates nodeType to category internally for cache lookup.
		* @param key Either a nodeType (e.g., 'CheckpointLoaderSimple') or tag key (e.g., 'tag:models')
		*/
		function getAssets(key) {
			return key === "tag:models" && includesLibrary() ? mergedAssets.value : getCachedAssets(key);
		}
		function getCachedAssets(key) {
			const category = resolveCategory(key);
			if (!category) return EMPTY_ASSETS;
			const assetsMap = modelStateByCategory.value.get(category)?.assets;
			if (!assetsMap) return EMPTY_ASSETS;
			const cached = assetsArrayCache.get(category);
			if (cached && cached.source === assetsMap) return cached.array;
			const array = Array.from(assetsMap.values());
			assetsArrayCache.set(category, {
				source: assetsMap,
				array
			});
			return array;
		}
		function sourceCategories(category) {
			return category === "tag:models" && includesLibrary() ? [category, libraryCategory] : [category];
		}
		function isLoading(key) {
			const category = resolveCategory(key);
			if (!category) return false;
			return sourceCategories(category).some((source) => modelStateByCategory.value.get(source)?.isLoading ?? false);
		}
		function getError(key) {
			const category = resolveCategory(key);
			if (!category) return void 0;
			return sourceCategories(category).map((source) => modelStateByCategory.value.get(source)?.error).find((error) => error !== void 0);
		}
		function hasMore(key) {
			const category = resolveCategory(key);
			if (!category) return false;
			return sourceCategories(category).some((source) => modelStateByCategory.value.get(source)?.hasMore ?? false);
		}
		function hasAssetKey(key) {
			const category = resolveCategory(key);
			if (!category) return false;
			return modelStateByCategory.value.has(category);
		}
		/**
		* Check if a category exists in the cache.
		* Checks both direct category keys and tag-prefixed keys.
		* @param category The category to check (e.g., 'checkpoints', 'loras')
		*/
		function hasCategory(category) {
			return modelStateByCategory.value.has(category) || modelStateByCategory.value.has(`tag:${category}`);
		}
		async function updateModelsForCategory(category, fetcher, { restart = false } = {}) {
			if (!restart && pendingPromiseByCategory.has(category)) return pendingPromiseByCategory.get(category);
			const existingState = modelStateByCategory.value.get(category);
			const state = createState(existingState?.assets);
			const supersededFetch = abortByCategory.get(category);
			supersededFetch?.abort();
			const controller = new AbortController();
			abortByCategory.set(category, controller);
			const seenIds = /* @__PURE__ */ new Set();
			const hasExistingData = existingState?.isLoading === false;
			pendingRequestByCategory.set(category, state);
			if (!hasExistingData) modelStateByCategory.value.set(category, state);
			async function loadBatches() {
				let isFirstBatch = true;
				let walkCompleted = false;
				const seenCursors = /* @__PURE__ */ new Set();
				let batchCount = 0;
				while (state.hasMore) {
					if (batchCount++ >= MAX_PAGINATION_BATCHES) {
						state.hasMore = false;
						break;
					}
					try {
						const after = state.nextCursor;
						const response = await fetcher(after !== void 0 ? {
							limit: MODEL_BATCH_SIZE,
							after,
							signal: controller.signal
						} : {
							limit: MODEL_BATCH_SIZE,
							offset: state.offset,
							signal: controller.signal
						});
						if (controller.signal.aborted || isStale(category, state)) return;
						const newAssets = response.assets;
						if (isFirstBatch) {
							assetsArrayCache.delete(category);
							if (hasExistingData) {
								pendingRequestByCategory.delete(category);
								modelStateByCategory.value.set(category, state);
							}
						}
						for (const asset of newAssets) {
							seenIds.add(asset.id);
							state.assets.set(asset.id, asset);
						}
						state.assets = new Map(state.assets);
						state.offset += newAssets.length;
						if (!response.has_more) {
							state.hasMore = false;
							walkCompleted = true;
						} else if (newAssets.length === 0) state.hasMore = false;
						else if (response.next_cursor !== void 0) {
							if (seenCursors.has(response.next_cursor)) state.hasMore = false;
							else {
								seenCursors.add(response.next_cursor);
								state.nextCursor = response.next_cursor;
							}
						} else {
							state.nextCursor = void 0;
							if (newAssets.length < MODEL_BATCH_SIZE) {
								state.hasMore = false;
								walkCompleted = true;
							}
						}
						if (isFirstBatch) {
							state.isLoading = false;
							isFirstBatch = false;
						}
						if (state.hasMore) await delay(50, { signal: controller.signal });
					} catch (err) {
						if (controller.signal.aborted) {
							if (isFirstBatch) state.isLoading = false;
							return;
						}
						if (isStale(category, state)) return;
						console.error(`Error loading batch for ${category}:`, err);
						if (category === libraryCategory) reportError(err, {
							surface: "assets",
							errorType: "error_loading_workspace_library_models"
						});
						state.error = err instanceof Error ? err : new Error(String(err));
						state.hasMore = false;
						state.isLoading = false;
						const committed = modelStateByCategory.value.get(category);
						if (committed && committed !== state) committed.error = state.error;
						if (pendingRequestByCategory.get(category) === state) pendingRequestByCategory.delete(category);
						return;
					}
				}
				if (walkCompleted) {
					const staleIds = [...state.assets.keys()].filter((id) => !seenIds.has(id));
					for (const id of staleIds) state.assets.delete(id);
				}
				assetsArrayCache.delete(category);
				if (pendingRequestByCategory.get(category) === state) pendingRequestByCategory.delete(category);
			}
			const promise = loadBatches().then(() => replacementBySupersededFetch.get(controller));
			if (supersededFetch) replacementBySupersededFetch.set(supersededFetch, promise);
			pendingPromiseByCategory.set(category, promise);
			try {
				await promise;
			} finally {
				if (pendingPromiseByCategory.get(category) === promise) pendingPromiseByCategory.delete(category);
				if (abortByCategory.get(category) === controller) abortByCategory.delete(category);
			}
		}
		/**
		* Fetch and cache model assets for a specific node type.
		* Translates nodeType to category internally - multiple node types
		* sharing the same category will share the same cache entry.
		* @param nodeType The node type to fetch assets for (e.g., 'CheckpointLoaderSimple')
		* @param options.restart Supersede an in-flight fetch instead of joining it
		*/
		async function updateModelsForNodeType(nodeType, options) {
			const category = modelToNodeStore.getCategoryForNodeType(nodeType);
			if (!category) return;
			await updateModelsForCategory(category, (opts) => assetService.getAssetsPageForNodeType(nodeType, opts), options);
		}
		/**
		* Fetch and cache model assets for a specific tag
		* @param tag The tag to fetch assets for (e.g., 'models')
		* @param options.restart Supersede an in-flight fetch instead of joining it
		*/
		async function updateModelsForTag(tag, options) {
			const category = `tag:${tag}`;
			await Promise.all(sourceCategories(category).map((source) => updateModelsForCategory(source, source === libraryCategory ? (opts) => assetService.getWorkspaceLibraryAssetsPage(opts) : (opts) => assetService.getAssetsPageByTag(tag, true, opts), options)));
		}
		/**
		* Invalidate the cache for a specific category.
		* Forces a refetch on next access.
		* @param category The category to invalidate (e.g., 'checkpoints', 'loras')
		*/
		function invalidateCategory(category) {
			if (category === "tag:models") invalidateCategory(libraryCategory);
			abortByCategory.get(category)?.abort();
			abortByCategory.delete(category);
			modelStateByCategory.value.delete(category);
			assetsArrayCache.delete(category);
			pendingRequestByCategory.delete(category);
			pendingPromiseByCategory.delete(category);
		}
		/**
		* Optimistically update an asset in the cache
		* @param assetId The asset ID to update
		* @param updates Partial asset data to merge
		* @param cacheKey Optional cache key to target (nodeType or 'tag:xxx')
		*/
		function updateAssetInCache(assetId, updates, cacheKey) {
			const category = cacheKey ? resolveCategory(cacheKey) : void 0;
			if (cacheKey && !category) return;
			const categoriesToCheck = category ? sourceCategories(category) : Array.from(modelStateByCategory.value.keys());
			for (const cat of categoriesToCheck) {
				const state = modelStateByCategory.value.get(cat);
				if (!state?.assets) continue;
				const existingAsset = state.assets.get(assetId);
				if (existingAsset) {
					const updatedAsset = {
						...existingAsset,
						...updates
					};
					state.assets.set(assetId, updatedAsset);
					assetsArrayCache.delete(cat);
					if (cacheKey) return;
				}
			}
		}
		async function updateAssetMetadata(asset, userMetadata, cacheKey) {
			const originalMetadata = asset.user_metadata;
			updateAssetInCache(asset.id, { user_metadata: userMetadata }, cacheKey);
			try {
				const updatedAsset = await assetService.updateAsset(asset.id, { user_metadata: userMetadata });
				updateAssetInCache(asset.id, updatedAsset, cacheKey);
				return true;
			} catch (error) {
				reportError(error, {
					surface: "assets",
					errorType: "error_updating_asset_metadata"
				});
				toast.error(t("assetBrowser.modelInfo.saveFailed"));
				updateAssetInCache(asset.id, { user_metadata: originalMetadata }, cacheKey);
				return false;
			}
		}
		/**
		* Update asset tags using add/remove endpoints
		* @param asset The asset to update (used to read current tags)
		* @param newTags The desired tags array
		* @param cacheKey Optional cache key to target for optimistic update
		*/
		async function updateAssetTags(asset, newTags, cacheKey) {
			const originalTags = asset.tags;
			const tagsToAdd = difference(newTags, originalTags);
			const tagsToRemove = difference(originalTags, newTags);
			if (tagsToAdd.length === 0 && tagsToRemove.length === 0) return;
			updateAssetInCache(asset.id, { tags: newTags }, cacheKey);
			let removedTagsOnServer = [];
			try {
				let removeResult;
				if (tagsToRemove.length > 0) {
					removeResult = await assetService.removeAssetTags(asset.id, tagsToRemove);
					removedTagsOnServer = removeResult.removed ?? tagsToRemove;
				}
				const finalTags = ((tagsToAdd.length > 0 ? await assetService.addAssetTags(asset.id, tagsToAdd) : void 0) ?? removeResult)?.total_tags;
				if (finalTags) updateAssetInCache(asset.id, { tags: finalTags }, cacheKey);
			} catch (error) {
				reportError(error, {
					surface: "assets",
					errorType: "error_updating_asset_tags"
				});
				toast.error(t("assetBrowser.modelInfo.saveFailed"));
				updateAssetInCache(asset.id, { tags: originalTags }, cacheKey);
				if (removedTagsOnServer.length > 0) try {
					await assetService.addAssetTags(asset.id, removedTagsOnServer);
				} catch (compensationError) {
					console.error("Failed to restore tags after partial failure; invalidating cache to force refetch:", compensationError);
					const categoriesToInvalidate = /* @__PURE__ */ new Set();
					const resolved = cacheKey ? resolveCategory(cacheKey) : void 0;
					if (resolved) categoriesToInvalidate.add(resolved);
					for (const [category, state] of modelStateByCategory.value.entries()) if (state.assets.has(asset.id)) categoriesToInvalidate.add(category);
					for (const category of categoriesToInvalidate) invalidateCategory(category);
				}
			}
		}
		/**
		* Invalidate model caches for a given category (e.g., 'checkpoints', 'loras')
		* Clears the category cache and tag-based caches so next access triggers refetch
		* @param category The model category to invalidate (e.g., 'checkpoints')
		*/
		function invalidateModelsForCategory(category) {
			invalidateCategory(category);
			invalidateCategory(`tag:${category}`);
			invalidateCategory("tag:models");
		}
		return {
			getAssets,
			isLoading,
			getError,
			hasMore,
			hasAssetKey,
			hasCategory,
			updateModelsForNodeType,
			updateModelsForTag,
			invalidateCategory,
			updateAssetMetadata,
			updateAssetTags,
			invalidateModelsForCategory
		};
	};
	const { getAssets, isLoading: isModelLoading, getError, hasMore, hasAssetKey, hasCategory, updateModelsForNodeType, updateModelsForTag, invalidateCategory, updateAssetMetadata, updateAssetTags, invalidateModelsForCategory } = getModelState();
	whenever(() => assetDownloadStore.lastCompletedDownload, async (latestDownload) => {
		const { modelType } = latestDownload;
		const providers = modelToNodeStore.getAllNodeProviders(modelType).filter((provider) => provider.nodeDef.name);
		const firstProviderOfEachCategory = new Set(uniqBy(providers, (provider) => modelToNodeStore.getCategoryForNodeType(provider.nodeDef.name)));
		const nodeTypeUpdates = providers.map((provider) => updateModelsForNodeType(provider.nodeDef.name, { restart: firstProviderOfEachCategory.has(provider) }).then(() => provider.nodeDef.name));
		const tagUpdates = [updateModelsForTag(modelType, { restart: true }), updateModelsForTag("models", { restart: true })];
		const results = await Promise.allSettled([...nodeTypeUpdates, ...tagUpdates]);
		for (const result of results) if (result.status === "rejected") console.error(`Failed to refresh model cache for provider: ${result.reason}`);
	});
	return {
		allAssets,
		flatOutputAssets,
		inputAssets,
		outputAssets,
		invalidateAll,
		loadOutputAsset,
		deletingAssetIds,
		setAssetDeleting,
		isAssetDeleting,
		inputAssetsByFilename,
		getInputName,
		getAssets,
		isModelLoading,
		getError,
		hasMore,
		hasAssetKey,
		hasCategory,
		updateModelsForNodeType,
		updateModelsForTag,
		invalidateCategory,
		updateAssetMetadata,
		updateAssetTags,
		invalidateModelsForCategory
	};
});
export { TaskNotFoundError as A, getOutputKey as C, useDeploymentLibraryModelsStore as D, deploymentDownloads as E, cappedTotalParams as F, assetFilenameSchema as I, assetItemSchema as L, assetService as M, useModelToNodeStore as N, isDownloadCancelled as O, matchesWidgetName as P, assetResponseSchema as R, getOutputsForTask as S, WORKER_MODEL_FOLDERS as T, resolveOutputAssetItems as _, isPaged as a, getJobDetail as b, getAssetType as c, getAssetFileUrl as d, getAssetInlineMediaUrl as f, getStoredOutputIdentity as g, resolveMediaSrc as h, WrappedList as i, taskService as j, useAssetDownloadStore as k, isGeneratedTempOutput as l, getAssetViewUrl as m, useJobOutputHistory as n, pagedItems as o, getAssetUrl as p, encodeParams as r, usePreemptableQueue as s, useAssetsStore as t, getAssetContentId as u, findActiveIndex as v, getOutputAssetMetadata as w, getJobWorkflow as x, getJobApiPrompt as y };
