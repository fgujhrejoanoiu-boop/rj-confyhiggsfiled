import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, U as createVNode, V as createStaticVNode, Zt as toDisplayString, ft as renderList, ut as openBlock, vt as useId } from "./vendor-vue-core-xxWoVcO6.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { t as Video_default } from "./Video-B_Cs4ozq.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as DialogTitle_default } from "./DialogTitle-B0XWzFI2.js";
import { a as CODEX_GRADIENT_STOPS, i as CLAUDE_MARK_PATH, n as DeploymentDialogFrame_default, o as CODEX_MARK_PATH, r as AgentMenu_default, t as DeploymentDocsLink_default } from "./DeploymentDocsLink-BmD3kEmN.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { t as downloadBlob } from "./downloadUtil-BdXvGyyC.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { t as useCopyToClipboard } from "./useCopyToClipboard-ti-NZhzH.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { t as openAgentApp } from "./agentApps-DzHT0O_D.js";
import { i as customDeploymentCreateUrl, r as openPlatformFrameOnClick } from "./platformFrameWaysIn-DWgntDkt.js";
import { n as usePlatformFrameStore, s as handOverWorkflowOnClick } from "./platformFrameStore-C-YFwlyr.js";
import { n as platformLinkRel } from "./platformLink-CmNnauj3.js";
// src/platform/workflow/deploy/components/AgentMarks.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$2 = {
	width: "45",
	height: "28",
	viewBox: "0 -4 45 28",
	class: "shrink-0",
	"aria-hidden": "true"
};
var _hoisted_2$2 = ["id"];
var _hoisted_3$2 = ["id"];
var _hoisted_4$2 = ["offset", "stop-color"];
var _hoisted_5$2 = ["mask"];
var _hoisted_6$2 = { transform: "rotate(-10 10 10)" };
var _hoisted_7$1 = ["fill", "d"];
var _hoisted_8 = ["d"];
// src/platform/workflow/deploy/components/AgentMarks.vue
var AgentMarks_default = /* @__PURE__ */ defineComponent({
	__name: "AgentMarks",
	setup(__props) {
		const cutoutId = useId();
		const codexGradientId = useId();
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("svg", _hoisted_1$2, [
				createBaseVNode("defs", null, [createBaseVNode("mask", {
					id: unref(cutoutId),
					maskUnits: "userSpaceOnUse",
					x: "0",
					y: "-4",
					width: "45",
					height: "28"
				}, [..._cache[0] || (_cache[0] = [createBaseVNode("rect", {
					x: "0",
					y: "-4",
					width: "45",
					height: "28",
					fill: "#fff"
				}, null, -1), createBaseVNode("circle", {
					cx: "22.5",
					cy: "6.25",
					r: "12",
					fill: "#000"
				}, null, -1)])], 8, _hoisted_2$2), createBaseVNode("linearGradient", {
					id: unref(codexGradientId),
					gradientUnits: "userSpaceOnUse",
					x1: "12",
					x2: "12",
					y1: "3",
					y2: "21"
				}, [(openBlock(true), createElementBlock(Fragment, null, renderList(unref(CODEX_GRADIENT_STOPS), (stop) => {
					return openBlock(), createElementBlock("stop", {
						key: stop.offset,
						offset: stop.offset,
						"stop-color": stop.color
					}, null, 8, _hoisted_4$2);
				}), 128))], 8, _hoisted_3$2)]),
				createBaseVNode("g", { mask: `url(#${unref(cutoutId)})` }, [createBaseVNode("g", _hoisted_6$2, [_cache[1] || (_cache[1] = createBaseVNode("circle", {
					cx: "10",
					cy: "10",
					r: "10",
					fill: "#fff"
				}, null, -1)), createBaseVNode("path", {
					transform: "translate(2 2) scale(0.8421) translate(-2.5 -2.5)",
					fill: `url(#${unref(codexGradientId)})`,
					d: unref(CODEX_MARK_PATH)
				}, null, 8, _hoisted_7$1)]), _cache[2] || (_cache[2] = createStaticVNode("<g transform=\"rotate(10 35 10)\"><circle cx=\"35\" cy=\"10\" r=\"10\" fill=\"#f1ecec\"></circle><g transform=\"translate(28.6 2) scale(0.05) translate(-128 -96)\"><path fill=\"#cfcecd\" d=\"M320 224V352H192V224H320Z\"></path><path fill=\"#211e1e\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M384 416H128V96H384V416ZM320 160H192V352H320V160Z\"></path></g></g>", 1))], 8, _hoisted_5$2),
				_cache[3] || (_cache[3] = createBaseVNode("circle", {
					cx: "22.5",
					cy: "6.25",
					r: "10",
					fill: "#d97757"
				}, null, -1)),
				createBaseVNode("path", {
					transform: "translate(14.5 -1.75) scale(0.6667)",
					fill: "#fff",
					"fill-rule": "evenodd",
					"clip-rule": "evenodd",
					d: unref(CLAUDE_MARK_PATH)
				}, null, 8, _hoisted_8)
			]);
		};
	}
});
// src/platform/workspace/components/MissingItemsTable.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = { class: "my-1 flex flex-col divide-y divide-border rounded-lg border bg-secondary/40" };
var _hoisted_2$1 = { class: "shrink-0 text-muted-foreground @xl:w-38" };
var _hoisted_3$1 = { class: "m-0 flex min-w-0 flex-1 items-baseline gap-3 text-foreground" };
var _hoisted_4$1 = {
	key: 0,
	class: "min-w-0 flex-1 wrap-break-word",
	"data-testid": "missing-items-names"
};
var _hoisted_5$1 = ["title"];
var _hoisted_6$1 = {
	key: 2,
	class: "min-w-0 flex-1 wrap-break-word"
};
var _hoisted_7 = [
	"aria-expanded",
	"title",
	"onClick"
];
// src/platform/workspace/components/MissingItemsTable.vue
var MissingItemsTable_default = /* @__PURE__ */ defineComponent({
	__name: "MissingItemsTable",
	props: { rows: {} },
	setup(__props) {
		const expandedLabels = ref([]);
		function isExpanded(row) {
			return expandedLabels.value.includes(row.label);
		}
		function toggle(row) {
			expandedLabels.value = isExpanded(row) ? expandedLabels.value.filter((label) => label !== row.label) : [...expandedLabels.value, row.label];
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("dl", _hoisted_1$1, [(openBlock(true), createElementBlock(Fragment, null, renderList(__props.rows, (row) => {
				return openBlock(), createElementBlock("div", {
					key: row.label,
					class: "flex flex-col gap-x-3 px-3.5 py-2 text-sm/5 @xl:flex-row @xl:items-baseline"
				}, [createBaseVNode("dt", _hoisted_2$1, toDisplayString(row.label), 1), createBaseVNode("dd", _hoisted_3$1, [isExpanded(row) ? (openBlock(), createElementBlock("span", _hoisted_4$1, toDisplayString(row.name) + ", " + toDisplayString(row.others), 1)) : row.more ? (openBlock(), createElementBlock("span", {
					key: 1,
					class: "min-w-0 flex-1 truncate",
					title: row.name
				}, toDisplayString(row.name), 9, _hoisted_5$1)) : (openBlock(), createElementBlock("span", _hoisted_6$1, toDisplayString(row.name), 1)), row.more ? (openBlock(), createElementBlock("button", {
					key: 3,
					type: "button",
					class: "shrink-0 cursor-pointer rounded-sm border-none bg-transparent p-0 text-sm/5 text-muted-foreground hover:text-foreground focus-visible:ring-1 focus-visible:ring-foreground focus-visible:outline-none",
					"aria-expanded": isExpanded(row),
					title: isExpanded(row) ? void 0 : row.others,
					onClick: ($event) => toggle(row)
				}, toDisplayString(isExpanded(row) ? _ctx.$t("deploymentSwitcher.workflowNeedsDeployment.showLess") : row.more), 9, _hoisted_7)) : createCommentVNode("", true)])]);
			}), 128))]);
		};
	}
});
// src/platform/workspace/composables/useDeploymentBriefHandoff.ts
/** Hands a deployment brief to an agent, with its workflow as a download when the brief names one. */
function useDeploymentBriefHandoff(handoff) {
	const toast = useToast();
	const { copyToClipboard } = useCopyToClipboard();
	function prepareDownload() {
		const { workflow } = handoff();
		if (!workflow) return { download: () => {} };
		const json = workflow.serialize();
		if (json === null) {
			reportHandoffFailure(/* @__PURE__ */ new Error("The workflow the brief names is no longer loaded"));
			return null;
		}
		const blob = new Blob([json], { type: "application/json" });
		return { download: () => downloadBlob(workflow.fileName, blob) };
	}
	function reportHandoffFailure(error) {
		reportError(error, {
			errorType: "error_preparing_custom_deployment_agent_prompt",
			surface: "platform"
		});
		toast.error(t("g.error"), { description: t("deployToComfyApi.briefFailed") });
	}
	async function copyBrief() {
		try {
			const prepared = prepareDownload();
			if (!prepared || !await copyToClipboard(handoff().brief, { toastOnSuccess: false })) return false;
			prepared.download();
			return true;
		} catch (error) {
			reportHandoffFailure(error);
			return false;
		}
	}
	function openBriefIn(app) {
		try {
			const prepared = prepareDownload();
			if (!prepared) return;
			prepared.download();
			openAgentApp(app, handoff().brief);
		} catch (error) {
			reportHandoffFailure(error);
		}
	}
	return {
		copyBrief,
		openBriefIn
	};
}
// src/platform/workspace/components/CustomDeploymentCard.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = {
	key: 0,
	"data-testid": "custom-deployment-video",
	class: "p-2"
};
var _hoisted_2 = { class: "flex flex-col gap-3" };
var _hoisted_3 = {
	key: 1,
	class: "my-0 text-sm/5 text-muted-foreground"
};
var _hoisted_4 = { class: "my-0 flex list-none flex-col gap-2 p-0" };
var _hoisted_5 = { class: "flex flex-col-reverse gap-2.5 @xl:flex-row @xl:items-center @xl:justify-end" };
var _hoisted_6 = {
	key: 0,
	class: "icon-[lucide--square-arrow-out-up-right]",
	"aria-hidden": "true"
};
// src/platform/workspace/components/CustomDeploymentCard.vue
var CustomDeploymentCard_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	__name: "CustomDeploymentCard",
	props: {
		pitch: {},
		handsOverWorkflow: {
			type: Boolean,
			default: false
		},
		offersAgent: {
			type: Boolean,
			default: true
		},
		frameRequest: {},
		frameEntry: {},
		videoSources: { default: () => [] },
		posterSrc: { default: "" }
	},
	emits: [
		"done",
		"dismiss",
		"platformClicked"
	],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const { copyBrief, openBriefIn } = useDeploymentBriefHandoff(() => __props.pitch);
		const createDeploymentUrl = computed(() => customDeploymentCreateUrl("custom-deployment-card"));
		const frames = usePlatformFrameStore();
		const opensInEditor = computed(() => __props.frameRequest !== void 0 && __props.frameEntry !== void 0 && frames.isAvailable());
		function createOnPlatform(event) {
			emit("platformClicked");
			if (!(__props.frameRequest !== void 0 && __props.frameEntry !== void 0 && openPlatformFrameOnClick(event, __props.frameRequest, __props.frameEntry)) && __props.handsOverWorkflow) handOverWorkflowOnClick(event, "custom-deployment-card");
			emit("done");
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(DeploymentDialogFrame_default, {
				"data-testid": "custom-deployment-card",
				onDismiss: _cache[0] || (_cache[0] = ($event) => emit("dismiss"))
			}, {
				default: withCtx(() => [__props.videoSources.length > 0 ? (openBlock(), createElementBlock("div", _hoisted_1, [createVNode(unref(Video_default), {
					sources: __props.videoSources,
					"poster-src": __props.posterSrc,
					autoplay: "",
					muted: "",
					loop: "",
					"plays-inline": "",
					"playback-labels": {
						play: _ctx.$t("g.play"),
						pause: _ctx.$t("g.pause")
					},
					class: "aspect-video w-full rounded-lg object-cover"
				}, {
					fallback: withCtx(() => [..._cache[1] || (_cache[1] = [createBaseVNode("div", { class: "grid aspect-video w-full place-items-center rounded-lg bg-secondary" }, [createBaseVNode("span", {
						class: "grid size-16 place-items-center rounded-full border border-foreground/30 bg-foreground/10 text-foreground",
						"aria-hidden": "true"
					}, [createBaseVNode("i", { class: "icon-[lucide--play] size-6" })])], -1)])]),
					_: 1
				}, 8, [
					"sources",
					"poster-src",
					"playback-labels"
				])])) : createCommentVNode("", true), createBaseVNode("section", { class: normalizeClass(unref(cn)("flex flex-col gap-7 px-6 pt-5 pb-6 @xl:px-9 @xl:pb-8", __props.videoSources.length === 0 && "pt-9")) }, [createBaseVNode("div", _hoisted_2, [
					createVNode(unref(DialogTitle_default), { class: "my-0 pr-8 text-xl @xl:text-2xl" }, {
						default: withCtx(() => [createTextVNode(toDisplayString(__props.pitch.title), 1)]),
						_: 1
					}),
					__props.pitch.missing?.length ? (openBlock(), createBlock(MissingItemsTable_default, {
						key: 0,
						"data-testid": "custom-deployment-missing",
						rows: __props.pitch.missing
					}, null, 8, ["rows"])) : createCommentVNode("", true),
					__props.pitch.body ? (openBlock(), createElementBlock("p", _hoisted_3, toDisplayString(__props.pitch.body), 1)) : createCommentVNode("", true),
					createBaseVNode("ul", _hoisted_4, [(openBlock(true), createElementBlock(Fragment, null, renderList(__props.pitch.points, (point) => {
						return openBlock(), createElementBlock("li", {
							key: point,
							class: "flex items-start gap-2.5 text-sm/5 text-foreground/75"
						}, [_cache[2] || (_cache[2] = createBaseVNode("i", {
							class: "mt-0.75 icon-[lucide--check] size-3.5 text-muted-foreground",
							"aria-hidden": "true"
						}, null, -1)), createTextVNode(" " + toDisplayString(point), 1)]);
					}), 128))]),
					createVNode(DeploymentDocsLink_default, { class: "@xl:hidden" })
				]), createBaseVNode("footer", _hoisted_5, [
					createVNode(DeploymentDocsLink_default, { class: "hidden @xl:mr-auto @xl:inline-flex" }),
					__props.offersAgent ? (openBlock(), createBlock(AgentMenu_default, {
						key: 0,
						variant: "secondary",
						"data-testid": "custom-deployment-agent",
						"copy-brief": unref(copyBrief),
						onOpenIn: unref(openBriefIn)
					}, {
						label: withCtx(() => [createVNode(AgentMarks_default), createTextVNode(" " + toDisplayString(_ctx.$t("deployToComfyApi.deployWithAgent")), 1)]),
						_: 1
					}, 8, ["copy-brief", "onOpenIn"])) : createCommentVNode("", true),
					createVNode(unref(Button_default), {
						variant: "inverted",
						size: "lg",
						class: "w-full no-underline @xl:w-auto",
						as: "a",
						href: createDeploymentUrl.value,
						target: "_blank",
						rel: unref(platformLinkRel)(),
						"data-testid": "custom-deployment-platform",
						onClick: createOnPlatform
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(__props.pitch.platformLabel) + " ", 1), !opensInEditor.value ? (openBlock(), createElementBlock("i", _hoisted_6)) : createCommentVNode("", true)]),
						_: 1
					}, 8, ["href", "rel"])
				])], 2)]),
				_: 1
			});
		};
	}
});
export { MissingItemsTable_default as n, CustomDeploymentCard_default as t };
