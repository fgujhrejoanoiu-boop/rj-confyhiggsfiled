import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, St as watch, U as createVNode, Zt as toDisplayString, ft as renderList, mt as resolveComponent, st as onMounted, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { Mr as useResizeObserver, Wn as createReusableTemplate, xr as useMediaQuery } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { t as Video_default } from "./Video-B_Cs4ozq.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as DialogTitle_default } from "./DialogTitle-B0XWzFI2.js";
import { t as Message_default } from "./Message-DabkmWOI.js";
import { _r as resolveTheme, br as DEFAULT_DARK_THEME_PRESET } from "./litegraph-CwPlehmj.js";
import { t as applyTheme } from "./applyTheme-Cg-2ymig.js";
import { t as openFeedbackDialog } from "./feedback-CocInXPr.js";
// src/workbench/extensions/agent/components/agent/AgentConsentCard.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex min-w-0 flex-col gap-0.5" };
var _hoisted_2 = { class: "my-0 font-medium" };
var _hoisted_3 = { class: "my-0 text-muted-foreground" };
var WIDE_MIN_WIDTH = 576;
var CARD_SHELL = "grid max-h-[85dvh] overflow-y-auto overscroll-contain rounded-2xl border bg-background shadow-2xl";
var MEDIA_SHELL = "w-full rounded-lg object-cover";
var FALLBACK_SHELL = "grid w-full place-items-center rounded-lg bg-secondary text-xs text-muted-foreground";
var COPY_SHELL = "my-0 text-sm/5 text-muted-foreground";
var SECTION_SHELL = "flex min-w-0 flex-col gap-3";
var FOOTER_WIDE = "flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2";
var FOOTER_NARROW = "flex min-w-0 flex-col gap-2.5";
// src/workbench/extensions/agent/components/agent/AgentConsentCard.vue
var AgentConsentCard_default = /* @__PURE__ */ defineComponent({
	__name: "AgentConsentCard",
	props: {
		title: {},
		paragraphs: {},
		videoSources: { default: () => [] },
		posterSrc: { default: "" },
		docsUrl: { default: "" },
		requiresSignIn: {
			type: Boolean,
			default: false
		},
		accepting: {
			type: Boolean,
			default: false
		},
		error: { default: "" }
	},
	emits: ["reject", "accept"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const ERROR_TITLE_KEY = {
			save: "agent.consent.errorTitle",
			load: "agent.consent.loadErrorTitle",
			signIn: "agent.consent.signInErrorTitle"
		};
		const [DefineDocsLink, ReuseDocsLink] = createReusableTemplate();
		const LAYOUTS = {
			stacked: {
				width: "w-[min(600px,calc(100vw-2rem))]",
				card: cn(CARD_SHELL, "gap-0 p-0"),
				videoWrap: "w-full min-w-0 p-2",
				media: cn(MEDIA_SHELL, "aspect-video"),
				fallback: cn(FALLBACK_SHELL, "aspect-video"),
				heading: "my-0 text-2xl/7.5",
				copy: COPY_SHELL,
				contentWrap: "flex min-w-0 flex-col",
				section: cn(SECTION_SHELL, "px-6 pt-4.5"),
				sectionNarrow: cn(SECTION_SHELL, "gap-2 px-4.5 pt-3"),
				footer: cn(FOOTER_WIDE, "px-6 pt-4.5 pb-6"),
				footerNarrow: cn(FOOTER_NARROW, "px-4.5 pt-3 pb-4.5")
			},
			compact: {
				width: "w-[min(600px,calc(100vw-2rem))]",
				card: cn(CARD_SHELL, "h-[85dvh] grid-rows-[minmax(0,1fr)_auto] gap-0 p-0"),
				videoWrap: "[container-type:size] grid h-full min-h-0 w-full place-items-center overflow-hidden p-2 [&>div.relative]:grid [&>div.relative]:size-full [&>div.relative]:place-items-center",
				media: "aspect-video w-[min(100cqw,calc(100cqh*16/9))] max-h-full rounded-lg object-contain",
				fallback: cn(FALLBACK_SHELL, "aspect-video max-h-full w-[min(100cqw,calc(100cqh*16/9))]"),
				heading: "my-0 text-[22px]/7",
				copy: COPY_SHELL,
				contentWrap: "flex min-w-0 flex-col",
				section: cn(SECTION_SHELL, "gap-2 px-4.5 pt-3"),
				sectionNarrow: cn(SECTION_SHELL, "gap-2 px-4.5 pt-3"),
				footer: cn(FOOTER_WIDE, "px-4.5 pt-3 pb-4.5"),
				footerNarrow: cn(FOOTER_NARROW, "px-4.5 pt-3 pb-4.5")
			},
			columns: {
				width: "w-[min(960px,calc(100vw-2rem))]",
				card: cn(CARD_SHELL, "grid-cols-2 items-stretch gap-x-7 p-2"),
				videoWrap: "[container-type:size] grid h-0 min-h-full w-full min-w-0 place-items-center self-stretch overflow-hidden rounded-lg [&>div.relative]:grid [&>div.relative]:size-full [&>div.relative]:place-items-center",
				media: "aspect-video w-[min(100cqw,calc(100cqh*16/9))] max-h-full rounded-lg object-contain",
				fallback: cn(FALLBACK_SHELL, "aspect-video max-h-full w-[min(100cqw,calc(100cqh*16/9))]"),
				heading: "my-0 text-2xl/7.5",
				copy: COPY_SHELL,
				contentWrap: "flex min-w-0 flex-col justify-between gap-3.5 pt-3 pr-3 pb-3",
				section: cn(SECTION_SHELL, "gap-2.5"),
				sectionNarrow: cn(SECTION_SHELL, "gap-2.5"),
				footer: FOOTER_WIDE,
				footerNarrow: FOOTER_NARROW
			}
		};
		const containerRef = ref();
		const isWide = ref(true);
		const isTwoColumn = useMediaQuery("(min-width: 700px) and (height < 650px)");
		const isShortViewport = useMediaQuery("(height < 680px)");
		function layoutMode() {
			if (isTwoColumn.value) return "columns";
			if (isShortViewport.value) return "compact";
			return "stacked";
		}
		const mode = computed(() => layoutMode());
		const layout = computed(() => LAYOUTS[mode.value]);
		const headingClass = computed(() => isWide.value ? layout.value.heading : "my-0 text-xl");
		const sectionClass = computed(() => isWide.value ? layout.value.section : layout.value.sectionNarrow);
		const footerClass = computed(() => isWide.value ? layout.value.footer : layout.value.footerNarrow);
		const actions = computed(() => {
			if (__props.accepting) return ["accept"];
			return isWide.value ? ["reject", "accept"] : ["accept", "reject"];
		});
		const actionButtonClass = computed(() => isWide.value ? "h-auto min-h-11 w-fit max-w-full whitespace-normal" : "h-auto min-h-11 w-full max-w-full whitespace-normal");
		const actionRowClass = computed(() => isWide.value ? "ml-auto flex flex-wrap items-center justify-end gap-2.5" : "flex w-full flex-col gap-2.5");
		const acceptLabelKey = computed(() => {
			if (__props.error) return "agent.consent.tryAgain";
			return __props.requiresSignIn ? "agent.consent.agreeAndContinue" : "agent.consent.accept";
		});
		const errorTitleKey = computed(() => __props.error ? ERROR_TITLE_KEY[__props.error] : "");
		const errorVisible = ref(Boolean(__props.error));
		watch(() => __props.error, (value) => {
			if (value) errorVisible.value = true;
		});
		function openConsentFeedback() {
			openFeedbackDialog("agent-consent");
		}
		useResizeObserver(containerRef, ([entry]) => {
			const width = entry.contentRect.width;
			if (width === 0) return;
			isWide.value = width >= WIDE_MIN_WIDTH;
		});
		function choose(action) {
			if (action === "accept") emit("accept");
			else emit("reject");
		}
		onMounted(() => {
			if (containerRef.value) applyTheme(resolveTheme(DEFAULT_DARK_THEME_PRESET), { style: containerRef.value.style });
		});
		return (_ctx, _cache) => {
			const _component_i18n_t = resolveComponent("i18n-t");
			return openBlock(), createElementBlock(Fragment, null, [createVNode(unref(DefineDocsLink), null, {
				default: withCtx(() => [createVNode(unref(Button_default), {
					variant: "link",
					size: "unset",
					class: "mr-auto w-fit gap-1 px-0 py-2 text-sm/5 font-normal hover:underline",
					as: "a",
					href: __props.docsUrl,
					target: "_blank",
					rel: "noopener noreferrer"
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("agent.consent.readDocs")) + " ", 1), _cache[1] || (_cache[1] = createBaseVNode("i", { class: "icon-[lucide--square-arrow-out-up-right]" }, null, -1))]),
					_: 1
				}, 8, ["href"])]),
				_: 1
			}), createBaseVNode("div", {
				ref_key: "containerRef",
				ref: containerRef,
				class: normalizeClass(unref(cn)("max-w-full", layout.value.width))
			}, [createBaseVNode("div", {
				"data-testid": "agent-consent-card",
				class: normalizeClass(layout.value.card)
			}, [createBaseVNode("div", { class: normalizeClass(layout.value.videoWrap) }, [createVNode(unref(Video_default), {
				sources: __props.videoSources,
				"poster-src": __props.posterSrc,
				autoplay: "",
				muted: "",
				loop: "",
				"plays-inline": "",
				"data-testid": "agent-consent-video",
				class: normalizeClass(layout.value.media)
			}, {
				fallback: withCtx(() => [createBaseVNode("div", { class: normalizeClass(layout.value.fallback) }, toDisplayString(_ctx.$t("agent.consent.videoPlaceholder")), 3)]),
				_: 1
			}, 8, [
				"sources",
				"poster-src",
				"class"
			])], 2), createBaseVNode("div", { class: normalizeClass(layout.value.contentWrap) }, [createBaseVNode("section", { class: normalizeClass(sectionClass.value) }, [
				createVNode(unref(DialogTitle_default), { class: normalizeClass(headingClass.value) }, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.title), 1)]),
					_: 1
				}, 8, ["class"]),
				(openBlock(true), createElementBlock(Fragment, null, renderList(__props.paragraphs, (paragraph, index) => {
					return openBlock(), createElementBlock("p", {
						key: index,
						class: normalizeClass(layout.value.copy)
					}, toDisplayString(paragraph), 3);
				}), 128)),
				__props.docsUrl && !isWide.value ? (openBlock(), createBlock(unref(ReuseDocsLink), { key: 0 })) : createCommentVNode("", true),
				__props.error ? (openBlock(), createBlock(unref(Message_default), {
					key: 1,
					visible: errorVisible.value,
					"onUpdate:visible": _cache[0] || (_cache[0] = ($event) => errorVisible.value = $event),
					severity: "error",
					closable: "",
					"close-label": _ctx.$t("g.close")
				}, {
					icon: withCtx(() => [..._cache[2] || (_cache[2] = [createBaseVNode("i", { class: "icon-[lucide--circle-x] size-5 text-destructive" }, null, -1)])]),
					default: withCtx(() => [createBaseVNode("div", _hoisted_1, [createBaseVNode("p", _hoisted_2, toDisplayString(_ctx.$t(errorTitleKey.value)), 1), createBaseVNode("p", _hoisted_3, [createVNode(_component_i18n_t, {
						keypath: "agent.consent.errorContact",
						tag: "span"
					}, {
						contactForm: withCtx(() => [createVNode(unref(Button_default), {
							type: "button",
							variant: "link",
							size: "unset",
							class: "inline h-auto p-0 font-normal underline",
							onClick: openConsentFeedback
						}, {
							default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("agent.consent.contactForm")), 1)]),
							_: 1
						})]),
						_: 1
					})])])]),
					_: 1
				}, 8, ["visible", "close-label"])) : createCommentVNode("", true)
			], 2), createBaseVNode("footer", { class: normalizeClass(footerClass.value) }, [__props.docsUrl && isWide.value ? (openBlock(), createBlock(unref(ReuseDocsLink), { key: 0 })) : createCommentVNode("", true), createBaseVNode("div", { class: normalizeClass(actionRowClass.value) }, [(openBlock(true), createElementBlock(Fragment, null, renderList(actions.value, (action) => {
				return openBlock(), createBlock(unref(Button_default), {
					key: action,
					variant: action === "accept" ? "inverted" : "secondary",
					size: "lg",
					class: normalizeClass(actionButtonClass.value),
					loading: action === "accept" && __props.accepting,
					disabled: __props.accepting,
					onClick: ($event) => choose(action)
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(action === "accept" ? _ctx.$t(acceptLabelKey.value) : _ctx.$t("agent.consent.reject")), 1)]),
					_: 2
				}, 1032, [
					"variant",
					"class",
					"loading",
					"disabled",
					"onClick"
				]);
			}), 128))], 2)], 2)], 2)], 2)], 2)], 64);
		};
	}
});
export { AgentConsentCard_default as default };
