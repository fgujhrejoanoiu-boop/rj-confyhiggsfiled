import "./rolldown-runtime-BRpiWFbD.js";
import { n as api } from "./api-DTnuz4nY.js";
import { b as isHdrImageFilename } from "./formatUtil-CVVfOH6u.js";
// src/utils/hdrFormatUtil.ts
function getImageFilenameFromUrl(url) {
	if (!url) return void 0;
	try {
		const parsed = new URL(url, window.location.origin);
		return parsed.searchParams.get("filename") ?? parsed.pathname.split("/").pop() ?? void 0;
	} catch {
		return url.split("/").pop();
	}
}
function isHdrImageUrl(url) {
	if (!url) return false;
	return isHdrImageFilename(getImageFilenameFromUrl(url));
}
function getHdrPreviewUrl(url) {
	const previewId = url && isHdrImageUrl(url) && new URL(url, window.location.origin).searchParams.get("preview_id");
	return previewId ? hdrPreviewAssetUrl(previewId) : void 0;
}
function fullResolutionSrc(img) {
	return img.dataset.fullSrc ?? img.src;
}
/** The file an image shows, rather than the stored preview it may display. */
function getImageFileUrl(img) {
	const url = new URL(img.dataset.fileUrl ?? fullResolutionSrc(img), img.baseURI);
	url.searchParams.delete("preview");
	return url;
}
function hdrPreviewAssetUrl(previewId) {
	return api.apiURL(`/assets/${previewId}/content?disposition=inline`);
}
function toFullResolutionUrl(url) {
	try {
		const parsed = new URL(url, window.location.origin);
		parsed.searchParams.delete("preview");
		return url.startsWith("http") ? parsed.toString() : `${parsed.pathname}${parsed.search}`;
	} catch {
		return url;
	}
}
export { hdrPreviewAssetUrl as a, getImageFilenameFromUrl as i, getHdrPreviewUrl as n, isHdrImageUrl as o, getImageFileUrl as r, toFullResolutionUrl as s, fullResolutionSrc as t };
