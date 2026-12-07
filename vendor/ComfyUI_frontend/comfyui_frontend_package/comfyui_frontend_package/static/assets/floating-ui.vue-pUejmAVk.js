import "./rolldown-runtime-BRpiWFbD.js";
import { n as api } from "./api-DTnuz4nY.js";
import { a as useDeprecatedNodesStore } from "./workflowService-D_zplbSg.js";
import { Dn as registerNodeEmphasisQuery, cr as toSelectableKey, gt as SubgraphNode, lr as isSelectedIn } from "./litegraph-CwPlehmj.js";
import { d as isLGraphNode } from "./litegraphUtil-DXmsMHBb.js";
import { n as DOMException } from "./delay-B4tJnmgk.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { t as clamp } from "./clamp-D6K3QEp8.js";
import { C as groupMissingModelCandidates, S as countMissingModels, b as resolveMissingErrorMessage, w as countMissingMediaReferences, y as resolveRunErrorMessage } from "./dialogService-BYfPDCyq.js";
import { t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { Bt as shallowRef, E as withModifiers, Et as withCtx, F as createBaseVNode, Ft as reactive, G as defineComponent, H as createTextVNode, I as createBlock, It as readonly, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, Pt as onScopeDispose, R as createElementBlock, Rt as shallowReactive, St as watch, U as createVNode, Wt as toValue$1, Xt as normalizeStyle, Yt as normalizeProps, Zt as toDisplayString, et as mergeProps, j as Teleport, jt as getCurrentScope, k as KeepAlive, m as storeToRefs, nt as onActivated, pt as renderSlot, q as guardReactiveProps, tt as nextTick, ut as openBlock, xt as useTemplateRef, z as createPropsRestProxy, zt as shallowReadonly } from "./vendor-vue-core-xxWoVcO6.js";
import { Fn as useForwardPropsEmits, In as useForwardProps, Mr as useResizeObserver, Tr as useMutationObserver, cn as computePosition, ct as HoverCardContent_default$1, fn as getNodeName, lt as HoverCardRoot_default, on as arrow$2, ot as HoverCardTrigger_default$1, pn as isNode, st as HoverCardPortal_default, ut as injectHoverCardRootContext } from "./vendor-reka-ui-CdjMsLQH.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { t as debounce } from "./debounce-D7FMHHPj.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { Ft as compareExecutionId, Gt as graphScopeOf, Wt as tryNormalizeNodeExecutionId, g as getNodeByExecutionId, p as getExecutionIdByNode } from "./graphTraversalUtil-DQ0GPUCP.js";
import { n as useCanvasStore, o as visibleCanvasViewport } from "./canvasStore-DwYa2U-2.js";
import "./useDeploymentLabels-DVMNjSQu.js";
import { t as useCurrentUser } from "./useCurrentUser-DZl2tIO8.js";
import { d as useMissingModelStore, f as isIssuesTabEnabled, l as useMissingMediaStore, n as useMissingNodesErrorStore, t as useExecutionErrorStore } from "./executionErrorStore-Cin7GTL1.js";
import { r as Fuse } from "./vendor-vueuse-qu2e9WpZ.js";
import { n as useSubgraphNavigationStore } from "./subgraphNavigationStore-DceXBRsK.js";
import { a as resultItemVhsAdvancedPreviewUrl, c as isAudioResult, d as isTextResult, f as isVideoResult, p as resultItemHtmlVideoType, r as resultItemUrl, u as isImageResult } from "./resultItemUrl-vskUnnaC.js";
import { t as useExtensionStore } from "./extensionStore-ChOL0HKR.js";
import { s as groupCandidatesByMediaType } from "./parser-CsPcbfmO.js";
import { t as resolveNodeDisplayName } from "./nodeTitleUtil-DzAFkqyS.js";
import { t as useComfyRegistryStore } from "./comfyRegistryStore-CCzM-UVz.js";
import { r as tagVariants, t as TagRemoveButton_default } from "./TagRemoveButton-CcVYBrkM.js";
import { t as WaveAudioPlayer_default } from "./WaveAudioPlayer-DVcfQlWf.js";
import { t as useImageQuiet } from "./useImageQuiet-5Kg5HIBR.js";
import { t as useTextFileContent } from "./useTextFileContent-COs6nnGo.js";
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/error/TimeoutError.mjs
/**
* An error class representing a timeout operation.
* @augments DOMException
*/
var TimeoutError = class extends DOMException {
	constructor(message = "The operation was timed out") {
		super(message);
	}
};
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/promise/timeout.mjs
/**
* Returns a promise that rejects with a `TimeoutError` after a specified delay.
*
* You can pass an `AbortSignal` to cancel the timeout. Unlike most `AbortSignal`-aware
* APIs, aborting does **not** reject the promise. A `timeout` only exists to lose a
* `Promise.race`, so cancelling it leaves the promise pending forever, allowing the
* operation it guards to settle on its own. The underlying timer and abort listener
* are cleared on abort, so nothing is leaked.
*
* @param ms - The delay duration in milliseconds.
* @param options - The options object.
* @param options.signal - An optional AbortSignal to cancel the timeout. When aborted, the returned promise never settles.
* @returns A promise that rejects with a `TimeoutError` after the specified delay, or never settles if aborted.
* @throws {TimeoutError} Throws a `TimeoutError` after the specified delay.
*
* @example
* try {
*   await timeout(1000); // Timeout exception after 1 second
* } catch (error) {
*   console.error(error); // Will log 'The operation was timed out'
* }
*
* @example
* // Cancelling the timeout lifts the time limit instead of throwing.
* const controller = new AbortController();
* setTimeout(() => controller.abort(), 50);
*
* const result = await Promise.race([
*   doWork(),
*   timeout(1000, { signal: controller.signal }), // never rejects once aborted
* ]);
*/
function timeout(ms, { signal } = {}) {
	return new Promise((_resolve, reject) => {
		const abortHandler = () => {
			clearTimeout(timeoutId);
		};
		if (signal?.aborted) return;
		const timeoutId = setTimeout(() => {
			signal?.removeEventListener("abort", abortHandler);
			reject(new TimeoutError());
		}, ms);
		signal?.addEventListener("abort", abortHandler, { once: true });
	});
}
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/promise/withTimeout.mjs
/**
* Executes an async function and enforces a timeout.
*
* If the promise does not resolve within the specified time,
* the timeout will trigger and the returned promise will be rejected.
*
* You can pass an `AbortSignal` to cancel the timeout. Aborting the signal lifts the
* time limit: the timeout stops counting and `run`'s promise is awaited without a
* deadline. It does not reject the returned promise or abort `run` itself — pass the
* same signal into `run` if you also want to cancel the underlying work.
*
* @template T
* @param run - A function that returns a promise to be executed.
* @param ms - The timeout duration in milliseconds.
* @param options - The options object.
* @param options.signal - An optional AbortSignal to cancel the timeout. When aborted, the time limit is lifted.
* @returns A promise that resolves with the result of the `run` function or rejects if the timeout is reached.
*
* @example
* async function fetchData() {
*   const response = await fetch('https://example.com/data');
*   return response.json();
* }
*
* try {
*   const data = await withTimeout(fetchData, 1000);
*   console.log(data); // Logs the fetched data if `fetchData` is resolved within 1 second.
* } catch (error) {
*   console.error(error); // Will log 'TimeoutError' if `fetchData` is not resolved within 1 second.
* }
*
* @example
* // Lift the time limit when the user opts to keep waiting.
* const controller = new AbortController();
* keepWaitingButton.onclick = () => controller.abort();
*
* const data = await withTimeout(fetchData, 1000, { signal: controller.signal });
*/
async function withTimeout(run, ms, { signal } = {}) {
	return Promise.race([run(), timeout(ms, { signal })]);
}
// packages/design-system/src/components/chip/Tag.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$6 = ["role", "tabindex"];
var _hoisted_2$5 = { class: "min-w-0 truncate" };
// packages/design-system/src/components/chip/Tag.vue
var Tag_default = /* @__PURE__ */ defineComponent({
	__name: "Tag",
	props: {
		label: {},
		shape: { default: "square" },
		state: { default: "default" },
		removeTooltip: {},
		interactive: {
			type: Boolean,
			default: false
		},
		class: { type: [
			Boolean,
			null,
			String,
			Object,
			Array
		] },
		removable: { type: Boolean },
		removeLabel: {}
	},
	emits: ["remove"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		function handleKeydown(event) {
			if (event.target !== event.currentTarget) return;
			if (!__props.interactive) return;
			if (event.key === "Enter" || event.key === " ") event.preventDefault();
			if (event.key === "Enter" && event.currentTarget instanceof HTMLElement) event.currentTarget.click();
		}
		function handleKeyup(event) {
			if (event.target !== event.currentTarget) return;
			if (!__props.interactive || event.key !== " ") return;
			event.preventDefault();
			if (event.currentTarget instanceof HTMLElement) event.currentTarget.click();
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("span", {
				role: __props.interactive ? "button" : void 0,
				tabindex: __props.interactive ? 0 : void 0,
				class: normalizeClass(unref(cn)(unref(tagVariants)({
					shape: __props.shape,
					state: __props.state,
					removable: __props.removable,
					interactive: __props.interactive
				}), __props.class)),
				onKeydown: handleKeydown,
				onKeyup: handleKeyup
			}, [
				renderSlot(_ctx.$slots, "icon"),
				createBaseVNode("span", _hoisted_2$5, toDisplayString(__props.label), 1),
				renderSlot(_ctx.$slots, "default"),
				__props.removable ? (openBlock(), createBlock(unref(TagRemoveButton_default), {
					key: 0,
					"aria-label": __props.removeLabel,
					tooltip: __props.removeTooltip,
					onClick: _cache[0] || (_cache[0] = withModifiers(($event) => emit("remove", $event), ["stop"]))
				}, null, 8, ["aria-label", "tooltip"])) : createCommentVNode("", true)
			], 42, _hoisted_1$6);
		};
	}
});
// src/composables/element/useOverflowObserver.ts
/**
* Observes an element for overflow changes and optionally debounces the check
* @param element - The element to observe
* @param options - The options for the observer
* @param options.debounceTime - The time to debounce the check in milliseconds
* @param options.useMutationObserver - Whether to use a mutation observer to check for overflow
* @param options.useResizeObserver - Whether to use a resize observer to check for overflow
* @returns An object containing the isOverflowing state and the checkOverflow function to manually trigger
*/
var useOverflowObserver = (element, options) => {
	options = {
		debounceTime: 25,
		useMutationObserver: true,
		useResizeObserver: true,
		...options
	};
	const isOverflowing = ref(false);
	const disposeFns = [];
	const disposed = ref(false);
	const checkOverflowFn = () => {
		const resolvedElement = toValue$1(element);
		isOverflowing.value = resolvedElement ? resolvedElement.scrollWidth > resolvedElement.clientWidth : false;
		options.onCheck?.(isOverflowing.value);
	};
	const checkOverflow = options.debounceTime ? debounce(checkOverflowFn, options.debounceTime) : checkOverflowFn;
	if (options.useMutationObserver) disposeFns.push(useMutationObserver(element, checkOverflow, {
		subtree: true,
		childList: true
	}).stop);
	if (options.useResizeObserver) disposeFns.push(useResizeObserver(element, checkOverflow).stop);
	return {
		isOverflowing: readonly(isOverflowing),
		disposed: readonly(disposed),
		checkOverflow,
		dispose: () => {
			disposed.value = true;
			disposeFns.forEach((fn) => fn());
		}
	};
};
// src/components/common/ComfyImage.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$5 = [
	"src",
	"data-test",
	"alt"
];
var _hoisted_2$4 = ["src", "alt"];
var _hoisted_3$1 = {
	key: 1,
	class: "m-8 flex size-full flex-col items-center justify-center"
};
// src/components/common/ComfyImage.vue
var ComfyImage_default = /* @__PURE__ */ defineComponent({
	__name: "ComfyImage",
	props: {
		src: {},
		class: {},
		contain: {
			type: Boolean,
			default: false
		},
		alt: { default: "Image content" }
	},
	setup(__props) {
		const { error } = useImageQuiet(computed(() => ({
			src: __props.src,
			alt: __props.alt
		})));
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock(Fragment, null, [!unref(error) ? (openBlock(), createElementBlock("span", {
				key: 0,
				class: normalizeClass(unref(cn)("contents", __props.contain && "relative"))
			}, [__props.contain ? (openBlock(), createElementBlock("img", {
				key: 0,
				src: __props.src,
				"data-test": __props.src,
				class: "absolute inset-0 object-cover",
				style: normalizeStyle({ "background-image": `url(${__props.src})` }),
				alt: __props.alt
			}, null, 12, _hoisted_1$5)) : createCommentVNode("", true), createBaseVNode("img", {
				src: __props.src,
				class: normalizeClass(unref(cn)("z-1 size-full object-cover object-center", __props.contain && "absolute object-contain backdrop-blur-[10px]", __props.class)),
				alt: __props.alt
			}, null, 10, _hoisted_2$4)], 2)) : createCommentVNode("", true), unref(error) ? (openBlock(), createElementBlock("div", _hoisted_3$1, [_cache[0] || (_cache[0] = createBaseVNode("i", { class: "mb-2 icon-[lucide--image] size-12" }, null, -1)), createBaseVNode("span", null, toDisplayString(_ctx.$t("g.imageFailedToLoad")), 1)])) : createCommentVNode("", true)], 64);
		};
	}
});
// src/components/sidebar/tabs/queue/ResultAudio.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$4 = { class: "m-auto w-[min(90vw,42rem)] rounded-2xl bg-background/80 p-8 backdrop-blur-sm" };
// src/components/sidebar/tabs/queue/ResultAudio.vue
var ResultAudio_default = /* @__PURE__ */ defineComponent({
	__name: "ResultAudio",
	props: { result: {} },
	setup(__props) {
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$4, [createVNode(WaveAudioPlayer_default, {
				src: unref(resultItemUrl)(__props.result),
				variant: "expanded",
				height: 120,
				"bar-count": 80
			}, null, 8, ["src"])]);
		};
	}
});
// src/components/sidebar/tabs/queue/ResultText.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$3 = { class: "m-auto max-h-[80vh] w-[min(90vw,42rem)] scroll-shadows-secondary overflow-y-auto rounded-lg bg-secondary p-4 whitespace-pre-wrap" };
var _hoisted_2$3 = {
	key: 0,
	class: "text-muted-foreground"
};
// src/components/sidebar/tabs/queue/ResultText.vue
var ResultText_default = /* @__PURE__ */ defineComponent({
	__name: "ResultText",
	props: { result: {} },
	setup(__props) {
		const { textContent, hasError } = useTextFileContent(() => ({
			content: __props.result.content,
			url: resultItemUrl(__props.result)
		}));
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("article", _hoisted_1$3, [unref(hasError) ? (openBlock(), createElementBlock("span", _hoisted_2$3, toDisplayString(_ctx.$t("g.textFailedToLoad")), 1)) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [createTextVNode(toDisplayString(unref(textContent)), 1)], 64))]);
		};
	}
});
// src/components/sidebar/tabs/queue/ResultVideo.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$2 = ["autoplay"];
var _hoisted_2$2 = ["src", "type"];
// src/components/sidebar/tabs/queue/ResultVideo.vue
var ResultVideo_default = /* @__PURE__ */ defineComponent({
	name: "ResultVideo",
	__name: "ResultVideo",
	props: {
		result: {},
		autoplay: { type: Boolean }
	},
	setup(__props) {
		const props = __props;
		const videoElement = useTemplateRef("video");
		onActivated(() => {
			if (props.autoplay) videoElement.value?.play().catch(() => {});
		});
		const settingStore = useSettingStore();
		const { isExtensionInstalled, isExtensionEnabled } = useExtensionStore();
		const playsResolvedUrl = computed(() => !!props.result.url && props.result.filenameIsDisplayName === true);
		const vhsPreviewFailed = ref(false);
		const vhsAdvancedPreviews = computed(() => {
			return !playsResolvedUrl.value && !vhsPreviewFailed.value && isExtensionInstalled("VideoHelperSuite.Core") && isExtensionEnabled("VideoHelperSuite.Core") && settingStore.get("VHS.AdvancedPreviews") && settingStore.get("VHS.AdvancedPreviews") !== "Never";
		});
		const url = computed(() => vhsAdvancedPreviews.value ? resultItemVhsAdvancedPreviewUrl(props.result) : resultItemUrl(props.result));
		function onSourceError() {
			if (vhsAdvancedPreviews.value && resultItemUrl(props.result)) vhsPreviewFailed.value = true;
		}
		watch(url, () => videoElement.value?.load(), { flush: "post" });
		const htmlVideoType = computed(() => vhsAdvancedPreviews.value ? "video/webm" : resultItemHtmlVideoType(props.result));
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("video", {
				ref: "video",
				"data-testid": "result-video",
				controls: "",
				autoplay: __props.autoplay,
				class: "max-h-[90vh] max-w-[90vw]",
				onError: onSourceError
			}, [createBaseVNode("source", {
				"data-testid": "result-video-source",
				src: url.value,
				type: htmlVideoType.value,
				onError: onSourceError
			}, null, 40, _hoisted_2$2), createTextVNode(" " + toDisplayString(_ctx.$t("g.videoFailedToLoad")), 1)], 40, _hoisted_1$2);
		};
	}
});
// src/components/sidebar/tabs/queue/MediaLightbox.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = ["aria-label"];
var _hoisted_2$1 = { class: "flex max-h-full max-w-full items-center justify-center" };
var RETAINED_VIDEO_COUNT = 3;
// src/components/sidebar/tabs/queue/MediaLightbox.vue
var MediaLightbox_default = /* @__PURE__ */ defineComponent({
	__name: "MediaLightbox",
	props: {
		allGalleryItems: {},
		activeIndex: {},
		autoplayVideo: { type: Boolean }
	},
	emits: ["update:activeIndex"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const props = __props;
		const galleryVisible = ref(false);
		const dialogRef = ref();
		let previouslyFocusedElement = null;
		const hasMultiple = computed(() => props.allGalleryItems.length > 1);
		const activeItem = computed(() => props.allGalleryItems[props.activeIndex]);
		watch(() => props.activeIndex, (index) => {
			galleryVisible.value = index !== -1;
			if (index !== -1) {
				previouslyFocusedElement = document.activeElement;
				nextTick(() => dialogRef.value?.focus());
			}
		}, { immediate: true });
		const neighborImageUrls = computed(() => {
			if (!galleryVisible.value || !hasMultiple.value) return [];
			const count = props.allGalleryItems.length;
			return [-1, 1].map((step) => props.allGalleryItems[(props.activeIndex + step + count) % count]).filter(isImageResult).map(resultItemUrl);
		});
		watch(neighborImageUrls, (urls) => {
			for (const url of urls) {
				const image = new Image();
				image.decoding = "async";
				image.src = url;
			}
		}, { immediate: true });
		function close() {
			galleryVisible.value = false;
			emit("update:activeIndex", -1);
			previouslyFocusedElement?.focus();
			previouslyFocusedElement = null;
		}
		function navigateImage(direction) {
			const newIndex = (props.activeIndex + direction + props.allGalleryItems.length) % props.allGalleryItems.length;
			emit("update:activeIndex", newIndex);
		}
		let maskMouseDownTarget = null;
		function onMaskMouseDown(event) {
			maskMouseDownTarget = event.target;
		}
		function onMaskMouseUp(event) {
			if (maskMouseDownTarget === event.target && event.target?.hasAttribute("data-mask")) close();
		}
		function handleKeyDown(event) {
			const action = {
				ArrowLeft: () => navigateImage(-1),
				ArrowRight: () => navigateImage(1),
				Escape: () => close()
			}[event.key];
			if (action) {
				event.preventDefault();
				action();
			}
		}
		return (_ctx, _cache) => {
			return galleryVisible.value ? (openBlock(), createBlock(Teleport, {
				key: 0,
				to: "body"
			}, [createBaseVNode("div", {
				ref_key: "dialogRef",
				ref: dialogRef,
				role: "dialog",
				"aria-modal": "true",
				"aria-label": _ctx.$t("g.gallery"),
				tabindex: "-1",
				class: "fixed inset-0 z-overlay flex items-center justify-center bg-black/90 outline-none",
				"data-mask": "",
				onMousedown: onMaskMouseDown,
				onMouseup: onMaskMouseUp,
				onKeydown: withModifiers(handleKeyDown, ["stop"])
			}, [
				createVNode(unref(Button_default), {
					variant: "secondary",
					size: "icon-lg",
					class: "absolute top-4 right-4 z-10 rounded-full",
					"aria-label": _ctx.$t("g.close"),
					onClick: close
				}, {
					default: withCtx(() => [..._cache[2] || (_cache[2] = [createBaseVNode("i", { class: "icon-[lucide--x] size-5" }, null, -1)])]),
					_: 1
				}, 8, ["aria-label"]),
				hasMultiple.value ? (openBlock(), createBlock(unref(Button_default), {
					key: 0,
					variant: "secondary",
					size: "icon-lg",
					class: "fixed top-1/2 left-4 z-10 -translate-y-1/2 rounded-full",
					"aria-label": _ctx.$t("g.previous"),
					onClick: _cache[0] || (_cache[0] = ($event) => navigateImage(-1))
				}, {
					default: withCtx(() => [..._cache[3] || (_cache[3] = [createBaseVNode("i", { class: "icon-[lucide--chevron-left] size-6" }, null, -1)])]),
					_: 1
				}, 8, ["aria-label"])) : createCommentVNode("", true),
				createBaseVNode("div", _hoisted_2$1, [activeItem.value ? (openBlock(), createBlock(KeepAlive, {
					key: 0,
					max: RETAINED_VIDEO_COUNT,
					include: "ResultVideo"
				}, [unref(isImageResult)(activeItem.value) ? (openBlock(), createBlock(ComfyImage_default, {
					key: unref(resultItemUrl)(activeItem.value),
					src: unref(resultItemUrl)(activeItem.value),
					contain: false,
					alt: activeItem.value.filename,
					class: "size-auto max-h-[90vh] max-w-[90vw] object-contain"
				}, null, 8, ["src", "alt"])) : unref(isVideoResult)(activeItem.value) ? (openBlock(), createBlock(ResultVideo_default, {
					key: unref(resultItemUrl)(activeItem.value),
					result: activeItem.value,
					autoplay: __props.autoplayVideo
				}, null, 8, ["result", "autoplay"])) : unref(isAudioResult)(activeItem.value) ? (openBlock(), createBlock(ResultAudio_default, {
					key: 2,
					result: activeItem.value
				}, null, 8, ["result"])) : unref(isTextResult)(activeItem.value) ? (openBlock(), createBlock(ResultText_default, {
					key: 3,
					result: activeItem.value
				}, null, 8, ["result"])) : createCommentVNode("", true)], 1024)) : createCommentVNode("", true)]),
				hasMultiple.value ? (openBlock(), createBlock(unref(Button_default), {
					key: 1,
					variant: "secondary",
					size: "icon-lg",
					class: "fixed top-1/2 right-4 z-10 -translate-y-1/2 rounded-full",
					"aria-label": _ctx.$t("g.next"),
					onClick: _cache[1] || (_cache[1] = ($event) => navigateImage(1))
				}, {
					default: withCtx(() => [..._cache[4] || (_cache[4] = [createBaseVNode("i", { class: "icon-[lucide--chevron-right] size-6" }, null, -1)])]),
					_: 1
				}, 8, ["aria-label"])) : createCommentVNode("", true)
			], 40, _hoisted_1$1)])) : createCommentVNode("", true);
		};
	}
});
// src/utils/createCancelToken.ts
function createCancelToken() {
	let cancelled = false;
	return {
		cancel: () => {
			cancelled = true;
		},
		isCancelled: () => cancelled
	};
}
// src/platform/workflowErrors/panel/executionItemList.ts
function shouldRenderExecutionItemList(cards) {
	return cards.length > 0 && cards.every((card) => card.nodeId && card.errors.length > 0 && card.errors.every((error) => !error.isRuntimeError && Boolean(error.displayItemLabel)));
}
function isExecutionItemListGroup(group) {
	return group.type === "execution" && shouldRenderExecutionItemList(group.cards);
}
// src/platform/workflowErrors/panel/selectionEmphasis.ts
var EMPHASIS_CLASS = "rounded-sm bg-primary/30 -mx-1.5 px-1.5";
var TRANSITION_CLASS = "transition-[background-color,margin,padding,border-radius] duration-200";
/** Classes emphasizing rows/cards that belong to the canvas selection. */
function selectionEmphasisClass(highlighted) {
	return cn(TRANSITION_CLASS, highlighted && EMPHASIS_CLASS);
}
/** True when any node type resolves to a node in the given id set. */
function someNodeTypeInSelection(nodeTypes, nodeIds) {
	if (!nodeIds?.size) return false;
	return nodeTypes.some((nodeType) => typeof nodeType !== "string" && nodeType.nodeId != null && nodeIds.has(String(nodeType.nodeId)));
}
// src/platform/workflowErrors/panel/useErrorClassification.ts
function useErrorClassification() {
	return storeToRefs(useExecutionErrorStore()).errorClassification;
}
// src/platform/workflowErrors/panel/useErrorGroups.ts
var PROMPT_CARD_ID = "__prompt__";
var AGENT_PROMPT_ERROR_TYPES = /* @__PURE__ */ new Set([
	"agent_api_failed",
	"op_rejected",
	"prefix_abort",
	"guard_trip",
	"apply_failed"
]);
function isAgentPromptErrorType(errorType) {
	return AGENT_PROMPT_ERROR_TYPES.has(errorType);
}
/** Sentinel: distinguishes "fetch in-flight" from "fetch done, pack not found (null)". */
var RESOLVING = "__RESOLVING__";
/** Resolve display info for a node by its execution ID. */
function resolveNodeInfo(nodeId) {
	const rootGraph = useApp().rootGraphOrUndefined;
	const graphNode = rootGraph ? getNodeByExecutionId(rootGraph, nodeId) : null;
	return {
		title: resolveNodeDisplayName(graphNode, {
			emptyLabel: "",
			untitledLabel: ""
		}),
		graphNodeId: graphNode ? String(graphNode.id) : void 0
	};
}
function nodeIdsOf(nodeTypes) {
	return nodeTypes.flatMap((nodeType) => typeof nodeType === "string" || nodeType.nodeId == null ? [] : [String(nodeType.nodeId)]);
}
function groupSwapNodes(nodeTypes) {
	const map = /* @__PURE__ */ new Map();
	for (const nodeType of nodeTypes) {
		if (typeof nodeType === "string" || !nodeType.isReplaceable) continue;
		const typeName = nodeType.type;
		const existing = map.get(typeName);
		if (existing) existing.nodeTypes.push(nodeType);
		else map.set(typeName, {
			type: typeName,
			newNodeId: nodeType.replacement?.new_node_id,
			nodeTypes: [nodeType]
		});
	}
	return Array.from(map.values()).sort((a, b) => a.type.localeCompare(b.type));
}
function getOrCreateGroup(groupsMap, groupKey, displayTitle = groupKey, priority = 1, displayMessage) {
	let entry = groupsMap.get(groupKey);
	if (!entry) {
		entry = {
			type: "execution",
			displayTitle,
			displayMessage,
			priority,
			cards: /* @__PURE__ */ new Map()
		};
		groupsMap.set(groupKey, entry);
	} else if (!entry.displayMessage && displayMessage) entry.displayMessage = displayMessage;
	return entry.cards;
}
function createErrorCard(nodeId, classType, idPrefix) {
	const nodeInfo = resolveNodeInfo(nodeId);
	return {
		id: `${idPrefix}-${nodeId}`,
		title: classType,
		nodeId,
		nodeTitle: nodeInfo.title,
		graphNodeId: nodeInfo.graphNodeId,
		errors: []
	};
}
function compareNodeId(a, b) {
	return compareExecutionId(a.nodeId, b.nodeId);
}
function countExecutionCards(cards) {
	if (shouldRenderExecutionItemList(cards)) return cards.reduce((count, card) => count + card.errors.length, 0);
	return cards.length;
}
function toSortedGroups(groupsMap) {
	return Array.from(groupsMap.entries()).map(([rawGroupKey, groupData]) => {
		const cards = Array.from(groupData.cards.values()).sort(compareNodeId);
		return {
			type: "execution",
			severity: "error",
			groupKey: `execution:${rawGroupKey}`,
			catalogId: rawGroupKey,
			displayTitle: groupData.displayTitle,
			displayMessage: groupData.displayMessage,
			count: countExecutionCards(cards),
			cards,
			priority: groupData.priority,
			blockedLastRun: false
		};
	}).sort((a, b) => {
		if (a.priority !== b.priority) return a.priority - b.priority;
		return a.displayTitle.localeCompare(b.displayTitle);
	});
}
function searchErrorGroups(groups, query) {
	if (!query) return groups;
	const searchableList = [];
	for (let gi = 0; gi < groups.length; gi++) {
		const group = groups[gi];
		if (group.type !== "execution") continue;
		for (let ci = 0; ci < group.cards.length; ci++) {
			const card = group.cards[ci];
			searchableList.push({
				groupIndex: gi,
				cardIndex: ci,
				searchableNodeId: card.nodeId ?? "",
				searchableNodeTitle: card.nodeTitle ?? "",
				searchableRawMessage: card.errors.map((e) => e.message).join(" "),
				searchableRawDetails: card.errors.map((e) => e.details).filter(Boolean).join(" "),
				searchableMessage: card.errors.map((e) => [
					e.displayTitle,
					e.displayMessage,
					e.message
				].filter(Boolean).join(" ")).join(" "),
				searchableDetails: card.errors.map((e) => [e.displayDetails, e.details].filter(Boolean).join(" ")).join(" ")
			});
		}
	}
	const results = new Fuse(searchableList, {
		keys: [
			{
				name: "searchableRawMessage",
				weight: .3
			},
			{
				name: "searchableNodeId",
				weight: .2
			},
			{
				name: "searchableNodeTitle",
				weight: .2
			},
			{
				name: "searchableMessage",
				weight: .2
			},
			{
				name: "searchableRawDetails",
				weight: .1
			},
			{
				name: "searchableDetails",
				weight: .1
			}
		],
		threshold: .3
	}).search(query);
	const matchedCardKeys = new Set(results.map((r) => `${r.item.groupIndex}:${r.item.cardIndex}`));
	return groups.map((group, gi) => {
		if (group.type !== "execution") return group;
		const cards = group.cards.filter((_, ci) => matchedCardKeys.has(`${gi}:${ci}`));
		return {
			...group,
			cards,
			count: countExecutionCards(cards)
		};
	}).filter((group) => group.type !== "execution" || group.cards.length > 0);
}
function useErrorGroups(searchQuery, selectedItems = []) {
	const executionErrorStore = useExecutionErrorStore();
	const missingNodesStore = useMissingNodesErrorStore();
	const deprecatedNodesStore = useDeprecatedNodesStore();
	const missingModelStore = useMissingModelStore();
	const missingMediaStore = useMissingMediaStore();
	const { inferPackFromNodeName } = useComfyRegistryStore();
	const collapseState = reactive({});
	const errorClassification = useErrorClassification();
	const selectedNodeInfo = computed(() => {
		const rootGraph = useApp().rootGraphOrUndefined;
		const items = toValue$1(selectedItems);
		const nodeIds = /* @__PURE__ */ new Set();
		const containerExecutionIds = /* @__PURE__ */ new Set();
		for (const item of items) {
			if (!isLGraphNode(item)) continue;
			nodeIds.add(String(item.id));
			if (rootGraph && item instanceof SubgraphNode) {
				const execId = getExecutionIdByNode(rootGraph, item);
				if (execId) containerExecutionIds.add(execId);
			}
		}
		return {
			nodeIds: nodeIds.size > 0 ? nodeIds : null,
			containerExecutionIds
		};
	});
	const hasSelection = computed(() => selectedNodeInfo.value.nodeIds !== null);
	const selectedNodeCount = computed(() => selectedNodeInfo.value.nodeIds?.size ?? 0);
	const selectedNodeTitle = computed(() => {
		if (selectedNodeCount.value !== 1) return null;
		const node = toValue$1(selectedItems).find(isLGraphNode);
		if (!node) return null;
		return resolveNodeDisplayName(node, {
			emptyLabel: "",
			untitledLabel: ""
		}) || null;
	});
	const errorNodeCache = computed(() => {
		const map = /* @__PURE__ */ new Map();
		const rootGraph = useApp().rootGraphOrUndefined;
		if (!rootGraph) return map;
		for (const execId of executionErrorStore.allErrorExecutionIds) {
			const node = getNodeByExecutionId(rootGraph, execId);
			if (node) map.set(execId, node);
		}
		return map;
	});
	const missingNodeCache = computed(() => {
		const map = /* @__PURE__ */ new Map();
		const rootGraph = useApp().rootGraphOrUndefined;
		if (!rootGraph) return map;
		const nodeTypes = missingNodesStore.visibleMissingNodesError?.nodeTypes ?? [];
		for (const nodeType of nodeTypes) {
			if (typeof nodeType === "string") continue;
			if (nodeType.nodeId == null) continue;
			const nodeId = String(nodeType.nodeId);
			const node = getNodeByExecutionId(rootGraph, nodeId);
			if (node) map.set(nodeId, node);
		}
		return map;
	});
	function isErrorInSelection(executionNodeId) {
		const nodeIds = selectedNodeInfo.value.nodeIds;
		if (!nodeIds) return true;
		const graphNode = errorNodeCache.value.get(executionNodeId);
		if (graphNode && nodeIds.has(String(graphNode.id))) return true;
		for (const containerExecId of selectedNodeInfo.value.containerExecutionIds) if (executionNodeId.startsWith(`${containerExecId}:`)) return true;
		return false;
	}
	function addNodeErrorToGroup(groupsMap, nodeId, classType, idPrefix, error, filterBySelection = false) {
		if (filterBySelection && !isErrorInSelection(nodeId)) return;
		const cards = getOrCreateGroup(groupsMap, error.catalogId, error.displayTitle ?? classType, 1, error.displayMessage);
		if (!cards.has(nodeId)) cards.set(nodeId, createErrorCard(nodeId, classType, idPrefix));
		const card = cards.get(nodeId);
		if (!card) return;
		card.errors.push(error);
	}
	function addUnlocatedErrorToGroup(groupsMap, cardId, classType, error, rawNodeId) {
		const cards = getOrCreateGroup(groupsMap, error.catalogId, error.displayTitle ?? classType, 1, error.displayMessage);
		if (!cards.has(cardId)) cards.set(cardId, {
			id: cardId,
			rawNodeId,
			title: classType,
			errors: []
		});
		cards.get(cardId)?.errors.push(error);
	}
	function processPromptError(groupsMap, filterBySelection = false) {
		const classifiedPromptError = errorClassification.value.promptError;
		if (filterBySelection && selectedNodeInfo.value.nodeIds || !classifiedPromptError) return false;
		const { error, isAbsorbed } = classifiedPromptError;
		if (isAbsorbed) return true;
		const resolvedDisplay = resolveRunErrorMessage({
			kind: "prompt",
			error,
			isCloud: false
		});
		const groupDisplayTitle = resolvedDisplay.displayTitle ?? error.message;
		getOrCreateGroup(groupsMap, `prompt:${error.type}`, groupDisplayTitle, 0, resolvedDisplay.displayMessage).set(PROMPT_CARD_ID, {
			id: PROMPT_CARD_ID,
			title: groupDisplayTitle,
			errors: [{
				message: error.message,
				...isAgentPromptErrorType(error.type) ? { details: error.details } : {},
				...resolvedDisplay
			}]
		});
		return false;
	}
	function processNodeErrors(groupsMap, filterBySelection = false) {
		const blockedMissingGroups = /* @__PURE__ */ new Set();
		for (const classifiedNodeError of errorClassification.value.nodeErrors) {
			const { rawNodeId, nodeId, nodeError } = classifiedNodeError;
			if (filterBySelection && !nodeId) continue;
			const nodeDisplayName = nodeId ? resolveNodeInfo(nodeId).title || nodeError.class_type : nodeError.class_type;
			for (const { error, absorption } of classifiedNodeError.errors) {
				if (absorption) {
					blockedMissingGroups.add(absorption);
					continue;
				}
				const cataloguedError = {
					message: error.message,
					details: error.details,
					...resolveRunErrorMessage({
						kind: "node_validation",
						error,
						nodeDisplayName
					})
				};
				if (!nodeId) {
					addUnlocatedErrorToGroup(groupsMap, `node-${rawNodeId}`, nodeError.class_type, cataloguedError, rawNodeId);
					continue;
				}
				addNodeErrorToGroup(groupsMap, nodeId, nodeError.class_type, "node", cataloguedError, filterBySelection);
			}
		}
		return blockedMissingGroups;
	}
	function processExecutionError(groupsMap, filterBySelection = false) {
		const classifiedExecutionError = errorClassification.value.executionError;
		if (!classifiedExecutionError) return;
		const { error, nodeId, rawNodeId } = classifiedExecutionError;
		if (filterBySelection && !nodeId) return;
		const cataloguedError = {
			message: `${error.exception_type}: ${error.exception_message}`,
			details: error.traceback?.join("\n"),
			isRuntimeError: true,
			exceptionType: error.exception_type,
			jobId: error.prompt_id,
			...resolveRunErrorMessage({
				kind: "execution",
				error,
				nodeDisplayName: nodeId ? resolveNodeInfo(nodeId).title || error.node_type : error.node_type
			})
		};
		if (nodeId) addNodeErrorToGroup(groupsMap, nodeId, error.node_type, "exec", cataloguedError, filterBySelection);
		else addUnlocatedErrorToGroup(groupsMap, `exec-${error.node_id}`, error.node_type, cataloguedError, rawNodeId);
	}
	const asyncResolvedIds = ref(/* @__PURE__ */ new Map());
	const pendingTypes = computed(() => (missingNodesStore.missingNodesError?.nodeTypes ?? []).filter((n) => typeof n !== "string" && !n.cnrId));
	watch(pendingTypes, async (pending, _, onCleanup) => {
		const toResolve = pending.filter((n) => asyncResolvedIds.value.get(n.type) === void 0);
		if (!toResolve.length) return;
		const resolvingTypes = toResolve.map((n) => n.type);
		const { cancel, isCancelled } = createCancelToken();
		onCleanup(() => {
			cancel();
			const next = new Map(asyncResolvedIds.value);
			for (const type of resolvingTypes) if (next.get(type) === RESOLVING) next.delete(type);
			asyncResolvedIds.value = next;
		});
		const updated = new Map(asyncResolvedIds.value);
		for (const type of resolvingTypes) updated.set(type, RESOLVING);
		asyncResolvedIds.value = updated;
		const results = await Promise.allSettled(toResolve.map(async (n) => ({
			type: n.type,
			packId: (await inferPackFromNodeName.call(n.type))?.id ?? null
		})));
		if (isCancelled()) return;
		const final = new Map(asyncResolvedIds.value);
		for (const r of results) if (r.status === "fulfilled") final.set(r.value.type, r.value.packId);
		else console.warn("Failed to resolve pack ID:", r.reason);
		for (const type of resolvingTypes) if (final.get(type) === RESOLVING) final.set(type, null);
		asyncResolvedIds.value = final;
	}, { immediate: true });
	watch(() => missingNodesStore.missingNodesError, (error) => {
		if (!error && asyncResolvedIds.value.size > 0) asyncResolvedIds.value = /* @__PURE__ */ new Map();
	});
	const missingPackGroups = computed(() => {
		const nodeTypes = missingNodesStore.visibleMissingNodesError?.nodeTypes ?? [];
		const map = /* @__PURE__ */ new Map();
		const resolvingKeys = /* @__PURE__ */ new Set();
		for (const nodeType of nodeTypes) {
			if (typeof nodeType !== "string" && nodeType.isReplaceable) continue;
			let packId;
			if (typeof nodeType === "string") packId = null;
			else if (nodeType.cnrId) packId = nodeType.cnrId;
			else {
				const resolved = asyncResolvedIds.value.get(nodeType.type);
				if (resolved === void 0 || resolved === RESOLVING) {
					packId = null;
					resolvingKeys.add(null);
				} else packId = resolved;
			}
			const existing = map.get(packId);
			if (existing) existing.nodeTypes.push(nodeType);
			else map.set(packId, {
				nodeTypes: [nodeType],
				isResolving: false
			});
		}
		for (const key of resolvingKeys) {
			const group = map.get(key);
			if (group) group.isResolving = true;
		}
		return Array.from(map.entries()).sort(([packIdA], [packIdB]) => {
			if (packIdA === null) return 1;
			if (packIdB === null) return -1;
			return packIdA.localeCompare(packIdB);
		}).map(([packId, { nodeTypes, isResolving }]) => ({
			packId,
			nodeTypes: [...nodeTypes].sort((a, b) => {
				const typeA = typeof a === "string" ? a : a.type;
				const typeB = typeof b === "string" ? b : b.type;
				const typeCmp = typeA.localeCompare(typeB);
				if (typeCmp !== 0) return typeCmp;
				const idA = typeof a === "string" ? "" : String(a.nodeId ?? "");
				const idB = typeof b === "string" ? "" : String(b.nodeId ?? "");
				return idA.localeCompare(idB, void 0, { numeric: true });
			}),
			isResolving
		}));
	});
	const swapNodeGroups = computed(() => groupSwapNodes(missingNodesStore.visibleMissingNodesError?.nodeTypes ?? []));
	const deprecatedNodeGroups = computed(() => {
		const query = toValue$1(searchQuery).trim().toLowerCase();
		return groupSwapNodes(deprecatedNodesStore.nodeTypes).filter((group) => [group.type, group.newNodeId].some((name) => name?.toLowerCase().includes(query)));
	});
	/**
	* Builds ErrorGroups from missingNodesError. Returns [] when none present.
	* `includeGroup` narrows which swap/pack groups are counted (used to scope
	* emphasis to the canvas selection); groups reduced to zero are omitted.
	*/
	function buildMissingNodeGroups(blockedLastRun, includeGroup = () => true) {
		const error = missingNodesStore.visibleMissingNodesError;
		if (!error) return [];
		const groups = [];
		const swapCount = swapNodeGroups.value.filter((group) => includeGroup(group.nodeTypes)).length;
		const packCount = missingPackGroups.value.filter((group) => includeGroup(group.nodeTypes)).length;
		if (swapCount > 0) groups.push({
			type: "swap_nodes",
			severity: "missing",
			groupKey: "swap_nodes",
			count: swapCount,
			priority: 0,
			blockedLastRun,
			...resolveMissingErrorMessage({
				kind: "swap_nodes",
				nodeTypes: error.nodeTypes,
				count: swapCount,
				isCloud: false
			})
		});
		if (packCount > 0) groups.push({
			type: "missing_node",
			severity: "missing",
			groupKey: "missing_node",
			count: packCount,
			priority: 1,
			blockedLastRun,
			...resolveMissingErrorMessage({
				kind: "missing_node",
				nodeTypes: error.nodeTypes,
				count: packCount,
				isCloud: false,
				deploymentLabel: void 0,
				buildLabel: void 0
			})
		});
		return groups.sort((a, b) => a.priority - b.priority);
	}
	const missingModelGroups = computed(() => {
		return groupMissingModelCandidates(missingModelStore.visibleMissingModelCandidates, false);
	});
	function buildMissingModelGroups(blockedLastRun) {
		if (!missingModelGroups.value.length) return [];
		const count = countMissingModels(missingModelGroups.value);
		return [{
			type: "missing_model",
			severity: "missing",
			groupKey: "missing_model",
			count,
			priority: 2,
			blockedLastRun,
			...resolveMissingErrorMessage({
				kind: "missing_model",
				groups: missingModelGroups.value,
				count,
				isCloud: false,
				deploymentLabel: void 0,
				buildLabel: void 0
			})
		}];
	}
	const missingMediaGroups = computed(() => {
		const candidates = missingMediaStore.visibleMissingMediaCandidates;
		if (!candidates?.length) return [];
		return groupCandidatesByMediaType(candidates);
	});
	function buildMissingMediaGroups(blockedLastRun) {
		if (!missingMediaGroups.value.length) return [];
		const totalRows = countMissingMediaReferences(missingMediaGroups.value);
		return [{
			type: "missing_media",
			severity: "missing",
			groupKey: "missing_media",
			count: totalRows,
			priority: 3,
			blockedLastRun,
			...resolveMissingErrorMessage({
				kind: "missing_media",
				groups: missingMediaGroups.value,
				count: totalRows,
				isCloud: false
			})
		}];
	}
	function isAssetErrorInSelection(executionNodeId) {
		const nodeIds = selectedNodeInfo.value.nodeIds;
		if (!nodeIds) return true;
		const cachedNode = missingNodeCache.value.get(executionNodeId);
		if (cachedNode && nodeIds.has(String(cachedNode.id))) return true;
		const rootGraph = useApp().rootGraphOrUndefined;
		const graphNode = rootGraph ? getNodeByExecutionId(rootGraph, executionNodeId) : null;
		if (graphNode && nodeIds.has(String(graphNode.id))) return true;
		for (const containerExecId of selectedNodeInfo.value.containerExecutionIds) if (executionNodeId.startsWith(`${containerExecId}:`)) return true;
		return false;
	}
	function isAssetCandidateInSelection(nodeId) {
		const executionNodeId = tryNormalizeNodeExecutionId(nodeId);
		return executionNodeId ? isAssetErrorInSelection(executionNodeId) : false;
	}
	const missingModelCandidatesForSelection = computed(() => {
		if (!hasSelection.value) return [];
		const candidates = missingModelStore.visibleMissingModelCandidates;
		if (!candidates?.length) return [];
		return candidates.filter((c) => c.nodeId != null && isAssetCandidateInSelection(c.nodeId) || c.sourceExecutionId != null && isAssetCandidateInSelection(c.sourceExecutionId) || c.promotedSources?.some((source) => isAssetCandidateInSelection(source.executionId)));
	});
	/** Model groups narrowed to the selection, for emphasis derivation only. */
	const missingModelGroupsForSelection = computed(() => groupMissingModelCandidates(missingModelCandidatesForSelection.value, false));
	/** Media groups narrowed to the selection, for emphasis derivation only. */
	const missingMediaGroupsForSelection = computed(() => {
		if (!hasSelection.value) return [];
		const candidates = missingMediaStore.visibleMissingMediaCandidates;
		if (!candidates?.length) return [];
		const matched = candidates.filter((c) => isAssetCandidateInSelection(c.nodeId));
		if (!matched.length) return [];
		return groupCandidatesByMediaType(matched);
	});
	function buildMissingModelGroupsForSelection(blockedLastRun) {
		if (!missingModelGroupsForSelection.value.length) return [];
		const count = countMissingModels(missingModelGroupsForSelection.value);
		return [{
			type: "missing_model",
			severity: "missing",
			groupKey: "missing_model",
			count,
			priority: 2,
			blockedLastRun,
			...resolveMissingErrorMessage({
				kind: "missing_model",
				groups: missingModelGroupsForSelection.value,
				count,
				isCloud: false,
				deploymentLabel: void 0,
				buildLabel: void 0
			})
		}];
	}
	function buildMissingMediaGroupsForSelection(blockedLastRun) {
		if (!missingMediaGroupsForSelection.value.length) return [];
		const totalRows = countMissingMediaReferences(missingMediaGroupsForSelection.value);
		return [{
			type: "missing_media",
			severity: "missing",
			groupKey: "missing_media",
			count: totalRows,
			priority: 3,
			blockedLastRun,
			...resolveMissingErrorMessage({
				kind: "missing_media",
				groups: missingMediaGroupsForSelection.value,
				count: totalRows,
				isCloud: false
			})
		}];
	}
	const allErrorGroups = computed(() => {
		const groupsMap = /* @__PURE__ */ new Map();
		const promptErrorAbsorbed = processPromptError(groupsMap);
		const blockedMissingGroups = processNodeErrors(groupsMap);
		processExecutionError(groupsMap);
		return [
			...toSortedGroups(groupsMap),
			...buildMissingNodeGroups(promptErrorAbsorbed),
			...buildMissingModelGroups(blockedMissingGroups.has("missing_model")),
			...buildMissingMediaGroups(blockedMissingGroups.has("missing_media"))
		];
	});
	/**
	* The subset of error groups whose errors belong to the current canvas
	* selection. Empty when nothing is selected. Display always shows all
	* groups; this subset only drives selection emphasis (auto-expand, card
	* highlight, context strip).
	*/
	const selectionScopedGroups = computed(() => {
		if (!hasSelection.value) return [];
		const groupsMap = /* @__PURE__ */ new Map();
		processPromptError(groupsMap, true);
		processNodeErrors(groupsMap, true);
		processExecutionError(groupsMap, true);
		return [
			...toSortedGroups(groupsMap),
			...buildMissingNodeGroups(false, (nodeTypes) => someNodeTypeInSelection(nodeTypes, selectionMatchedAssetNodeIds.value)),
			...buildMissingModelGroupsForSelection(false),
			...buildMissingMediaGroupsForSelection(false)
		];
	});
	/**
	* Execution node ids referenced by any missing-asset candidate (models,
	* media, missing node types).
	*/
	const assetNodeIdsWithError = computed(() => {
		return [...[...missingModelStore.visibleMissingModelCandidates ?? [], ...missingMediaStore.visibleMissingMediaCandidates ?? []].map((candidate) => candidate.nodeId).filter((nodeId) => nodeId != null).map(String), ...nodeIdsOf(missingNodesStore.visibleMissingNodesError?.nodeTypes ?? [])];
	});
	/**
	* Asset node ids that belong to the current selection. Drives row-level
	* highlighting inside the missing-* cards.
	*/
	const selectionMatchedAssetNodeIds = computed(() => {
		if (!hasSelection.value) return /* @__PURE__ */ new Set();
		const matched = new Set([...assetNodeIdsWithError.value, ...nodeIdsOf(deprecatedNodesStore.nodeTypes)].filter(isAssetCandidateInSelection));
		for (const candidate of missingModelCandidatesForSelection.value) if (candidate.nodeId != null) matched.add(String(candidate.nodeId));
		return matched;
	});
	const selectionMatchedGroupKeys = computed(() => {
		if (!hasSelection.value) return /* @__PURE__ */ new Set();
		return new Set(selectionScopedGroups.value.map((group) => group.groupKey));
	});
	const selectionMatchedCardIds = computed(() => {
		if (!hasSelection.value) return /* @__PURE__ */ new Set();
		return new Set(selectionScopedGroups.value.flatMap((group) => group.type === "execution" ? group.cards : []).map((card) => card.id));
	});
	const selectionErrorCount = computed(() => {
		if (!hasSelection.value) return 0;
		return selectionScopedGroups.value.reduce((sum, group) => sum + group.count, 0);
	});
	/** Distinct nodes affected by any error (workflow-level summary). */
	const errorNodeCount = computed(() => {
		const executionNodeIds = allErrorGroups.value.flatMap((group) => group.type === "execution" ? group.cards : []).map((card) => card.nodeId ?? card.rawNodeId).filter((nodeId) => nodeId != null);
		return (/* @__PURE__ */ new Set([...executionNodeIds, ...assetNodeIdsWithError.value])).size;
	});
	return {
		allErrorGroups,
		filteredGroups: computed(() => {
			const query = toValue$1(searchQuery).trim();
			return searchErrorGroups(allErrorGroups.value, query);
		}),
		collapseState,
		errorNodeCache,
		missingNodeCache,
		missingPackGroups,
		missingModelGroups,
		missingMediaGroups,
		swapNodeGroups,
		deprecatedNodeGroups,
		hasSelection,
		selectedNodeCount,
		selectedNodeTitle,
		selectionMatchedGroupKeys,
		selectionMatchedCardIds,
		selectionMatchedAssetNodeIds,
		selectionErrorCount,
		errorNodeCount
	};
}
// src/platform/workflowErrors/panel/buildAgentErrorContext.ts
function problemMessage(error) {
	const base = error.message || error.displayMessage || error.displayTitle || "";
	if (error.displayItemLabel && !base.includes(error.displayItemLabel)) return `${base} [input: ${error.displayItemLabel}]`.trim();
	return base.trim();
}
function executionProblems(cards) {
	return cards.flatMap((card) => {
		const nodeId = card.nodeId ?? card.graphNodeId ?? card.rawNodeId;
		return card.errors.map((error) => ({
			category: error.isRuntimeError ? "execution_failure" : "validation",
			catalogId: error.catalogId,
			jobId: error.jobId,
			message: problemMessage(error),
			details: error.details ?? error.displayDetails,
			nodeId,
			nodeType: nodeId == null ? void 0 : card.title,
			nodeTitle: card.nodeTitle
		}));
	});
}
function usedBy(references) {
	if (references.length === 1) return ` (widget ${references[0].widgetName})`;
	return ` (used by ${references.map((reference) => `node #${reference.nodeId} widget ${reference.widgetName}`).join(", ")})`;
}
function resourceProblem(category, message, references, nodeType) {
	if (references.length === 0) return {
		category,
		message,
		nodeType
	};
	const problem = {
		category,
		message: `${message}${usedBy(references)}`
	};
	if (references.length !== 1) return problem;
	return {
		...problem,
		nodeId: String(references[0].nodeId),
		nodeType
	};
}
function missingModelProblem(model, directory) {
	const suffix = directory ? ` in ${directory}` : "";
	const [only] = model.referencingNodes;
	const nodeType = model.referencingNodes.length === 1 && String(only.nodeId) === String(model.representative.nodeId) ? model.representative.nodeType : void 0;
	return resourceProblem("missing_model", `Missing model "${model.name}"${suffix}`, model.referencingNodes, nodeType);
}
function missingModelProblems(groups) {
	return groups.flatMap((group) => group.models.map((model) => missingModelProblem(model, group.directory)));
}
function missingMediaProblems(groups) {
	return groups.flatMap((group) => group.items.map((item) => resourceProblem("missing_media", `Missing ${group.mediaType} input "${item.name}"`, item.referencingNodes, item.referencingNodes[0]?.nodeType ?? item.representative.nodeType)));
}
function missingNodeTypeProblems(groups, suffix) {
	return groups.flatMap((group) => group.nodeTypes.map((nodeType) => {
		const type = typeof nodeType === "string" ? nodeType : nodeType.type;
		const nodeId = typeof nodeType === "string" || nodeType.nodeId == null ? void 0 : String(nodeType.nodeId);
		return {
			category: "missing_node",
			message: `Missing node type "${type}"${suffix}`,
			nodeId,
			nodeType: type
		};
	}));
}
function withGroupCatalogId(problems, catalogId) {
	if (!catalogId) return problems;
	return problems.map((problem) => ({
		catalogId,
		...problem
	}));
}
function problemsForGroup(group, context) {
	if (group.type === "execution") return executionProblems(group.cards);
	return withGroupCatalogId(missingProblemsForGroup(group, context), group.catalogId);
}
function missingProblemsForGroup(group, context) {
	switch (group.type) {
		case "missing_model": return missingModelProblems(context.missingModelGroups);
		case "missing_media": return missingMediaProblems(context.missingMediaGroups);
		case "missing_node": return missingNodeTypeProblems(context.missingPackGroups, " is not installed");
		case "swap_nodes": return missingNodeTypeProblems(context.swapNodeGroups, " (a replacement is available)");
	}
}
function severityFor(group) {
	return group.severity === "error" ? "error" : "warning";
}
function buildGroupErrorContext(group, context, options = {}) {
	const problems = problemsForGroup(group, context);
	return {
		scope: "card",
		count: problems.length,
		problems,
		label: group.displayTitle,
		severity: severityFor(group),
		workflowName: options.workflowName
	};
}
function buildAllErrorContext(groups, context, options) {
	const problems = groups.flatMap((group) => problemsForGroup(group, context));
	const severity = groups.some((group) => group.severity === "error") ? "error" : "warning";
	return {
		scope: options.scope ?? "all",
		count: problems.length,
		problems,
		label: options.label,
		severity,
		workflowName: options.workflowName
	};
}
/**
* Context for one missing pack, for the row that offers it when no install,
* search or manager action can be.
*/
function buildMissingPackErrorContext(pack, label, options = {}) {
	const problems = missingNodeTypeProblems([pack], " is not installed");
	return {
		scope: "card",
		count: problems.length,
		problems,
		label,
		severity: "warning",
		workflowName: options.workflowName,
		packId: pack.packId,
		reason: pack.packId === null ? "not_in_registry" : "manager_unavailable"
	};
}
function buildMissingModelErrorContext(model, directory, options = {}) {
	return {
		scope: "card",
		count: 1,
		problems: [missingModelProblem(model, directory)],
		label: model.name,
		severity: "warning",
		workflowName: options.workflowName
	};
}
// src/platform/workflowErrors/overlay/useErrorOverlayState.ts
function resolveSingleOverlayCopy(group) {
	if (group.type === "execution") {
		const [card] = group.cards;
		const [error] = card.errors;
		const message = error.toastMessage ?? error.displayMessage ?? error.message;
		if (!message) return void 0;
		return {
			title: error.toastTitle ?? error.displayTitle ?? group.displayTitle,
			message
		};
	}
	const message = group.toastMessage ?? group.displayMessage ?? group.displayTitle;
	if (!message) return void 0;
	return {
		title: group.toastTitle ?? group.displayTitle,
		message
	};
}
function resolveGroupOverlayCopy(group) {
	const message = group.displayMessage ?? group.toastMessage ?? group.displayTitle;
	if (!message) return void 0;
	return {
		title: group.displayTitle,
		message
	};
}
function countMissingNodeReferences(groups) {
	return groups.reduce((count, group) => count + group.nodeTypes.length, 0);
}
function countSwapNodeReferences(groups) {
	return groups.reduce((count, group) => count + group.nodeTypes.length, 0);
}
function getMissingModelRows(groups) {
	return groups.flatMap((group) => group.models);
}
function getMissingMediaRows(groups) {
	return groups.flatMap((group) => group.items);
}
function hasSingleRowWithAtMostOneReference(rows) {
	const row = rows[0];
	return rows.length === 1 && row.referencingNodes.length <= 1;
}
function isSingleLeafGroup(group, context) {
	if (group.type === "execution") return group.cards.length === 1 && group.cards[0]?.errors.length === 1;
	if (group.type === "missing_node") return context.missingPackGroups.length === 1 && countMissingNodeReferences(context.missingPackGroups) === 1;
	if (group.type === "swap_nodes") return context.swapNodeGroups.length === 1 && countSwapNodeReferences(context.swapNodeGroups) === 1;
	if (group.type === "missing_model") return hasSingleRowWithAtMostOneReference(getMissingModelRows(context.missingModelGroups));
	return hasSingleRowWithAtMostOneReference(getMissingMediaRows(context.missingMediaGroups));
}
function shouldUseAggregateCopyForSingleGroup(group, context) {
	if (group.type === "missing_node") return context.missingPackGroups.length > 1;
	if (group.type === "swap_nodes") return context.swapNodeGroups.length > 1;
	if (group.type === "missing_model") return getMissingModelRows(context.missingModelGroups).length > 1;
	if (group.type === "missing_media") return getMissingMediaRows(context.missingMediaGroups).length > 1;
	return false;
}
function useErrorOverlayState() {
	const { t } = useI18n();
	const executionErrorStore = useExecutionErrorStore();
	const { isErrorOverlayOpen } = storeToRefs(executionErrorStore);
	const { allErrorGroups, missingPackGroups, missingModelGroups, missingMediaGroups, swapNodeGroups } = useErrorGroups("");
	const hasError = computed(() => allErrorGroups.value.some((group) => group.severity === "error"));
	const downloadableMissingModelGroups = computed(() => allErrorGroups.value.every((group) => group.type === "missing_model") ? missingModelGroups.value : []);
	const totalErrorCount = computed(() => allErrorGroups.value.reduce((sum, group) => sum + group.count, 0));
	const multipleIssueCountLabel = computed(() => t("errorOverlay.multipleIssueCount", { count: totalErrorCount.value }, totalErrorCount.value));
	const aggregateOverlayCopy = computed(() => ({
		title: multipleIssueCountLabel.value,
		message: t("errorOverlay.multipleIssuesMessage"),
		aggregate: true
	}));
	const overlayCopy = computed(() => {
		const groups = allErrorGroups.value;
		if (groups.length === 0) return void 0;
		if (groups.length > 1) return aggregateOverlayCopy.value;
		const [group] = groups;
		const context = {
			missingPackGroups: missingPackGroups.value,
			missingModelGroups: missingModelGroups.value,
			missingMediaGroups: missingMediaGroups.value,
			swapNodeGroups: swapNodeGroups.value
		};
		if (shouldUseAggregateCopyForSingleGroup(group, context)) return aggregateOverlayCopy.value;
		if (isSingleLeafGroup(group, context)) return resolveSingleOverlayCopy(group) ?? resolveGroupOverlayCopy(group);
		return resolveGroupOverlayCopy(group);
	});
	const overlayMessage = computed(() => overlayCopy.value?.message ?? "");
	const overlayTitle = computed(() => overlayCopy.value?.title ?? "");
	const overlayGroupKeys = computed(() => allErrorGroups.value.map((group) => group.groupKey));
	const askAgentContext = computed(() => {
		const groups = allErrorGroups.value;
		if (groups.length === 0) return void 0;
		const context = {
			missingPackGroups: missingPackGroups.value,
			swapNodeGroups: swapNodeGroups.value,
			missingModelGroups: missingModelGroups.value,
			missingMediaGroups: missingMediaGroups.value
		};
		const base = groups.length === 1 ? buildGroupErrorContext(groups[0], context) : buildAllErrorContext(groups, context, { label: t("agent.errorContext.allLabel") });
		return overlayTitle.value && !overlayCopy.value?.aggregate ? {
			...base,
			label: overlayTitle.value
		} : base;
	});
	return {
		hasError,
		downloadableMissingModelGroups,
		isVisible: computed(() => isErrorOverlayOpen.value && isIssuesTabEnabled() && totalErrorCount.value > 0 && overlayMessage.value.trim().length > 0),
		overlayMessage,
		overlayTitle,
		overlayGroupKeys,
		totalErrorCount,
		askAgentContext
	};
}
// packages/design-system/src/components/hover-card/HoverCard.vue
var HoverCard_default = /* @__PURE__ */ defineComponent({
	__name: "HoverCard",
	props: {
		defaultOpen: { type: Boolean },
		open: { type: Boolean },
		openDelay: {},
		closeDelay: {},
		enableTouch: { type: Boolean }
	},
	emits: ["update:open"],
	setup(__props, { emit: __emit }) {
		const forwarded = useForwardPropsEmits(__props, __emit);
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(HoverCardRoot_default), normalizeProps(guardReactiveProps(unref(forwarded))), {
				default: withCtx(() => [renderSlot(_ctx.$slots, "default")]),
				_: 3
			}, 16);
		};
	}
});
// packages/design-system/src/components/hover-card/HoverCardContent.vue
var HoverCardContent_default = /* @__PURE__ */ defineComponent({
	__name: "HoverCardContent",
	props: {
		forceMount: { type: Boolean },
		memoDependencies: {},
		side: { default: "bottom" },
		sideOffset: { default: 8 },
		sideFlip: { type: Boolean },
		align: {},
		alignOffset: {},
		alignFlip: { type: Boolean },
		avoidCollisions: { type: Boolean },
		collisionBoundary: {},
		collisionPadding: {},
		arrowPadding: {},
		hideShiftedArrow: { type: Boolean },
		sticky: {},
		hideWhenDetached: { type: Boolean },
		positionStrategy: {},
		updatePositionStrategy: {},
		disableUpdateOnLayoutShift: { type: Boolean },
		prioritizePosition: { type: Boolean },
		reference: {},
		dir: {},
		asChild: { type: Boolean },
		as: {},
		class: { type: [
			Boolean,
			null,
			String,
			Object,
			Array
		] }
	},
	emits: [
		"escapeKeyDown",
		"pointerDownOutside",
		"focusOutside",
		"interactOutside"
	],
	setup(__props, { emit: __emit }) {
		const rest = createPropsRestProxy(__props, [
			"class",
			"side",
			"sideOffset"
		]);
		const emits = __emit;
		const forwarded = useForwardPropsEmits(computed(() => rest), emits);
		const { open } = injectHoverCardRootContext();
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(HoverCardPortal_default), { key: Number(rest.forceMount || unref(open)) }, {
				default: withCtx(() => [createVNode(unref(HoverCardContent_default$1), mergeProps(unref(forwarded), {
					side: __props.side,
					"side-offset": __props.sideOffset,
					class: unref(cn)("z-overlay rounded-lg border border-border/50 bg-secondary p-2.5 shadow-md outline-none", __props.class)
				}), {
					default: withCtx(() => [renderSlot(_ctx.$slots, "default")]),
					_: 3
				}, 16, [
					"side",
					"side-offset",
					"class"
				])]),
				_: 3
			});
		};
	}
});
// packages/design-system/src/components/hover-card/HoverCardTrigger.vue
var HoverCardTrigger_default = /* @__PURE__ */ defineComponent({
	__name: "HoverCardTrigger",
	props: {
		reference: {},
		asChild: { type: Boolean },
		as: {}
	},
	setup(__props) {
		const forwarded = useForwardProps(__props);
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(HoverCardTrigger_default$1), normalizeProps(guardReactiveProps(unref(forwarded))), {
				default: withCtx(() => [renderSlot(_ctx.$slots, "default")]),
				_: 3
			}, 16);
		};
	}
});
// src/platform/assets/utils/mediaIconUtil.ts
function iconForMediaType(mediaType) {
	switch (mediaType) {
		case "video": return "icon-[lucide--video]";
		case "audio": return "icon-[lucide--music]";
		case "3D": return "icon-[lucide--box]";
		case "text": return "icon-[lucide--text]";
		case "other": return "icon-[lucide--check-check]";
		default: return "icon-[lucide--image]";
	}
}
// packages/shared-frontend-utils/src/geometry.ts
function boundsToEdges({ x, y, width, height }) {
	return {
		left: x,
		top: y,
		right: x + width,
		bottom: y + height
	};
}
/** Clamps each edge independently, preserving zero-area results. */
function clipRectToBounds(rect, bounds) {
	return {
		left: clamp(rect.left, bounds.left, bounds.right),
		top: clamp(rect.top, bounds.top, bounds.bottom),
		right: clamp(rect.right, bounds.left, bounds.right),
		bottom: clamp(rect.bottom, bounds.top, bounds.bottom)
	};
}
function rectArea({ left, right, top, bottom }) {
	return (right - left) * (bottom - top);
}
/** Returns only intersections with positive width and height. */
function intersectRects(a, b) {
	const rect = clipRectToBounds(a, b);
	if (rect.left < rect.right && rect.top < rect.bottom) return rect;
}
/** Returns disjoint pieces of the rectangle outside the cover. */
function subtractRect(rect, cover) {
	const overlap = intersectRects(rect, cover);
	if (!overlap) return [rect];
	const { left, right, top, bottom } = overlap;
	const remaining = [];
	if (rect.top < top) remaining.push({
		...rect,
		bottom: top
	});
	if (rect.bottom > bottom) remaining.push({
		...rect,
		top: bottom
	});
	if (rect.left < left) remaining.push({
		left: rect.left,
		right: left,
		top,
		bottom
	});
	if (rect.right > right) remaining.push({
		left: right,
		right: rect.right,
		top,
		bottom
	});
	return remaining;
}
// src/composables/canvas/useFocusNode.ts
async function waitForAnimationFrame() {
	await new Promise((resolve) => {
		const timeoutId = window.setTimeout(resolve, 100);
		requestAnimationFrame(() => {
			window.clearTimeout(timeoutId);
			resolve();
		});
	});
}
async function waitForCanvasNavigation() {
	await nextTick();
	await waitForAnimationFrame();
	await waitForAnimationFrame();
}
function useFocusNode() {
	const canvasStore = useCanvasStore();
	const navigationStore = useSubgraphNavigationStore();
	async function focusNodeInstance(node) {
		const canvas = canvasStore.canvas;
		if (!canvas || !node.graph) return;
		const graphChanged = canvas.graph !== node.graph;
		if (!await navigationStore.navigateToGraph(node.graph)) return;
		if (graphChanged) await waitForCanvasNavigation();
		const activeCanvas = canvasStore.canvas;
		if (!activeCanvas || activeCanvas.graph !== node.graph || !node.graph.nodes.includes(node)) return;
		activeCanvas.animateToBounds(node.boundingRect, { viewport: visibleCanvasViewport(activeCanvas) });
	}
	async function focusNode(nodeId, executionIdMap) {
		if (!canvasStore.canvas) return;
		const graphNode = executionIdMap ? executionIdMap.get(nodeId) : getNodeByExecutionId(useApp().rootGraph, nodeId);
		if (!graphNode?.graph) return;
		await focusNodeInstance(graphNode);
	}
	return {
		focusNode,
		focusNodeInstance
	};
}
// packages/design-system/src/components/common/CanvasBanner.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex min-w-0 items-center gap-2" };
var _hoisted_2 = { class: "flex min-w-0 flex-col text-sm wrap-break-word" };
var _hoisted_3 = { class: "font-medium text-foreground" };
var _hoisted_4 = {
	key: 0,
	class: "text-muted-foreground"
};
// packages/design-system/src/components/common/CanvasBanner.vue
var CanvasBanner_default = /* @__PURE__ */ defineComponent({
	__name: "CanvasBanner",
	props: { accent: {} },
	setup(__props) {
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", { class: normalizeClass(unref(cn)("pointer-events-auto relative flex items-center gap-12 rounded-lg border border-l-4 bg-background p-4 shadow-md", __props.accent)) }, [createBaseVNode("div", _hoisted_1, [renderSlot(_ctx.$slots, "icon"), createBaseVNode("div", _hoisted_2, [createBaseVNode("span", _hoisted_3, [renderSlot(_ctx.$slots, "title")]), _ctx.$slots.description ? (openBlock(), createElementBlock("span", _hoisted_4, [renderSlot(_ctx.$slots, "description")])) : createCommentVNode("", true)])]), renderSlot(_ctx.$slots, "actions")], 2);
		};
	}
});
// src/platform/customNodes/serverBootId.ts
var SERVER_BOOT_ID_FEATURE = "server_boot_id";
function bootIdOf(flags) {
	if (!flags || typeof flags !== "object") return void 0;
	const id = Reflect.get(flags, SERVER_BOOT_ID_FEATURE);
	return typeof id === "string" && id.length > 0 ? id : void 0;
}
/**
* True when the connected local server reports a `server_boot_id` feature
* flag. Always false on cloud.
*/
function serverReportsBootId() {
	return bootIdOf(api.serverFeatureFlags.value) !== void 0;
}
// src/workbench/extensions/agent/composables/useBillingIdentity.ts
function useBillingIdentity() {
	const { resolvedUserInfo } = useCurrentUser();
	const teamWorkspaceStore = useTeamWorkspaceStore();
	return computed(() => `${resolvedUserInfo.value?.id ?? "anonymous"}:${teamWorkspaceStore.workspaceId ?? "none"}`);
}
// src/systems/nodeEmphasisSystem.ts
var referenceSources = shallowReactive(/* @__PURE__ */ new Set());
var referencedNodeIds = computed(() => {
	const ids = /* @__PURE__ */ new Set();
	for (const source of referenceSources) {
		const id = source();
		if (id !== void 0) ids.add(id);
	}
	return ids;
});
/**
* Emphasizes the node `source` names, without selecting it, for as long as
* the calling scope lives. The caller stays the owner of the reference.
*/
function useNodeEmphasisSource(source) {
	referenceSources.add(source);
	onScopeDispose(() => referenceSources.delete(source));
}
/**
* Whether a node of the graph `scope` is drawn emphasized: selected there,
* or named by an emphasis source.
*/
function isNodeEmphasized(scope, nodeId) {
	return isSelectedIn(scope, toSelectableKey("node", nodeId)) || referencedNodeIds.value.has(nodeId);
}
function isCanvasNodeEmphasized(node) {
	return node.graph ? isNodeEmphasized(graphScopeOf(node.graph), node.id) : node.selected;
}
/**
* Installs {@link isNodeEmphasized} as the legacy canvas's emphasis query
* and redraws that canvas when the referenced nodes change.
*/
function useNodeEmphasis() {
	const canvasStore = useCanvasStore();
	onScopeDispose(registerNodeEmphasisQuery(isCanvasNodeEmphasized));
	watch(referencedNodeIds, () => canvasStore.canvas?.setDirty(true, false));
}
// src/platform/canvas/minimapDecorationRegistry.ts
var layers = /* @__PURE__ */ new Map();
var revision = shallowRef(0);
function targetKey(target) {
	return `${target.rootGraphId}:${target.owningGraphId}:${target.nodeId}`;
}
function copyDecoration(row, enteredAt) {
	return {
		target: { ...row.target },
		enter: row.enter,
		enteredAt
	};
}
function invalidate() {
	revision.value += 1;
}
/**
* Registers transient, graph-scoped minimap decorations. Producers own which
* nodes are decorated and when the layer is disposed; the minimap exclusively
* owns projection, palette, paint order, and animation scheduling.
*/
function registerMinimapDecorationLayer(id) {
	const stale = layers.get(id);
	if (stale) {
		reportError(/* @__PURE__ */ new Error(`Minimap decoration layer exists: ${id}`), {
			surface: "graph",
			errorType: "minimap_decoration_layer_duplicate"
		});
		stale.disposed = true;
	}
	const layer = {
		rows: /* @__PURE__ */ new Map(),
		disposed: false
	};
	layers.set(id, layer);
	if (stale) invalidate();
	return {
		replace(rows) {
			if (layer.disposed) return;
			const next = /* @__PURE__ */ new Map();
			const now = performance.now();
			for (const [index, row] of rows.entries()) {
				const key = targetKey(row.target);
				const previous = layer.rows.get(key);
				const enteredAt = row.enter === "pop" ? previous?.enteredAt ?? now + Math.min(index, 8) * 50 : void 0;
				next.set(key, copyDecoration(row, enteredAt));
			}
			layer.rows.clear();
			for (const [key, row] of next) layer.rows.set(key, row);
			invalidate();
		},
		dispose() {
			if (layer.disposed) return;
			layer.disposed = true;
			layers.delete(id);
			invalidate();
		}
	};
}
var minimapDecorationRevision = readonly(revision);
function getMinimapDecorations(scope) {
	return [...layers.entries()].sort(([left], [right]) => left.localeCompare(right)).flatMap(([, layer]) => [...layer.rows.values()]).filter(({ target }) => target.rootGraphId === scope.rootGraphId && target.owningGraphId === scope.owningGraphId).map((row) => copyDecoration(row, row.enteredAt));
}
// node_modules/.pnpm/@floating-ui+vue@1.1.11_vue@3.5.44_typescript@6.0.3_/node_modules/@floating-ui/vue/dist/floating-ui.vue.mjs
function isComponentPublicInstance(target) {
	return target != null && typeof target === "object" && "$el" in target;
}
function unwrapElement(target) {
	if (isComponentPublicInstance(target)) {
		const element = target.$el;
		return isNode(element) && getNodeName(element) === "#comment" ? null : element;
	}
	return target;
}
function toValue(source) {
	return typeof source === "function" ? source() : unref(source);
}
/**
* Positions an inner element of the floating element such that it is centered to the reference element.
* @param options The arrow options.
* @see https://floating-ui.com/docs/arrow
*/
function arrow(options) {
	return {
		name: "arrow",
		options,
		fn(args) {
			const element = unwrapElement(toValue(options.element));
			if (element == null) return {};
			return arrow$2({
				element,
				padding: options.padding
			}).fn(args);
		}
	};
}
function getDPR(element) {
	if (typeof window === "undefined") return 1;
	return (element.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function roundByDPR(element, value) {
	const dpr = getDPR(element);
	return Math.round(value * dpr) / dpr;
}
/**
* Computes the `x` and `y` coordinates that will place the floating element next to a reference element when it is given a certain CSS positioning strategy.
* @param reference The reference template ref.
* @param floating The floating template ref.
* @param options The floating options.
* @see https://floating-ui.com/docs/vue
*/
function useFloating(reference, floating, options) {
	if (options === void 0) options = {};
	const whileElementsMountedOption = options.whileElementsMounted;
	const openOption = computed(() => {
		var _toValue;
		return (_toValue = toValue(options.open)) != null ? _toValue : true;
	});
	const middlewareOption = computed(() => toValue(options.middleware));
	const placementOption = computed(() => {
		var _toValue2;
		return (_toValue2 = toValue(options.placement)) != null ? _toValue2 : "bottom";
	});
	const strategyOption = computed(() => {
		var _toValue3;
		return (_toValue3 = toValue(options.strategy)) != null ? _toValue3 : "absolute";
	});
	const transformOption = computed(() => {
		var _toValue4;
		return (_toValue4 = toValue(options.transform)) != null ? _toValue4 : true;
	});
	const referenceElement = computed(() => unwrapElement(reference.value));
	const floatingElement = computed(() => unwrapElement(floating.value));
	const x = ref(0);
	const y = ref(0);
	const strategy = ref(strategyOption.value);
	const placement = ref(placementOption.value);
	const middlewareData = shallowRef({});
	const isPositioned = ref(false);
	const floatingStyles = computed(() => {
		const initialStyles = {
			position: strategy.value,
			left: "0",
			top: "0"
		};
		if (!floatingElement.value) return initialStyles;
		const xVal = roundByDPR(floatingElement.value, x.value);
		const yVal = roundByDPR(floatingElement.value, y.value);
		if (transformOption.value) return {
			...initialStyles,
			transform: "translate(" + xVal + "px, " + yVal + "px)",
			...getDPR(floatingElement.value) >= 1.5 && { willChange: "transform" }
		};
		return {
			position: strategy.value,
			left: xVal + "px",
			top: yVal + "px"
		};
	});
	let whileElementsMountedCleanup;
	function update() {
		if (referenceElement.value == null || floatingElement.value == null) return;
		const open = openOption.value;
		computePosition(referenceElement.value, floatingElement.value, {
			middleware: middlewareOption.value,
			placement: placementOption.value,
			strategy: strategyOption.value
		}).then((position) => {
			x.value = position.x;
			y.value = position.y;
			strategy.value = position.strategy;
			placement.value = position.placement;
			middlewareData.value = position.middlewareData;
			/**
			* The floating element's position may be recomputed while it's closed
			* but still mounted (such as when transitioning out). To ensure
			* `isPositioned` will be `false` initially on the next open, avoid
			* setting it to `true` when `open === false` (must be specified).
			*/
			isPositioned.value = open !== false;
		});
	}
	function cleanup() {
		if (typeof whileElementsMountedCleanup === "function") {
			whileElementsMountedCleanup();
			whileElementsMountedCleanup = void 0;
		}
	}
	function attach() {
		cleanup();
		if (whileElementsMountedOption === void 0) {
			update();
			return;
		}
		if (referenceElement.value != null && floatingElement.value != null) {
			whileElementsMountedCleanup = whileElementsMountedOption(referenceElement.value, floatingElement.value, update);
			return;
		}
	}
	function reset() {
		if (!openOption.value) isPositioned.value = false;
	}
	watch([
		middlewareOption,
		placementOption,
		strategyOption,
		openOption
	], update, { flush: "sync" });
	watch([referenceElement, floatingElement], attach, { flush: "sync" });
	watch(openOption, reset, { flush: "sync" });
	if (getCurrentScope()) onScopeDispose(cleanup);
	return {
		x: shallowReadonly(x),
		y: shallowReadonly(y),
		strategy: shallowReadonly(strategy),
		placement: shallowReadonly(placement),
		middlewareData: shallowReadonly(middlewareData),
		isPositioned: shallowReadonly(isPositioned),
		floatingStyles,
		update
	};
}
export { selectionEmphasisClass as A, useErrorOverlayState as C, buildMissingPackErrorContext as D, buildMissingModelErrorContext as E, useOverflowObserver as F, Tag_default as I, withTimeout as L, isExecutionItemListGroup as M, createCancelToken as N, useErrorGroups as O, MediaLightbox_default as P, TimeoutError as R, HoverCard_default as S, buildGroupErrorContext as T, rectArea as _, registerMinimapDecorationLayer as a, HoverCardTrigger_default as b, useNodeEmphasisSource as c, serverReportsBootId as d, CanvasBanner_default as f, intersectRects as g, clipRectToBounds as h, minimapDecorationRevision as i, someNodeTypeInSelection as j, useErrorClassification as k, useBillingIdentity as l, boundsToEdges as m, useFloating as n, isNodeEmphasized as o, useFocusNode as p, getMinimapDecorations as r, useNodeEmphasis as s, arrow as t, bootIdOf as u, subtractRect as v, buildAllErrorContext as w, HoverCardContent_default as x, iconForMediaType as y };
