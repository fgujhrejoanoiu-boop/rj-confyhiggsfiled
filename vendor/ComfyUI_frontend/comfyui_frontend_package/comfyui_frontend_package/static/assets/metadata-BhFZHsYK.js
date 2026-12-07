import "./rolldown-runtime-BRpiWFbD.js";
import { y as isCivitaiUrl } from "./formatUtil-CVVfOH6u.js";
// packages/assets-core/src/metadata.ts
var MODELS_TAG = "models";
var MISSING_TAG = "missing";
function getStringProperty(asset, key) {
	const userValue = asset.user_metadata?.[key];
	if (typeof userValue === "string") return userValue;
	const metaValue = asset.metadata?.[key];
	if (typeof metaValue === "string") return metaValue;
}
function getAssetDescription(asset) {
	return getStringProperty(asset, "description") ?? null;
}
function getAssetBaseModels(asset) {
	const baseModel = asset.user_metadata?.base_model ?? asset.metadata?.base_model;
	if (Array.isArray(baseModel)) return baseModel.filter((m) => typeof m === "string");
	if (typeof baseModel === "string" && baseModel) return [baseModel];
	return [];
}
function getAssetDisplayName(asset) {
	return getStringProperty(asset, "name") || asset.display_name || asset.name;
}
function getAssetSourceUrl(asset) {
	if (typeof asset.metadata?.repo_url === "string") return asset.metadata.repo_url;
	const sourceArn = asset.metadata?.source_arn ?? asset.user_metadata?.source_arn;
	if (typeof sourceArn !== "string") return null;
	const civitaiMatch = sourceArn.match(/^civitai:model:(\d+):version:(\d+)(?::file:\d+)?$/);
	if (civitaiMatch) {
		const [, modelId, versionId] = civitaiMatch;
		return `https://civitai.com/models/${modelId}?modelVersionId=${versionId}`;
	}
	return null;
}
function getAssetTriggerPhrases(asset) {
	const phrases = asset.user_metadata?.trained_words ?? asset.metadata?.trained_words;
	if (Array.isArray(phrases)) return phrases.filter((p) => typeof p === "string");
	if (typeof phrases === "string") return [phrases];
	return [];
}
function getAssetAdditionalTags(asset) {
	const tags = asset.user_metadata?.additional_tags;
	if (Array.isArray(tags)) return tags.filter((t) => typeof t === "string");
	return [];
}
function getSourceName(url) {
	if (isCivitaiUrl(url)) return "Civitai";
	try {
		const hostname = new URL(url).hostname.toLowerCase();
		if (hostname === "huggingface.co" || hostname.endsWith(".huggingface.co")) return "Hugging Face";
	} catch {
		return "Source";
	}
	return "Source";
}
var MODEL_TYPE_TAG_PREFIX = "model_type:";
function getAssetModelType(asset) {
	return asset.tags.find((tag) => tag && tag !== "models" && !tag.startsWith("model_type:")) ?? null;
}
function toModelTypeTag(folderName) {
	if (folderName.startsWith("model_type:")) return folderName;
	return `${MODEL_TYPE_TAG_PREFIX}${folderName}`;
}
function getModelTypeTagValues(asset) {
	return asset.tags.filter((tag) => tag.startsWith(MODEL_TYPE_TAG_PREFIX)).map((tag) => tag.slice(11)).filter((tag) => tag.length > 0);
}
function isModelTypeCovered(asset) {
	return getModelTypeTagValues(asset).length > 0;
}
function getPrimaryModelType(asset) {
	return [...getModelTypeTagValues(asset)].sort()[0];
}
function getEditableModelType(asset, modelTypeMode) {
	if (modelTypeMode) {
		const primary = getPrimaryModelType(asset);
		if (primary !== void 0) return primary;
	}
	return getAssetModelType(asset);
}
function buildModelTypeTagUpdate(asset, newFolderName, modelTypeMode) {
	if (!modelTypeMode) {
		const currentType = getAssetModelType(asset);
		return asset.tags.filter((tag) => tag !== currentType).concat(newFolderName);
	}
	const primary = getPrimaryModelType(asset);
	const currentBareType = getAssetModelType(asset);
	const tagsToRemove = primary !== void 0 ? /* @__PURE__ */ new Set([toModelTypeTag(primary), primary]) : new Set(currentBareType ? [currentBareType] : []);
	const newTag = toModelTypeTag(newFolderName);
	const retained = asset.tags.filter((tag) => !tagsToRemove.has(tag));
	return retained.includes(newTag) ? retained : retained.concat(newTag);
}
function resolveModelTypeTagUpdate(asset, newFolderName, isEditable, modelTypeMode) {
	if (!isEditable) return null;
	if (getEditableModelType(asset, modelTypeMode) === newFolderName) return null;
	return buildModelTypeTagUpdate(asset, newFolderName, modelTypeMode);
}
function getBareTagCategories(asset) {
	return asset.tags.filter((tag) => tag !== "models" && tag.length > 0).map((tag) => tag.split("/")[0]);
}
function getAssetCategories(asset, modelTypeMode) {
	if (asset.browserCategories) return asset.browserCategories;
	if (modelTypeMode) {
		const modelTypes = getModelTypeTagValues(asset);
		if (modelTypes.length > 0) return modelTypes;
		return getBareTagCategories(asset).filter((category) => !category.startsWith(MODEL_TYPE_TAG_PREFIX));
	}
	return getBareTagCategories(asset);
}
function getPrimaryCategoryTag(asset, modelTypeMode) {
	if (modelTypeMode) {
		const primary = getPrimaryModelType(asset);
		if (primary !== void 0) return primary;
		return asset.tags.find((tag) => tag !== "models" && !tag.startsWith("model_type:"));
	}
	return asset.tags.find((tag) => tag !== MODELS_TAG);
}
function pathDepth(tag) {
	return tag.split("/").length;
}
function stripModelTypePrefix(tag) {
	return tag.startsWith("model_type:") ? tag.slice(11) : tag;
}
function getAssetTypeBadges(asset, modelTypeMode) {
	if (asset.browserCategories) return asset.browserCategories;
	if (modelTypeMode) {
		const modelTypes = getModelTypeTagValues(asset);
		if (modelTypes.length > 0) return modelTypes;
	}
	const typeTag = asset.tags.find((tag) => tag !== "models" && !(modelTypeMode && tag.startsWith("model_type:")));
	if (!typeTag) return [];
	return [typeTag.includes("/") ? typeTag.slice(typeTag.indexOf("/") + 1) : typeTag];
}
function getAssetNodeCategoryCandidates(asset, modelTypeMode) {
	if (asset.browserCategories) return asset.browserCategories;
	if (!modelTypeMode) {
		const legacy = asset.tags.find((tag) => tag !== "models" && tag !== "missing");
		return legacy ? [legacy] : [];
	}
	const bareTags = asset.tags.filter((tag) => tag !== "models" && tag !== "missing" && !tag.startsWith("model_type:"));
	const byDepthDesc = (a, b) => pathDepth(b) - pathDepth(a);
	const modelTypes = getModelTypeTagValues(asset);
	if (modelTypes.length === 0) return [...bareTags].sort(byDepthDesc);
	const isRelated = (tag) => modelTypes.some((type) => tag === type || tag.startsWith(`${type}/`));
	return [...[.../* @__PURE__ */ new Set([...modelTypes, ...bareTags.filter(isRelated)])].sort(byDepthDesc), ...bareTags.filter((tag) => !isRelated(tag)).sort(byDepthDesc)];
}
function getAssetUserDescription(asset) {
	return typeof asset.user_metadata?.user_description === "string" ? asset.user_metadata.user_description : "";
}
function getAssetFilename(asset) {
	return getStringProperty(asset, "filename") ?? asset.name;
}
function getAssetDisplayFilename(asset) {
	return getStringProperty(asset, "filename") ?? asset.display_name ?? asset.name;
}
function getAssetCardTitle(asset) {
	const curatedName = getStringProperty(asset, "name");
	if (curatedName && curatedName !== asset.name) return curatedName;
	return getAssetDisplayFilename(asset);
}
function isValidDimension(value) {
	return typeof value === "number" && Number.isInteger(value) && value > 0;
}
function getAssetMetadataDimensions(asset) {
	const w = asset?.metadata?.width;
	const h = asset?.metadata?.height;
	if (isValidDimension(w) && isValidDimension(h)) return {
		width: w,
		height: h
	};
}
function resolveDisplayImageDimensions(asset, renderedNaturalSize) {
	const fromMetadata = getAssetMetadataDimensions(asset);
	if (fromMetadata) return fromMetadata;
	if (asset?.thumbnail_url && asset.thumbnail_url !== asset.preview_url) return void 0;
	return renderedNaturalSize;
}
function getOutputSubfolder(asset) {
	const subfolder = asset.user_metadata?.subfolder;
	if (typeof subfolder === "string") return subfolder;
	if (asset.hash || !asset.loader_path) return void 0;
	const separatorIndex = asset.loader_path.lastIndexOf("/");
	return separatorIndex > 0 ? asset.loader_path.slice(0, separatorIndex) : void 0;
}
function getAssetType(asset, defaultType = "output") {
	return new URLSearchParams((asset.preview_url ?? "").split("?")[1] ?? "").get("type") || asset.tags[0] || defaultType;
}
function getAssetSubfolder(asset) {
	const previewSubfolder = new URLSearchParams((asset.preview_url ?? "").split("?")[1] ?? "").get("subfolder");
	if (previewSubfolder) return previewSubfolder;
	const { subfolder } = asset.user_metadata ?? {};
	return typeof subfolder === "string" ? subfolder : "";
}
export { resolveModelTypeTagUpdate as C, resolveDisplayImageDimensions as S, toModelTypeTag as T, getEditableModelType as _, getAssetCardTitle as a, getSourceName as b, getAssetDisplayName as c, getAssetSourceUrl as d, getAssetSubfolder as f, getAssetUserDescription as g, getAssetTypeBadges as h, getAssetBaseModels as i, getAssetFilename as l, getAssetType as m, MODELS_TAG as n, getAssetCategories as o, getAssetTriggerPhrases as p, getAssetAdditionalTags as r, getAssetDescription as s, MISSING_TAG as t, getAssetNodeCategoryCandidates as u, getOutputSubfolder as v, stripModelTypePrefix as w, isModelTypeCovered as x, getPrimaryCategoryTag as y };
