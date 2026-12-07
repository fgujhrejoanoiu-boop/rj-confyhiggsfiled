import "./rolldown-runtime-BRpiWFbD.js";
import { o as resolveNodeDefText } from "./i18n-OvyeX6hR.js";
// src/utils/nodeTitleUtil.ts
function resolveNodeDisplayName(node, options) {
	if (!node) return options.emptyLabel;
	const title = (node.title ?? "").toString().trim();
	if (title.length > 0) return title;
	const nodeType = (node.type ?? "").toString().trim() || options.untitledLabel;
	return resolveNodeDefText("display_name", nodeType);
}
export { resolveNodeDisplayName as t };
