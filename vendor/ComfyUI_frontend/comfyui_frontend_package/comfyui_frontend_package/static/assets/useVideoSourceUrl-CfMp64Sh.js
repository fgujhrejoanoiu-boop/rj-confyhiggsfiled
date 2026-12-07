const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./src-CU9aKoL6.js","./rolldown-runtime-BRpiWFbD.js"])))=>i.map(i=>d[i]);
import "./rolldown-runtime-BRpiWFbD.js";
import { t as __vitePreload } from "./preload-helper-DoZtAiAe.js";
import { n as api } from "./api-DTnuz4nY.js";
import { qn as useWidgetValueStore, sr as widgetId } from "./litegraph-CwPlehmj.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { t as delay } from "./delay-B4tJnmgk.js";
import { d as parseImageWidgetValue, t as useNodeOutputStore } from "./nodeOutputStore-CAuJ228u.js";
import { Lt as ref, Pt as onScopeDispose, St as watch, st as onMounted } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { S as object, x as number } from "./vendor-zod-D92eNrQO.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { t as appendCloudResParam } from "./cloudPreviewUtil-aUD6Vduw.js";
import { t as useChainCallback } from "./useChainCallback-C6Dt8atY.js";
import { t as useRetryableMediaSrc } from "./useRetryableMediaSrc-DesWnrjh.js";
// src/composables/video/useVideoEditFormats.ts
function useVideoEditFormats() {
	const { t } = useI18n();
	function formatDuration(seconds) {
		if (!seconds) return t("videoEdit.durationZero");
		return t("videoEdit.durationSeconds", { count: Math.round(seconds * 10) / 10 });
	}
	function formatFileSize(bytes) {
		if (bytes == null) return t("videoEdit.fileSizeUnknown");
		if (bytes < 1024) return t("videoEdit.fileSizeBytes", { count: bytes });
		if (bytes < 1048576) return t("videoEdit.fileSizeKilobytes", { count: Math.round(bytes / 1024) });
		return t("videoEdit.fileSizeMegabytes", { count: Number((bytes / 1048576).toFixed(1)) });
	}
	function formatTimecode(seconds) {
		const totalSeconds = Number.isFinite(seconds) ? Math.max(0, Math.round(seconds)) : 0;
		return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, "0")}`;
	}
	return {
		formatDuration,
		formatFileSize,
		formatTimecode
	};
}
// src/utils/videoMetadataUtil.ts
var zVideoMetadata = object({
	fps: number().positive().finite().nullable(),
	duration: number().nonnegative().finite().nullable(),
	width: number().int().positive(),
	height: number().int().positive(),
	size: number().nonnegative().finite().nullable()
});
var STANDARD_FRAME_RATES = [
	24e3 / 1001,
	24,
	25,
	3e4 / 1001,
	30,
	48,
	50,
	6e4 / 1001,
	60,
	120
];
var FRAME_RATE_SNAP_TOLERANCE = .01;
var PACKET_STATS_SAMPLE_SIZE = 100;
function snapToStandardFrameRate(fps) {
	return STANDARD_FRAME_RATES.find((candidate) => Math.abs(fps - candidate) <= FRAME_RATE_SNAP_TOLERANCE) ?? fps;
}
function isTrustedOrigin(url) {
	if (url.origin === window.location.origin) return true;
	try {
		const apiBase = new URL(api.apiURL(""), window.location.origin);
		return url.origin === apiBase.origin;
	} catch {
		return false;
	}
}
function parseProbeableViewUrl(videoUrl) {
	let url;
	try {
		url = new URL(videoUrl, window.location.origin);
	} catch {
		return;
	}
	if (url.protocol !== "http:" && url.protocol !== "https:") return void 0;
	if (!isTrustedOrigin(url)) return void 0;
	if (!url.pathname.endsWith("/view")) return void 0;
	if (url.searchParams.get("filename") === null) return void 0;
	return url;
}
var mediabunnyModulePromise;
function importMediabunny() {
	return __vitePreload(() => import("./src-CU9aKoL6.js"), __vite__mapDeps([0,1]), import.meta.url);
}
function loadMediabunny() {
	mediabunnyModulePromise ??= importMediabunny().catch((error) => {
		mediabunnyModulePromise = void 0;
		throw error;
	});
	return mediabunnyModulePromise;
}
var METADATA_CACHE_LIMIT = 64;
var metadataCache = /* @__PURE__ */ new Map();
var inflightProbes = /* @__PURE__ */ new Map();
function viewCacheKey(url) {
	const params = url.searchParams;
	return JSON.stringify([
		url.origin,
		url.pathname,
		params.get("filename") ?? "",
		params.get("subfolder") ?? "",
		params.get("type") ?? ""
	]);
}
function raceWithAbort(promise, signal) {
	if (!signal) return promise;
	if (signal.aborted) return Promise.resolve(void 0);
	return new Promise((resolve) => {
		const onAbort = () => resolve(void 0);
		signal.addEventListener("abort", onAbort, { once: true });
		promise.then((value) => resolve(value)).catch(() => resolve(void 0)).finally(() => signal.removeEventListener("abort", onAbort));
	});
}
function rememberMetadata(key, metadata) {
	metadataCache.delete(key);
	metadataCache.set(key, metadata);
	if (metadataCache.size > METADATA_CACHE_LIMIT) {
		const oldest = metadataCache.keys().next().value;
		if (oldest !== void 0) metadataCache.delete(oldest);
	}
}
async function extractVideoMetadata(source, signal) {
	if (signal?.aborted) return void 0;
	try {
		const { ALL_FORMATS, Input } = await loadMediabunny();
		const input = new Input({
			source,
			formats: ALL_FORMATS
		});
		const disposeOnAbort = () => {
			input.dispose();
		};
		signal?.addEventListener("abort", disposeOnAbort, { once: true });
		try {
			const videoTrack = await input.getPrimaryVideoTrack();
			if (!videoTrack) return void 0;
			const [duration, packetStats, size, width, height] = await Promise.all([
				input.computeDuration(),
				videoTrack.computePacketStats(PACKET_STATS_SAMPLE_SIZE),
				source.getSizeOrNull(),
				videoTrack.getDisplayWidth(),
				videoTrack.getDisplayHeight()
			]);
			const fps = packetStats.averagePacketRate;
			const parsed = zVideoMetadata.safeParse({
				fps: Number.isFinite(fps) && fps > 0 ? snapToStandardFrameRate(fps) : null,
				duration: Number.isFinite(duration) && duration >= 0 ? duration : null,
				width,
				height,
				size
			});
			return parsed.success ? parsed.data : void 0;
		} finally {
			signal?.removeEventListener("abort", disposeOnAbort);
			input.dispose();
		}
	} catch {
		return;
	}
}
async function probeVideoUrl(videoUrl) {
	try {
		const { UrlSource } = await loadMediabunny();
		return await extractVideoMetadata(new UrlSource(videoUrl, { getRetryDelay: () => null }));
	} catch {
		return;
	}
}
async function fetchVideoMetadata(videoUrl, signal) {
	const url = parseProbeableViewUrl(videoUrl);
	if (!url) return void 0;
	if (signal?.aborted) return void 0;
	const key = viewCacheKey(url);
	const cached = metadataCache.get(key);
	if (cached) {
		rememberMetadata(key, cached);
		return cached;
	}
	let probe = inflightProbes.get(key);
	if (!probe) {
		probe = probeVideoUrl(videoUrl).then((result) => {
			if (result) rememberMetadata(key, result);
			return result;
		}).finally(() => inflightProbes.delete(key));
		inflightProbes.set(key, probe);
	}
	const result = await raceWithAbort(probe, signal);
	if (signal?.aborted) return void 0;
	return result;
}
var METADATA_EVENT_TIMEOUT_MS = 15e3;
var SEEK_EVENT_TIMEOUT_MS = 5e3;
var FRAME_DECODE_TIMEOUT_MS = 5e3;
var FRAME_DECODE_RETRY_INTERVAL_MS = 250;
var EventTimeoutError = class extends Error {};
var LoadAbortedError = class extends Error {};
function waitForEvent(target, eventName, timeoutMs, signal) {
	return new Promise((resolve, reject) => {
		if (signal?.aborted) {
			reject(new LoadAbortedError(`Aborted waiting for ${eventName}`));
			return;
		}
		const onSuccess = (event) => {
			cleanup();
			resolve(event);
		};
		const onError = () => {
			cleanup();
			reject(/* @__PURE__ */ new Error(`Failed to load ${eventName}`));
		};
		const onAbort = () => {
			cleanup();
			reject(new LoadAbortedError(`Aborted waiting for ${eventName}`));
		};
		const timer = setTimeout(() => {
			cleanup();
			reject(new EventTimeoutError(`Timed out waiting for ${eventName}`));
		}, timeoutMs);
		const cleanup = () => {
			clearTimeout(timer);
			target.removeEventListener(eventName, onSuccess);
			target.removeEventListener("error", onError);
			signal?.removeEventListener("abort", onAbort);
		};
		target.addEventListener(eventName, onSuccess, { once: true });
		target.addEventListener("error", onError, { once: true });
		signal?.addEventListener("abort", onAbort, { once: true });
	});
}
function blobToDataUrl(blob) {
	return new Promise((resolve) => {
		const reader = new FileReader();
		reader.onloadend = () => resolve(typeof reader.result === "string" ? reader.result : "");
		reader.onerror = () => resolve("");
		reader.readAsDataURL(blob);
	});
}
function canvasToJpegDataUrl(canvas) {
	return new Promise((resolve) => {
		canvas.toBlob((blob) => resolve(blob ? blobToDataUrl(blob) : ""), "image/jpeg", .7);
	});
}
async function captureFrameViaBitmap(video, width, height) {
	const bitmap = await createImageBitmap(video, {
		resizeWidth: width,
		resizeHeight: height,
		resizeQuality: "high"
	});
	const offscreen = new OffscreenCanvas(bitmap.width, bitmap.height);
	const offscreenContext = offscreen.getContext("2d");
	if (!offscreenContext) {
		bitmap.close();
		return "";
	}
	offscreenContext.drawImage(bitmap, 0, 0);
	bitmap.close();
	return blobToDataUrl(await offscreen.convertToBlob({
		type: "image/jpeg",
		quality: .7
	}));
}
function captureFrame(video, canvas, context) {
	const sourceWidth = video.videoWidth;
	const sourceHeight = video.videoHeight;
	if (sourceWidth <= 0 || sourceHeight <= 0) return Promise.resolve("");
	const scale = Math.min(96 / sourceHeight, 384 / sourceWidth, 1);
	const width = Math.max(Math.round(sourceWidth * scale), 1);
	const height = Math.max(Math.round(sourceHeight * scale), 1);
	if (typeof createImageBitmap === "function" && typeof OffscreenCanvas === "function") return captureFrameViaBitmap(video, width, height).catch(() => "");
	canvas.width = width;
	canvas.height = height;
	context.drawImage(video, 0, 0, width, height);
	return canvasToJpegDataUrl(canvas);
}
async function recoverUnknownDuration(video, signal) {
	video.currentTime = Number.MAX_SAFE_INTEGER;
	try {
		await waitForEvent(video, "seeked", SEEK_EVENT_TIMEOUT_MS, signal);
	} catch (waitError) {
		if (!(waitError instanceof EventTimeoutError)) throw waitError;
	}
	return Number.isFinite(video.duration) ? video.duration : 0;
}
function representativeFrameTime(duration) {
	return Number.isFinite(duration) && duration > 0 ? Math.min(1, duration * .1) : 0;
}
async function waitForDecodableFrame(video, canvas, context, signal) {
	const deadlineMs = Date.now() + FRAME_DECODE_TIMEOUT_MS;
	while (Date.now() < deadlineMs) {
		try {
			await delay(FRAME_DECODE_RETRY_INTERVAL_MS, { signal });
		} catch {
			throw new LoadAbortedError("Aborted waiting for a decodable frame");
		}
		const frame = await captureFrame(video, canvas, context);
		if (frame) return frame;
	}
	return "";
}
async function captureRepresentativeFrame(video, canvas, context, duration, signal) {
	const target = representativeFrameTime(duration);
	if (video.readyState < 2 || Math.abs(video.currentTime - target) > .001) {
		video.currentTime = target;
		try {
			await waitForEvent(video, "seeked", SEEK_EVENT_TIMEOUT_MS, signal);
		} catch (waitError) {
			if (!(waitError instanceof EventTimeoutError)) throw waitError;
		}
	}
	return await captureFrame(video, canvas, context) || waitForDecodableFrame(video, canvas, context, signal);
}
function useVideoFilmstrip(videoUrl, options = {}) {
	const thumbnail = ref("");
	const duration = ref(0);
	const totalFrames = ref(0);
	const width = ref(0);
	const height = ref(0);
	const fps = ref(options.fps ?? 20);
	const fileSize = ref();
	const loading = ref(false);
	const error = ref(null);
	let activeLoadId = 0;
	let activeAbort;
	function isLoadStale(loadId, url) {
		return loadId !== activeLoadId || videoUrl.value !== url;
	}
	function cancelActiveLoad() {
		activeLoadId++;
		activeAbort?.abort();
		activeAbort = void 0;
	}
	function resetVideoState() {
		thumbnail.value = "";
		duration.value = 0;
		totalFrames.value = 0;
		width.value = 0;
		height.value = 0;
		fps.value = options.fps ?? 20;
		fileSize.value = void 0;
	}
	async function loadVideo(url) {
		activeAbort?.abort();
		const abortController = new AbortController();
		activeAbort = abortController;
		const signal = abortController.signal;
		const loadId = ++activeLoadId;
		loading.value = true;
		error.value = null;
		thumbnail.value = "";
		const video = document.createElement("video");
		video.preload = "metadata";
		video.muted = true;
		video.playsInline = true;
		video.crossOrigin = "anonymous";
		const canvas = document.createElement("canvas");
		const context = canvas.getContext("2d");
		if (!context) {
			loading.value = false;
			error.value = "canvas-unavailable";
			resetVideoState();
			if (activeAbort === abortController) activeAbort = void 0;
			return;
		}
		try {
			video.src = url;
			await waitForEvent(video, "loadedmetadata", METADATA_EVENT_TIMEOUT_MS, signal);
			if (isLoadStale(loadId, url)) return;
			const videoDuration = Number.isFinite(video.duration) ? video.duration : await recoverUnknownDuration(video, signal);
			if (isLoadStale(loadId, url)) return;
			duration.value = videoDuration;
			width.value = video.videoWidth;
			height.value = video.videoHeight;
			const metadata = await fetchVideoMetadata(url, signal);
			if (isLoadStale(loadId, url)) return;
			const effectiveDuration = metadata?.duration ?? videoDuration;
			duration.value = effectiveDuration;
			width.value = metadata?.width ?? video.videoWidth;
			height.value = metadata?.height ?? video.videoHeight;
			fps.value = metadata?.fps ?? options.fps ?? 20;
			fileSize.value = metadata?.size ?? void 0;
			totalFrames.value = Math.max(Math.round(effectiveDuration * fps.value), 1);
			const capturedThumbnail = await captureRepresentativeFrame(video, canvas, context, effectiveDuration, signal);
			if (isLoadStale(loadId, url)) return;
			thumbnail.value = capturedThumbnail;
		} catch (loadError) {
			if (loadError instanceof LoadAbortedError) return;
			if (isLoadStale(loadId, url)) return;
			error.value = "load-failed";
			resetVideoState();
		} finally {
			if (loadId === activeLoadId) loading.value = false;
			if (activeAbort === abortController) activeAbort = void 0;
			video.removeAttribute("src");
			video.load();
		}
	}
	watch(videoUrl, (url) => {
		if (!url) {
			cancelActiveLoad();
			loading.value = false;
			error.value = null;
			resetVideoState();
			return;
		}
		loadVideo(url);
	}, { immediate: true });
	onScopeDispose(cancelActiveLoad);
	return {
		thumbnail,
		duration,
		totalFrames,
		width,
		height,
		fps,
		fileSize,
		loading,
		error
	};
}
// src/composables/video/useVideoSourceUrl.ts
var REMOTE_WIDGET_PLACEHOLDER = "Loading...";
function resolveFileWidgetVideoUrl(rawValue) {
	if (typeof rawValue !== "string" || !rawValue || rawValue === REMOTE_WIDGET_PLACEHOLDER) return;
	const { filename, subfolder, type } = parseImageWidgetValue(rawValue);
	if (!filename) return void 0;
	const params = new URLSearchParams({
		filename,
		subfolder,
		type
	});
	appendCloudResParam(params, filename);
	return api.apiURL(`/view?${params}${useApp().getPreviewFormatParam()}`);
}
function stripRandParam(url) {
	const [base, query] = url.split("?");
	if (!query) return url;
	const params = new URLSearchParams(query);
	params.delete("rand");
	return `${base}?${params}`;
}
function useVideoSourceResolver() {
	const nodeOutputStore = useNodeOutputStore();
	const widgetValueStore = useWidgetValueStore();
	const { nodeToNodeLocatorId } = useWorkflowStore();
	function resolveSourceOutput(node, inputName) {
		const slot = node.inputs.findIndex((input) => input.name === inputName);
		if (slot < 0) return { node };
		let upstream = node.getInputNode(slot);
		let link = node.getInputLink(slot);
		const visited = /* @__PURE__ */ new Set();
		while (upstream?.isSubgraphNode()) {
			if (!link || visited.has(upstream)) return void 0;
			visited.add(upstream);
			const resolved = upstream.resolveSubgraphOutputLink(link.origin_slot);
			if (!resolved) return void 0;
			upstream = resolved.outputNode ?? null;
			link = resolved.link;
		}
		return upstream ? {
			node: upstream,
			slot: link?.origin_slot
		} : void 0;
	}
	function resolveSourceNode(node, inputName) {
		return resolveSourceOutput(node, inputName)?.node;
	}
	function sourceFileWidgetValue(source) {
		const graphId = source.graph?.rootGraph.id;
		return (graphId ? widgetValueStore.getWidget(widgetId(graphId, source.id, "file"))?.value : void 0) ?? source.widgets?.find((widget) => widget.name === "file")?.value;
	}
	function resolveVideoUrl(node, inputName) {
		const source = resolveSourceNode(node, inputName);
		if (!source) return void 0;
		const rawOutputUrl = nodeOutputStore.getNodeImageUrls(source)?.[0];
		const outputUrl = rawOutputUrl && stripRandParam(rawOutputUrl);
		const fileUrl = resolveFileWidgetVideoUrl(sourceFileWidgetValue(source));
		return source === node ? fileUrl ?? outputUrl : outputUrl ?? fileUrl;
	}
	function sourceDependencies(node, inputName) {
		const source = resolveSourceNode(node, inputName);
		if (!source) return [];
		const locatorId = nodeToNodeLocatorId(source);
		return [
			nodeOutputStore.nodeOutputs[locatorId],
			nodeOutputStore.nodePreviewImages[locatorId],
			sourceFileWidgetValue(source)
		];
	}
	return {
		resolveVideoUrl,
		resolveSourceOutput,
		sourceDependencies
	};
}
function useVideoSourceUrl(node, inputName = "video") {
	const { resolveVideoUrl, sourceDependencies } = useVideoSourceResolver();
	const resolvedUrl = ref();
	function updateVideoUrl(reExecuted = false) {
		const current = node.value;
		const next = current ? resolveVideoUrl(current, inputName) : void 0;
		if (next !== void 0 && next === resolvedUrl.value) {
			if (reExecuted) retry();
			return;
		}
		resolvedUrl.value = next;
	}
	const connectionVersion = ref(0);
	let scopeDisposed = false;
	let listeningNode;
	let installedCallback;
	let previousCallback;
	function detachConnectionListener() {
		if (listeningNode && listeningNode.onConnectionsChange === installedCallback) listeningNode.onConnectionsChange = previousCallback;
		listeningNode = void 0;
		installedCallback = void 0;
		previousCallback = void 0;
	}
	function attachConnectionListener() {
		const current = node.value;
		if (!current || current === listeningNode) return;
		detachConnectionListener();
		previousCallback = current.onConnectionsChange;
		installedCallback = useChainCallback(previousCallback, () => {
			if (!scopeDisposed) connectionVersion.value++;
		});
		current.onConnectionsChange = installedCallback;
		listeningNode = current;
	}
	onScopeDispose(() => {
		scopeDisposed = true;
		detachConnectionListener();
	});
	watch(node, attachConnectionListener);
	watch(() => {
		connectionVersion.value;
		const current = node.value;
		return current ? sourceDependencies(current, inputName) : [];
	}, (newDeps, oldDeps) => {
		const outputs = newDeps[0];
		updateVideoUrl(outputs !== void 0 && outputs !== oldDeps[0]);
	});
	onMounted(() => {
		attachConnectionListener();
		updateVideoUrl();
	});
	const { src: videoUrl, status, onError, retry } = useRetryableMediaSrc(resolvedUrl);
	return {
		videoUrl,
		status,
		onError,
		retry
	};
}
export { useVideoEditFormats as i, useVideoSourceUrl as n, useVideoFilmstrip as r, useVideoSourceResolver as t };
