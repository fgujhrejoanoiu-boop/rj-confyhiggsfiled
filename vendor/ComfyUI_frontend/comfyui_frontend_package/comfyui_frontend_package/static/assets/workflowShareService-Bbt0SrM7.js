import "./rolldown-runtime-BRpiWFbD.js";
import { n as api } from "./api-DTnuz4nY.js";
import { $r as partition } from "./litegraph-CwPlehmj.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, St as watch, U as createVNode, Zt as toDisplayString, ft as renderList, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { Mn as CollapsibleContent_default, Nn as CollapsibleRoot_default, jn as CollapsibleTrigger_default } from "./vendor-reka-ui-CdjMsLQH.js";
import { a as TooltipTrigger_default, c as Tooltip_default, s as TooltipContent_default, t as Button_default } from "./Button-CoT2AfEN.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { C as preprocess, O as unknown, S as object, T as string, a as _enum, l as array, u as boolean, w as record } from "./vendor-zod-D92eNrQO.js";
import { B as zAssetInfo, It as zHubProfile, jt as zGetHubWorkflowResponse } from "./requestTimeout-GIQqyddr.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { t as Skeleton_default } from "./Skeleton-k1CFyvn_.js";
import { M as assetService, t as useAssetsStore } from "./assetsStore-l_XrSCSE.js";
import { t as useImageQuiet } from "./useImageQuiet-5Kg5HIBR.js";
// src/platform/workflow/sharing/schemas/shareSchemas.ts
var zComfyHubProfile = zHubProfile.pick({
	username: true,
	description: true
}).extend({
	name: zHubProfile.shape.display_name,
	coverImageUrl: string().nullish(),
	profilePictureUrl: zHubProfile.shape.avatar_url.nullish()
});
var zPublishRecordResponse = object({
	workflow_id: string(),
	share_id: string().nullable(),
	listed: boolean(),
	publish_time: string().nullable(),
	assets: array(zAssetInfo).optional()
});
/**
* Strips path separators and control characters from a workflow name to prevent
* path traversal when the name is later used as part of a file path.
*/
function sanitizeWorkflowName(name) {
	return name.replaceAll(/[/\\:]/g, "_").slice(0, 200).trim();
}
var zSharedWorkflowResponse = object({
	share_id: string(),
	workflow_id: string(),
	name: string().transform(sanitizeWorkflowName),
	listed: boolean(),
	publish_time: string().nullable(),
	workflow_json: record(string(), unknown()),
	assets: array(zAssetInfo)
});
var zHubProfileResponse = preprocess((data) => {
	if (!data || typeof data !== "object") return data;
	const d = data;
	return {
		username: d.username,
		name: d.name ?? d.display_name,
		description: d.description,
		coverImageUrl: d.coverImageUrl ?? d.cover_image_url,
		profilePictureUrl: d.profilePictureUrl ?? d.profile_picture_url ?? d.avatar_url
	};
}, zComfyHubProfile);
var zHubAssetUploadUrlResponse = object({
	upload_url: string(),
	public_url: string(),
	token: string()
}).transform((response) => ({
	uploadUrl: response.upload_url,
	publicUrl: response.public_url,
	token: response.token
}));
var zHubWorkflowPublishResponse = object({
	share_id: string(),
	workflow_id: string(),
	thumbnail_type: _enum([
		"image",
		"video",
		"image_comparison"
	]).optional()
});
var zHubLabelInfo = object({
	name: string(),
	display_name: string(),
	type: _enum([
		"tag",
		"model",
		"custom_node"
	])
});
var zHubLabelListResponse = object({ labels: array(zHubLabelInfo) });
// src/platform/workflow/sharing/components/ShareAssetThumbnail.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = { class: "relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted" };
var _hoisted_2$1 = ["src", "alt"];
var _hoisted_3$1 = {
	key: 2,
	class: "icon-[lucide--image] text-muted-foreground"
};
// src/platform/workflow/sharing/components/ShareAssetThumbnail.vue
var ShareAssetThumbnail_default = /* @__PURE__ */ defineComponent({
	__name: "ShareAssetThumbnail",
	props: {
		name: {},
		previewUrl: {}
	},
	emits: ["thumbnailError"],
	setup(__props) {
		const normalizedPreviewUrl = computed(() => {
			if (typeof __props.previewUrl !== "string" || __props.previewUrl.length === 0) return null;
			try {
				const url = new URL(__props.previewUrl, window.location.origin);
				if (!url.origin.includes("googleapis") && url.searchParams.has("filename") && !url.searchParams.has("res")) url.searchParams.set("res", "256");
				return url.toString();
			} catch {
				return __props.previewUrl;
			}
		});
		const imageOptions = computed(() => ({ src: normalizedPreviewUrl.value ?? "" }));
		const { isReady, isLoading, error } = useImageQuiet(imageOptions);
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$1, [
				normalizedPreviewUrl.value && unref(isLoading) ? (openBlock(), createBlock(unref(Skeleton_default), {
					key: 0,
					class: "absolute inset-0"
				})) : createCommentVNode("", true),
				normalizedPreviewUrl.value && !unref(error) ? (openBlock(), createElementBlock("img", {
					key: 1,
					src: normalizedPreviewUrl.value,
					alt: __props.name,
					class: normalizeClass(unref(cn)("size-full object-cover transition-opacity duration-200", unref(isReady) ? "opacity-100" : "opacity-0")),
					onError: _cache[0] || (_cache[0] = ($event) => _ctx.$emit("thumbnailError", {
						name: __props.name,
						previewUrl: normalizedPreviewUrl.value
					}))
				}, null, 42, _hoisted_2$1)) : createCommentVNode("", true),
				!normalizedPreviewUrl.value || unref(error) ? (openBlock(), createElementBlock("i", _hoisted_3$1)) : createCommentVNode("", true)
			]);
		};
	}
});
// src/platform/workflow/sharing/composables/useAssetSections.ts
function useAssetSections(items) {
	const sections = computed(() => {
		const [models, media] = partition(items(), (a) => a.model);
		return [{
			id: "media",
			labelKey: "shareWorkflow.mediaLabel",
			items: media
		}, {
			id: "models",
			labelKey: "shareWorkflow.modelsLabel",
			items: models
		}].filter((s) => s.items.length > 0);
	});
	const expandedSectionId = ref(null);
	function getDefaultExpandedSection(availableSections) {
		if (availableSections.length === 0) return null;
		return availableSections.find((s) => s.id === "media")?.id ?? availableSections[0].id;
	}
	watch(sections, (availableSections) => {
		if (availableSections.some((s) => s.id === expandedSectionId.value)) return;
		expandedSectionId.value = getDefaultExpandedSection(availableSections);
	}, { immediate: true });
	function onSectionOpenChange(sectionId, open) {
		if (open) {
			expandedSectionId.value = sectionId;
			return;
		}
		if (expandedSectionId.value === sectionId) expandedSectionId.value = null;
	}
	return {
		sections,
		expandedSectionId,
		onSectionOpenChange
	};
}
// src/platform/workflow/sharing/components/AssetSectionList.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex flex-col gap-1" };
var _hoisted_2 = { class: "max-h-25 overflow-y-auto px-6 pt-0.5 pb-1" };
var _hoisted_3 = { class: "truncate text-xs text-foreground" };
var _hoisted_4 = {
	key: 0,
	class: "ml-auto shrink-0 text-xs text-muted-foreground"
};
// src/platform/workflow/sharing/components/AssetSectionList.vue
var AssetSectionList_default = /* @__PURE__ */ defineComponent({
	__name: "AssetSectionList",
	props: { items: {} },
	setup(__props) {
		const { sections, expandedSectionId, onSectionOpenChange } = useAssetSections(() => __props.items);
		function onThumbnailError(name, previewUrl) {
			console.warn("[share][assets][thumbnail-error]", {
				name,
				previewUrl: previewUrl ?? null
			});
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [(openBlock(true), createElementBlock(Fragment, null, renderList(unref(sections), (section) => {
				return openBlock(), createBlock(unref(CollapsibleRoot_default), {
					key: section.id,
					class: "overflow-hidden rounded-sm",
					open: unref(expandedSectionId) === section.id,
					"onUpdate:open": ($event) => unref(onSectionOpenChange)(section.id, $event)
				}, {
					default: withCtx(() => [createVNode(unref(CollapsibleTrigger_default), { "as-child": "" }, {
						default: withCtx(() => [createVNode(unref(Button_default), {
							"data-testid": `section-header-${section.id}`,
							"aria-expanded": unref(expandedSectionId) === section.id,
							"aria-controls": `section-content-${section.id}`,
							variant: "secondary",
							class: "w-full justify-between px-6 py-1"
						}, {
							default: withCtx(() => [createBaseVNode("span", null, toDisplayString(_ctx.$t(section.labelKey, section.items.length)), 1), createBaseVNode("i", { class: normalizeClass(unref(cn)("icon-[lucide--chevron-right] text-muted-foreground transition-transform", unref(expandedSectionId) === section.id && "rotate-90")) }, null, 2)]),
							_: 2
						}, 1032, [
							"data-testid",
							"aria-expanded",
							"aria-controls"
						])]),
						_: 2
					}, 1024), createVNode(unref(CollapsibleContent_default), {
						id: `section-content-${section.id}`,
						"data-testid": `section-content-${section.id}`,
						class: "overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down"
					}, {
						default: withCtx(() => [createBaseVNode("ul", _hoisted_2, [(openBlock(true), createElementBlock(Fragment, null, renderList(section.items, (item) => {
							return openBlock(), createElementBlock("li", {
								key: item.id,
								class: "flex items-center gap-2 rounded-sm py-1"
							}, [
								createVNode(ShareAssetThumbnail_default, {
									name: item.name,
									"preview-url": item.preview_url,
									onThumbnailError: _cache[0] || (_cache[0] = ($event) => onThumbnailError($event.name, $event.previewUrl))
								}, null, 8, ["name", "preview-url"]),
								createVNode(unref(Tooltip_default), { disabled: !item.name }, {
									default: withCtx(() => [createVNode(unref(TooltipTrigger_default), { "as-child": "" }, {
										default: withCtx(() => [createBaseVNode("span", _hoisted_3, toDisplayString(item.name), 1)]),
										_: 2
									}, 1024), createVNode(unref(TooltipContent_default), null, {
										default: withCtx(() => [createTextVNode(toDisplayString(item.name), 1)]),
										_: 2
									}, 1024)]),
									_: 2
								}, 1032, ["disabled"]),
								item.in_library ? (openBlock(), createElementBlock("span", _hoisted_4, toDisplayString(_ctx.$t("shareWorkflow.inLibrary")), 1)) : createCommentVNode("", true)
							]);
						}), 128))])]),
						_: 2
					}, 1032, ["id", "data-testid"])]),
					_: 2
				}, 1032, ["open", "onUpdate:open"]);
			}), 128))]);
		};
	}
});
// src/platform/workflow/sharing/services/workflowShareService.ts
var SharedWorkflowLoadError = class extends Error {
	status;
	constructor(status, message) {
		super(message ?? `Failed to load shared workflow: ${status ?? "unknown"}`);
		this.name = "SharedWorkflowLoadError";
		this.status = status;
	}
	get isRetryable() {
		if (this.status === null) return true;
		return this.status >= 500 || this.status === 408 || this.status === 429;
	}
};
function mapApiThumbnailType(value) {
	if (!value) return void 0;
	if (value === "image_comparison") return "imageComparison";
	return value;
}
function extractPrefill(fields) {
	const name = fields.name;
	const description = fields.description;
	const tags = fields.tags?.map((tag) => tag.display_name);
	const models = fields.models?.map((model) => model.name);
	const customNodes = fields.custom_nodes?.map((node) => node.name);
	const thumbnailType = mapApiThumbnailType(fields.thumbnail_type);
	const thumbnailUrl = fields.thumbnail_url;
	const thumbnailComparisonUrl = fields.thumbnail_comparison_url;
	const sampleImageUrls = fields.sample_image_urls;
	const tutorialUrl = fields.tutorial_url;
	const metadata = fields.metadata && Object.keys(fields.metadata).length > 0 ? fields.metadata : void 0;
	if (!name && !description && !tags?.length && !models?.length && !customNodes?.length && !thumbnailType && !thumbnailUrl && !thumbnailComparisonUrl && !sampleImageUrls?.length && !tutorialUrl && !metadata) return null;
	return {
		name,
		description,
		tags,
		models,
		customNodes,
		thumbnailType,
		thumbnailUrl,
		thumbnailComparisonUrl,
		sampleImageUrls,
		tutorialUrl,
		metadata
	};
}
function decodeHubWorkflowPrefill(payload) {
	const result = zGetHubWorkflowResponse.safeParse(payload);
	if (!result.success) return null;
	return extractPrefill(result.data);
}
function decodePublishRecord(payload) {
	const result = zPublishRecordResponse.safeParse(payload);
	if (!result.success) return null;
	const r = result.data;
	return {
		workflowId: r.workflow_id,
		shareId: r.share_id ?? void 0,
		listed: r.listed,
		publishedAt: parsePublishedAt(r.publish_time),
		shareUrl: r.share_id ? normalizeShareUrl(r.share_id) : void 0,
		prefill: null
	};
}
function parsePublishedAt(value) {
	if (!value) return null;
	const parsed = new Date(value);
	return Number.isNaN(parsed.getTime()) ? null : parsed;
}
function normalizeShareUrl(shareId) {
	const queryString = `share=${encodeURIComponent(shareId)}`;
	if (typeof window === "undefined" || !window.location.origin) return `/?${queryString}`;
	const normalizedUrl = new URL(window.location.href);
	normalizedUrl.search = queryString;
	normalizedUrl.hash = "";
	return normalizedUrl.toString();
}
function decodeSharedWorkflowPayload(payload) {
	const result = zSharedWorkflowResponse.safeParse(payload);
	if (!result.success) return null;
	const r = result.data;
	return {
		shareId: r.share_id,
		workflowId: r.workflow_id,
		name: r.name,
		listed: r.listed,
		publishedAt: r.publish_time ? parsePublishedAt(r.publish_time) : null,
		workflowJson: r.workflow_json,
		assets: r.assets
	};
}
var UNPUBLISHED = {
	isPublished: false,
	shareId: null,
	shareUrl: null,
	publishedAt: null,
	prefill: null
};
function useWorkflowShareService() {
	async function fetchHubWorkflowPrefill(shareId) {
		const response = await api.fetchApi(`/hub/workflows/${encodeURIComponent(shareId)}`);
		if (!response.ok) throw new Error(`Failed to fetch hub workflow details: ${response.status}`);
		return decodeHubWorkflowPrefill(await response.json());
	}
	async function publishWorkflow(workflowPath, shareableAssets) {
		const assetIds = shareableAssets.map((a) => a.id);
		const response = await api.fetchApi(`/userdata/${encodeURIComponent(workflowPath)}/publish`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ asset_ids: assetIds })
		});
		if (!response.ok) throw new Error(`Failed to publish workflow: ${response.status}`);
		const record = decodePublishRecord(await response.json());
		if (!record?.shareId || !record.publishedAt) throw new Error("Failed to publish workflow: invalid response");
		return {
			shareId: record.shareId,
			shareUrl: normalizeShareUrl(record.shareId),
			publishedAt: record.publishedAt
		};
	}
	async function getPublishStatus(workflowPath) {
		const response = await api.fetchApi(`/userdata/${encodeURIComponent(workflowPath)}/publish`);
		if (!response.ok) {
			if (response.status === 404) return UNPUBLISHED;
			throw new Error(`Failed to fetch publish status: ${response.status} ${response.statusText}`);
		}
		const record = decodePublishRecord(await response.json());
		if (!record || !record.shareId || !record.publishedAt) return UNPUBLISHED;
		let prefill = record.prefill;
		if (shouldFetchPrefill(record.listed, prefill)) try {
			prefill = await fetchHubWorkflowPrefill(record.shareId);
		} catch {
			prefill = null;
		}
		return {
			isPublished: true,
			shareId: record.shareId,
			shareUrl: normalizeShareUrl(record.shareId),
			publishedAt: record.publishedAt,
			prefill
		};
	}
	async function getShareableAssets(includingPublic = false) {
		if (!useApp().isGraphReady) return [];
		const graph = useApp().rootGraph;
		const { output } = await useApp().graphToPrompt(graph);
		const { assets } = await api.getShareableAssets(output);
		return includingPublic ? assets : assets.filter((asset) => !asset.public);
	}
	async function getSharedWorkflow(shareId) {
		let response;
		try {
			response = await api.fetchApi(`/workflows/published/${encodeURIComponent(shareId)}`);
		} catch {
			throw new SharedWorkflowLoadError(null, "Failed to load shared workflow: network error");
		}
		if (!response.ok) throw new SharedWorkflowLoadError(response.status);
		const workflow = decodeSharedWorkflowPayload(await response.json());
		if (!workflow) throw new Error("Failed to load shared workflow: invalid response");
		return workflow;
	}
	async function importPublishedAssets(assetIds, shareId) {
		const result = await assetService.importPublishedAssets({
			published_asset_ids: assetIds,
			...shareId ? { share_id: shareId } : {}
		});
		if (!result.ok) throw new Error(`Failed to import assets: ${result.status ?? "network error"}`);
		await useAssetsStore().inputAssets.invalidate();
	}
	return {
		publishWorkflow,
		getPublishStatus,
		getShareableAssets,
		getSharedWorkflow,
		importPublishedAssets
	};
}
function shouldFetchPrefill(listed, prefill) {
	return listed && !prefill;
}
export { zHubProfileResponse as a, zHubLabelListResponse as i, AssetSectionList_default as n, zHubWorkflowPublishResponse as o, zHubAssetUploadUrlResponse as r, useWorkflowShareService as t };
