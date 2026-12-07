import { r as __name } from "./rolldown-runtime-BRpiWFbD.js";
import { n as safeSessionStorage, t as safeLocalStorage } from "./safeStorage-BBAnGJwN.js";
import { s as formatDate } from "./formatUtil-CVVfOH6u.js";
import { t as collectAllNodes } from "./graphTraversalUtil-DQ0GPUCP.js";
import { n as api } from "./api-DTnuz4nY.js";
import { t as $el } from "./utils-B4_8RL17.js";
import "./downloadUtil-BdXvGyyC.js";
// src/utils/searchAndReplace.ts
function applyTextReplacements$1(graph, value) {
	const allNodes = collectAllNodes(graph);
	return value.replace(/%([^%]+)%/g, function(match, text) {
		const isDate = text.startsWith("date:");
		const fallbackReplacement = isDate ? formatDate(text.substring(5), /* @__PURE__ */ new Date()) : match;
		const split = text.split(".");
		if (split.length !== 2) {
			if (!isDate && text !== "width" && text !== "height") console.warn("Invalid replacement pattern", text);
			return fallbackReplacement;
		}
		let nodes = allNodes.filter((n) => n.properties["Node name for S&R"] === split[0]);
		if (!nodes.length) nodes = allNodes.filter((n) => n.title === split[0]);
		if (!nodes.length) {
			if (!isDate) console.warn("Unable to find node", split[0]);
			return fallbackReplacement;
		}
		if (nodes.length > 1) console.warn("Multiple nodes matched", split[0], "using first match");
		const node = nodes[0];
		const widget = node.widgets?.find((w) => w.name === split[1]);
		if (!widget) {
			console.warn("Unable to find widget", split[1], "on node", split[0], node);
			return match;
		}
		return ((widget.value ?? "") + "").replaceAll(/[/?<>\\:*|"\x00-\x1F\x7F]/g, "_");
	});
}
__name(applyTextReplacements$1, "applyTextReplacements");
// src/scripts/utils.ts
function clone(obj) {
	try {
		if (typeof structuredClone !== "undefined") return structuredClone(obj);
	} catch {}
	return JSON.parse(JSON.stringify(obj));
}
/**
* @deprecated Use `applyTextReplacements` from `@/utils/searchAndReplace` instead
* There are external callers to this function, so we need to keep it for now
*/
function applyTextReplacements(app, value) {
	return applyTextReplacements$1(app.rootGraph, value);
}
async function addStylesheet(urlOrFile, relativeTo) {
	return new Promise((res, rej) => {
		let url;
		if (urlOrFile.endsWith(".js")) url = urlOrFile.substr(0, urlOrFile.length - 2) + "css";
		else url = new URL(urlOrFile, relativeTo ?? `${window.location.protocol}//${window.location.host}`).toString();
		$el("link", {
			parent: document.head,
			rel: "stylesheet",
			type: "text/css",
			href: url,
			onload: res,
			onerror: rej
		});
	});
}
function uploadFile(accept) {
	return new Promise((resolve, reject) => {
		const input = document.createElement("input");
		input.type = "file";
		input.accept = accept;
		input.onchange = (e) => {
			const file = e.target.files?.[0];
			if (!file) return reject(/* @__PURE__ */ new Error("No file selected"));
			resolve(file);
		};
		input.click();
	});
}
function prop(target, name, defaultValue, onChanged) {
	let currentValue;
	Object.defineProperty(target, name, {
		get() {
			return currentValue;
		},
		set(newValue) {
			const prevValue = currentValue;
			currentValue = newValue;
			onChanged?.(currentValue, prevValue, target, name);
		}
	});
	return defaultValue;
}
function getStorageValue(id) {
	const clientId = api.clientId ?? api.initialClientId;
	return (clientId && safeSessionStorage.getItem(`${id}:${clientId}`)) ?? safeLocalStorage.getItem(id);
}
function setStorageValue(id, value) {
	const clientId = api.clientId ?? api.initialClientId;
	if (clientId) safeSessionStorage.setItem(`${id}:${clientId}`, value);
	safeLocalStorage.setItem(id, value);
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.utils = window.comfyAPI.utils || {};
window.comfyAPI.utils.clone = clone;
window.comfyAPI.utils.applyTextReplacements = applyTextReplacements;
window.comfyAPI.utils.addStylesheet = addStylesheet;
window.comfyAPI.utils.uploadFile = uploadFile;
window.comfyAPI.utils.prop = prop;
window.comfyAPI.utils.getStorageValue = getStorageValue;
window.comfyAPI.utils.setStorageValue = setStorageValue;
export { uploadFile as a, setStorageValue as i, getStorageValue as n, applyTextReplacements$1 as o, prop as r, clone as t };
