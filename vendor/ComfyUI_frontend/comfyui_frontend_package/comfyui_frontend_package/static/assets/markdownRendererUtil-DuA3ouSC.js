import "./rolldown-runtime-BRpiWFbD.js";
import { n as marked, r as purify_default, t as _Renderer } from "./vendor-markdown-Dlj6kCMz.js";
// src/utils/markdownRendererUtil.ts
var ALLOWED_TAGS = ["video", "source"];
var ALLOWED_ATTRS = [
	"controls",
	"autoplay",
	"loop",
	"muted",
	"preload",
	"poster"
];
function escapeHtml(value) {
	return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
var MEDIA_SRC_REGEX = /(<(?:img|source|video)[^>]*\ssrc=['"])(?!(?:[/#?]|[a-z][a-z0-9+.-]*:))([^'"\s>]+)(['"])/gi;
var NON_REBASEABLE_HREF = /^(?:[/#?]|[a-z][a-z0-9+.-]*:)/i;
var COMFY_ORG_HOST = /(?:^|\.)comfy\.org$/;
function resolveMarkdownUrl(href, baseUrl) {
	if (!baseUrl) return href;
	if (!NON_REBASEABLE_HREF.test(href)) return `${baseUrl}/${href}`;
	try {
		const url = new URL(href);
		if (COMFY_ORG_HOST.test(url.hostname) && url.pathname.startsWith("/api/")) return `${baseUrl}${url.pathname.slice(4)}${url.search}${url.hash}`;
	} catch {
		return href;
	}
	return href;
}
function createMarkdownRenderer(baseUrl, renderTable) {
	const normalizedBase = baseUrl ? baseUrl.replace(/\/+$/, "") : "";
	const renderer = new _Renderer();
	renderer.image = ({ href, title, text }) => {
		const src = resolveMarkdownUrl(href, normalizedBase);
		const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
		return `<img src="${escapeHtml(src)}" alt="${escapeHtml(text)}"${titleAttr} />`;
	};
	renderer.link = ({ href, title, tokens, text }) => {
		const target = resolveMarkdownUrl(href, normalizedBase);
		const linkText = text === href ? escapeHtml(target) : tokens ? renderer.parser.parseInline(tokens) : escapeHtml(text);
		const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
		return `<a href="${escapeHtml(target)}" ${titleAttr} target="_blank" rel="noopener noreferrer">${linkText}</a>`;
	};
	if (renderTable) renderer.table = renderTable;
	return renderer;
}
function renderMarkdownToHtml(markdown, baseUrl, renderTable) {
	if (!markdown) return "";
	let html = marked.parse(markdown, {
		renderer: createMarkdownRenderer(baseUrl, renderTable),
		gfm: true
	});
	if (baseUrl) html = html.replace(MEDIA_SRC_REGEX, `$1${baseUrl.replace(/\/+$/, "")}/$2$3`);
	return purify_default.sanitize(html, {
		ADD_TAGS: ALLOWED_TAGS,
		ADD_ATTR: [
			...ALLOWED_ATTRS,
			"target",
			"rel"
		]
	});
}
export { resolveMarkdownUrl as n, renderMarkdownToHtml as t };
