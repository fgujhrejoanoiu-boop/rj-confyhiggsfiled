import "./rolldown-runtime-BRpiWFbD.js";
import "./i18n-OvyeX6hR.js";
import "./toastStore-CzWiSO09.js";
import "./errorUtil-BGbSgWl-.js";
import { h as getMediaTypeFromFilename } from "./formatUtil-CVVfOH6u.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
// src/base/common/downloadUtil.ts
/**
* Utility functions for downloading files
*/
var DEFAULT_DOWNLOAD_FILENAME = "download.png";
/**
* Trigger a download by creating a temporary anchor element
* @param href - The URL or blob URL to download
* @param filename - The filename to suggest to the browser
*/
function triggerLinkDownload(href, filename) {
	const link = document.createElement("a");
	link.href = href;
	link.download = filename;
	link.style.display = "none";
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
}
/**
* Download a file from a URL by creating a temporary anchor element
* @param url - The URL of the file to download (must be a valid URL string)
* @param filename - Optional filename override (will use URL filename or default if not provided)
* @throws {Error} If the URL is invalid or empty
*/
function downloadFile(url, filename, surface = "unknown") {
	if (!url || typeof url !== "string" || url.trim().length === 0) throw new Error("Invalid URL provided for download");
	triggerLinkDownload(url, filename || extractFilenameFromUrl(url) || DEFAULT_DOWNLOAD_FILENAME);
}
/**
* Download a Blob by creating a temporary object URL and anchor element
* @param filename - The filename to suggest to the browser
* @param blob - The Blob to download
*/
function downloadBlob(filename, blob) {
	const url = URL.createObjectURL(blob);
	triggerLinkDownload(url, filename);
	queueMicrotask(() => URL.revokeObjectURL(url));
}
/**
* Extract filename from a URL's query parameters
* @param url - The URL to extract filename from
* @returns The extracted filename or null if not found
*/
var extractFilenameFromUrl = (url) => {
	try {
		return new URL(url, window.location.origin).searchParams.get("filename");
	} catch {
		return null;
	}
};
/**
* Extract filename from Content-Disposition header
* Handles both simple format: attachment; filename="name.png"
* And RFC 5987 format: attachment; filename="fallback.png"; filename*=UTF-8''encoded%20name.png
* @param header - The Content-Disposition header value
* @returns The extracted filename or null if not found
*/
function extractFilenameFromContentDisposition(header) {
	if (!header) return null;
	const extendedMatch = header.match(/filename\*=UTF-8''([^;]+)/i);
	if (extendedMatch?.[1]) try {
		return decodeURIComponent(extendedMatch[1]);
	} catch {}
	const quotedMatch = header.match(/filename="([^"]+)"/i);
	if (quotedMatch?.[1]) return quotedMatch[1];
	const unquotedMatch = header.match(/filename=([^;\s]+)/i);
	if (unquotedMatch?.[1]) return unquotedMatch[1];
	return null;
}
var FetchStatusError = class extends Error {
	status;
	constructor(url, status) {
		super(`Failed to fetch ${url}: ${status}`);
		this.status = status;
	}
};
/**
* Fetch a URL and return its body as a Blob.
* Shared by download and open-in-new-tab cloud paths.
*/
async function fetchAsBlob(url, fetchFile = fetch) {
	const response = await fetchFile(url);
	if (!response.ok) throw new FetchStatusError(url, response.status);
	return response;
}
function classifyDownloadFailure(error) {
	if (error instanceof FetchStatusError) return {
		failure_kind: "http",
		status: error.status
	};
	if (error instanceof DOMException && error.name === "AbortError") return { failure_kind: "abort" };
	if (error instanceof DOMException && error.name === "TimeoutError") return { failure_kind: "timeout" };
	if (error instanceof TypeError) return { failure_kind: "network" };
	return { failure_kind: "unknown" };
}
function isSameOrigin(url) {
	try {
		return new URL(url, location.href).origin === location.origin;
	} catch {
		return false;
	}
}
function downloadRoute(url) {
	const path = url.split(/[?#]/)[0] ?? "";
	if (/\/assets\/[^/]+\/content\/?$/.test(path)) return "assets_content";
	if (/\/view\/?$/.test(path)) return "view";
	return "other";
}
function mediaKindOf(filename) {
	const mediaType = getMediaTypeFromFilename(filename);
	return mediaType === "3D" ? "3d" : mediaType;
}
/**
* Fetches `url` and saves its body as a file; `fetch` reports the credential
* it used via its callback.
*/
async function downloadFileAsBlob(url, { filename, fetch: fetchFile, preferResponseFilename = true, surface = "unknown" } = {}) {
	const knownFilename = filename || extractFilenameFromUrl(url);
	const fallbackFilename = knownFilename || DEFAULT_DOWNLOAD_FILENAME;
	const startedAt = performance.now();
	let authCredential = fetchFile ? "unreported" : isSameOrigin(url) ? "session-cookie" : "none";
	function report(outcome, reportedFilename) {
		const now = performance.now();
		useTelemetry()?.trackAssetDownload({
			...outcome,
			auth_credential: authCredential,
			route: downloadRoute(url),
			media_kind: mediaKindOf(reportedFilename),
			surface,
			duration_ms: Math.round(now - startedAt),
			page_age_ms: Math.round(now),
			online: navigator.onLine
		});
	}
	let response;
	try {
		response = await fetchAsBlob(url, fetchFile && ((route) => fetchFile(route, (credential) => authCredential = credential)));
	} catch (error) {
		report({
			outcome: "failed",
			phase: "headers",
			...classifyDownloadFailure(error)
		}, knownFilename);
		throw error;
	}
	const headerFilename = extractFilenameFromContentDisposition(response.headers.get("Content-Disposition"));
	let blob;
	try {
		blob = await response.blob();
	} catch (error) {
		report({
			outcome: "failed",
			phase: "body",
			failure_kind: "body_read"
		}, headerFilename ?? knownFilename);
		throw error;
	}
	report({
		outcome: "completed",
		phase: "body",
		size_bytes: blob.size
	}, headerFilename ?? knownFilename);
	downloadBlob(preferResponseFilename ? headerFilename ?? fallbackFilename : fallbackFilename, blob);
}
async function openFileInNewTab(url) {
	window.open(url, "_blank");
}
export { openFileInNewTab as i, downloadFile as n, downloadFileAsBlob as r, downloadBlob as t };
