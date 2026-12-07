import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, Bt as shallowRef, C as vModelText, Dt as withDirectives, E as withModifiers, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, It as readonly, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, St as watch, U as createVNode, Wt as toValue, Xt as normalizeStyle, Zt as toDisplayString, ft as renderList, it as onBeforeUnmount, j as Teleport, m as storeToRefs, pt as renderSlot, tt as nextTick, ut as openBlock, xt as useTemplateRef, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as PaletteSwatchRow_default } from "./PaletteSwatchRow-da266mKU.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as Textarea_default } from "./Textarea-DGSuRaRT.js";
import { f as readableTextColor, g as textOnColor } from "./colorUtil-D-D-whVk.js";
import { n as widgetHistoryScope, r as WidgetHistoryButtons_default, t as locateWidgetNode } from "./widgetHistoryScope-BnBhDsyS.js";
import { cr as useElementSize, lr as useEventBus } from "./vendor-reka-ui-CdjMsLQH.js";
import { l as cloneDeep } from "./iteratee-mbu4VF3U.js";
import { t as isEqual } from "./isEqual-7EiYd8jm.js";
import { t as useLiveGraphNode } from "./useLiveGraphNode-PDkWaVMp.js";
import { t as useWidgetValueHistory } from "./useWidgetValueHistory-CvBAu188.js";
import { n as useCanvasStore } from "./canvasStore-DwYa2U-2.js";
import { n as resolveWidgetInputSource, t as isWidgetInputConnected } from "./widgetInputSource-Qf7flDtw.js";
import { t as savedImageUrls } from "./savedImageUrls-ac-gpRxi.js";
import { t as useNodeOutputStore } from "./nodeOutputStore-CAuJ228u.js";
import { u as widgetOptions } from "./widgetEntity-DqL2Den1.js";
// src/components/boundingBoxes/BoundingBoxesRegionForm.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$2 = { class: "flex flex-col gap-2 rounded-sm bg-node p-2" };
var _hoisted_2$2 = { class: "flex h-8 items-center gap-1 rounded-sm bg-input p-1" };
var _hoisted_3$2 = {
	key: 0,
	class: "group relative rounded-lg transition-all focus-within:ring focus-within:ring-ring hover:bg-muted"
};
var _hoisted_4$1 = { class: "pointer-events-none absolute top-1.5 left-3 z-10 text-2xs text-muted-foreground" };
var _hoisted_5$1 = { class: "group relative rounded-lg transition-all focus-within:ring focus-within:ring-ring hover:bg-muted" };
var _hoisted_6$1 = { class: "pointer-events-none absolute top-1.5 left-3 z-10 text-2xs text-muted-foreground" };
var _hoisted_7 = { class: "flex items-center gap-2" };
var _hoisted_8 = { class: "shrink-0 truncate text-sm text-muted-foreground" };
var textareaClass = "resize-none overflow-hidden pt-5 font-mono text-(length:--comfy-textarea-font-size) leading-normal not-disabled:bg-input not-disabled:text-foreground hover:overflow-auto focus:overflow-auto";
// src/components/boundingBoxes/BoundingBoxesRegionForm.vue
var BoundingBoxesRegionForm_default = /* @__PURE__ */ defineComponent({
	__name: "BoundingBoxesRegionForm",
	props: {
		region: {},
		maxColors: {}
	},
	emits: [
		"update:type",
		"update:text",
		"update:desc",
		"update:palette"
	],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const { t } = useI18n();
		const typeOptions = computed(() => [{
			value: "obj",
			label: t("boundingBoxes.typeObj")
		}, {
			value: "text",
			label: t("boundingBoxes.typeText")
		}]);
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$2, [
				renderSlot(_ctx.$slots, "header"),
				createBaseVNode("div", _hoisted_2$2, [(openBlock(true), createElementBlock(Fragment, null, renderList(typeOptions.value, (option) => {
					return openBlock(), createBlock(unref(Button_default), {
						key: option.value,
						variant: "textonly",
						size: "unset",
						"aria-pressed": __props.region.type === option.value,
						class: normalizeClass(unref(cn)("flex-1 self-stretch px-2 text-xs", __props.region.type === option.value ? "rounded-sm bg-muted" : "text-muted-foreground hover:text-foreground")),
						onClick: ($event) => emit("update:type", option.value)
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(option.label), 1)]),
						_: 2
					}, 1032, [
						"aria-pressed",
						"class",
						"onClick"
					]);
				}), 128))]),
				__props.region.type === "text" ? (openBlock(), createElementBlock("div", _hoisted_3$2, [createBaseVNode("span", _hoisted_4$1, toDisplayString(_ctx.$t("boundingBoxes.textLabel")), 1), createVNode(unref(Textarea_default), {
					"model-value": __props.region.text,
					placeholder: _ctx.$t("boundingBoxes.textPlaceholder"),
					class: normalizeClass(unref(cn)(textareaClass, "min-h-14")),
					"data-capture-wheel": "true",
					"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => emit("update:text", String($event)))
				}, null, 8, [
					"model-value",
					"placeholder",
					"class"
				])])) : createCommentVNode("", true),
				createBaseVNode("div", _hoisted_5$1, [createBaseVNode("span", _hoisted_6$1, toDisplayString(_ctx.$t("boundingBoxes.descLabel")), 1), createVNode(unref(Textarea_default), {
					"model-value": __props.region.desc,
					placeholder: _ctx.$t("boundingBoxes.descPlaceholder"),
					class: normalizeClass(unref(cn)(textareaClass, "min-h-20")),
					"data-capture-wheel": "true",
					"onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => emit("update:desc", String($event)))
				}, null, 8, [
					"model-value",
					"placeholder",
					"class"
				])]),
				createBaseVNode("div", _hoisted_7, [createBaseVNode("span", _hoisted_8, toDisplayString(_ctx.$t("boundingBoxes.colors")), 1), createVNode(PaletteSwatchRow_default, {
					"model-value": __props.region.palette,
					max: __props.maxColors,
					"onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => emit("update:palette", $event))
				}, null, 8, ["model-value", "max"])])
			]);
		};
	}
});
// src/composables/boundingBoxes/boundingBoxesUtil.ts
var clamp01 = (v) => Math.max(0, Math.min(1, v));
function normalizeBox(b) {
	let { x, y, w, h } = b;
	if (w < 0) {
		x += w;
		w = -w;
	}
	if (h < 0) {
		y += h;
		h = -h;
	}
	x = clamp01(x);
	y = clamp01(y);
	w = Math.min(w, 1 - x);
	h = Math.min(h, 1 - y);
	return {
		...b,
		x,
		y,
		w: Math.max(0, w),
		h: Math.max(0, h)
	};
}
function rectHitTest(mx, my, x1, y1, x2, y2, rx, ry) {
	const h = (cx, cy) => Math.abs(mx - cx) < rx && Math.abs(my - cy) < ry;
	if (h(x1, y1)) return "resize-tl";
	if (h(x2, y1)) return "resize-tr";
	if (h(x1, y2)) return "resize-bl";
	if (h(x2, y2)) return "resize-br";
	if (mx >= x1 && mx <= x2 && Math.abs(my - y1) < ry) return "resize-t";
	if (mx >= x1 && mx <= x2 && Math.abs(my - y2) < ry) return "resize-b";
	if (my >= y1 && my <= y2 && Math.abs(mx - x1) < rx) return "resize-l";
	if (my >= y1 && my <= y2 && Math.abs(mx - x2) < rx) return "resize-r";
	if (mx >= x1 && mx <= x2 && my >= y1 && my <= y2) return "move";
	return null;
}
function applyDrag(mode, start, dx, dy) {
	let { x, y, w, h } = start;
	switch (mode) {
		case "move":
			x += dx;
			y += dy;
			x = clamp01(Math.min(x, 1 - w));
			y = clamp01(Math.min(y, 1 - h));
			break;
		case "draw":
		case "resize-br":
			w += dx;
			h += dy;
			break;
		case "resize-tl":
			x += dx;
			y += dy;
			w -= dx;
			h -= dy;
			break;
		case "resize-tr":
			y += dy;
			w += dx;
			h -= dy;
			break;
		case "resize-bl":
			x += dx;
			w -= dx;
			h += dy;
			break;
		case "resize-t":
			y += dy;
			h -= dy;
			break;
		case "resize-b":
			h += dy;
			break;
		case "resize-l":
			x += dx;
			w -= dx;
			break;
		case "resize-r": w += dx;
	}
	return mode === "move" ? {
		...start,
		x,
		y
	} : normalizeBox({
		...start,
		x,
		y,
		w,
		h
	});
}
function boxesAt(regions, mxN, myN, handlePx, logW, logH, activeIdx) {
	const rx = handlePx / Math.max(1, logW);
	const ry = handlePx / Math.max(1, logH);
	const res = [];
	for (let i = 0; i < regions.length; i++) {
		const b = regions[i];
		const mode = rectHitTest(mxN, myN, b.x, b.y, b.x + b.w, b.y + b.h, rx, ry);
		if (mode) res.push({
			index: i,
			mode
		});
	}
	const ai = res.findIndex((c) => c.index === activeIdx);
	if (ai > 0) res.unshift(res.splice(ai, 1)[0]);
	return res;
}
var UNCOLORED_REGION = "#8c8c8c";
function regionColor(region) {
	return region.palette.find(Boolean) ?? UNCOLORED_REGION;
}
function regionTag(index) {
	return String(index + 1).padStart(2, "0");
}
function tagRects(regions, logW, logH, measureWidth, height = 14) {
	const placed = [];
	const rects = [];
	const hits = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
	for (let i = 0; i < regions.length; i++) {
		const b = regions[i];
		const x1 = b.x * logW;
		const y1 = b.y * logH;
		const x2 = (b.x + b.w) * logW;
		const y2 = (b.y + b.h) * logH;
		const tag = regionTag(i);
		const w = measureWidth(tag) + 8;
		let pick = [x1, y1];
		for (const [cx, cy] of [
			[x1, y1],
			[x2 - w, y1],
			[x2 - w, y2 - height],
			[x1, y2 - height]
		]) {
			const candidate = {
				x: cx,
				y: cy,
				w,
				h: height,
				tag
			};
			if (!placed.some((p) => hits(candidate, p))) {
				pick = [cx, cy];
				break;
			}
		}
		const r = {
			x: pick[0],
			y: pick[1],
			w,
			h: height,
			tag
		};
		placed.push(r);
		rects[i] = r;
	}
	return rects;
}
function isBoundingBox(b) {
	return !!b && typeof b === "object" && "x" in b && typeof b.x === "number" && "y" in b && typeof b.y === "number" && "width" in b && typeof b.width === "number" && "height" in b && typeof b.height === "number";
}
function normalizeHexColor(color) {
	if (typeof color !== "string") return null;
	const hex = color.trim().toLowerCase();
	const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(hex);
	if (short) return `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`;
	return /^#([0-9a-f]{6}|[0-9a-f]{8})$/.test(hex) ? hex : null;
}
function normalizePalette(palette) {
	return Array.isArray(palette) ? palette.map(normalizeHexColor).filter((c) => c !== null) : [];
}
function isRecord(value) {
	return !!value && typeof value === "object";
}
function isRegion(value) {
	return isRecord(value) && typeof value.x === "number" && typeof value.y === "number" && typeof value.w === "number" && typeof value.h === "number" && (value.type === "obj" || value.type === "text") && typeof value.text === "string" && typeof value.desc === "string" && Array.isArray(value.palette) && value.palette.every((color) => typeof color === "string");
}
function isRegionList(value) {
	return Array.isArray(value) && value.every(isRegion);
}
function fromBoundingBoxes(boxes, width, height) {
	const w = width || 1;
	const h = height || 1;
	return boxes.filter(isBoundingBox).map((box) => {
		const meta = isRecord(box.metadata) ? box.metadata : {};
		return {
			x: box.x / w,
			y: box.y / h,
			w: box.width / w,
			h: box.height / h,
			type: meta.type === "text" ? "text" : "obj",
			text: typeof meta.text === "string" ? meta.text : "",
			desc: typeof meta.desc === "string" ? meta.desc : "",
			palette: normalizePalette(meta.palette)
		};
	});
}
function toBoundingBoxes(regions, width, height) {
	return regions.map((r) => ({
		x: Math.round(r.x * width),
		y: Math.round(r.y * height),
		width: Math.round(r.w * width),
		height: Math.round(r.h * height),
		metadata: {
			type: r.type,
			text: r.text,
			desc: r.desc,
			palette: r.palette.slice()
		}
	}));
}
// src/components/boundingBoxes/BoundingBoxesRegionList.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = { class: "m-0 flex list-none flex-col gap-2 p-0" };
var _hoisted_2$1 = [
	"aria-current",
	"onPointerdown",
	"onFocusin"
];
var _hoisted_3$1 = { class: "flex items-center gap-2" };
// src/components/boundingBoxes/BoundingBoxesRegionList.vue
var BoundingBoxesRegionList_default = /* @__PURE__ */ defineComponent({
	__name: "BoundingBoxesRegionList",
	props: {
		regions: {},
		activeIndex: {},
		maxColors: {}
	},
	emits: [
		"select",
		"delete",
		"update:type",
		"update:text",
		"update:desc",
		"update:palette"
	],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const items = useTemplateRef("items");
		function tagStyle(region) {
			const color = regionColor(region);
			return {
				backgroundColor: color,
				color: textOnColor(color)
			};
		}
		watch(() => __props.activeIndex, (index) => items.value?.[index]?.scrollIntoView?.({ block: "nearest" }));
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("ul", _hoisted_1$1, [(openBlock(true), createElementBlock(Fragment, null, renderList(__props.regions, (region, index) => {
				return openBlock(), createElementBlock("li", {
					key: index,
					ref_for: true,
					ref_key: "items",
					ref: items,
					"aria-current": index === __props.activeIndex,
					class: normalizeClass(unref(cn)("rounded-sm transition-shadow", index === __props.activeIndex && "ring-2 ring-ring")),
					onPointerdown: ($event) => emit("select", index),
					onFocusin: ($event) => emit("select", index)
				}, [createVNode(BoundingBoxesRegionForm_default, {
					region,
					"max-colors": __props.maxColors,
					"onUpdate:type": ($event) => emit("update:type", index, $event),
					"onUpdate:text": ($event) => emit("update:text", index, $event),
					"onUpdate:desc": ($event) => emit("update:desc", index, $event),
					"onUpdate:palette": ($event) => emit("update:palette", index, $event)
				}, {
					header: withCtx(() => [createBaseVNode("div", _hoisted_3$1, [createBaseVNode("span", {
						class: "rounded-xs px-1 font-mono text-xs font-bold",
						style: normalizeStyle(tagStyle(region))
					}, toDisplayString(unref(regionTag)(index)), 5), createVNode(unref(Button_default), {
						class: "ml-auto",
						variant: "textonly",
						size: "icon-sm",
						icon: "icon-[lucide--trash-2]",
						"aria-label": _ctx.$t("boundingBoxes.deleteRegion", { tag: unref(regionTag)(index) }),
						tooltip: _ctx.$t("boundingBoxes.deleteRegion", { tag: unref(regionTag)(index) }),
						onClick: ($event) => emit("delete", index)
					}, null, 8, [
						"aria-label",
						"tooltip",
						"onClick"
					])])]),
					_: 2
				}, 1032, [
					"region",
					"max-colors",
					"onUpdate:type",
					"onUpdate:text",
					"onUpdate:desc",
					"onUpdate:palette"
				])], 42, _hoisted_2$1);
			}), 128))]);
		};
	}
});
// src/components/boundingBoxes/boundingBoxesHeaderActionsId.ts
var BOUNDING_BOXES_HEADER_ACTIONS_ID = "bounding-boxes-header-actions";
// src/renderer/extensions/vueNodes/widgets/composables/useBoundingBoxesSources.ts
var BACKGROUND_INPUT = "background";
var BBOXES_INPUT = "bboxes";
var INCOMING_OUTPUT = "input_bboxes";
var BACKGROUND_OUTPUT = "background_images";
function useBoundingBoxesSources(node, renderedNodeId) {
	const nodeOutputStore = useNodeOutputStore();
	const backgroundConnected = computed(() => {
		const target = node.value;
		if (!target) return false;
		const slot = target.findInputSlot(BACKGROUND_INPUT);
		return slot >= 0 && isWidgetInputConnected(target, slot, renderedNodeId);
	});
	const backgroundSource = computed(() => {
		const target = node.value;
		if (!target || !backgroundConnected.value) return void 0;
		return resolveWidgetInputSource(target, target.findInputSlot(BACKGROUND_INPUT), renderedNodeId);
	});
	const savedBackground = computed(() => {
		const target = node.value;
		return target ? nodeOutputStore.getNodeOutputs(target)?.[BACKGROUND_OUTPUT] : void 0;
	});
	const savedBackgroundSource = shallowRef(backgroundSource.value);
	watch(savedBackground, () => {
		savedBackgroundSource.value = backgroundSource.value;
	}, { flush: "sync" });
	return {
		backgroundConnected,
		backgroundUrl: computed(() => {
			const source = backgroundSource.value;
			if (!source) return void 0;
			const upstream = nodeOutputStore.getNodeImageUrls(source)?.[0];
			if (upstream) return upstream;
			return savedBackgroundSource.value === source ? savedImageUrls(savedBackground.value)[0] : void 0;
		}),
		incomingBoxes: computed(() => {
			const target = node.value;
			if (!target) return void 0;
			const slot = target.findInputSlot(BBOXES_INPUT);
			if (slot < 0 || !target.isInputConnected(slot)) return void 0;
			const incoming = nodeOutputStore.getNodeOutputs(target)?.[INCOMING_OUTPUT];
			return Array.isArray(incoming) && incoming.length && incoming.every(isBoundingBox) ? incoming : void 0;
		})
	};
}
// src/composables/boundingBoxes/useBoundingBoxes.ts
var HANDLE_PX = 8;
var DIMENSION_STEP = 16;
var BG_DIM = .75;
var MAX_ELEMENT_COLORS = 5;
var GRID_PX = 32;
var MAX_GRID_CELLS = 64;
var DOT_ALPHA = .18;
var DOT_RADIUS = 1;
var gridBusKey = Symbol("bounding-boxes-grid");
function useBoundingBoxes(nodeId, { canvasEl, inlineEditorEl, modelValue, widgetId: id, alwaysShowActive = false, maxBoxes }) {
	const focused = ref(false);
	const drawing = ref(false);
	const dragMode = ref(null);
	const dragStartNorm = ref(null);
	const boxAtStart = ref(null);
	const hoverIndex = ref(null);
	const hoverTagIndex = ref(null);
	const pointerOverBox = ref(false);
	const bgImage = ref(null);
	const inlineEditor = ref(null);
	const grid = ref(true);
	const incomingPending = ref(false);
	const { width: canvasWidth, height: canvasHeight } = useElementSize(canvasEl);
	const litegraphNode = useLiveGraphNode(() => {
		const location = locateWidgetNode(toValue(id), nodeId);
		return location?.graph.getNodeById(location.nodeId);
	});
	const { selectedNodeIds } = storeToRefs(useCanvasStore());
	const isNodeSelected = computed(() => selectedNodeIds.value.has(nodeId));
	function dimWidget(name) {
		const v = litegraphNode.value?.widgets?.find((w) => w.name === name)?.value;
		return typeof v === "number" && v > 0 ? v : void 0;
	}
	const widthValue = computed(() => dimWidget("width") ?? 1024);
	const heightValue = computed(() => dimWidget("height") ?? 1024);
	function regionsWithinLimit(boxes) {
		return fromBoundingBoxes(boxes, widthValue.value, heightValue.value).slice(0, maxBoxes);
	}
	const state = ref({ regions: regionsWithinLimit(modelValue.value) });
	const activeIndex = ref(state.value.regions.length ? 0 : -1);
	const aspectRatio = computed(() => `${widthValue.value} / ${heightValue.value}`);
	const canvasStyle = computed(() => ({ aspectRatio: aspectRatio.value }));
	const containedCanvasStyle = computed(() => ({
		aspectRatio: aspectRatio.value,
		width: `min(100cqw, 100cqh * ${widthValue.value} / ${heightValue.value})`
	}));
	const activeRegion = computed(() => activeIndex.value >= 0 ? state.value.regions[activeIndex.value] : null);
	const hasRegions = computed(() => state.value.regions.length > 0);
	function clampToCanvas(n) {
		return Math.max(0, Math.min(1, n));
	}
	function gridSpec() {
		const axisFraction = (size) => Math.max(GRID_PX, Math.ceil(size / MAX_GRID_CELLS)) / size;
		return {
			fx: axisFraction(widthValue.value),
			fy: axisFraction(heightValue.value)
		};
	}
	function snapFraction(value, step) {
		return step > 0 ? clampToCanvas(Math.round(value / step) * step) : value;
	}
	function snapRegion(region, mode) {
		if (!grid.value) return region;
		const { fx, fy } = gridSpec();
		if (mode === "move") return {
			...region,
			x: Math.min(snapFraction(region.x, fx), 1 - region.w),
			y: Math.min(snapFraction(region.y, fy), 1 - region.h)
		};
		const snapLeft = mode === "draw" || mode === "resize-l" || mode === "resize-tl" || mode === "resize-bl";
		const snapRight = mode === "draw" || mode === "resize-r" || mode === "resize-tr" || mode === "resize-br";
		const snapTop = mode === "draw" || mode === "resize-t" || mode === "resize-tl" || mode === "resize-tr";
		const snapBottom = mode === "draw" || mode === "resize-b" || mode === "resize-bl" || mode === "resize-br";
		const x1 = snapLeft ? snapFraction(region.x, fx) : region.x;
		const y1 = snapTop ? snapFraction(region.y, fy) : region.y;
		const x2 = snapRight ? snapFraction(region.x + region.w, fx) : region.x + region.w;
		const y2 = snapBottom ? snapFraction(region.y + region.h, fy) : region.y + region.h;
		return {
			...region,
			x: x1,
			y: y1,
			w: Math.max(0, x2 - x1),
			h: Math.max(0, y2 - y1)
		};
	}
	function drawDots(ctx, W, H) {
		const el = canvasEl.value;
		if (!el) return;
		const { fx, fy } = gridSpec();
		if (fx <= 0 || fy <= 0) return;
		const cols = Math.round(1 / fx);
		const rows = Math.round(1 / fy);
		ctx.save();
		ctx.globalAlpha = DOT_ALPHA;
		ctx.fillStyle = getComputedStyle(el).color;
		ctx.beginPath();
		for (let i = 0; i <= cols; i++) {
			const cx = Math.min(1, i * fx) * W;
			for (let j = 0; j <= rows; j++) {
				const cy = Math.min(1, j * fy) * H;
				ctx.moveTo(cx + DOT_RADIUS, cy);
				ctx.arc(cx, cy, DOT_RADIUS, 0, Math.PI * 2);
			}
		}
		ctx.fill();
		ctx.restore();
	}
	function logicalSize() {
		const el = canvasEl.value;
		return {
			w: el?.clientWidth || 1,
			h: el?.clientHeight || 1
		};
	}
	function pointerNorm(e) {
		const el = canvasEl.value;
		if (!el) return {
			x: 0,
			y: 0
		};
		const r = el.getBoundingClientRect();
		return {
			x: clampToCanvas((e.clientX - r.left) / r.width),
			y: clampToCanvas((e.clientY - r.top) / r.height)
		};
	}
	let rafHandle = 0;
	function requestDraw() {
		if (rafHandle) return;
		rafHandle = requestAnimationFrame(() => {
			rafHandle = 0;
			drawCanvas();
		});
	}
	function measureWidth(ctx, s) {
		return ctx.measureText(s).width;
	}
	function drawCanvas() {
		const el = canvasEl.value;
		if (!el) return;
		const { w: W, h: H } = logicalSize();
		const dpr = window.devicePixelRatio || 1;
		const bw = Math.max(1, Math.round(W * dpr));
		const bh = Math.max(1, Math.round(H * dpr));
		if (el.width !== bw || el.height !== bh) {
			el.width = bw;
			el.height = bh;
		}
		const ctx = el.getContext("2d");
		if (!ctx) return;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, W, H);
		if (bgImage.value) {
			ctx.drawImage(bgImage.value, 0, 0, W, H);
			ctx.fillStyle = `rgba(0,0,0,${BG_DIM})`;
			ctx.fillRect(0, 0, W, H);
		}
		if (grid.value) drawDots(ctx, W, H);
		const aIdx = alwaysShowActive || focused.value || isNodeSelected.value ? activeIndex.value : -1;
		const order = state.value.regions.map((_, i) => i).filter((i) => i !== aIdx).reverse();
		if (aIdx >= 0 && aIdx < state.value.regions.length) order.push(aIdx);
		ctx.font = "bold 11px monospace";
		const tag_rects = tagRects(state.value.regions, W, H, (s) => measureWidth(ctx, s));
		for (const i of order) {
			const b = state.value.regions[i];
			const active = i === aIdx;
			const pal = b.palette.filter(Boolean);
			const col = regionColor(b);
			const x1 = b.x * W;
			const y1 = b.y * H;
			const x2 = (b.x + b.w) * W;
			const y2 = (b.y + b.h) * H;
			const w = x2 - x1;
			const h = y2 - y1;
			const hovered = i === hoverIndex.value || active;
			if (active) {
				ctx.fillStyle = "rgba(26,26,26,0.88)";
				ctx.fillRect(x1, y1, w, h);
			}
			ctx.fillStyle = col + (hovered ? "3a" : "22");
			ctx.fillRect(x1, y1, w, h);
			const lw = active ? 2 : hovered ? 1.5 : 1;
			ctx.strokeStyle = col;
			ctx.lineWidth = lw;
			ctx.strokeRect(x1 + lw / 2, y1 + lw / 2, w - lw, h - lw);
			if (pal.length) {
				const sw = w / pal.length;
				const sh = 7;
				for (let p = 0; p < pal.length; p++) {
					const sx = x1 + Math.round(p * sw);
					ctx.fillStyle = pal[p];
					ctx.fillRect(sx, y1, x1 + Math.round((p + 1) * sw) - sx, sh);
				}
			}
			ctx.save();
			ctx.beginPath();
			ctx.rect(x1, y1, w, h);
			ctx.clip();
			let body = b.desc || "";
			if (b.type === "text" && b.text) body = `"${b.text}"` + (body ? ` — ${body}` : "");
			if (body) {
				ctx.font = "12px monospace";
				ctx.fillStyle = readableTextColor(col);
				const pad = 4;
				const lh = 14;
				let ty = y1 + 15 + 12;
				for (const line of wrapLines(ctx, body, w - 8)) {
					if (ty > y1 + h) break;
					ctx.fillText(line, x1 + pad, ty);
					ty += lh;
				}
			}
			const tr = tag_rects[i];
			ctx.font = "bold 11px monospace";
			ctx.fillStyle = col;
			ctx.fillRect(tr.x, tr.y, tr.w, 14);
			if (i === hoverTagIndex.value) {
				ctx.fillStyle = "rgba(255,255,255,0.25)";
				ctx.fillRect(tr.x, tr.y, tr.w, 14);
				ctx.strokeStyle = "#fff";
				ctx.lineWidth = 1;
				ctx.strokeRect(tr.x + .5, tr.y + .5, tr.w - 1, 13);
			}
			ctx.fillStyle = textOnColor(col);
			ctx.fillText(tr.tag, tr.x + 4, tr.y + 11);
			ctx.restore();
		}
	}
	function wrapLines(ctx, text, maxW) {
		const out = [];
		for (const para of text.split("\n")) {
			let line = "";
			for (const word of para.split(/\s+/)) {
				if (!word) continue;
				const test = line ? `${line} ${word}` : word;
				if (line && ctx.measureText(test).width > maxW) {
					out.push(line);
					line = word;
				} else line = test;
			}
			out.push(line);
		}
		return out;
	}
	const hitTestPoint = (mN) => {
		const { w: W, h: H } = logicalSize();
		const cands = boxesAt(state.value.regions, mN.x, mN.y, HANDLE_PX, W, H, activeIndex.value);
		if (!cands.length) return null;
		return cands.find((c) => c.index === activeIndex.value && c.mode !== "move") || cands[0];
	};
	const titleAt = (mN) => {
		const el = canvasEl.value;
		if (!el) return null;
		const ctx = el.getContext("2d");
		if (!ctx) return null;
		const { w: W, h: H } = logicalSize();
		const rects = tagRects(state.value.regions, W, H, (s) => measureWidth(ctx, s));
		const px = mN.x * W;
		const py = mN.y * H;
		for (let i = state.value.regions.length - 1; i >= 0; i--) {
			const r = rects[i];
			if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
		}
		return null;
	};
	function pickForSelection(mN, cycle) {
		const { w: W, h: H } = logicalSize();
		const cands = boxesAt(state.value.regions, mN.x, mN.y, HANDLE_PX, W, H, activeIndex.value);
		if (!cands.length) return null;
		const activeResize = cands.find((c) => c.index === activeIndex.value && c.mode !== "move");
		if (activeResize && !cycle) return activeResize;
		const ti = titleAt(mN);
		if (ti !== null && !cycle) return {
			index: ti,
			mode: "move"
		};
		if (cycle && cands.length > 1) return cands[(cands.findIndex((c) => c.index === activeIndex.value) + 1) % cands.length];
		return cands.find((c) => c.index === activeIndex.value && c.mode !== "move") || cands[0];
	}
	function onPointerDown(e) {
		if (e.button !== 0) return;
		canvasEl.value?.focus();
		hoverTagIndex.value = null;
		hoverIndex.value = null;
		const mN = pointerNorm(e);
		const hit = pickForSelection(mN, e.altKey);
		if (!hit && atBoxLimit.value) return;
		if (hit) {
			activeIndex.value = hit.index;
			dragMode.value = hit.mode;
			boxAtStart.value = { ...state.value.regions[hit.index] };
		} else {
			dragMode.value = "draw";
			const nb = {
				x: mN.x,
				y: mN.y,
				w: 0,
				h: 0,
				type: "obj",
				text: "",
				desc: "",
				palette: []
			};
			state.value.regions.push(nb);
			activeIndex.value = state.value.regions.length - 1;
			boxAtStart.value = { ...nb };
		}
		drawing.value = true;
		dragStartNorm.value = mN;
		canvasEl.value?.setPointerCapture(e.pointerId);
		e.preventDefault();
		requestDraw();
	}
	function onDocPointerMove(e) {
		if (!drawing.value || !boxAtStart.value || !dragStartNorm.value || !dragMode.value) return;
		const mN = pointerNorm(e);
		const dx = mN.x - dragStartNorm.value.x;
		const dy = mN.y - dragStartNorm.value.y;
		const nb = applyDrag(dragMode.value, boxAtStart.value, dx, dy);
		state.value.regions[activeIndex.value] = snapRegion(nb, dragMode.value);
		requestDraw();
	}
	function onDocPointerUp(e) {
		if (!drawing.value) return;
		drawing.value = false;
		canvasEl.value?.releasePointerCapture(e.pointerId);
		const b = state.value.regions[activeIndex.value];
		if (b.w < .005 || b.h < .005) removeRegion(activeIndex.value);
		commitEdit();
	}
	function onCanvasPointerMove(e) {
		if (drawing.value) onDocPointerMove(e);
		else onPointerMove(e);
	}
	function onPointerMove(e) {
		if (drawing.value) return;
		const mN = pointerNorm(e);
		const ti = titleAt(mN);
		const hit = hitTestPoint(mN);
		const hb = ti !== null ? ti : hit ? hit.index : null;
		pointerOverBox.value = pickForSelection(mN, false) !== null;
		if (ti !== hoverTagIndex.value || hb !== hoverIndex.value) {
			hoverTagIndex.value = ti;
			hoverIndex.value = hb;
			requestDraw();
		}
	}
	function onPointerLeave() {
		if (hoverTagIndex.value !== null || hoverIndex.value !== null) {
			hoverTagIndex.value = null;
			hoverIndex.value = null;
			requestDraw();
		}
	}
	const atBoxLimit = computed(() => maxBoxes !== void 0 && state.value.regions.length >= maxBoxes);
	const canvasCursor = computed(() => {
		if (hoverTagIndex.value !== null) return "pointer";
		if (atBoxLimit.value && !pointerOverBox.value) return "not-allowed";
		return "crosshair";
	});
	function onDoubleClick(e) {
		e.preventDefault();
		const mN = pointerNormFromMouse(e);
		const { w: W, h: H } = logicalSize();
		const cands = boxesAt(state.value.regions, mN.x, mN.y, HANDLE_PX, W, H, activeIndex.value);
		const target = cands.find((c) => c.index === activeIndex.value) ?? cands.at(0);
		if (!target) return;
		openInlineEditor(target.index);
	}
	function pointerNormFromMouse(e) {
		const el = canvasEl.value;
		if (!el) return {
			x: 0,
			y: 0
		};
		const r = el.getBoundingClientRect();
		return {
			x: clampToCanvas((e.clientX - r.left) / r.width),
			y: clampToCanvas((e.clientY - r.top) / r.height)
		};
	}
	function openInlineEditor(index) {
		const b = state.value.regions[index];
		activeIndex.value = index;
		const { w: W, h: H } = logicalSize();
		const w = Math.min(W, Math.max(70, b.w * W));
		const h = Math.min(H, Math.max(42, b.h * H));
		const left = Math.max(0, Math.min(b.x * W, W - w));
		const top = Math.max(0, Math.min(b.y * H, H - h));
		inlineEditor.value = {
			value: b.desc || "",
			index,
			style: {
				left: `${left}px`,
				top: `${top}px`,
				width: `${w}px`,
				height: `${h}px`,
				borderColor: b.palette.find(Boolean) || "#46b4e6"
			}
		};
		nextTick(() => {
			inlineEditorEl.value?.focus();
			inlineEditorEl.value?.select();
		});
	}
	function onInlineKeyDown(e) {
		if (e.key === "Escape") inlineEditor.value = null;
		else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) commitInlineEditor();
	}
	function commitInlineEditor() {
		const ed = inlineEditor.value;
		if (!ed) return;
		const b = state.value.regions[ed.index];
		b.desc = ed.value;
		inlineEditor.value = null;
		commitEdit();
	}
	function onCanvasKeyDown(e) {
		if (drawing.value) return;
		const idx = activeIndex.value;
		if ((e.key === "Delete" || e.key === "Backspace") && idx >= 0) {
			e.preventDefault();
			e.stopPropagation();
			removeRegion(idx);
			commitEdit();
		}
	}
	function removeRegion(i) {
		state.value.regions.splice(i, 1);
		if (!state.value.regions.length) activeIndex.value = -1;
		else if (i <= activeIndex.value) activeIndex.value = Math.max(0, activeIndex.value - 1);
	}
	function updateRegion(index, field, value) {
		if (!hasRegion(index)) return;
		state.value.regions[index][field] = value;
		commitEdit(field === "type" ? void 0 : `${field}:${index}`);
	}
	function hasRegion(index) {
		return index >= 0 && index < state.value.regions.length;
	}
	function selectRegion(index) {
		if (hasRegion(index)) activeIndex.value = index;
	}
	function deleteRegion(index) {
		if (!hasRegion(index)) return;
		removeRegion(index);
		commitEdit();
	}
	function clearAll() {
		state.value.regions = [];
		activeIndex.value = -1;
		incomingPending.value = false;
		setLastIncoming([]);
		commitEdit();
	}
	function syncState() {
		modelValue.value = toBoundingBoxes(state.value.regions, widthValue.value, heightValue.value);
		requestDraw();
	}
	function restoreRegions(value) {
		if (!isRegionList(value)) return;
		replaceRegions(value);
		syncState();
	}
	function replaceRegions(regions) {
		state.value.regions = regions;
		activeIndex.value = Math.min(Math.max(activeIndex.value, regions.length ? 0 : -1), regions.length - 1);
		inlineEditor.value = null;
	}
	function adoptExternalValue(boxes) {
		if (drawing.value) return;
		const current = toBoundingBoxes(state.value.regions, widthValue.value, heightValue.value);
		if (isEqual(boxes, current)) return;
		const regions = regionsWithinLimit(boxes);
		replaceRegions(regions);
		if (regions.length < boxes.length) syncState();
		syncBaseline();
		requestDraw();
	}
	const { canUndo, canRedo, undo, redo, commit, syncBaseline } = useWidgetValueHistory({
		scope: () => widgetHistoryScope(toValue(id), nodeId),
		read: () => state.value.regions,
		apply: restoreRegions
	});
	function commitEdit(mergeKey) {
		syncState();
		commit(mergeKey);
	}
	watch([canvasWidth, canvasHeight], () => requestDraw());
	watch(modelValue, adoptExternalValue);
	watch(() => state.value.regions.length, () => requestDraw());
	watch([isNodeSelected, activeIndex], () => requestDraw());
	watch([widthValue, heightValue], () => syncState(), { flush: "post" });
	watch(litegraphNode, (node) => {
		const props = node?.properties;
		if (props && typeof props.bboxGrid === "boolean") grid.value = props.bboxGrid;
	}, { immediate: true });
	const gridBus = useEventBus(gridBusKey);
	gridBus.on(({ widgetId, enabled }) => {
		if (widgetId === widgetHistoryScope(toValue(id), nodeId)?.widgetId) grid.value = enabled;
	});
	watch(grid, (enabled) => {
		const props = litegraphNode.value?.properties;
		if (props) props.bboxGrid = enabled;
		const widgetId = widgetHistoryScope(toValue(id), nodeId)?.widgetId;
		if (widgetId) gridBus.emit({
			widgetId,
			enabled
		});
		requestDraw();
	});
	const { backgroundConnected, backgroundUrl, incomingBoxes } = useBoundingBoxesSources(litegraphNode, nodeId);
	watch([litegraphNode, backgroundConnected], ([node, hidden]) => {
		for (const widget of node?.widgets ?? []) if (widget.name === "width" || widget.name === "height") widget.hidden = hidden;
	}, { immediate: true });
	function applyImageDimensions(naturalWidth, naturalHeight) {
		const node = litegraphNode.value;
		if (!node) return;
		const snap = (v) => Math.max(DIMENSION_STEP, Math.round(v / DIMENSION_STEP) * DIMENSION_STEP);
		const targetW = snap(naturalWidth);
		const targetH = snap(naturalHeight);
		const widthWidget = node.widgets?.find((w) => w.name === "width");
		const heightWidget = node.widgets?.find((w) => w.name === "height");
		if (widthWidget && widthWidget.value !== targetW) {
			widthWidget.value = targetW;
			widthWidget.callback?.(targetW);
		}
		if (heightWidget && heightWidget.value !== targetH) {
			heightWidget.value = targetH;
			heightWidget.callback?.(targetH);
		}
	}
	const backgroundLoading = ref(false);
	watch(backgroundUrl, (url, _, onCleanup) => {
		backgroundLoading.value = !!url;
		if (!url) {
			bgImage.value = null;
			requestDraw();
			return;
		}
		let stale = false;
		onCleanup(() => {
			stale = true;
		});
		const img = new Image();
		img.crossOrigin = "anonymous";
		img.onload = () => {
			if (stale) return;
			bgImage.value = img;
			applyImageDimensions(img.naturalWidth, img.naturalHeight);
			backgroundLoading.value = false;
			requestDraw();
		};
		img.onerror = () => {
			if (!stale) backgroundLoading.value = false;
		};
		img.src = url;
	}, { immediate: true });
	function lastIncomingWidget() {
		return litegraphNode.value?.widgets?.find((w) => w.name === "last_incoming");
	}
	function lastIncomingValue() {
		const value = lastIncomingWidget()?.value;
		return Array.isArray(value) && value.every(isBoundingBox) ? value : [];
	}
	function setLastIncoming(boxes) {
		const widget = lastIncomingWidget();
		if (!widget) return;
		const next = cloneDeep(boxes);
		widget.value = next;
		widget.callback?.(next);
	}
	function applyIncomingBoxes(incoming, apply = true) {
		if (!incoming || drawing.value) return;
		const applied = lastIncomingValue();
		if (isEqual(incoming, applied)) return;
		if (!apply) {
			if (!applied.length && state.value.regions.length) setLastIncoming(incoming);
			return;
		}
		state.value.regions = regionsWithinLimit(incoming);
		activeIndex.value = state.value.regions.length ? 0 : -1;
		setLastIncoming(incoming);
		commitEdit();
	}
	if (state.value.regions.length < modelValue.value.length) syncState();
	applyIncomingBoxes(incomingBoxes.value, false);
	watch(incomingBoxes, (incoming) => {
		if (backgroundLoading.value) incomingPending.value = true;
		else applyIncomingBoxes(incoming);
	});
	watch(backgroundLoading, (loading) => {
		if (loading || !incomingPending.value) return;
		incomingPending.value = false;
		applyIncomingBoxes(incomingBoxes.value);
	});
	nextTick(() => requestDraw());
	onBeforeUnmount(() => {
		if (rafHandle) cancelAnimationFrame(rafHandle);
	});
	return {
		canvasStyle,
		containedCanvasStyle,
		canvasCursor,
		focused,
		activeRegion,
		hasRegions,
		inlineEditor,
		maxColors: MAX_ELEMENT_COLORS,
		onPointerDown,
		onCanvasPointerMove,
		onDocPointerUp,
		onPointerLeave,
		onDoubleClick,
		onCanvasKeyDown,
		onInlineKeyDown,
		commitInlineEditor,
		regions: computed(() => state.value.regions),
		activeIndex: readonly(activeIndex),
		selectRegion,
		deleteRegion,
		updateRegion,
		clearAll,
		canUndo,
		canRedo,
		undo,
		redo,
		grid
	};
}
// src/components/boundingBoxes/BoundingBoxesEditor.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = {
	key: 0,
	class: "shrink-0 px-1 font-mono text-sm text-muted-foreground @max-[20rem]:px-0",
	"data-testid": "bounding-boxes-count"
};
var _hoisted_2 = { "aria-hidden": "true" };
var _hoisted_3 = { class: "sr-only" };
var _hoisted_4 = {
	key: 0,
	class: "flex w-80 shrink-0 flex-col overflow-y-auto border-l bg-background p-3"
};
var _hoisted_5 = {
	key: 1,
	class: "px-1 text-muted-foreground"
};
var _hoisted_6 = {
	key: 1,
	class: "px-1 text-muted-foreground"
};
var narrowButtonClass = "@max-[20rem]:px-1.5";
var narrowHiddenClass = "@max-[20rem]:hidden";
var actionBtnClass = "flex shrink-0 gap-1.5 border-0 px-2 py-1 outline-none hover:bg-muted";
// src/components/boundingBoxes/BoundingBoxesEditor.vue
var BoundingBoxesEditor_default = /* @__PURE__ */ defineComponent({
	__name: "BoundingBoxesEditor",
	props: /*@__PURE__*/ mergeModels({
		nodeId: {},
		widgetId: {},
		fullscreen: {
			type: Boolean,
			default: false
		}
	}, {
		"modelValue": { default: () => [] },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const layouts = {
			inline: {
				root: "widget-expands size-full flex-col gap-1",
				stage: "@container flex-col",
				toolbar: "min-h-9 flex-wrap rounded-t-sm border border-b-0 border-node-border bg-input px-2",
				canvas: "w-full rounded-b-sm border border-t-0 border-node-border"
			},
			fullscreen: {
				root: "min-h-0 flex-1",
				stage: "@container-size min-w-0 flex-1 items-center justify-center p-4",
				toolbar: "",
				canvas: "rounded-sm border border-node-border"
			}
		};
		const modelValue = useModel(__props, "modelValue");
		const layout = __props.fullscreen ? layouts.fullscreen : layouts.inline;
		const maxBoxes = widgetOptions(__props.widgetId).max_boxes;
		const canvasEl = useTemplateRef("canvasEl");
		const inlineEditorEl = useTemplateRef("inlineEditorEl");
		const { canvasStyle, containedCanvasStyle, canvasCursor, focused, activeRegion, hasRegions, inlineEditor, maxColors, onPointerDown, onCanvasPointerMove, onDocPointerUp, onPointerLeave, onDoubleClick, onCanvasKeyDown, onInlineKeyDown, commitInlineEditor, regions, activeIndex, selectRegion, deleteRegion, updateRegion, clearAll, canUndo, canRedo, undo, redo, grid } = useBoundingBoxes(__props.nodeId, {
			canvasEl,
			inlineEditorEl,
			modelValue,
			widgetId: () => __props.widgetId,
			alwaysShowActive: __props.fullscreen,
			maxBoxes
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				class: normalizeClass(unref(cn)("flex select-none", unref(layout).root)),
				"data-testid": "bounding-boxes",
				onPointerdown: _cache[22] || (_cache[22] = withModifiers(() => {}, ["stop"]))
			}, [createBaseVNode("div", { class: normalizeClass(unref(cn)("flex", unref(layout).stage)) }, [(openBlock(), createBlock(Teleport, {
				defer: "",
				to: `#${unref(BOUNDING_BOXES_HEADER_ACTIONS_ID)}`,
				disabled: !__props.fullscreen
			}, [createBaseVNode("div", { class: normalizeClass(unref(cn)("flex items-center gap-1 @max-[20rem]:gap-0.5", unref(layout).toolbar)) }, [
				createVNode(unref(Button_default), {
					variant: "textonly",
					size: "unset",
					"aria-pressed": unref(grid),
					"aria-label": _ctx.$t("boundingBoxes.grid"),
					class: normalizeClass(unref(cn)("shrink-0 gap-1.5 px-2 py-1", narrowButtonClass, unref(grid) && "bg-muted")),
					onClick: _cache[0] || (_cache[0] = ($event) => grid.value = !unref(grid))
				}, {
					default: withCtx(() => [_cache[23] || (_cache[23] = createBaseVNode("i", { class: "icon-[lucide--grid-3x3]" }, null, -1)), createBaseVNode("span", { class: normalizeClass(narrowHiddenClass) }, toDisplayString(_ctx.$t("boundingBoxes.grid")), 1)]),
					_: 1
				}, 8, [
					"aria-pressed",
					"aria-label",
					"class"
				]),
				unref(maxBoxes) !== void 0 ? (openBlock(), createElementBlock("span", _hoisted_1, [createBaseVNode("span", _hoisted_2, toDisplayString(unref(regions).length) + "/" + toDisplayString(unref(maxBoxes)), 1), createBaseVNode("span", _hoisted_3, toDisplayString(_ctx.$t("boundingBoxes.boxCount", {
					current: unref(regions).length,
					max: unref(maxBoxes)
				}, unref(maxBoxes))), 1)])) : createCommentVNode("", true),
				createVNode(WidgetHistoryButtons_default, {
					class: "ml-auto",
					"can-undo": unref(canUndo),
					"can-redo": unref(canRedo),
					onUndo: unref(undo),
					onRedo: unref(redo)
				}, null, 8, [
					"can-undo",
					"can-redo",
					"onUndo",
					"onRedo"
				]),
				createVNode(unref(Button_default), {
					variant: "textonly",
					size: "unset",
					"aria-label": _ctx.$t("boundingBoxes.clearAll"),
					class: normalizeClass(unref(cn)(actionBtnClass, narrowButtonClass)),
					onClick: unref(clearAll)
				}, {
					default: withCtx(() => [_cache[24] || (_cache[24] = createBaseVNode("i", { class: "icon-[lucide--trash-2]" }, null, -1)), createBaseVNode("span", { class: normalizeClass(narrowHiddenClass) }, toDisplayString(_ctx.$t("boundingBoxes.clearAll")), 1)]),
					_: 1
				}, 8, [
					"aria-label",
					"class",
					"onClick"
				]),
				renderSlot(_ctx.$slots, "toolbar-end")
			], 2)], 8, ["to", "disabled"])), createBaseVNode("div", {
				class: normalizeClass(unref(cn)("relative shrink-0 overflow-hidden bg-background", unref(layout).canvas)),
				style: normalizeStyle(__props.fullscreen ? unref(containedCanvasStyle) : unref(canvasStyle))
			}, [createBaseVNode("canvas", {
				ref_key: "canvasEl",
				ref: canvasEl,
				tabindex: "0",
				class: "absolute inset-0 size-full rounded-sm outline-none",
				style: normalizeStyle({ cursor: unref(canvasCursor) }),
				onPointerdown: _cache[1] || (_cache[1] = (...args) => unref(onPointerDown) && unref(onPointerDown)(...args)),
				onPointermove: _cache[2] || (_cache[2] = (...args) => unref(onCanvasPointerMove) && unref(onCanvasPointerMove)(...args)),
				onPointerup: _cache[3] || (_cache[3] = (...args) => unref(onDocPointerUp) && unref(onDocPointerUp)(...args)),
				onPointercancel: _cache[4] || (_cache[4] = (...args) => unref(onDocPointerUp) && unref(onDocPointerUp)(...args)),
				onPointerleave: _cache[5] || (_cache[5] = (...args) => unref(onPointerLeave) && unref(onPointerLeave)(...args)),
				onLostpointercapture: _cache[6] || (_cache[6] = (...args) => unref(onDocPointerUp) && unref(onDocPointerUp)(...args)),
				onDblclick: _cache[7] || (_cache[7] = (...args) => unref(onDoubleClick) && unref(onDoubleClick)(...args)),
				onKeydown: _cache[8] || (_cache[8] = (...args) => unref(onCanvasKeyDown) && unref(onCanvasKeyDown)(...args)),
				onFocus: _cache[9] || (_cache[9] = ($event) => focused.value = true),
				onBlur: _cache[10] || (_cache[10] = ($event) => focused.value = false)
			}, null, 36), unref(inlineEditor) ? withDirectives((openBlock(), createElementBlock("textarea", {
				key: 0,
				ref_key: "inlineEditorEl",
				ref: inlineEditorEl,
				"onUpdate:modelValue": _cache[11] || (_cache[11] = ($event) => unref(inlineEditor).value = $event),
				class: "absolute resize-none rounded-sm border-2 bg-black/90 p-1 font-mono text-xs text-white outline-none",
				style: normalizeStyle(unref(inlineEditor).style),
				"data-capture-wheel": "true",
				onKeydown: _cache[12] || (_cache[12] = withModifiers((...args) => unref(onInlineKeyDown) && unref(onInlineKeyDown)(...args), ["stop"])),
				onBlur: _cache[13] || (_cache[13] = (...args) => unref(commitInlineEditor) && unref(commitInlineEditor)(...args))
			}, null, 36)), [[vModelText, unref(inlineEditor).value]]) : createCommentVNode("", true)], 6)], 2), __props.fullscreen ? (openBlock(), createElementBlock("div", _hoisted_4, [unref(hasRegions) ? (openBlock(), createBlock(BoundingBoxesRegionList_default, {
				key: 0,
				regions: unref(regions),
				"active-index": unref(activeIndex),
				"max-colors": unref(maxColors),
				onSelect: unref(selectRegion),
				onDelete: unref(deleteRegion),
				"onUpdate:type": _cache[14] || (_cache[14] = (index, type) => unref(updateRegion)(index, "type", type)),
				"onUpdate:text": _cache[15] || (_cache[15] = (index, text) => unref(updateRegion)(index, "text", text)),
				"onUpdate:desc": _cache[16] || (_cache[16] = (index, desc) => unref(updateRegion)(index, "desc", desc)),
				"onUpdate:palette": _cache[17] || (_cache[17] = (index, palette) => unref(updateRegion)(index, "palette", palette))
			}, null, 8, [
				"regions",
				"active-index",
				"max-colors",
				"onSelect",
				"onDelete"
			])) : (openBlock(), createElementBlock("div", _hoisted_5, toDisplayString(_ctx.$t("boundingBoxes.drawRegionHint")), 1))])) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [unref(activeRegion) ? (openBlock(), createBlock(BoundingBoxesRegionForm_default, {
				key: 0,
				region: unref(activeRegion),
				"max-colors": unref(maxColors),
				"onUpdate:type": _cache[18] || (_cache[18] = ($event) => unref(updateRegion)(unref(activeIndex), "type", $event)),
				"onUpdate:text": _cache[19] || (_cache[19] = ($event) => unref(updateRegion)(unref(activeIndex), "text", $event)),
				"onUpdate:desc": _cache[20] || (_cache[20] = ($event) => unref(updateRegion)(unref(activeIndex), "desc", $event)),
				"onUpdate:palette": _cache[21] || (_cache[21] = ($event) => unref(updateRegion)(unref(activeIndex), "palette", $event))
			}, null, 8, ["region", "max-colors"])) : unref(hasRegions) ? (openBlock(), createElementBlock("div", _hoisted_6, toDisplayString(_ctx.$t("boundingBoxes.clickRegionToEdit")), 1)) : createCommentVNode("", true)], 64))], 34);
		};
	}
});
export { BOUNDING_BOXES_HEADER_ACTIONS_ID as n, BoundingBoxesEditor_default as t };
