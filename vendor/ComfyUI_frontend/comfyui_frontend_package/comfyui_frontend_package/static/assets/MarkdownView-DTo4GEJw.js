import "./rolldown-runtime-BRpiWFbD.js";
import { G as defineComponent, I as createBlock, Kt as unref, P as computed, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as SanitizedHtml_default } from "./SanitizedHtml-BrhDKpTj.js";
import { t as renderMarkdownToHtml } from "./markdownRendererUtil-DuA3ouSC.js";
// src/renderer/extensions/vueNodes/widgets/components/MarkdownView.vue
var MarkdownView_default = /* @__PURE__ */ defineComponent({
	__name: "MarkdownView",
	props: { markdown: {} },
	setup(__props) {
		const html = computed(() => renderMarkdownToHtml(__props.markdown));
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(SanitizedHtml_default), {
				class: "comfy-markdown-content size-full min-h-16 overflow-y-auto rounded-lg text-foreground contain-size",
				tabindex: "0",
				"data-markdown-preview": "",
				"data-capture-wheel": "true",
				role: "region",
				html: html.value
			}, null, 8, ["html"]);
		};
	}
});
export { MarkdownView_default as t };
