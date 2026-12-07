import "./rolldown-runtime-BRpiWFbD.js";
import { A as uuid, O as unknown, S as object, T as string, v as literal, x as number } from "./vendor-zod-D92eNrQO.js";
import { c as withWorkspaceLink } from "./platformLink-CmNnauj3.js";
import { c as getComfyCloudBaseUrl, o as getBuildTimeComfyCloudBaseUrl } from "./useFeatureFlags-C-Rah0yy.js";
import { n as safeSessionStorage } from "./safeStorage-BBAnGJwN.js";
// src/platform/openOnCloud/localHandoffProtocol.ts
var LOCAL_HANDOFF_PARAM = "from_local";
var READY = "comfy-local-handoff:ready";
var WORKFLOW = "comfy-local-handoff:workflow";
var zLocalHandoffReady = object({
	type: literal(READY),
	nonce: string()
});
var zLocalHandoffWorkflow = object({
	type: literal(WORKFLOW),
	nonce: string(),
	filename: string(),
	workflow: unknown()
});
function localHandoffReady(nonce) {
	return {
		type: READY,
		nonce
	};
}
function localHandoffWorkflow(nonce, filename, workflow) {
	return {
		type: WORKFLOW,
		nonce,
		filename,
		workflow
	};
}
function cloudEditorUrl(nonce, workspaceId) {
	const configured = new URL(getComfyCloudBaseUrl());
	const url = new URL("/", configured);
	for (const override of configured.searchParams.getAll("ff")) url.searchParams.append("ff", override);
	if (nonce) url.searchParams.set(LOCAL_HANDOFF_PARAM, nonce);
	return workspaceId ? withWorkspaceLink(url, workspaceId).href : url.href;
}
function trustedCloudHandoffOrigin() {
	try {
		const trusted = new URL(getBuildTimeComfyCloudBaseUrl());
		const configured = new URL(getComfyCloudBaseUrl());
		if (trusted.protocol === "https:" && configured.origin === trusted.origin) return trusted.origin;
	} catch {
		return;
	}
}
var LOCAL_HOSTNAME = /^(localhost|\[::1\]|127(\.\d{1,3}){3}|10(\.\d{1,3}){3}|192\.168(\.\d{1,3}){2}|172\.(1[6-9]|2\d|3[01])(\.\d{1,3}){2}|[\w-]+\.local)$/;
function isLocalOrigin(origin) {
	try {
		const url = new URL(origin);
		return (url.protocol === "http:" || url.protocol === "https:") && LOCAL_HOSTNAME.test(url.hostname);
	} catch {
		return false;
	}
}
var CLOUD_CHECK_HOSTNAMES = /* @__PURE__ */ new Set(["localhost", "127.0.0.1"]);
function acceptsCloudChecks(origin) {
	try {
		const url = new URL(origin);
		return url.protocol === "http:" && url.port !== "" && CLOUD_CHECK_HOSTNAMES.has(url.hostname);
	} catch {
		return false;
	}
}
/** The Cloud receiver accepts a browser handoff only from a local origin. */
function canHandOffToCloud() {
	return !!trustedCloudHandoffOrigin() && acceptsCloudChecks(window.location.origin);
}
// src/platform/openOnCloud/desktopWorkflowHandoff.ts
var DESKTOP_RELAY_PARAM = "desktop_workflow";
var DESKTOP_HANDOFF_HASH = "#desktop_workflow=";
var DESKTOP_HANDOFF_LIFETIME_MS = 6e5;
var MAX_HANDOFF_BYTES = 2097152;
var MAX_ENCODED_LENGTH = 1048576;
var STORAGE_PREFIX = "Comfy.OpenOnCloud.Desktop.";
var zDesktopWorkflowHandoff = object({
	filename: string().min(1).max(256),
	workflow: unknown(),
	expiresAt: number()
});
async function desktopWorkflowUrl(nonce, handoff, workspaceId) {
	const body = new Blob([JSON.stringify(handoff)]);
	if (body.size > MAX_HANDOFF_BYTES) return void 0;
	const compressed = body.stream().pipeThrough(new CompressionStream("gzip"));
	const bytes = new Uint8Array(await new Response(compressed).arrayBuffer());
	const encoded = btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
	if (encoded.length > MAX_ENCODED_LENGTH) return void 0;
	const url = new URL(cloudEditorUrl(nonce, workspaceId));
	url.hash = `${DESKTOP_HANDOFF_HASH}${encoded}`;
	return url.href;
}
async function readBoundedHandoff(stream) {
	const reader = stream.getReader();
	const chunks = [];
	let size = 0;
	try {
		for (;;) {
			const { done, value } = await reader.read();
			if (done) return await new Blob(chunks).text();
			size += value.byteLength;
			if (size > MAX_HANDOFF_BYTES) {
				await reader.cancel();
				return;
			}
			chunks.push(value);
		}
	} finally {
		reader.releaseLock();
	}
}
function readStoredHandoff(value) {
	if (!value) return void 0;
	try {
		const parsed = zDesktopWorkflowHandoff.safeParse(JSON.parse(value));
		return parsed.success && parsed.data.expiresAt > Date.now() ? parsed.data : void 0;
	} catch {
		return;
	}
}
async function captureDesktopWorkflowHandoff(url = new URL(window.location.href)) {
	if (!url.hash.startsWith("#desktop_workflow=")) return false;
	const encoded = url.hash.slice(18);
	url.hash = "";
	try {
		window.history.replaceState(null, "", url.href);
		const nonce = url.searchParams.get(LOCAL_HANDOFF_PARAM);
		if (!nonce || !uuid().safeParse(nonce).success || encoded.length > MAX_ENCODED_LENGTH) return false;
		const bytes = Uint8Array.from(atob(encoded), (character) => character.charCodeAt(0));
		const handoff = readStoredHandoff(await readBoundedHandoff(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))) ?? null);
		if (!handoff) return false;
		return safeSessionStorage.setItem(`${STORAGE_PREFIX}${nonce}`, JSON.stringify(handoff)) === "ok";
	} catch {
		return false;
	}
}
function takeDesktopWorkflowHandoff(nonce) {
	const key = `${STORAGE_PREFIX}${nonce}`;
	const value = safeSessionStorage.getItem(key);
	if (value === null) return void 0;
	if (!safeSessionStorage.remove(key).ok) return void 0;
	const remaining = safeSessionStorage.read(key);
	if (!remaining.ok || remaining.value !== null) return void 0;
	return readStoredHandoff(value);
}
export { desktopWorkflowUrl as a, canHandOffToCloud as c, localHandoffReady as d, localHandoffWorkflow as f, zLocalHandoffWorkflow as h, captureDesktopWorkflowHandoff as i, cloudEditorUrl as l, zLocalHandoffReady as m, DESKTOP_HANDOFF_LIFETIME_MS as n, takeDesktopWorkflowHandoff as o, trustedCloudHandoffOrigin as p, DESKTOP_RELAY_PARAM as r, LOCAL_HANDOFF_PARAM as s, DESKTOP_HANDOFF_HASH as t, isLocalOrigin as u };
