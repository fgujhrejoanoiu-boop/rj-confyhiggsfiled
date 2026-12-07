import "./rolldown-runtime-BRpiWFbD.js";
import { Ct as watchEffect, Et as withCtx, F as createBaseVNode, G as defineComponent, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, et as mergeProps, ft as renderList, pt as renderSlot, ut as openBlock, xt as useTemplateRef } from "./vendor-vue-core-xxWoVcO6.js";
import { Ar as usePreferredReducedMotion } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as useAttrsClass } from "./useAttrsClass-CU6kGRkH.js";
// packages/design-system/src/components/media/Video.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = {
	key: 0,
	class: "relative grid"
};
var _hoisted_2 = [
	"poster",
	"autoplay",
	"muted",
	"loop",
	"playsinline"
];
var _hoisted_3 = [
	"src",
	"type",
	"onError"
];
var _hoisted_4 = ["src"];
// packages/design-system/src/components/media/Video.vue
var Video_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	__name: "Video",
	props: {
		sources: { default: () => [] },
		posterSrc: { default: "" },
		autoplay: {
			type: Boolean,
			default: false
		},
		muted: {
			type: Boolean,
			default: false
		},
		loop: {
			type: Boolean,
			default: false
		},
		playsInline: {
			type: Boolean,
			default: false
		},
		playbackLabels: {}
	},
	setup(__props) {
		const { attrsClass, attrsWithoutClass } = useAttrsClass();
		const video = useTemplateRef("video");
		const failed = ref(false);
		const playing = ref(false);
		const framePlayed = ref(false);
		const reducedMotion = usePreferredReducedMotion();
		const shouldAutoplay = computed(() => __props.autoplay && reducedMotion.value !== "reduce");
		watchEffect(() => {
			if (__props.autoplay && !shouldAutoplay.value) video.value?.pause();
		});
		const showsVideo = computed(() => __props.sources.length > 0 && !failed.value);
		const showsPoster = computed(() => !!__props.posterSrc && !framePlayed.value);
		const playbackIcon = computed(() => playing.value ? "icon-[lucide--pause]" : "icon-[lucide--play]");
		function noteSourceFailed(index) {
			failed.value = index === __props.sources.length - 1;
		}
		function noteFramePlayed() {
			framePlayed.value ||= (video.value?.currentTime ?? 0) > 0;
		}
		function togglePlayback() {
			const element = video.value;
			if (!element) return;
			if (!element.paused) element.pause();
			else element.play().catch(() => {
				playing.value = false;
			});
		}
		return (_ctx, _cache) => {
			return showsVideo.value ? (openBlock(), createElementBlock("div", _hoisted_1, [
				createBaseVNode("video", mergeProps({
					ref_key: "video",
					ref: video
				}, unref(attrsWithoutClass), {
					class: unref(cn)("col-start-1 row-start-1", unref(attrsClass)),
					poster: __props.posterSrc || void 0,
					autoplay: shouldAutoplay.value,
					muted: __props.muted,
					loop: __props.loop,
					playsinline: __props.playsInline,
					onPlay: _cache[0] || (_cache[0] = ($event) => playing.value = true),
					onPause: _cache[1] || (_cache[1] = ($event) => playing.value = false),
					onTimeupdate: noteFramePlayed,
					onError: _cache[2] || (_cache[2] = ($event) => failed.value = true)
				}), [(openBlock(true), createElementBlock(Fragment, null, renderList(__props.sources, (source, index) => {
					return openBlock(), createElementBlock("source", {
						key: source.src,
						src: source.src,
						type: source.type,
						onError: ($event) => noteSourceFailed(index)
					}, null, 40, _hoisted_3);
				}), 128))], 16, _hoisted_2),
				showsPoster.value ? (openBlock(), createElementBlock("img", {
					key: 0,
					src: __props.posterSrc,
					alt: "",
					class: normalizeClass(unref(cn)("pointer-events-none col-start-1 row-start-1", unref(attrsClass)))
				}, null, 10, _hoisted_4)) : createCommentVNode("", true),
				__props.playbackLabels ? (openBlock(), createBlock(unref(Button_default), {
					key: 1,
					variant: "overlay-white",
					size: "icon",
					class: "absolute right-3 bottom-3",
					"aria-label": playing.value ? __props.playbackLabels.pause : __props.playbackLabels.play,
					onClick: togglePlayback
				}, {
					default: withCtx(() => [createBaseVNode("i", {
						class: normalizeClass(playbackIcon.value),
						"aria-hidden": "true"
					}, null, 2)]),
					_: 1
				}, 8, ["aria-label"])) : createCommentVNode("", true)
			])) : renderSlot(_ctx.$slots, "fallback", {}, void 0, void 0, 1);
		};
	}
});
export { Video_default as t };
