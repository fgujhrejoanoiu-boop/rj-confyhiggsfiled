import "./rolldown-runtime-BRpiWFbD.js";
// src/platform/links/productLink.ts
var PRODUCT_LINK_SOURCES = {
	cloud: "comfy_cloud",
	desktop: "comfy_desktop",
	localhost: "comfyui_local"
};
function isComfyOrgHost(hostname) {
	return hostname === "comfy.org" || hostname.endsWith(".comfy.org");
}
/**
* Tags a comfy.org link with this product's UTM parameters.
* See docs/guidance/product-links.md.
*/
function productLink(url, campaign) {
	const link = new URL(url);
	if (!isComfyOrgHost(link.hostname)) return url;
	link.searchParams.set("utm_source", PRODUCT_LINK_SOURCES["localhost"]);
	link.searchParams.set("utm_medium", "product");
	link.searchParams.set("utm_campaign", campaign);
	return link.toString();
}
export { productLink as t };
