import "./rolldown-runtime-BRpiWFbD.js";
import { P as computed } from "./vendor-vue-core-xxWoVcO6.js";
import { t as productLink } from "./productLink-CktLr1mG.js";
import "./envUtil-DW0OJ5py.js";
import { n as i18n } from "./i18n-OvyeX6hR.js";
// src/composables/useExternalLink.ts
/** Builds docs.comfy.org URLs with locale, platform and the product's UTM parameters. */
function useExternalLink() {
	const locale = computed(() => i18n.global.locale.value);
	const isChinese = computed(() => {
		return locale.value === "zh" || locale.value === "zh-TW";
	});
	const platform = computed(() => {
		return null;
	});
	const buildDocsUrl = (path, options) => {
		const { campaign, includeLocale = false, platform: includePlatform = false } = options;
		let docsPath = includeLocale && isChinese.value ? "/zh" : "";
		docsPath += path.startsWith("/") ? path : `/${path}`;
		if (includePlatform && platform.value) {
			docsPath = docsPath.endsWith("/") ? docsPath : `${docsPath}/`;
			docsPath += platform.value;
		}
		return productLink(`https://docs.comfy.org${docsPath}`, campaign);
	};
	return {
		buildDocsUrl,
		staticUrls: {
			discord: "https://discord.com/invite/comfyorg",
			github: "https://github.com/fgujhrejoanoiu-boop/rj-confyhiggsfiled",
			githubIssues: "https://github.com/fgujhrejoanoiu-boop/rj-confyhiggsfiled/issues",
			githubFrontend: "https://github.com/Comfy-Org/ComfyUI_frontend",
			githubElectron: "https://github.com/Comfy-Org/electron",
			forum: "https://forum.comfy.org/",
			status: "https://status.comfy.org/"
		},
		docsPaths: { partnerNodesPricing: "/tutorials/partner-nodes/pricing" }
	};
}
export { useExternalLink as t };
