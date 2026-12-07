import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, E as withModifiers, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, Ht as toRef, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, Mt as isRef, O as Fragment, P as computed, R as createElementBlock, St as watch, U as createVNode, Wt as toValue, Xt as normalizeStyle, Zt as toDisplayString, ft as renderList, j as Teleport, tt as nextTick, ut as openBlock, xt as useTemplateRef, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Skeleton_default } from "./Skeleton-k1CFyvn_.js";
import { i as useVideoEditFormats, r as useVideoFilmstrip, t as useVideoSourceResolver } from "./useVideoSourceUrl-CfMp64Sh.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { ur as useEventListener } from "./vendor-reka-ui-CdjMsLQH.js";
import { a as linkedConcatSlots, n as dropIndex, r as moveItem, t as arrangeClips } from "./videoConcatOrder-DOFFd7sk.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as Slider_default } from "./Slider-cjg41W39.js";
import { E as tuple, S as object, T as string, l as array, x as number } from "./vendor-zod-D92eNrQO.js";
import { t as sum } from "./sum-4srlAedP.js";
import { g as resultItemType, n as api } from "./api-DTnuz4nY.js";
import { r as executionIdFromState } from "./graphTraversalUtil-DQ0GPUCP.js";
import { t as useNodeOutputStore } from "./nodeOutputStore-CAuJ228u.js";
import { t as isEqual } from "./isEqual-7EiYd8jm.js";
import { t as useWidgetHostNode } from "./useWidgetHostNode-B-7kBVdm.js";
import { c as widgetName, l as widgetNodeLocatorId, u as widgetOptions } from "./widgetEntity-DqL2Den1.js";
// src/components/videoConcat/VideoConcatClipTile.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$4 = ["data-clip-name", "aria-current"];
var _hoisted_2$3 = ["src"];
var _hoisted_3$2 = {
	key: 2,
	class: "absolute inset-0 flex items-center justify-center"
};
var _hoisted_4$2 = { class: "pointer-events-none absolute top-1 left-1 rounded-sm bg-black/60 px-1 text-xs font-semibold text-white tabular-nums" };
var _hoisted_5$2 = {
	key: 3,
	"data-testid": "video-concat-clip-size-warning",
	class: "pointer-events-none absolute top-1 right-1 flex rounded-sm bg-black/60 p-0.5"
};
var _hoisted_6$1 = {
	key: 4,
	class: "pointer-events-none absolute right-1 bottom-1 rounded-sm bg-black/60 px-1 text-xs text-white tabular-nums"
};
// src/components/videoConcat/VideoConcatClipTile.vue
var VideoConcatClipTile_default = /* @__PURE__ */ defineComponent({
	__name: "VideoConcatClipTile",
	props: {
		name: {},
		url: {},
		position: {},
		active: {
			type: Boolean,
			default: false
		},
		dragging: {
			type: Boolean,
			default: false
		},
		mismatchedSize: {
			type: Boolean,
			default: false
		}
	},
	emits: ["metadata"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const { formatTimecode } = useVideoEditFormats();
		const { thumbnail, duration, width, height, loading } = useVideoFilmstrip(toRef(() => __props.url));
		watch([
			duration,
			width,
			height,
			thumbnail
		], () => {
			if (duration.value <= 0) return;
			emit("metadata", {
				duration: duration.value,
				width: width.value,
				height: height.value,
				thumbnail: thumbnail.value
			});
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				"data-testid": "video-concat-clip",
				"data-clip-name": __props.name,
				"aria-current": __props.active || void 0,
				class: normalizeClass(unref(cn)("relative aspect-video w-24 shrink-0 touch-none overflow-hidden rounded-md border-2 bg-input outline-none select-none focus-visible:ring-2 focus-visible:ring-ring", __props.active ? "border-primary" : __props.mismatchedSize ? "border-warning" : "border-transparent", __props.dragging ? "cursor-grabbing border-dashed border-foreground opacity-40" : "cursor-grab"))
			}, [
				unref(thumbnail) ? (openBlock(), createElementBlock("img", {
					key: 0,
					"data-testid": "video-concat-clip-thumbnail",
					src: unref(thumbnail),
					alt: "",
					draggable: "false",
					class: "pointer-events-none block size-full object-cover"
				}, null, 8, _hoisted_2$3)) : unref(loading) ? (openBlock(), createBlock(unref(Skeleton_default), {
					key: 1,
					class: "pointer-events-none size-full rounded-none"
				})) : (openBlock(), createElementBlock("div", _hoisted_3$2, [..._cache[0] || (_cache[0] = [createBaseVNode("i", { class: "icon-[lucide--video-off] size-5 text-muted-foreground" }, null, -1)])])),
				createBaseVNode("span", _hoisted_4$2, toDisplayString(__props.position), 1),
				__props.mismatchedSize ? (openBlock(), createElementBlock("span", _hoisted_5$2, [..._cache[1] || (_cache[1] = [createBaseVNode("i", { class: "icon-[lucide--triangle-alert] text-warning" }, null, -1)])])) : createCommentVNode("", true),
				unref(duration) ? (openBlock(), createElementBlock("span", _hoisted_6$1, toDisplayString(unref(formatTimecode)(unref(duration))), 1)) : createCommentVNode("", true)
			], 10, _hoisted_1$4);
		};
	}
});
// src/composables/videoConcat/useClipStripReorder.ts
var DRAG_THRESHOLD_PX = 4;
function useClipStripReorder({ stripRef, tileSelector, onReorder, onSelect }) {
	const dragFrom = ref();
	const dragTo = ref();
	const ghost = ref();
	let start = {
		x: 0,
		y: 0
	};
	let grab = {
		x: 0,
		y: 0,
		width: 0,
		height: 0
	};
	let moved = false;
	function tileCenters() {
		const tiles = stripRef.value?.querySelectorAll(tileSelector) ?? [];
		return Array.from(tiles, (tile) => {
			const rect = tile.getBoundingClientRect();
			return rect.left + rect.width / 2;
		});
	}
	function handlePointerDown(event, index) {
		if (event.button !== 0) return;
		const rect = event.currentTarget instanceof Element ? event.currentTarget.getBoundingClientRect() : new DOMRect(event.clientX, event.clientY);
		dragFrom.value = index;
		dragTo.value = index;
		start = {
			x: event.clientX,
			y: event.clientY
		};
		grab = {
			x: event.clientX - rect.left,
			y: event.clientY - rect.top,
			width: rect.width,
			height: rect.height
		};
		moved = false;
	}
	function handlePointerMove(event) {
		if (dragTo.value === void 0) return;
		if (!moved && Math.abs(event.clientX - start.x) < DRAG_THRESHOLD_PX) return;
		moved = true;
		ghost.value = {
			left: event.clientX - grab.x,
			top: event.clientY - grab.y,
			width: grab.width,
			height: grab.height
		};
		dragTo.value = dropIndex(event.clientX, tileCenters(), dragTo.value);
	}
	function endDrag() {
		dragFrom.value = void 0;
		dragTo.value = void 0;
		ghost.value = void 0;
	}
	function finishDrag() {
		const from = dragFrom.value;
		const to = dragTo.value;
		endDrag();
		if (from === void 0 || to === void 0) return;
		if (!moved) onSelect(from);
		else if (from !== to) onReorder(from, to);
	}
	useEventListener(window, "pointermove", handlePointerMove, { capture: true });
	useEventListener(window, "pointerup", finishDrag, { capture: true });
	useEventListener(window, "pointercancel", endDrag, { capture: true });
	return {
		dragFrom,
		dragTo,
		ghost,
		handlePointerDown
	};
}
// src/components/videoConcat/VideoConcatClipStrip.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$3 = { class: "flex flex-col gap-2" };
var _hoisted_2$2 = ["aria-label"];
var _hoisted_3$1 = ["src"];
var _hoisted_4$1 = { class: "absolute top-1 left-1 rounded-sm bg-black/60 px-1 text-xs font-semibold text-white tabular-nums" };
var _hoisted_5$1 = {
	key: 0,
	class: "m-0 text-center text-xs text-muted-foreground"
};
// src/components/videoConcat/VideoConcatClipStrip.vue
var VideoConcatClipStrip_default = /* @__PURE__ */ defineComponent({
	__name: "VideoConcatClipStrip",
	props: {
		clips: {},
		activeName: {},
		metadata: {},
		mismatchedNames: { default: () => [] }
	},
	emits: [
		"reorder",
		"select",
		"metadata"
	],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const { t } = useI18n();
		const stripRef = useTemplateRef("stripRef");
		const { dragFrom, dragTo, ghost, handlePointerDown } = useClipStripReorder({
			stripRef,
			tileSelector: "[data-testid=\"video-concat-clip\"]",
			onReorder: (from, to) => emit("reorder", from, to),
			onSelect: (index) => emit("select", index)
		});
		const displayClips = computed(() => dragFrom.value === void 0 || dragTo.value === void 0 ? __props.clips : moveItem(__props.clips, dragFrom.value, dragTo.value));
		const draggedClip = computed(() => dragFrom.value === void 0 ? void 0 : __props.clips[dragFrom.value]);
		const draggedThumbnail = computed(() => {
			const url = draggedClip.value?.url;
			return url ? __props.metadata[url]?.thumbnail : void 0;
		});
		const REORDER_STEPS = {
			ArrowLeft: -1,
			ArrowRight: 1
		};
		function focusTile(name) {
			(stripRef.value?.querySelector(`[data-clip-name="${CSS.escape(name)}"]`))?.focus();
		}
		async function handleTileKeydown(event, position, name) {
			if (event.key === "Enter" || event.key === " ") {
				event.preventDefault();
				event.stopPropagation();
				emit("select", position);
				return;
			}
			const step = event.altKey ? REORDER_STEPS[event.key] : void 0;
			if (step === void 0) return;
			event.preventDefault();
			event.stopPropagation();
			const target = position + step;
			if (target < 0 || target >= __props.clips.length) return;
			emit("reorder", position, target);
			await nextTick();
			focusTile(name);
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$3, [
				createBaseVNode("div", {
					ref_key: "stripRef",
					ref: stripRef,
					"data-testid": "video-concat-strip",
					role: "list",
					"aria-label": unref(t)("videoConcat.clips"),
					class: "flex gap-1.5 overflow-x-auto pb-1"
				}, [(openBlock(true), createElementBlock(Fragment, null, renderList(displayClips.value, (clip, position) => {
					return openBlock(), createBlock(VideoConcatClipTile_default, {
						key: clip.name,
						role: "listitem",
						tabindex: "0",
						"aria-label": unref(t)("videoConcat.clipLabel", { position: position + 1 }),
						name: clip.name,
						url: clip.url,
						position: position + 1,
						active: clip.name === __props.activeName,
						dragging: !!unref(ghost) && clip.name === draggedClip.value?.name,
						"mismatched-size": __props.mismatchedNames.includes(clip.name),
						onPointerdown: ($event) => unref(handlePointerDown)($event, position),
						onKeydown: ($event) => handleTileKeydown($event, position, clip.name),
						onMetadata: ($event) => clip.url && emit("metadata", clip.url, $event)
					}, null, 8, [
						"aria-label",
						"name",
						"url",
						"position",
						"active",
						"dragging",
						"mismatched-size",
						"onPointerdown",
						"onKeydown",
						"onMetadata"
					]);
				}), 128))], 8, _hoisted_2$2),
				(openBlock(), createBlock(Teleport, { to: "body" }, [unref(ghost) && draggedClip.value ? (openBlock(), createElementBlock("div", {
					key: 0,
					"data-testid": "video-concat-drag-ghost",
					class: "pointer-events-none fixed z-toast rotate-2 overflow-hidden rounded-md border-2 border-primary bg-input shadow-lg",
					style: normalizeStyle({
						left: `${unref(ghost).left}px`,
						top: `${unref(ghost).top}px`,
						width: `${unref(ghost).width}px`,
						height: `${unref(ghost).height}px`
					})
				}, [draggedThumbnail.value ? (openBlock(), createElementBlock("img", {
					key: 0,
					"data-testid": "video-concat-drag-ghost-thumbnail",
					src: draggedThumbnail.value,
					alt: "",
					class: "block size-full object-cover"
				}, null, 8, _hoisted_3$1)) : createCommentVNode("", true), createBaseVNode("span", _hoisted_4$1, toDisplayString((unref(dragTo) ?? 0) + 1), 1)], 4)) : createCommentVNode("", true)])),
				__props.clips.length > 1 ? (openBlock(), createElementBlock("p", _hoisted_5$1, toDisplayString(unref(t)("videoConcat.reorderHint")), 1)) : createCommentVNode("", true)
			]);
		};
	}
});
// src/components/videoConcat/VideoConcatPlaybackBar.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$2 = {
	"data-testid": "video-concat-controls",
	class: "flex h-8 items-center gap-2 px-1"
};
var _hoisted_2$1 = {
	"data-testid": "video-concat-timecode",
	class: "shrink-0 text-muted-foreground tabular-nums"
};
// src/components/videoConcat/VideoConcatPlaybackBar.vue
var VideoConcatPlaybackBar_default = /* @__PURE__ */ defineComponent({
	__name: "VideoConcatPlaybackBar",
	props: /*@__PURE__*/ mergeModels({
		currentTime: {},
		totalDuration: {}
	}, {
		"playing": {
			type: Boolean,
			required: true
		},
		"playingModifiers": {},
		"muted": {
			type: Boolean,
			required: true
		},
		"mutedModifiers": {}
	}),
	emits: /*@__PURE__*/ mergeModels(["seek"], ["update:playing", "update:muted"]),
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const isPlaying = useModel(__props, "playing");
		const isMuted = useModel(__props, "muted");
		const { t } = useI18n();
		const { formatTimecode } = useVideoEditFormats();
		function handleSliderSeek(value) {
			const time = value?.[0];
			if (typeof time === "number") emit("seek", time);
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$2, [
				createVNode(unref(Button_default), {
					variant: "textonly",
					size: "icon-sm",
					"data-testid": "video-concat-playback-toggle",
					class: "size-6 shrink-0",
					"aria-label": isPlaying.value ? unref(t)("videoEdit.pause") : unref(t)("videoEdit.play"),
					onClick: _cache[0] || (_cache[0] = ($event) => isPlaying.value = !isPlaying.value)
				}, {
					default: withCtx(() => [createBaseVNode("i", { class: normalizeClass(isPlaying.value ? "icon-[lucide--pause]" : "icon-[lucide--play]") }, null, 2)]),
					_: 1
				}, 8, ["aria-label"]),
				createBaseVNode("span", _hoisted_2$1, toDisplayString(unref(t)("videoEdit.timecode", {
					current: unref(formatTimecode)(__props.currentTime),
					total: unref(formatTimecode)(__props.totalDuration)
				})), 1),
				createVNode(unref(Slider_default), {
					class: "min-w-0 flex-1",
					"model-value": [__props.currentTime],
					min: 0,
					max: Math.max(__props.totalDuration, .01),
					step: .01,
					disabled: __props.totalDuration <= 0,
					"aria-label": unref(t)("videoEdit.seekVideo"),
					"onUpdate:modelValue": handleSliderSeek
				}, null, 8, [
					"model-value",
					"max",
					"disabled",
					"aria-label"
				]),
				createVNode(unref(Button_default), {
					variant: "muted-textonly",
					size: "icon-sm",
					"data-testid": "video-concat-mute",
					class: "size-6 shrink-0",
					"aria-label": isMuted.value ? unref(t)("videoEdit.unmute") : unref(t)("videoEdit.mute"),
					onClick: _cache[1] || (_cache[1] = ($event) => isMuted.value = !isMuted.value)
				}, {
					default: withCtx(() => [createBaseVNode("i", { class: normalizeClass(isMuted.value ? "icon-[lucide--volume-x]" : "icon-[lucide--volume-2]") }, null, 2)]),
					_: 1
				}, 8, ["aria-label"])
			]);
		};
	}
});
// src/composables/videoConcat/videoSequence.ts
function sequenceStarts(durations) {
	let elapsed = 0;
	return durations.map((duration) => {
		const start = elapsed;
		elapsed += duration;
		return start;
	});
}
function locateSequenceTime(durations, time) {
	const starts = sequenceStarts(durations);
	const lastIndex = durations.length - 1;
	if (lastIndex < 0) return {
		index: 0,
		offset: 0
	};
	const index = starts.findLastIndex((start, i) => start <= time && (i === lastIndex || durations[i] > 0));
	if (index < 0) return {
		index: 0,
		offset: 0
	};
	return {
		index,
		offset: Math.min(Math.max(time - starts[index], 0), durations[index])
	};
}
// src/composables/videoConcat/useSequencePlayback.ts
function useSequencePlayback(videoRef, durations, playable) {
	const index = ref(0);
	const clipTime = ref(0);
	const isPlaying = ref(false);
	let pendingOffset;
	const starts = computed(() => sequenceStarts(durations.value));
	const totalDuration = computed(() => sum(durations.value));
	const currentTime = computed(() => (starts.value[index.value] ?? 0) + clipTime.value);
	function startVideo(video) {
		video.play().catch(() => {
			isPlaying.value = false;
		});
	}
	function selectClip(clipIndex, offset = 0) {
		clipTime.value = offset;
		if (clipIndex !== index.value) {
			index.value = clipIndex;
			pendingOffset = offset;
			if (isPlaying.value && !playable.value[clipIndex]) advance();
			return;
		}
		if (videoRef.value) videoRef.value.currentTime = offset;
	}
	function seek(time) {
		const target = locateSequenceTime(durations.value, time);
		selectClip(target.index, target.offset);
	}
	function seekToClip(clipIndex) {
		selectClip(clipIndex);
	}
	function playableIndexAfter(clipIndex) {
		const next = playable.value.findIndex((canPlay, candidate) => canPlay && candidate > clipIndex);
		return next === -1 ? void 0 : next;
	}
	function advance() {
		const next = playableIndexAfter(index.value);
		if (next === void 0) {
			isPlaying.value = false;
			return;
		}
		selectClip(next);
	}
	function reset() {
		isPlaying.value = false;
		index.value = 0;
		clipTime.value = 0;
		pendingOffset = 0;
	}
	function handleLoadedMetadata() {
		const video = videoRef.value;
		if (!video) return;
		if (pendingOffset !== void 0) {
			video.currentTime = pendingOffset;
			pendingOffset = void 0;
		}
		if (isPlaying.value) startVideo(video);
	}
	function handleTimeUpdate() {
		const video = videoRef.value;
		if (video) clipTime.value = video.currentTime;
	}
	watch(isPlaying, (playing) => {
		const video = videoRef.value;
		if (!video) {
			if (playing) advance();
			return;
		}
		if (!playing) {
			video.pause();
			return;
		}
		if (video.ended && playableIndexAfter(index.value) === void 0) {
			const first = playableIndexAfter(-1) ?? 0;
			const restartsInPlace = first === index.value;
			selectClip(first);
			if (!restartsInPlace) return;
		}
		startVideo(video);
	});
	return {
		index,
		isPlaying,
		currentTime,
		totalDuration,
		seek,
		seekToClip,
		reset,
		handleLoadedMetadata,
		handleTimeUpdate,
		handleEnded: advance
	};
}
// src/components/videoConcat/VideoConcatPanel.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = {
	key: 0,
	"data-testid": "video-concat-empty",
	class: "flex min-h-24 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-node-border bg-node p-4 text-center"
};
var _hoisted_2 = { class: "m-0 text-sm text-muted-foreground" };
var _hoisted_3 = { class: "overflow-hidden rounded-lg bg-node" };
var _hoisted_4 = ["src", "muted"];
var _hoisted_5 = {
	key: 0,
	"data-testid": "video-concat-size-warning",
	class: "m-0 flex items-start gap-1.5 text-xs text-warning"
};
var _hoisted_6 = { class: "grid grid-cols-[minmax(80px,min-content)_minmax(125px,1fr)] gap-y-0.5 border-t border-node-border py-2" };
var _hoisted_7 = { class: "truncate" };
// src/components/videoConcat/VideoConcatPanel.vue
var VideoConcatPanel_default = /* @__PURE__ */ defineComponent({
	__name: "VideoConcatPanel",
	props: { clips: {} },
	emits: ["reorder"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const { t } = useI18n();
		const { formatDuration } = useVideoEditFormats();
		const videoRef = useTemplateRef("videoRef");
		const isMuted = ref(false);
		const metadata = ref({});
		function storeMetadata(url, value) {
			metadata.value = {
				...metadata.value,
				[url]: value
			};
		}
		watch(() => __props.clips.map((clip) => clip.url), (displayedUrls) => {
			metadata.value = Object.fromEntries(Object.entries(metadata.value).filter(([url]) => displayedUrls.includes(url)));
		});
		const clipMetadata = computed(() => __props.clips.map((clip) => clip.url ? metadata.value[clip.url] : void 0));
		const playable = computed(() => __props.clips.map((clip) => Boolean(clip.url)));
		const { index, isPlaying, currentTime, totalDuration, seek, seekToClip, reset, handleLoadedMetadata, handleTimeUpdate, handleEnded } = useSequencePlayback(videoRef, computed(() => __props.clips.map((clip) => clip.url ? metadata.value[clip.url]?.duration ?? 0 : 0)), playable);
		const currentClip = computed(() => __props.clips[index.value]);
		watch(() => __props.clips.map((clip) => `${clip.name}=${clip.url}`).join("|"), reset);
		function handlePreviewError() {
			if (isPlaying.value) handleEnded();
		}
		function handlePreviewMetadata(event) {
			const video = event.target;
			const url = currentClip.value?.url;
			if (video instanceof HTMLVideoElement && url && !metadata.value[url]) storeMetadata(url, {
				duration: Number.isFinite(video.duration) ? video.duration : 0,
				width: video.videoWidth,
				height: video.videoHeight,
				thumbnail: ""
			});
			handleLoadedMetadata();
		}
		const knownSizes = computed(() => __props.clips.flatMap((clip, index) => {
			const value = clipMetadata.value[index];
			return value && value.width > 0 && value.height > 0 ? [{
				name: clip.name,
				position: index + 1,
				width: value.width,
				height: value.height
			}] : [];
		}));
		const mismatchedSizes = computed(() => {
			const [reference, ...others] = knownSizes.value;
			return others.filter((size) => size.width !== reference.width || size.height !== reference.height);
		});
		const hasMixedSizes = computed(() => mismatchedSizes.value.length > 0);
		const sizeWarning = computed(() => t("videoConcat.mixedDimensionsWarning", {
			...knownSizes.value[0],
			clips: mismatchedSizes.value.map((size) => t("videoConcat.clipSize", size)).join(", ")
		}));
		const aspectRatioStyle = computed(() => {
			const size = currentClip.value?.url ? metadata.value[currentClip.value.url] : void 0;
			return size?.width && size.height ? { aspectRatio: `${size.width} / ${size.height}` } : { aspectRatio: "16 / 9" };
		});
		const dimensionsValue = computed(() => {
			if (hasMixedSizes.value) return t("videoConcat.mixedDimensions");
			const size = knownSizes.value[0];
			return size ? t("videoEdit.resolution", size) : "—";
		});
		const metadataRows = computed(() => [
			{
				label: t("videoConcat.clips"),
				value: String(__props.clips.length)
			},
			{
				label: t("videoEdit.duration"),
				value: formatDuration(totalDuration.value)
			},
			{
				label: t("videoEdit.dimensions"),
				value: dimensionsValue.value,
				warning: hasMixedSizes.value
			}
		]);
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				class: "flex flex-col gap-2",
				onPointerdown: _cache[5] || (_cache[5] = withModifiers(() => {}, ["stop"]))
			}, [!__props.clips.length ? (openBlock(), createElementBlock("div", _hoisted_1$1, [_cache[6] || (_cache[6] = createBaseVNode("i", { class: "icon-[lucide--film] size-6 text-muted-foreground" }, null, -1)), createBaseVNode("p", _hoisted_2, toDisplayString(unref(t)("videoConcat.noClips")), 1)])) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
				createBaseVNode("div", _hoisted_3, [createBaseVNode("div", {
					class: "relative w-full",
					style: normalizeStyle(aspectRatioStyle.value)
				}, [currentClip.value?.url ? (openBlock(), createElementBlock("video", {
					key: `${unref(index)}:${currentClip.value.url}`,
					ref_key: "videoRef",
					ref: videoRef,
					"data-testid": "video-concat-preview",
					src: currentClip.value.url,
					muted: isMuted.value,
					class: "block size-full object-contain",
					preload: "metadata",
					crossorigin: "anonymous",
					playsinline: "",
					onLoadedmetadata: handlePreviewMetadata,
					onTimeupdate: _cache[0] || (_cache[0] = (...args) => unref(handleTimeUpdate) && unref(handleTimeUpdate)(...args)),
					onEnded: _cache[1] || (_cache[1] = (...args) => unref(handleEnded) && unref(handleEnded)(...args)),
					onError: handlePreviewError
				}, null, 40, _hoisted_4)) : createCommentVNode("", true)], 4)]),
				createVNode(VideoConcatPlaybackBar_default, {
					playing: unref(isPlaying),
					"onUpdate:playing": _cache[2] || (_cache[2] = ($event) => isRef(isPlaying) ? isPlaying.value = $event : null),
					muted: isMuted.value,
					"onUpdate:muted": _cache[3] || (_cache[3] = ($event) => isMuted.value = $event),
					"current-time": unref(currentTime),
					"total-duration": unref(totalDuration),
					onSeek: unref(seek)
				}, null, 8, [
					"playing",
					"muted",
					"current-time",
					"total-duration",
					"onSeek"
				]),
				createVNode(VideoConcatClipStrip_default, {
					clips: __props.clips,
					"active-name": currentClip.value?.name,
					metadata: metadata.value,
					"mismatched-names": mismatchedSizes.value.map((size) => size.name),
					onReorder: _cache[4] || (_cache[4] = (from, to) => emit("reorder", from, to)),
					onSelect: unref(seekToClip),
					onMetadata: storeMetadata
				}, null, 8, [
					"clips",
					"active-name",
					"metadata",
					"mismatched-names",
					"onSelect"
				]),
				hasMixedSizes.value ? (openBlock(), createElementBlock("p", _hoisted_5, [_cache[7] || (_cache[7] = createBaseVNode("i", { class: "mt-0.5 icon-[lucide--triangle-alert]" }, null, -1)), createTextVNode(" " + toDisplayString(sizeWarning.value), 1)])) : createCommentVNode("", true),
				createBaseVNode("div", _hoisted_6, [(openBlock(true), createElementBlock(Fragment, null, renderList(metadataRows.value, (row) => {
					return openBlock(), createElementBlock(Fragment, { key: row.label }, [createBaseVNode("span", _hoisted_7, toDisplayString(row.label), 1), createBaseVNode("span", { class: normalizeClass(unref(cn)("text-right", row.warning ? "text-warning" : "text-foreground")) }, toDisplayString(row.value), 3)], 64);
				}), 128))])
			], 64))], 32);
		};
	}
});
// src/composables/videoConcat/concatSegmentPreviews.ts
var zSegmentPreview = tuple([
	string(),
	tuple([string(), number()]).nullish(),
	object({
		filename: string(),
		subfolder: string().default(""),
		type: resultItemType
	})
]).transform(([name, source, file]) => ({
	name,
	source,
	...file
}));
function parseSegmentPreviews(value) {
	const parsed = array(zSegmentPreview).safeParse(value);
	return parsed.success ? parsed.data : [];
}
function executionIdOf(node) {
	const graph = node.graph;
	if (!graph) return void 0;
	return executionIdFromState(graph.rootGraph, {
		id: node.id,
		graphId: graph.id
	}) ?? void 0;
}
function segmentPreviewUrl(previews, source) {
	const executionId = source && executionIdOf(source.node);
	if (!source || !executionId) return void 0;
	const preview = previews.find(({ source: origin }) => origin?.[0] === executionId && (source.slot === void 0 || origin[1] === source.slot));
	if (!preview) return void 0;
	const { filename, subfolder, type } = preview;
	return api.apiURL(`/view?${new URLSearchParams({
		filename,
		subfolder,
		type
	})}`);
}
// src/composables/videoConcat/useVideoConcatClips.ts
function useVideoConcatClips(node, source) {
	const { resolveVideoUrl, resolveSourceOutput } = useVideoSourceResolver();
	const nodeOutputStore = useNodeOutputStore();
	return computed(() => {
		const current = node.value;
		if (!current) return [];
		const previews = parseSegmentPreviews(nodeOutputStore.getNodeOutputs(current)?.segments);
		return linkedConcatSlots(current, toValue(source)).map(({ name, linkId, inputName }) => ({
			name,
			linkId,
			url: resolveVideoUrl(current, inputName) ?? segmentPreviewUrl(previews, resolveSourceOutput(current, inputName))
		}));
	});
}
// src/composables/videoConcat/useVideoConcatOrder.ts
function useVideoConcatOrder(modelValue, clips) {
	const savedOrder = computed(() => modelValue.value.order ?? []);
	const orderedClips = computed(() => arrangeClips(savedOrder.value, clips.value));
	function writeOrder(order) {
		if (isEqual(order, savedOrder.value)) return;
		modelValue.value = {
			...modelValue.value,
			order
		};
	}
	function reorder(from, to) {
		const names = orderedClips.value.map((clip) => clip.name);
		writeOrder(moveItem(names, from, to));
	}
	return {
		orderedClips,
		reorder
	};
}
// src/components/videoConcat/WidgetVideoConcat.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = ["data-widget-name"];
// src/components/videoConcat/WidgetVideoConcat.vue
var WidgetVideoConcat_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetVideoConcat",
	props: /*@__PURE__*/ mergeModels({
		widgetId: {},
		nodeId: {}
	}, {
		"modelValue": { default: () => ({}) },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const source = computed(() => {
			const options = widgetOptions(__props.widgetId);
			return "source" in options && typeof options.source === "string" ? options.source : "";
		});
		const { orderedClips, reorder } = useVideoConcatOrder(useModel(__props, "modelValue"), useVideoConcatClips(useWidgetHostNode(() => __props.nodeId, () => widgetNodeLocatorId(__props.widgetId)), () => source.value));
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				class: "w-full",
				"data-widget-name": unref(widgetName)(__props.widgetId)
			}, [createVNode(VideoConcatPanel_default, {
				clips: unref(orderedClips),
				onReorder: unref(reorder)
			}, null, 8, ["clips", "onReorder"])], 8, _hoisted_1);
		};
	}
});
export { WidgetVideoConcat_default as default };
