import "./rolldown-runtime-BRpiWFbD.js";
import { h as zResultItem, n as api } from "./api-DTnuz4nY.js";
import { b as isHdrImageFilename, h as getMediaTypeFromFilename } from "./formatUtil-CVVfOH6u.js";
import { a as hdrPreviewAssetUrl } from "./hdrFormatUtil-CpyXDJMB.js";
import { t as appendCloudResParam } from "./cloudPreviewUtil-aUD6Vduw.js";
// packages/api-client/src/results/resultItemParsing.ts
var METADATA_KEYS = /* @__PURE__ */ new Set(["animated"]);
var resultItemSchema = zResultItem.passthrough();
function isUnknownArray(value) {
	return Array.isArray(value);
}
function isResultItem(item, mediaType) {
	const parsed = resultItemSchema.safeParse(item);
	if (!parsed.success) return false;
	if (parsed.data.filename !== void 0) return true;
	return mediaType === "text" && typeof parsed.data.content === "string";
}
function parseNodeOutput(nodeId, nodeOutput) {
	if (!nodeOutput) return [];
	return Object.entries(nodeOutput).flatMap(([mediaType, items]) => {
		if (METADATA_KEYS.has(mediaType) || !isUnknownArray(items)) return [];
		return items.map((item) => mediaType === "text" && typeof item === "string" ? { content: item } : item).filter((item) => isResultItem(item, mediaType)).map((item) => ({
			subfolder: "",
			...item,
			filename: item.filename ?? "",
			mediaType,
			nodeId
		}));
	});
}
function parseTaskOutput(taskOutput) {
	return Object.entries(taskOutput).flatMap(([nodeId, nodeOutput]) => parseNodeOutput(nodeId, nodeOutput));
}
// packages/api-client/src/results/resultItem.ts
var isVideoBySuffix = (item) => getMediaTypeFromFilename(item.filename) === "video";
var isImageBySuffix = (item) => getMediaTypeFromFilename(item.filename) === "image";
var isAudioBySuffix = (item) => getMediaTypeFromFilename(item.filename) === "audio";
var hasResolvedMediaType = (item) => item.mediaTypeIsResolved === true;
function isVhsFormat(item) {
	return !!item.format && !!item.frame_rate;
}
function isVideoResult(item) {
	if (hasResolvedMediaType(item)) return item.mediaType === "video";
	const isVideoByType = item.mediaType === "video" || !!item.format?.startsWith("video/");
	return isVideoBySuffix(item) || isVideoByType && !isImageBySuffix(item) && !isAudioBySuffix(item);
}
function isHdrResult(item) {
	return isHdrImageFilename(item.filename);
}
function isImageResult(item) {
	if (hasResolvedMediaType(item)) return item.mediaType === "images";
	return isImageBySuffix(item) || item.mediaType === "images" && !isVideoBySuffix(item) && !isAudioBySuffix(item);
}
function isAudioResult(item) {
	if (hasResolvedMediaType(item)) return item.mediaType === "audio";
	const isAudioByType = item.mediaType === "audio" || !!item.format?.startsWith("audio/");
	return isAudioBySuffix(item) || isAudioByType && !isImageBySuffix(item) && !isVideoBySuffix(item);
}
function is3DResult(item) {
	return getMediaTypeFromFilename(item.filename) === "3D";
}
function isTextResult(item) {
	return item.mediaType === "text" || getMediaTypeFromFilename(item.filename) === "text";
}
function resultItemHtmlVideoType(item) {
	if (item.filename.endsWith(".webm")) return "video/webm";
	if (item.filename.endsWith(".mp4")) return "video/mp4";
	if (item.filename.endsWith(".mov")) return "video/quicktime";
	if (isVhsFormat(item)) {
		if (item.format?.endsWith("webm")) return "video/webm";
		if (item.format?.endsWith("mp4")) return "video/mp4";
	}
}
function resultItemSupportsPreview(item) {
	return isImageResult(item) || isVideoResult(item) || isAudioResult(item) || is3DResult(item) || isTextResult(item);
}
function filterPreviewableResults(items) {
	return items.filter(resultItemSupportsPreview);
}
// src/utils/resultItemUrl.ts
function resultItemUrlParams(item) {
	const params = new URLSearchParams();
	params.set("filename", item.filename);
	params.set("type", item.type ?? "");
	params.set("subfolder", item.subfolder);
	if (item.format) params.set("format", item.format);
	if (item.frame_rate) params.set("frame_rate", item.frame_rate.toString());
	return params;
}
function resultItemUrl(item) {
	if (item.url !== void 0) return item.url;
	if (!item.filename) return "";
	return api.apiURL("/view?" + resultItemUrlParams(item));
}
function resultItemPreviewUrl(item, options = {}) {
	if (isHdrImageFilename(item.filename)) return item.previewUrl ?? (item.preview_id ? hdrPreviewAssetUrl(item.preview_id) : "");
	if (options.fullRes) return resultItemUrl(item);
	if (item.previewUrl !== void 0) return item.previewUrl;
	if (item.url !== void 0) return item.url;
	const params = resultItemUrlParams(item);
	if (isImageResult(item)) appendCloudResParam(params, item.filename);
	return (item.filename ? api.apiURL("/view?" + params) : "") + (options.previewFormat ?? "") + (options.rand ?? "");
}
function resultItemVhsAdvancedPreviewUrl(item) {
	return api.apiURL("/viewvideo?" + resultItemUrlParams(item));
}
function resultItemUrlWithTimestamp(item) {
	return `${resultItemUrl(item)}&t=${+/* @__PURE__ */ new Date()}`;
}
function findResultIndexByUrl(items, url) {
	if (!url) return 0;
	const idx = items.findIndex((item) => resultItemUrl(item) === url);
	return idx >= 0 ? idx : 0;
}
export { resultItemVhsAdvancedPreviewUrl as a, isAudioResult as c, isTextResult as d, isVideoResult as f, parseTaskOutput as h, resultItemUrlWithTimestamp as i, isHdrResult as l, parseNodeOutput as m, resultItemPreviewUrl as n, filterPreviewableResults as o, resultItemHtmlVideoType as p, resultItemUrl as r, is3DResult as s, findResultIndexByUrl as t, isImageResult as u };
