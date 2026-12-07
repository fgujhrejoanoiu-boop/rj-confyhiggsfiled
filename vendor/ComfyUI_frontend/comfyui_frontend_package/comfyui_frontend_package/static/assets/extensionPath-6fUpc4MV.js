import "./rolldown-runtime-BRpiWFbD.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
// src/platform/settings/utils/extensionPath.ts
function extensionNameFromPath(path) {
	const encodedName = path.split("/").filter(Boolean).at(-1) ?? path;
	try {
		return decodeURIComponent(encodedName);
	} catch {
		return encodedName;
	}
}
function normalizeDisabledExtensionPaths(value) {
	if (value === void 0) return [];
	if (Array.isArray(value) && value.every((path) => typeof path === "string")) return value;
	reportError(/* @__PURE__ */ new TypeError("Disabled extension paths must be an array of strings"), {
		errorType: "invalid_extension_path_setting",
		surface: "platform",
		level: "warning"
	});
	return [];
}
export { normalizeDisabledExtensionPaths as n, extensionNameFromPath as t };
