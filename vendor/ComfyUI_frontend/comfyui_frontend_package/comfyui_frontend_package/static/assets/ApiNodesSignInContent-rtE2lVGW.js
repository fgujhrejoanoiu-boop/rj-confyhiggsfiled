import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, Kt as unref, L as createCommentVNode, O as Fragment, R as createElementBlock, U as createVNode, Zt as toDisplayString, ft as renderList, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { a as TooltipTrigger_default, c as Tooltip_default, s as TooltipContent_default, t as Button_default } from "./Button-CoT2AfEN.js";
import { t as DialogTitle_default } from "./DialogTitle-B0XWzFI2.js";
import { t as useExternalLink } from "./useExternalLink-NF1bMG6w.js";
import { i as useNodeDefStore } from "./nodeDefStore-Co79OQLa.js";
"" + new URL("images/partner-nodes-signin.webp", import.meta.url).href;
// src/components/dialog/content/ApiNodesSignInContent.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = {
	"data-testid": "api-signin-dialog",
	class: "relative flex max-h-[85vh] min-h-100 w-[min(44rem,90vw)] rounded-3xl border border-border/50 bg-background p-2"
};
var _hoisted_2 = { class: "flex min-w-0 flex-1 flex-col justify-between pt-5 pr-3 pb-2 pl-6" };
var _hoisted_3 = { class: "flex flex-col gap-5" };
var _hoisted_4 = { class: "flex flex-col gap-3" };
var _hoisted_5 = { class: "m-0 text-sm/[1.45] text-muted-foreground" };
var _hoisted_6 = {
	key: 0,
	class: "flex flex-col gap-2"
};
var _hoisted_7 = { class: "text-xs font-medium text-muted-foreground" };
var _hoisted_8 = { class: "m-0 flex max-h-48 list-none flex-col gap-2 overflow-y-auto p-0" };
var _hoisted_9 = ["title"];
var _hoisted_10 = { class: "flex flex-wrap items-center justify-between gap-x-2.5 gap-y-2 pt-4" };
var _hoisted_11 = ["href"];
var _hoisted_12 = { class: "leading-4" };
// src/components/dialog/content/ApiNodesSignInContent.vue
var ApiNodesSignInContent_default = /* @__PURE__ */ defineComponent({
	__name: "ApiNodesSignInContent",
	props: {
		apiNodeNames: {},
		onLogin: { type: Function },
		onCancel: { type: Function }
	},
	setup(__props) {
		const { t } = useI18n();
		const { buildDocsUrl } = useExternalLink();
		const nodeDefStore = useNodeDefStore();
		const partnerNodesDocsUrl = buildDocsUrl("/tutorials/api-nodes/faq", {
			campaign: "api_nodes_sign_in",
			includeLocale: true
		});
		const displayNameFor = (name) => nodeDefStore.nodeDefsByName[name]?.display_name || name;
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [
				createVNode(unref(Button_default), {
					variant: "muted-textonly",
					size: "icon-sm",
					class: "absolute top-4 right-4 size-6 rounded-sm",
					"aria-label": unref(t)("g.close"),
					onClick: _cache[0] || (_cache[0] = ($event) => __props.onCancel?.())
				}, {
					default: withCtx(() => [..._cache[2] || (_cache[2] = [createBaseVNode("i", { class: "icon-[lucide--x] block leading-none" }, null, -1)])]),
					_: 1
				}, 8, ["aria-label"]),
				_cache[5] || (_cache[5] = createBaseVNode("img", {
					src: "" + new URL("images/partner-nodes-signin.webp", import.meta.url).href,
					alt: "",
					class: "hidden w-74.25 shrink-0 rounded-[20px] object-cover sm:block"
				}, null, -1)),
				createBaseVNode("div", _hoisted_2, [createBaseVNode("div", _hoisted_3, [createBaseVNode("div", _hoisted_4, [createVNode(unref(DialogTitle_default), { class: "m-0 text-[22px]" }, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("apiNodesSignInDialog.title")), 1)]),
					_: 1
				}), createBaseVNode("p", _hoisted_5, toDisplayString(unref(t)("apiNodesSignInDialog.message")), 1)]), __props.apiNodeNames.length ? (openBlock(), createElementBlock("div", _hoisted_6, [createBaseVNode("div", _hoisted_7, toDisplayString(unref(t)("apiNodesSignInDialog.partnerNodesInWorkflow")), 1), createBaseVNode("ul", _hoisted_8, [(openBlock(true), createElementBlock(Fragment, null, renderList(__props.apiNodeNames, (name) => {
					return openBlock(), createElementBlock("li", {
						key: name,
						class: "flex items-center gap-2 rounded-lg bg-secondary px-3.5 py-2.5 text-sm font-semibold"
					}, [_cache[3] || (_cache[3] = createBaseVNode("i", {
						class: "icon-[tabler--crown-filled] text-brand-yellow",
						"aria-hidden": "true"
					}, null, -1)), createBaseVNode("span", {
						title: displayNameFor(name),
						class: "min-w-0 flex-1 truncate"
					}, toDisplayString(displayNameFor(name)), 9, _hoisted_9)]);
				}), 128))])])) : createCommentVNode("", true)]), createBaseVNode("div", _hoisted_10, [createVNode(unref(Tooltip_default), null, {
					default: withCtx(() => [createVNode(unref(TooltipTrigger_default), { "as-child": "" }, {
						default: withCtx(() => [createBaseVNode("a", {
							href: unref(partnerNodesDocsUrl),
							target: "_blank",
							rel: "noopener noreferrer",
							class: "flex items-center gap-1 text-xs text-muted-foreground no-underline duration-150 hover:text-foreground motion-safe:transition-colors"
						}, [_cache[4] || (_cache[4] = createBaseVNode("i", {
							class: "icon-[lucide--info]",
							"aria-hidden": "true"
						}, null, -1)), createBaseVNode("span", _hoisted_12, toDisplayString(unref(t)("apiNodesSignInDialog.whatArePartnerNodes")), 1)], 8, _hoisted_11)]),
						_: 1
					}), createVNode(unref(TooltipContent_default), { side: "bottom" }, {
						default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("apiNodesSignInDialog.tooltip")), 1)]),
						_: 1
					})]),
					_: 1
				}), createVNode(unref(Button_default), {
					variant: "inverted",
					size: "unset",
					class: "h-9 rounded-lg px-6",
					onClick: _cache[1] || (_cache[1] = ($event) => __props.onLogin?.())
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("apiNodesSignInDialog.signIn")), 1)]),
					_: 1
				})])])
			]);
		};
	}
});
export { ApiNodesSignInContent_default as default };
