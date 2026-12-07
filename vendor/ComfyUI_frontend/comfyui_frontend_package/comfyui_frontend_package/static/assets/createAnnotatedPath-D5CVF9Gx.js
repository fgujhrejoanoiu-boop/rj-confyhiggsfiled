import "./rolldown-runtime-BRpiWFbD.js";
// src/utils/createAnnotatedPath.ts
var IMPLICIT_ASSET_ROOT = "input";
var ANNOTATION_SUFFIX = /\s*\[(input|output|temp)\]\s*$/i;
var hasAnnotation = (filepath) => ANNOTATION_SUFFIX.test(filepath);
var createAnnotation = (filepath, rootFolder = IMPLICIT_ASSET_ROOT) => !hasAnnotation(filepath) && rootFolder !== IMPLICIT_ASSET_ROOT ? ` [${rootFolder}]` : "";
var createPath = (filename, subfolder = "") => subfolder ? `${subfolder}/${filename}` : filename;
function parseAnnotatedPath(filepath, fallbackRoot = IMPLICIT_ASSET_ROOT) {
	const match = ANNOTATION_SUFFIX.exec(filepath);
	if (!match) return {
		filepath,
		rootFolder: fallbackRoot
	};
	const annotation = match[1].toLowerCase();
	return {
		filepath: filepath.slice(0, match.index),
		rootFolder: annotation === "output" || annotation === "temp" ? annotation : IMPLICIT_ASSET_ROOT
	};
}
function createAnnotatedPath(item, options = {}) {
	const { rootFolder = IMPLICIT_ASSET_ROOT, subfolder } = options;
	if (typeof item === "string") return `${createPath(item, subfolder)}${createAnnotation(item, rootFolder)}`;
	const filename = item.filename ?? "";
	return `${createPath(filename, item.subfolder)}${createAnnotation(filename, item.type)}`;
}
export { parseAnnotatedPath as n, createAnnotatedPath as t };
