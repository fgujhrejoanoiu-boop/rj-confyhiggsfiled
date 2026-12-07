import { r as __name, t as __commonJSMin } from "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, St as watch, T as withKeys, U as createVNode, Wt as toValue, Xt as normalizeStyle, Zt as toDisplayString, bt as useSlots, it as onBeforeUnmount, pt as renderSlot, st as onMounted, ut as openBlock, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { $n as useBreakpoints } from "./vendor-reka-ui-CdjMsLQH.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { t as DialogTitle_default } from "./DialogTitle-B0XWzFI2.js";
// packages/design-system/src/components/layout/BaseModalLayout.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = ["inert", "aria-hidden"];
var _hoisted_2 = {
	"data-component-id": "LeftPanelHeader",
	class: "flex h-18 w-full shrink-0 items-center-safe gap-2 pr-3 pl-6"
};
var _hoisted_3 = { class: "flex flex-col overflow-hidden bg-background" };
var _hoisted_4 = { class: "flex min-h-0 flex-1 flex-col" };
var _hoisted_5 = ["inert", "aria-hidden"];
var _hoisted_6 = { class: "flex h-full w-72 min-w-72 flex-col bg-card" };
var _hoisted_7 = {
	"data-component-id": "RightPanelHeader",
	class: "flex h-18 shrink-0 items-center gap-2 px-6"
};
var _hoisted_8 = {
	key: 0,
	class: "flex-1 text-base font-semibold select-none"
};
var _hoisted_9 = {
	key: 1,
	class: "flex-1"
};
var _hoisted_10 = { class: "min-h-0 flex-1 overflow-y-auto" };
// packages/design-system/src/components/layout/BaseModalLayout.vue
var BaseModalLayout_default = /* @__PURE__ */ defineComponent({
	__name: "BaseModalLayout",
	props: /*@__PURE__*/ mergeModels({
		contentTitle: {},
		labels: {},
		rightPanelTitle: {},
		size: { default: "lg" },
		leftPanelWidth: { default: "14rem" },
		contentPadding: { default: "default" },
		headerPadding: { default: "default" },
		closeButtonVariant: {},
		closeIcon: { default: "icon-[lucide--x]" }
	}, {
		"rightPanelOpen": {
			type: Boolean,
			default: false
		},
		"rightPanelOpenModifiers": {}
	}),
	emits: /*@__PURE__*/ mergeModels(["close"], ["update:rightPanelOpen"]),
	setup(__props, { expose: __expose, emit: __emit }) {
		const SIZE_CLASSES = {
			md: "h-[80vh] w-[90vw] max-w-[1400px]",
			lg: "h-[80vh] max-h-[1026px] w-[90vw] max-w-[1280px] min-[1450px]:max-w-[1724px] min-[3000px]:max-h-[1320px] min-[3000px]:max-w-[2200px]"
		};
		const emit = __emit;
		const sizeClasses = computed(() => SIZE_CLASSES[__props.size]);
		const isRightPanelOpen = useModel(__props, "rightPanelOpen");
		const slots = useSlots();
		const hasLeftPanel = computed(() => !!slots.leftPanel);
		const hasRightPanel = computed(() => !!slots.rightPanel);
		const notMobile = useBreakpoints({ md: 880 }).greater("md");
		const isLeftPanelOpen = ref(true);
		const mobileMenuOpen = ref(false);
		const contentContainer = ref(null);
		watch(notMobile, (isDesktop) => {
			if (!isDesktop) mobileMenuOpen.value = false;
		});
		const showLeftPanel = computed(() => {
			return notMobile.value ? isLeftPanelOpen.value : mobileMenuOpen.value;
		});
		const headerClass = computed(() => cn("flex w-full items-center justify-between gap-2", __props.headerPadding === "symmetric" ? "px-6 py-5" : "h-18 px-6"));
		const headerContentClass = computed(() => cn("flex min-w-0 flex-1 gap-2", __props.headerPadding === "symmetric" && "min-h-10 items-center"));
		const contentContainerClass = computed(() => cn("flex scrollbar-custom min-h-0 flex-1 flex-col overflow-y-auto", __props.contentPadding === "default" && "px-6 pt-0 pb-10", __props.contentPadding === "compact" && "px-6 pt-0 pb-2"));
		const gridStyle = computed(() => ({ gridTemplateColumns: hasRightPanel.value ? `${hasLeftPanel.value && showLeftPanel.value ? __props.leftPanelWidth : "0rem"} 1fr ${isRightPanelOpen.value ? "18rem" : "0rem"}` : `${hasLeftPanel.value && showLeftPanel.value ? __props.leftPanelWidth : "0rem"} 1fr` }));
		const toggleLeftPanel = () => {
			if (notMobile.value) isLeftPanelOpen.value = !isLeftPanelOpen.value;
			else mobileMenuOpen.value = !mobileMenuOpen.value;
		};
		const toggleRightPanel = () => {
			isRightPanelOpen.value = !isRightPanelOpen.value;
		};
		function handleEscape(event) {
			const target = event.target;
			if (!(target instanceof HTMLElement)) return;
			if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || target.isContentEditable) return;
			if (isRightPanelOpen.value) {
				event.stopPropagation();
				isRightPanelOpen.value = false;
			}
		}
		__expose({
			getContentScrollTop: () => contentContainer.value?.scrollTop ?? 0,
			setContentScrollTop: (scrollTop) => {
				if (contentContainer.value) contentContainer.value.scrollTop = scrollTop;
			}
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				class: normalizeClass(unref(cn)("relative overflow-hidden rounded-2xl border bg-background shadow-lg", sizeClasses.value)),
				onKeydownCapture: withKeys(handleEscape, ["esc"])
			}, [createBaseVNode("div", {
				class: "grid size-full transition-[grid-template-columns] duration-300 ease-out",
				style: normalizeStyle(gridStyle.value)
			}, [
				createBaseVNode("nav", {
					class: "flex h-full flex-col overflow-hidden bg-card",
					inert: !showLeftPanel.value,
					"aria-hidden": !showLeftPanel.value
				}, [createBaseVNode("header", _hoisted_2, [renderSlot(_ctx.$slots, "leftPanelHeaderTitle"), !unref(notMobile) && showLeftPanel.value ? (openBlock(), createBlock(unref(Button_default), {
					key: 0,
					size: "lg",
					class: "ml-auto w-10 p-0",
					"aria-label": __props.labels.hideLeftPanel,
					onClick: toggleLeftPanel
				}, {
					default: withCtx(() => [..._cache[2] || (_cache[2] = [createBaseVNode("i", { class: "icon-[lucide--panel-left-close]" }, null, -1)])]),
					_: 1
				}, 8, ["aria-label"])) : createCommentVNode("", true)]), renderSlot(_ctx.$slots, "leftPanel")], 8, _hoisted_1),
				createBaseVNode("div", _hoisted_3, [_ctx.$slots.header ? (openBlock(), createElementBlock("header", {
					key: 0,
					class: normalizeClass(headerClass.value)
				}, [
					createBaseVNode("div", { class: normalizeClass(headerContentClass.value) }, [!unref(notMobile) && !showLeftPanel.value ? (openBlock(), createBlock(unref(Button_default), {
						key: 0,
						size: "lg",
						class: "w-10 p-0",
						"aria-label": __props.labels.showLeftPanel,
						onClick: toggleLeftPanel
					}, {
						default: withCtx(() => [..._cache[3] || (_cache[3] = [createBaseVNode("i", { class: "icon-[lucide--panel-left]" }, null, -1)])]),
						_: 1
					}, 8, ["aria-label"])) : createCommentVNode("", true), renderSlot(_ctx.$slots, "header")], 2),
					renderSlot(_ctx.$slots, "header-right-area"),
					!isRightPanelOpen.value ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [hasRightPanel.value ? (openBlock(), createBlock(unref(Button_default), {
						key: 0,
						size: "lg",
						class: "w-10 p-0",
						"aria-label": __props.labels.showRightPanel,
						onClick: toggleRightPanel
					}, {
						default: withCtx(() => [..._cache[4] || (_cache[4] = [createBaseVNode("i", { class: "icon-[lucide--panel-right]" }, null, -1)])]),
						_: 1
					}, 8, ["aria-label"])) : createCommentVNode("", true), createVNode(unref(Button_default), {
						size: "lg",
						class: "w-10",
						variant: __props.closeButtonVariant,
						"aria-label": __props.labels.close,
						onClick: _cache[0] || (_cache[0] = ($event) => emit("close"))
					}, {
						default: withCtx(() => [createBaseVNode("i", { class: normalizeClass(__props.closeIcon) }, null, 2)]),
						_: 1
					}, 8, ["variant", "aria-label"])], 64)) : createCommentVNode("", true)
				], 2)) : createCommentVNode("", true), createBaseVNode("main", _hoisted_4, [
					renderSlot(_ctx.$slots, "contentFilter"),
					createVNode(unref(DialogTitle_default), { class: normalizeClass(unref(cn)("px-6 pt-2 pb-6 text-2xl font-normal capitalize select-none", hasLeftPanel.value && "sr-only")) }, {
						default: withCtx(() => [createTextVNode(toDisplayString(__props.contentTitle), 1)]),
						_: 1
					}, 8, ["class"]),
					createBaseVNode("div", {
						ref_key: "contentContainer",
						ref: contentContainer,
						"data-testid": "base-modal-content",
						class: normalizeClass(contentContainerClass.value)
					}, [renderSlot(_ctx.$slots, "content")], 2)
				])]),
				hasRightPanel.value ? (openBlock(), createElementBlock("aside", {
					key: 0,
					class: "overflow-hidden",
					inert: !isRightPanelOpen.value,
					"aria-hidden": !isRightPanelOpen.value
				}, [createBaseVNode("div", _hoisted_6, [createBaseVNode("header", _hoisted_7, [
					__props.rightPanelTitle ? (openBlock(), createElementBlock("h2", _hoisted_8, toDisplayString(__props.rightPanelTitle), 1)) : (openBlock(), createElementBlock("div", _hoisted_9, [renderSlot(_ctx.$slots, "rightPanelHeaderTitle")])),
					renderSlot(_ctx.$slots, "rightPanelHeaderActions"),
					createVNode(unref(Button_default), {
						size: "lg",
						class: "w-10 p-0",
						"aria-label": __props.labels.hideRightPanel,
						onClick: toggleRightPanel
					}, {
						default: withCtx(() => [..._cache[5] || (_cache[5] = [createBaseVNode("i", { class: "icon-[lucide--panel-right-close]" }, null, -1)])]),
						_: 1
					}, 8, ["aria-label"]),
					createVNode(unref(Button_default), {
						size: "lg",
						class: "w-10 p-0",
						variant: __props.closeButtonVariant,
						"aria-label": __props.labels.close,
						onClick: _cache[1] || (_cache[1] = ($event) => emit("close"))
					}, {
						default: withCtx(() => [createBaseVNode("i", { class: normalizeClass(__props.closeIcon) }, null, 2)]),
						_: 1
					}, 8, ["variant", "aria-label"])
				]), createBaseVNode("div", _hoisted_10, [renderSlot(_ctx.$slots, "rightPanel")])])], 8, _hoisted_5)) : createCommentVNode("", true)
			], 4)], 34);
		};
	}
});
// node_modules/.pnpm/@babel+runtime@7.29.10/node_modules/@babel/runtime/helpers/esm/arrayWithHoles.js
function _arrayWithHoles(r) {
	if (Array.isArray(r)) return r;
}
// node_modules/.pnpm/@babel+runtime@7.29.10/node_modules/@babel/runtime/helpers/esm/iterableToArrayLimit.js
function _iterableToArrayLimit(r, l) {
	var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (null != t) {
		var e;
		var n;
		var i;
		var u;
		var a = [];
		var f = !0;
		var o = !1;
		try {
			if (i = (t = t.call(r)).next, 0 === l) {
				if (Object(t) !== t) return;
				f = !1;
			} else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0);
		} catch (r) {
			o = !0, n = r;
		} finally {
			try {
				if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return;
			} finally {
				if (o) throw n;
			}
		}
		return a;
	}
}
// node_modules/.pnpm/@babel+runtime@7.29.10/node_modules/@babel/runtime/helpers/esm/arrayLikeToArray.js
function _arrayLikeToArray$2(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
__name(_arrayLikeToArray$2, "_arrayLikeToArray");
// node_modules/.pnpm/@babel+runtime@7.29.10/node_modules/@babel/runtime/helpers/esm/unsupportedIterableToArray.js
function _unsupportedIterableToArray$2(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray$2(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray$2(r, a) : void 0;
	}
}
__name(_unsupportedIterableToArray$2, "_unsupportedIterableToArray");
// node_modules/.pnpm/@babel+runtime@7.29.10/node_modules/@babel/runtime/helpers/esm/nonIterableRest.js
function _nonIterableRest() {
	throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
// node_modules/.pnpm/@babel+runtime@7.29.10/node_modules/@babel/runtime/helpers/esm/slicedToArray.js
function _slicedToArray(r, e) {
	return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray$2(r, e) || _nonIterableRest();
}
// node_modules/.pnpm/bind-event-listener@3.0.0/node_modules/bind-event-listener/dist/bind.js
var require_bind = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.bind = void 0;
	function bind(target, _a) {
		var type = _a.type;
		var listener = _a.listener;
		var options = _a.options;
		target.addEventListener(type, listener, options);
		return function unbind() {
			target.removeEventListener(type, listener, options);
		};
	}
	exports.bind = bind;
}));
// node_modules/.pnpm/bind-event-listener@3.0.0/node_modules/bind-event-listener/dist/bind-all.js
var require_bind_all = /* @__PURE__ */ __commonJSMin(((exports, module, this$1) => {
	var __assign = this$1 && this$1.__assign || function() {
		__assign = Object.assign || function(t) {
			for (var s, i = 1, n = arguments.length; i < n; i++) {
				s = arguments[i];
				for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p)) t[p] = s[p];
			}
			return t;
		};
		return __assign.apply(this, arguments);
	};
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.bindAll = void 0;
	var bind_1 = require_bind();
	function toOptions(value) {
		if (typeof value === "undefined") return;
		if (typeof value === "boolean") return { capture: value };
		return value;
	}
	function getBinding(original, sharedOptions) {
		if (sharedOptions == null) return original;
		return __assign(__assign({}, original), { options: __assign(__assign({}, toOptions(sharedOptions)), toOptions(original.options)) });
	}
	function bindAll(target, bindings, sharedOptions) {
		var unbinds = bindings.map(function(original) {
			var binding = getBinding(original, sharedOptions);
			return (0, bind_1.bind)(target, binding);
		});
		return function unbindAll() {
			unbinds.forEach(function(unbind) {
				return unbind();
			});
		};
	}
	exports.bindAll = bindAll;
}));
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/honey-pot-fix/honey-pot-data-attribute.js
var import_dist = (/* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.bindAll = exports.bind = void 0;
	var bind_1 = require_bind();
	Object.defineProperty(exports, "bind", {
		enumerable: true,
		get: function() {
			return bind_1.bind;
		}
	});
	var bind_all_1 = require_bind_all();
	Object.defineProperty(exports, "bindAll", {
		enumerable: true,
		get: function() {
			return bind_all_1.bindAll;
		}
	});
})))();
var honeyPotDataAttribute = "data-pdnd-honey-pot";
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/honey-pot-fix/is-honey-pot-element.js
function isHoneyPotElement(target) {
	return target instanceof Element && target.hasAttribute("data-pdnd-honey-pot");
}
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/honey-pot-fix/get-element-from-point-without-honey-pot.js
function getElementFromPointWithoutHoneypot(client) {
	var _document$elementsFro2 = _slicedToArray(document.elementsFromPoint(client.x, client.y), 2);
	var top = _document$elementsFro2[0];
	var second = _document$elementsFro2[1];
	if (!top) return null;
	if (isHoneyPotElement(top)) return second !== null && second !== void 0 ? second : null;
	return top;
}
// node_modules/.pnpm/@babel+runtime@7.29.10/node_modules/@babel/runtime/helpers/esm/typeof.js
function _typeof(o) {
	"@babel/helpers - typeof";
	return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(o) {
		return typeof o;
	} : function(o) {
		return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
	}, _typeof(o);
}
// node_modules/.pnpm/@babel+runtime@7.29.10/node_modules/@babel/runtime/helpers/esm/toPrimitive.js
function toPrimitive(t, e) {
	if ("object" != _typeof(t) || !t) return t;
	var r;
	if ("undefined" != typeof Symbol && void 0 !== (r = t[Symbol.toPrimitive])) {
		var i = r.call(t, e || "default");
		if ("object" != _typeof(i)) return i;
		throw new TypeError("@@toPrimitive must return a primitive value.");
	}
	return ("string" === e ? String : Number)(t);
}
// node_modules/.pnpm/@babel+runtime@7.29.10/node_modules/@babel/runtime/helpers/esm/toPropertyKey.js
function toPropertyKey(t) {
	var i = toPrimitive(t, "string");
	return "symbol" == _typeof(i) ? i : i + "";
}
// node_modules/.pnpm/@babel+runtime@7.29.10/node_modules/@babel/runtime/helpers/esm/defineProperty.js
function _defineProperty(e, r, t) {
	return (r = toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
		value: t,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[r] = t, e;
}
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/util/max-z-index.js
var maxZIndex = 2147483647;
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/util/popover-reset-styles.js
/**
* Resets user agent styles for `[popover]` elements.
*
* Browsers apply these defaults to popovers (per the WHATWG HTML spec rendering section):
* - `inset: 0` + `margin: auto` → centers the popover in the viewport
* - `border: solid` → visible border
* - `padding: 0.25em` → internal spacing
* - `overflow: auto` → scrollbars when content overflows
* - `color: CanvasText` + `background-color: Canvas` → system theme colors
*
* This object neutralizes those defaults so the popover behaves like a plain
* positioned element. `width` and `height` (UA default: `fit-content`) are not
* reset here because consumers set their own dimensions.
*/
var popoverResetUserAgentStyles = {
	inset: "unset",
	border: "none",
	padding: 0,
	margin: 0,
	overflow: "visible",
	color: "inherit",
	background: "transparent"
};
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/public-utils/once.js
/** Provide a function that you only ever want to be called a single time */
function once(fn) {
	var cache = null;
	return function wrapped() {
		if (!cache) {
			for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) args[_key] = arguments[_key];
			cache = { result: fn.apply(this, args) };
		}
		return cache.result;
	};
}
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/util/supports-popover.js
/**
* Returns `true` if the browser supports the Popover API (top-layer).
*
* When supported, elements with `popover="manual"` can be promoted to the
* browser's top layer via `element.showPopover()`, which is more reliable
* than `z-index` for ensuring an element renders above everything else.
*
* @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
*/
var supportsPopover = once(function supportsPopover() {
	return typeof HTMLElement !== "undefined" && typeof HTMLElement.prototype.showPopover === "function";
});
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/honey-pot-fix/make-honey-pot-fix.js
function ownKeys$3(e, r) {
	var t = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var o = Object.getOwnPropertySymbols(e);
		r && (o = o.filter(function(r) {
			return Object.getOwnPropertyDescriptor(e, r).enumerable;
		})), t.push.apply(t, o);
	}
	return t;
}
__name(ownKeys$3, "ownKeys");
function _objectSpread$3(e) {
	for (var r = 1; r < arguments.length; r++) {
		var t = null != arguments[r] ? arguments[r] : {};
		r % 2 ? ownKeys$3(Object(t), !0).forEach(function(r) {
			_defineProperty(e, r, t[r]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys$3(Object(t)).forEach(function(r) {
			Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r));
		});
	}
	return e;
}
__name(_objectSpread$3, "_objectSpread");
var honeyPotSize = 2;
var halfHoneyPotSize = honeyPotSize / 2;
/**
* `clientX` and `clientY` can be in sub pixels (eg `2.332`)
* However, browser hitbox testing is commonly do to the closest pixel.
*
* → https://issues.chromium.org/issues/40940531
*
* To be sure that the honey pot will be over the `client` position,
* we `.floor()` `clientX` and`clientY` and then make it `2px` in size.
**/
function floorToClosestPixel(point) {
	return {
		x: Math.floor(point.x),
		y: Math.floor(point.y)
	};
}
/**
* We want to make sure the honey pot sits around the users position.
* This seemed to be the most resilient while testing.
*/
function pullBackByHalfHoneyPotSize(point) {
	return {
		x: point.x - halfHoneyPotSize,
		y: point.y - halfHoneyPotSize
	};
}
/**
* Prevent the honey pot from changing the window size.
* This is super unlikely to occur, but just being safe.
*/
function preventGoingBackwardsOffScreen(point) {
	return {
		x: Math.max(point.x, 0),
		y: Math.max(point.y, 0)
	};
}
/**
* Prevent the honey pot from changing the window size.
* This is super unlikely to occur, but just being safe.
*/
function preventGoingForwardsOffScreen(point) {
	return {
		x: Math.min(point.x, window.innerWidth - honeyPotSize),
		y: Math.min(point.y, window.innerHeight - honeyPotSize)
	};
}
/**
* Create a `2x2` `DOMRect` around the `client` position
*/
function getHoneyPotRectFor(_ref) {
	var client = _ref.client;
	var point = preventGoingForwardsOffScreen(preventGoingBackwardsOffScreen(pullBackByHalfHoneyPotSize(floorToClosestPixel(client))));
	return DOMRect.fromRect({
		x: point.x,
		y: point.y,
		width: honeyPotSize,
		height: honeyPotSize
	});
}
function getRectStyles(_ref2) {
	var clientRect = _ref2.clientRect;
	return {
		left: "".concat(clientRect.left, "px"),
		top: "".concat(clientRect.top, "px"),
		width: "".concat(clientRect.width, "px"),
		height: "".concat(clientRect.height, "px")
	};
}
function isWithin(_ref3) {
	var client = _ref3.client;
	var clientRect = _ref3.clientRect;
	return client.x >= clientRect.x && client.x <= clientRect.x + clientRect.width && client.y >= clientRect.y && client.y <= clientRect.y + clientRect.height;
}
/**
* The honey pot fix is designed to get around a painful bug in all browsers.
*
* [Overview](https://www.youtube.com/watch?v=udE9qbFTeQg)
*
* **Background**
*
* When a drag starts, browsers incorrectly think that the users pointer is
* still depressed where the drag started. Any element that goes under this position
* will be entered into, causing `"mouseenter"` events and `":hover"` styles to be applied.
*
* _This is a violation of the spec_
*
* > "From the moment that the user agent is to initiate the drag-and-drop operation,
* > until the end 	of the drag-and-drop operation, device input events
* > (e.g. mouse and keyboard events) must be suppressed."
* >
* > - https://html.spec.whatwg.org/multipage/dnd.html#drag-and-drop-processing-model
*
* _Some impacts_
*
* - `":hover"` styles being applied where they shouldn't (looks messy)
* - components such as tooltips responding to `"mouseenter"` can show during a drag,
*   and on an element the user isn't even over
*
* Bug: https://issues.chromium.org/issues/41129937
*
* **Honey pot fix**
*
* 1. Create an element where the browser thinks the depressed pointer is
*    to absorb the incorrect pointer events
* 2. Remove that element when it is no longer needed
*/
function mountHoneyPot(_ref4) {
	var initial = _ref4.initial;
	var element = document.createElement("div");
	element.setAttribute(honeyPotDataAttribute, "true");
	if (supportsPopover()) element.setAttribute("popover", "manual");
	var clientRect = getHoneyPotRectFor({ client: initial });
	Object.assign(element.style, _objectSpread$3(_objectSpread$3({ position: "fixed" }, supportsPopover() ? popoverResetUserAgentStyles : { zIndex: maxZIndex }), {}, {
		backgroundColor: "transparent",
		padding: 0,
		margin: 0,
		boxSizing: "border-box",
		pointerEvents: "auto"
	}, getRectStyles({ clientRect })));
	document.body.appendChild(element);
	if (supportsPopover()) element.showPopover();
	/**
	*  🦊 In firefox we can get `"pointermove"` events after the drag
	* has started, which is a spec violation.
	* The final `"pointermove"` will reveal where the "depressed" position
	* is for our honey pot fix.
	*/
	var unbindPointerMove = (0, import_dist.bind)(window, {
		type: "pointermove",
		listener: function listener(event) {
			clientRect = getHoneyPotRectFor({ client: {
				x: event.clientX,
				y: event.clientY
			} });
			Object.assign(element.style, getRectStyles({ clientRect }));
		},
		options: { capture: true }
	});
	return function finish(_ref5) {
		var current = _ref5.current;
		unbindPointerMove();
		if (isWithin({
			client: current,
			clientRect
		})) {
			element.remove();
			return;
		}
		function cleanup() {
			unbindPostDragEvents();
			element.remove();
		}
		var unbindPostDragEvents = (0, import_dist.bindAll)(window, [
			{
				type: "pointerdown",
				listener: cleanup
			},
			{
				type: "pointermove",
				listener: cleanup
			},
			{
				type: "focusin",
				listener: cleanup
			},
			{
				type: "focusout",
				listener: cleanup
			},
			{
				type: "dragstart",
				listener: cleanup
			},
			{
				type: "dragenter",
				listener: cleanup
			},
			{
				type: "dragover",
				listener: cleanup
			}
		], { capture: true });
	};
}
function makeHoneyPotFix() {
	var latestPointerMove = null;
	function bindEvents() {
		latestPointerMove = null;
		return (0, import_dist.bind)(window, {
			type: "pointermove",
			listener: function listener(event) {
				latestPointerMove = {
					x: event.clientX,
					y: event.clientY
				};
			},
			options: { capture: true }
		});
	}
	function getOnPostDispatch() {
		var finish = null;
		return function onPostEvent(_ref6) {
			var eventName = _ref6.eventName;
			var payload = _ref6.payload;
			if (eventName === "onDragStart") {
				var input = payload.location.initial.input;
				finish = mountHoneyPot({ initial: latestPointerMove !== null && latestPointerMove !== void 0 ? latestPointerMove : {
					x: input.clientX,
					y: input.clientY
				} });
			}
			if (eventName === "onDrop") {
				var _finish;
				var _input = payload.location.current.input;
				(_finish = finish) === null || _finish === void 0 || _finish({ current: {
					x: _input.clientX,
					y: _input.clientY
				} });
				finish = null;
				latestPointerMove = null;
			}
		};
	}
	return {
		bindEvents,
		getOnPostDispatch
	};
}
// node_modules/.pnpm/@babel+runtime@7.29.10/node_modules/@babel/runtime/helpers/esm/arrayWithoutHoles.js
function _arrayWithoutHoles(r) {
	if (Array.isArray(r)) return _arrayLikeToArray$2(r);
}
// node_modules/.pnpm/@babel+runtime@7.29.10/node_modules/@babel/runtime/helpers/esm/iterableToArray.js
function _iterableToArray(r) {
	if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r);
}
// node_modules/.pnpm/@babel+runtime@7.29.10/node_modules/@babel/runtime/helpers/esm/nonIterableSpread.js
function _nonIterableSpread() {
	throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
// node_modules/.pnpm/@babel+runtime@7.29.10/node_modules/@babel/runtime/helpers/esm/toConsumableArray.js
function _toConsumableArray(r) {
	return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray$2(r) || _nonIterableSpread();
}
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/util/is-firefox.js
/**
* Returns `true` if a `Firefox` browser
* */
var isFirefox = once(function isFirefox() {
	return navigator.userAgent.includes("Firefox");
});
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/util/is-safari.js
/**
* Returns `true` if a `Safari` browser.
* Returns `true` if the browser is running on iOS (they are all Safari).
*
* Use `isSafariOnIOS` if you want to check if something is Safari + iOS
* */
var isSafari = once(function isSafari() {
	var userAgent = navigator.userAgent;
	return userAgent.includes("AppleWebKit") && !userAgent.includes("Chrome");
});
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/util/changing-window/count-events-for-safari.js
var symbols = {
	isLeavingWindow: Symbol("leaving"),
	isEnteringWindow: Symbol("entering")
};
function isLeavingWindowInSafari(_ref2) {
	var dragLeave = _ref2.dragLeave;
	if (!isSafari()) return false;
	return dragLeave.hasOwnProperty(symbols.isLeavingWindow);
}
(function fixSafari() {
	if (typeof window === "undefined") return;
	if (!isSafari()) return;
	function getInitialState() {
		return {
			enterCount: 0,
			isOverWindow: false
		};
	}
	var state = getInitialState();
	function resetState() {
		state = getInitialState();
	}
	(0, import_dist.bindAll)(window, [
		{
			type: "dragstart",
			listener: function listener() {
				state.enterCount = 0;
				state.isOverWindow = true;
			}
		},
		{
			type: "drop",
			listener: resetState
		},
		{
			type: "dragend",
			listener: resetState
		},
		{
			type: "dragenter",
			listener: function listener(event) {
				if (!state.isOverWindow && state.enterCount === 0) event[symbols.isEnteringWindow] = true;
				state.isOverWindow = true;
				state.enterCount++;
			}
		},
		{
			type: "dragleave",
			listener: function listener(event) {
				state.enterCount--;
				if (state.isOverWindow && state.enterCount === 0) {
					event[symbols.isLeavingWindow] = true;
					state.isOverWindow = false;
				}
			}
		}
	], { capture: true });
})();
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/util/changing-window/is-from-another-window.js
/**
* Does the `EventTarget` look like a `Node` based on "duck typing".
*
* Helpful when the `Node` might be outside of the current document
* so we cannot to an `target instanceof Node` check.
*/
function isNodeLike(target) {
	return "nodeName" in target;
}
/**
* Is an `EventTarget` a `Node` from another `window`?
*/
function isFromAnotherWindow(eventTarget) {
	return isNodeLike(eventTarget) && eventTarget.ownerDocument !== document;
}
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/util/changing-window/is-leaving-window.js
function isLeavingWindow(_ref) {
	var dragLeave = _ref.dragLeave;
	var type = dragLeave.type;
	var relatedTarget = dragLeave.relatedTarget;
	if (type !== "dragleave") return false;
	if (isSafari()) return isLeavingWindowInSafari({ dragLeave });
	if (relatedTarget == null) return true;
	/**
	* 🦊 Exception: `iframe` in Firefox (`125.0`)
	*
	* Case 1: parent `window` → child `iframe`
	* `dragLeave.relatedTarget` is element _inside_ the child `iframe`
	* (foreign element)
	*
	* Case 2: child `iframe` → parent `window`
	* `dragLeave.relatedTarget` is the `iframe` in the parent `window`
	* (foreign element)
	*/
	if (isFirefox()) return isFromAnotherWindow(relatedTarget);
	/**
	* 🌏 Exception: `iframe` in Chrome (`124.0`)
	*
	* Case 1: parent `window` → child `iframe`
	* `dragLeave.relatedTarget` is the `iframe` in the parent `window`
	*
	* Case 2: child `iframe` → parent `window`
	* `dragLeave.relatedTarget` is `null` *(standard check)*
	*/
	return relatedTarget instanceof HTMLIFrameElement;
}
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/util/detect-broken-drag.js
function getBindingsForBrokenDrags(_ref) {
	var onDragEnd = _ref.onDragEnd;
	return [{
		type: "pointermove",
		listener: function() {
			var callCount = 0;
			return function listener() {
				if (callCount < 20) {
					callCount++;
					return;
				}
				onDragEnd();
			};
		}()
	}, {
		type: "pointerdown",
		listener: onDragEnd
	}];
}
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/util/get-input.js
function getInput(event) {
	return {
		altKey: event.altKey,
		button: event.button,
		buttons: event.buttons,
		ctrlKey: event.ctrlKey,
		metaKey: event.metaKey,
		shiftKey: event.shiftKey,
		clientX: event.clientX,
		clientY: event.clientY,
		pageX: event.pageX,
		pageY: event.pageY
	};
}
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/ledger/dispatch-consumer-event.js
var scheduleOnDrag = function rafSchd(fn) {
	var lastArgs = [];
	var frameId = null;
	var wrapperFn = function wrapperFn() {
		for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) args[_key] = arguments[_key];
		lastArgs = args;
		if (frameId) return;
		frameId = requestAnimationFrame(function() {
			frameId = null;
			fn.apply(void 0, lastArgs);
		});
	};
	wrapperFn.cancel = function() {
		if (!frameId) return;
		cancelAnimationFrame(frameId);
		frameId = null;
	};
	return wrapperFn;
}(function(fn) {
	return fn();
});
var dragStart = function() {
	var scheduled = null;
	function schedule(fn) {
		scheduled = {
			frameId: requestAnimationFrame(function() {
				scheduled = null;
				fn();
			}),
			fn
		};
	}
	function flush() {
		if (scheduled) {
			cancelAnimationFrame(scheduled.frameId);
			scheduled.fn();
			scheduled = null;
		}
	}
	return {
		schedule,
		flush
	};
}();
function makeDispatch(_ref) {
	var source = _ref.source;
	var initial = _ref.initial;
	var dispatchEvent = _ref.dispatchEvent;
	var previous = { dropTargets: [] };
	function safeDispatch(args) {
		dispatchEvent(args);
		previous = { dropTargets: args.payload.location.current.dropTargets };
	}
	return {
		start: function start(_ref2) {
			var nativeSetDragImage = _ref2.nativeSetDragImage;
			var location = {
				current: initial,
				previous,
				initial
			};
			safeDispatch({
				eventName: "onGenerateDragPreview",
				payload: {
					source,
					location,
					nativeSetDragImage
				}
			});
			dragStart.schedule(function() {
				safeDispatch({
					eventName: "onDragStart",
					payload: {
						source,
						location
					}
				});
			});
		},
		dragUpdate: function dragUpdate(_ref3) {
			var current = _ref3.current;
			dragStart.flush();
			scheduleOnDrag.cancel();
			safeDispatch({
				eventName: "onDropTargetChange",
				payload: {
					source,
					location: {
						initial,
						previous,
						current
					}
				}
			});
		},
		drag: function drag(_ref4) {
			var current = _ref4.current;
			scheduleOnDrag(function() {
				dragStart.flush();
				safeDispatch({
					eventName: "onDrag",
					payload: {
						source,
						location: {
							initial,
							previous,
							current
						}
					}
				});
			});
		},
		drop: function drop(_ref5) {
			var current = _ref5.current;
			var updatedSourcePayload = _ref5.updatedSourcePayload;
			dragStart.flush();
			scheduleOnDrag.cancel();
			safeDispatch({
				eventName: "onDrop",
				payload: {
					source: updatedSourcePayload !== null && updatedSourcePayload !== void 0 ? updatedSourcePayload : source,
					location: {
						current,
						previous,
						initial
					}
				}
			});
		}
	};
}
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/ledger/lifecycle-manager.js
var globalState = { isActive: false };
function canStart() {
	return !globalState.isActive;
}
function getNativeSetDragImage(event) {
	if (event.dataTransfer) return event.dataTransfer.setDragImage.bind(event.dataTransfer);
	return null;
}
function hasHierarchyChanged(_ref) {
	var current = _ref.current;
	var next = _ref.next;
	if (current.length !== next.length) return true;
	for (var i = 0; i < current.length; i++) if (current[i].element !== next[i].element) return true;
	return false;
}
function start(_ref2) {
	var event = _ref2.event;
	var dragType = _ref2.dragType;
	var getDropTargetsOver = _ref2.getDropTargetsOver;
	var dispatchEvent = _ref2.dispatchEvent;
	if (!canStart()) return;
	var initial = getStartLocation({
		event,
		dragType,
		getDropTargetsOver
	});
	globalState.isActive = true;
	var state = { current: initial };
	setDropEffectOnEvent({
		event,
		current: initial.dropTargets
	});
	var dispatch = makeDispatch({
		source: dragType.payload,
		dispatchEvent,
		initial
	});
	function updateState(next) {
		var hasChanged = hasHierarchyChanged({
			current: state.current.dropTargets,
			next: next.dropTargets
		});
		state.current = next;
		if (hasChanged) dispatch.dragUpdate({ current: state.current });
	}
	function onUpdateEvent(event) {
		var input = getInput(event);
		var nextDropTargets = getDropTargetsOver({
			target: isHoneyPotElement(event.target) ? getElementFromPointWithoutHoneypot({
				x: input.clientX,
				y: input.clientY
			}) : event.target,
			input,
			source: dragType.payload,
			current: state.current.dropTargets
		});
		if (nextDropTargets.length) {
			event.preventDefault();
			setDropEffectOnEvent({
				event,
				current: nextDropTargets
			});
		}
		updateState({
			dropTargets: nextDropTargets,
			input
		});
	}
	function cancel() {
		if (state.current.dropTargets.length) updateState({
			dropTargets: [],
			input: state.current.input
		});
		dispatch.drop({
			current: state.current,
			updatedSourcePayload: null
		});
		finish();
	}
	function finish() {
		globalState.isActive = false;
		unbindEvents();
	}
	var unbindEvents = (0, import_dist.bindAll)(window, [
		{
			type: "dragover",
			listener: function listener(event) {
				onUpdateEvent(event);
				dispatch.drag({ current: state.current });
			}
		},
		{
			type: "dragenter",
			listener: onUpdateEvent
		},
		{
			type: "dragleave",
			listener: function listener(event) {
				if (!isLeavingWindow({ dragLeave: event })) return;
				/**
				* At this point we don't know if a drag is being cancelled,
				* or if a drag is leaving the `window`.
				*
				* Both have:
				*   1. "dragleave" (with `relatedTarget: null`)
				*   2. "dragend" (a "dragend" can occur when outside the `window`)
				*
				* **Clearing drop targets**
				*
				* For either case we are clearing the the drop targets
				*
				* - cancelling: we clear drop targets in `"dragend"` anyway
				* - leaving the `window`: we clear the drop targets (to clear stickiness)
				*
				* **Leaving the window and finishing the drag**
				*
				* _internal drags_
				*
				* - The drag continues when the user is outside the `window`
				*   and can resume if the user drags back over the `window`,
				*   or end when the user drops in an external `window`.
				* - We will get a `"dragend"`, or we can listen for other
				*   events to determine the drag is finished when the user re-enters the `window`).
				*
				* _external drags_
				*
				* - We conclude the drag operation.
				* - We have no idea if the user will drag back over the `window`,
				*   or if the drag ends elsewhere.
				* - We will create a new drag if the user re-enters the `window`.
				*
				* **Not updating `input`**
				*
				* 🐛 Bug[Chrome] the final `"dragleave"` has default input values (eg `clientX == 0`)
				* Workaround: intentionally not updating `input` in "dragleave"
				* rather than the users current input values
				* - [Conversation](https://twitter.com/alexandereardon/status/1642697633864241152)
				* - [Bug](https://bugs.chromium.org/p/chromium/issues/detail?id=1429937)
				**/
				updateState({
					input: state.current.input,
					dropTargets: []
				});
				if (dragType.startedFrom === "external") cancel();
			}
		},
		{
			type: "drop",
			listener: function listener(event) {
				state.current = {
					dropTargets: state.current.dropTargets,
					input: getInput(event)
				};
				/** If there are no drop targets, then we will get
				* a "drop" event if:
				* - `preventUnhandled()` is being used
				* - there is an unmanaged drop target (eg another library)
				* In these cases, it's up to the consumer
				* to handle the drop if it's not over one of our drop targets
				* - `preventUnhandled()` will cancel the "drop"
				* - unmanaged drop targets can handle the "drop" how they want to
				* We won't call `event.preventDefault()` in this call path */
				if (!state.current.dropTargets.length) {
					cancel();
					return;
				}
				event.preventDefault();
				setDropEffectOnEvent({
					event,
					current: state.current.dropTargets
				});
				dispatch.drop({
					current: state.current,
					updatedSourcePayload: dragType.type === "external" ? dragType.getDropPayload(event) : null
				});
				finish();
			}
		},
		{
			type: "dragend",
			listener: function listener(event) {
				state.current = {
					dropTargets: state.current.dropTargets,
					input: getInput(event)
				};
				cancel();
			}
		}
	].concat(_toConsumableArray(getBindingsForBrokenDrags({ onDragEnd: cancel }))), { capture: true });
	dispatch.start({ nativeSetDragImage: getNativeSetDragImage(event) });
}
function setDropEffectOnEvent(_ref3) {
	var _current$;
	var event = _ref3.event;
	var innerMost = (_current$ = _ref3.current[0]) === null || _current$ === void 0 ? void 0 : _current$.dropEffect;
	if (innerMost != null && event.dataTransfer) event.dataTransfer.dropEffect = innerMost;
}
function getStartLocation(_ref4) {
	var event = _ref4.event;
	var dragType = _ref4.dragType;
	var getDropTargetsOver = _ref4.getDropTargetsOver;
	var input = getInput(event);
	if (dragType.startedFrom === "external") return {
		input,
		dropTargets: []
	};
	return {
		input,
		dropTargets: getDropTargetsOver({
			input,
			source: dragType.payload,
			target: event.target,
			current: []
		})
	};
}
var lifecycle = {
	canStart,
	start
};
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/ledger/usage-ledger.js
var ledger = /* @__PURE__ */ new Map();
function registerUsage(_ref) {
	var typeKey = _ref.typeKey;
	var mount = _ref.mount;
	var entry = ledger.get(typeKey);
	if (entry) {
		entry.usageCount++;
		return entry;
	}
	var initial = {
		typeKey,
		unmount: mount(),
		usageCount: 1
	};
	ledger.set(typeKey, initial);
	return initial;
}
function register(args) {
	var entry = registerUsage(args);
	return function unregister() {
		entry.usageCount--;
		if (entry.usageCount > 0) return;
		entry.unmount();
		ledger.delete(args.typeKey);
	};
}
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/public-utils/combine.js
/** Create a new combined function that will call all the provided functions */
function combine() {
	for (var _len = arguments.length, fns = new Array(_len), _key = 0; _key < _len; _key++) fns[_key] = arguments[_key];
	return function cleanup() {
		fns.forEach(function(fn) {
			return fn();
		});
	};
}
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/util/add-attribute.js
function addAttribute(element, _ref) {
	var attribute = _ref.attribute;
	var value = _ref.value;
	element.setAttribute(attribute, value);
	return function() {
		return element.removeAttribute(attribute);
	};
}
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/make-adapter/make-drop-target.js
function ownKeys$2(e, r) {
	var t = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var o = Object.getOwnPropertySymbols(e);
		r && (o = o.filter(function(r) {
			return Object.getOwnPropertyDescriptor(e, r).enumerable;
		})), t.push.apply(t, o);
	}
	return t;
}
__name(ownKeys$2, "ownKeys");
function _objectSpread$2(e) {
	for (var r = 1; r < arguments.length; r++) {
		var t = null != arguments[r] ? arguments[r] : {};
		r % 2 ? ownKeys$2(Object(t), !0).forEach(function(r) {
			_defineProperty(e, r, t[r]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys$2(Object(t)).forEach(function(r) {
			Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r));
		});
	}
	return e;
}
__name(_objectSpread$2, "_objectSpread");
function _createForOfIteratorHelper$1(r, e) {
	var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (!t) {
		if (Array.isArray(r) || (t = _unsupportedIterableToArray$1(r)) || e && r && "number" == typeof r.length) {
			t && (r = t);
			var _n = 0;
			var F = function F() {};
			return {
				s: F,
				n: function n() {
					return _n >= r.length ? { done: !0 } : {
						done: !1,
						value: r[_n++]
					};
				},
				e: function e(r) {
					throw r;
				},
				f: F
			};
		}
		throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
	}
	var o;
	var a = !0;
	var u = !1;
	return {
		s: function s() {
			t = t.call(r);
		},
		n: function n() {
			var r = t.next();
			return a = r.done, r;
		},
		e: function e(r) {
			u = !0, o = r;
		},
		f: function f() {
			try {
				a || null == t.return || t.return();
			} finally {
				if (u) throw o;
			}
		}
	};
}
__name(_createForOfIteratorHelper$1, "_createForOfIteratorHelper");
function _unsupportedIterableToArray$1(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray$1(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray$1(r, a) : void 0;
	}
}
__name(_unsupportedIterableToArray$1, "_unsupportedIterableToArray");
function _arrayLikeToArray$1(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
__name(_arrayLikeToArray$1, "_arrayLikeToArray");
function copyReverse(array) {
	return array.slice(0).reverse();
}
function makeDropTarget(_ref) {
	var typeKey = _ref.typeKey;
	var defaultDropEffect = _ref.defaultDropEffect;
	var registry = /* @__PURE__ */ new WeakMap();
	var dropTargetDataAtt = "data-drop-target-for-".concat(typeKey);
	var dropTargetSelector = "[".concat(dropTargetDataAtt, "]");
	function addToRegistry(args) {
		registry.set(args.element, args);
		return function() {
			return registry.delete(args.element);
		};
	}
	function dropTargetForConsumers(args) {
		return once(combine(addAttribute(args.element, {
			attribute: dropTargetDataAtt,
			value: "true"
		}), addToRegistry(args)));
	}
	function getActualDropTargets(_ref2) {
		var _args$getData;
		var _args$getData2;
		var _args$getDropEffect;
		var _args$getDropEffect2;
		var source = _ref2.source;
		var target = _ref2.target;
		var input = _ref2.input;
		var _ref2$result = _ref2.result;
		var result = _ref2$result === void 0 ? [] : _ref2$result;
		if (target == null) return result;
		if (!(target instanceof Element)) {
			if (target instanceof Node) return getActualDropTargets({
				source,
				target: target.parentElement,
				input,
				result
			});
			return result;
		}
		var closest = target.closest(dropTargetSelector);
		if (closest == null) return result;
		var args = registry.get(closest);
		if (args == null) return result;
		var feedback = {
			input,
			source,
			element: args.element
		};
		if (args.canDrop && !args.canDrop(feedback)) return getActualDropTargets({
			source,
			target: args.element.parentElement,
			input,
			result
		});
		var data = (_args$getData = (_args$getData2 = args.getData) === null || _args$getData2 === void 0 ? void 0 : _args$getData2.call(args, feedback)) !== null && _args$getData !== void 0 ? _args$getData : {};
		var dropEffect = (_args$getDropEffect = (_args$getDropEffect2 = args.getDropEffect) === null || _args$getDropEffect2 === void 0 ? void 0 : _args$getDropEffect2.call(args, feedback)) !== null && _args$getDropEffect !== void 0 ? _args$getDropEffect : defaultDropEffect;
		var record = {
			data,
			element: args.element,
			dropEffect,
			isActiveDueToStickiness: false
		};
		return getActualDropTargets({
			source,
			target: args.element.parentElement,
			input,
			result: [].concat(_toConsumableArray(result), [record])
		});
	}
	function notifyCurrent(_ref3) {
		var eventName = _ref3.eventName;
		var payload = _ref3.payload;
		var _iterator = _createForOfIteratorHelper$1(payload.location.current.dropTargets);
		var _step;
		try {
			for (_iterator.s(); !(_step = _iterator.n()).done;) {
				var _entry$eventName;
				var record = _step.value;
				var entry = registry.get(record.element);
				var args = _objectSpread$2(_objectSpread$2({}, payload), {}, { self: record });
				entry === null || entry === void 0 || (_entry$eventName = entry[eventName]) === null || _entry$eventName === void 0 || _entry$eventName.call(entry, args);
			}
		} catch (err) {
			_iterator.e(err);
		} finally {
			_iterator.f();
		}
	}
	var actions = {
		onGenerateDragPreview: notifyCurrent,
		onDrag: notifyCurrent,
		onDragStart: notifyCurrent,
		onDrop: notifyCurrent,
		onDropTargetChange: function onDropTargetChange(_ref4) {
			var payload = _ref4.payload;
			var isCurrent = new Set(payload.location.current.dropTargets.map(function(record) {
				return record.element;
			}));
			var visited = /* @__PURE__ */ new Set();
			var _iterator2 = _createForOfIteratorHelper$1(payload.location.previous.dropTargets);
			var _step2;
			try {
				for (_iterator2.s(); !(_step2 = _iterator2.n()).done;) {
					var _entry$onDropTargetCh;
					var record = _step2.value;
					visited.add(record.element);
					var entry = registry.get(record.element);
					var isOver = isCurrent.has(record.element);
					var args = _objectSpread$2(_objectSpread$2({}, payload), {}, { self: record });
					entry === null || entry === void 0 || (_entry$onDropTargetCh = entry.onDropTargetChange) === null || _entry$onDropTargetCh === void 0 || _entry$onDropTargetCh.call(entry, args);
					if (!isOver) {
						var _entry$onDragLeave;
						entry === null || entry === void 0 || (_entry$onDragLeave = entry.onDragLeave) === null || _entry$onDragLeave === void 0 || _entry$onDragLeave.call(entry, args);
					}
				}
			} catch (err) {
				_iterator2.e(err);
			} finally {
				_iterator2.f();
			}
			var _iterator3 = _createForOfIteratorHelper$1(payload.location.current.dropTargets);
			var _step3;
			try {
				for (_iterator3.s(); !(_step3 = _iterator3.n()).done;) {
					var _entry$onDropTargetCh2;
					var _entry$onDragEnter;
					var _record = _step3.value;
					if (visited.has(_record.element)) continue;
					var _args = _objectSpread$2(_objectSpread$2({}, payload), {}, { self: _record });
					var _entry = registry.get(_record.element);
					_entry === null || _entry === void 0 || (_entry$onDropTargetCh2 = _entry.onDropTargetChange) === null || _entry$onDropTargetCh2 === void 0 || _entry$onDropTargetCh2.call(_entry, _args);
					_entry === null || _entry === void 0 || (_entry$onDragEnter = _entry.onDragEnter) === null || _entry$onDragEnter === void 0 || _entry$onDragEnter.call(_entry, _args);
				}
			} catch (err) {
				_iterator3.e(err);
			} finally {
				_iterator3.f();
			}
		}
	};
	function dispatchEvent(args) {
		actions[args.eventName](args);
	}
	function getIsOver(_ref5) {
		var source = _ref5.source;
		var target = _ref5.target;
		var input = _ref5.input;
		var current = _ref5.current;
		var actual = getActualDropTargets({
			source,
			target,
			input
		});
		if (actual.length >= current.length) return actual;
		var lastCaptureOrdered = copyReverse(current);
		var actualCaptureOrdered = copyReverse(actual);
		var resultCaptureOrdered = [];
		for (var index = 0; index < lastCaptureOrdered.length; index++) {
			var _argsForLast$getIsSti;
			var last = lastCaptureOrdered[index];
			var fresh = actualCaptureOrdered[index];
			if (fresh != null) {
				resultCaptureOrdered.push(fresh);
				continue;
			}
			var parent = resultCaptureOrdered[index - 1];
			var lastParent = lastCaptureOrdered[index - 1];
			if ((parent === null || parent === void 0 ? void 0 : parent.element) !== (lastParent === null || lastParent === void 0 ? void 0 : lastParent.element)) break;
			var argsForLast = registry.get(last.element);
			if (!argsForLast) break;
			var feedback = {
				input,
				source,
				element: argsForLast.element
			};
			if (argsForLast.canDrop && !argsForLast.canDrop(feedback)) break;
			if (!((_argsForLast$getIsSti = argsForLast.getIsSticky) !== null && _argsForLast$getIsSti !== void 0 && _argsForLast$getIsSti.call(argsForLast, feedback))) break;
			resultCaptureOrdered.push(_objectSpread$2(_objectSpread$2({}, last), {}, { isActiveDueToStickiness: true }));
		}
		return copyReverse(resultCaptureOrdered);
	}
	return {
		dropTargetForConsumers,
		getIsOver,
		dispatchEvent
	};
}
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/make-adapter/make-monitor.js
function _createForOfIteratorHelper(r, e) {
	var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	if (!t) {
		if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) {
			t && (r = t);
			var _n = 0;
			var F = function F() {};
			return {
				s: F,
				n: function n() {
					return _n >= r.length ? { done: !0 } : {
						done: !1,
						value: r[_n++]
					};
				},
				e: function e(r) {
					throw r;
				},
				f: F
			};
		}
		throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
	}
	var o;
	var a = !0;
	var u = !1;
	return {
		s: function s() {
			t = t.call(r);
		},
		n: function n() {
			var r = t.next();
			return a = r.done, r;
		},
		e: function e(r) {
			u = !0, o = r;
		},
		f: function f() {
			try {
				a || null == t.return || t.return();
			} finally {
				if (u) throw o;
			}
		}
	};
}
function _unsupportedIterableToArray(r, a) {
	if (r) {
		if ("string" == typeof r) return _arrayLikeToArray(r, a);
		var t = {}.toString.call(r).slice(8, -1);
		return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0;
	}
}
function _arrayLikeToArray(r, a) {
	(null == a || a > r.length) && (a = r.length);
	for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	return n;
}
function ownKeys$1(e, r) {
	var t = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var o = Object.getOwnPropertySymbols(e);
		r && (o = o.filter(function(r) {
			return Object.getOwnPropertyDescriptor(e, r).enumerable;
		})), t.push.apply(t, o);
	}
	return t;
}
__name(ownKeys$1, "ownKeys");
function _objectSpread$1(e) {
	for (var r = 1; r < arguments.length; r++) {
		var t = null != arguments[r] ? arguments[r] : {};
		r % 2 ? ownKeys$1(Object(t), !0).forEach(function(r) {
			_defineProperty(e, r, t[r]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys$1(Object(t)).forEach(function(r) {
			Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r));
		});
	}
	return e;
}
__name(_objectSpread$1, "_objectSpread");
function makeMonitor() {
	var registry = /* @__PURE__ */ new Set();
	var dragging = null;
	function tryAddToActive(monitor) {
		if (!dragging) return;
		if (!monitor.canMonitor || monitor.canMonitor(dragging.canMonitorArgs)) dragging.active.add(monitor);
	}
	function monitorForConsumers(args) {
		var entry = _objectSpread$1({}, args);
		registry.add(entry);
		tryAddToActive(entry);
		function cleanup() {
			registry.delete(entry);
			if (dragging) dragging.active.delete(entry);
		}
		return once(cleanup);
	}
	function dispatchEvent(_ref) {
		var eventName = _ref.eventName;
		var payload = _ref.payload;
		if (eventName === "onGenerateDragPreview") {
			dragging = {
				canMonitorArgs: {
					initial: payload.location.initial,
					source: payload.source
				},
				active: /* @__PURE__ */ new Set()
			};
			var _iterator = _createForOfIteratorHelper(registry);
			var _step;
			try {
				for (_iterator.s(); !(_step = _iterator.n()).done;) {
					var monitor = _step.value;
					tryAddToActive(monitor);
				}
			} catch (err) {
				_iterator.e(err);
			} finally {
				_iterator.f();
			}
		}
		if (!dragging) return;
		var active = Array.from(dragging.active);
		for (var _i = 0, _active = active; _i < _active.length; _i++) {
			var _monitor = _active[_i];
			if (dragging.active.has(_monitor)) {
				var _monitor$eventName;
				(_monitor$eventName = _monitor[eventName]) === null || _monitor$eventName === void 0 || _monitor$eventName.call(_monitor, payload);
			}
		}
		if (eventName === "onDrop") {
			dragging.active.clear();
			dragging = null;
		}
	}
	return {
		dispatchEvent,
		monitorForConsumers
	};
}
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/make-adapter/make-adapter.js
function makeAdapter(_ref) {
	var typeKey = _ref.typeKey;
	var mount = _ref.mount;
	var dispatchEventToSource = _ref.dispatchEventToSource;
	var onPostDispatch = _ref.onPostDispatch;
	var defaultDropEffect = _ref.defaultDropEffect;
	var monitorAPI = makeMonitor();
	var dropTargetAPI = makeDropTarget({
		typeKey,
		defaultDropEffect
	});
	function dispatchEvent(args) {
		dispatchEventToSource === null || dispatchEventToSource === void 0 || dispatchEventToSource(args);
		dropTargetAPI.dispatchEvent(args);
		monitorAPI.dispatchEvent(args);
		onPostDispatch === null || onPostDispatch === void 0 || onPostDispatch(args);
	}
	function start(_ref2) {
		var event = _ref2.event;
		var dragType = _ref2.dragType;
		lifecycle.start({
			event,
			dragType,
			getDropTargetsOver: dropTargetAPI.getIsOver,
			dispatchEvent
		});
	}
	function registerUsage() {
		function mountAdapter() {
			return mount({
				canStart: lifecycle.canStart,
				start
			});
		}
		return register({
			typeKey,
			mount: mountAdapter
		});
	}
	return {
		registerUsage,
		dropTarget: dropTargetAPI.dropTargetForConsumers,
		monitor: monitorAPI.monitorForConsumers
	};
}
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/util/android.js
var isAndroid = once(function isAndroid() {
	return navigator.userAgent.toLocaleLowerCase().includes("android");
});
var androidFallbackText = "pdnd:android-fallback";
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/util/media-types/text-media-type.js
var textMediaType = "text/plain";
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/adapter/element-adapter-native-data-key.js
/**
* This key has been pulled into a separate module
* so that the external adapter does not need to import
* the element adapter
*/
var elementAdapterNativeDataKey = "application/vnd.pdnd";
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/adapter/element-adapter.js
var draggableRegistry = /* @__PURE__ */ new WeakMap();
function addToRegistry(args) {
	draggableRegistry.set(args.element, args);
	return function cleanup() {
		draggableRegistry.delete(args.element);
	};
}
var honeyPotFix = makeHoneyPotFix();
var adapter = makeAdapter({
	typeKey: "element",
	defaultDropEffect: "move",
	mount: function mount(api) {
		/**  Binding event listeners the `document` rather than `window` so that
		* this adapter always gets preference over the text adapter.
		* `document` is the first `EventTarget` under `window`
		* https://twitter.com/alexandereardon/status/1604658588311465985
		*/
		return combine(honeyPotFix.bindEvents(), (0, import_dist.bind)(document, {
			type: "dragstart",
			listener: function listener(event) {
				var _entry$dragHandle;
				var _entry$getInitialData;
				var _entry$getInitialData2;
				var _entry$dragHandle2;
				var _entry$getInitialData3;
				var _entry$getInitialData4;
				if (!api.canStart(event)) return;
				if (event.defaultPrevented) return;
				if (!event.dataTransfer) return;
				var target = event.target;
				if (!(target instanceof HTMLElement)) return;
				var entry = draggableRegistry.get(target);
				if (!entry) return;
				/**
				* A text selection drag _can_ have the `draggable` element be
				* the `event.target` if the user is dragging the text selection
				* from the `draggable`.
				*
				* To know if the `draggable` is being dragged, we look at whether any
				* `"text/plain"` data is being dragged. If it is, then a text selection
				* drag is occurring.
				*
				* This behaviour has been validated on:
				*
				* - Chrome@128 on Android@14
				* - Chrome@128 on iOS@17.6.1
				* - Chrome@128 on Windows@11
				* - Chrome@128 on MacOS@14.6.1
				* - Firefox@129 on Windows@11 (not possible for user to select text in a draggable)
				* - Firefox@129 on MacOS@14.6.1 (not possible for user to select text in a draggable)
				*
				* Note: Could usually just use: `event.dataTransfer.types.includes(textMediaType)`
				* but unfortunately ProseMirror is always setting `""` as the dragged text
				*
				* Note: Unfortunately editor is (heavily) leaning on the current functionality today
				* and unwinding it will be a decent amount of effort. So for now, a text selection
				* where the `event.target` is a `draggable` element will still trigger the
				* element adapter.
				*
				* // Future state:
				* if(event.dataTransfer.getData(textMediaType)) {
				* 	return;
				* }
				*
				*/
				var input = getInput(event);
				var feedback = {
					element: entry.element,
					dragHandle: (_entry$dragHandle = entry.dragHandle) !== null && _entry$dragHandle !== void 0 ? _entry$dragHandle : null,
					input
				};
				if (entry.canDrag && !entry.canDrag(feedback)) {
					event.preventDefault();
					return;
				}
				if (entry.dragHandle) {
					var over = getElementFromPointWithoutHoneypot({
						x: input.clientX,
						y: input.clientY
					});
					if (!entry.dragHandle.contains(over)) {
						event.preventDefault();
						return;
					}
				}
				/**
				*  **Goal**
				*  Pass information to other applications
				*
				* **Approach**
				*  Put data into the native data store
				*
				*  **What about the native adapter?**
				*  When the element adapter puts native data into the native data store
				*  the native adapter is not triggered in the current window,
				*  but a native adapter in an external window _can_ be triggered
				*
				*  **Why bake this into core?**
				*  This functionality could be pulled out and exposed inside of
				*  `onGenerateDragPreview`. But decided to make it a part of the
				*  base API as it felt like a common enough use case and ended
				*  up being a similar amount of code to include this function as
				*  it was to expose the hook for it
				*/
				var nativeData = (_entry$getInitialData = (_entry$getInitialData2 = entry.getInitialDataForExternal) === null || _entry$getInitialData2 === void 0 ? void 0 : _entry$getInitialData2.call(entry, feedback)) !== null && _entry$getInitialData !== void 0 ? _entry$getInitialData : null;
				if (nativeData) for (var _i = 0, _Object$entries = Object.entries(nativeData); _i < _Object$entries.length; _i++) {
					var _Object$entries$_i = _slicedToArray(_Object$entries[_i], 2);
					var key = _Object$entries$_i[0];
					var data = _Object$entries$_i[1];
					event.dataTransfer.setData(key, data !== null && data !== void 0 ? data : "");
				}
				/**
				*  📱 For Android devices, a drag operation will not start unless
				* "text/plain" or "text/uri-list" data exists in the native data store
				* https://twitter.com/alexandereardon/status/1732189803754713424
				*
				* Tested on:
				* Device: Google Pixel 5
				* Android version: 14 (November 5, 2023)
				* Chrome version: 120.0
				*/
				if (isAndroid() && !event.dataTransfer.types.includes("text/plain") && !event.dataTransfer.types.includes("text/uri-list")) event.dataTransfer.setData(textMediaType, androidFallbackText);
				/**
				* 1. Must set any media type for `iOS15` to work
				* 2. We are also doing adding data so that the native adapter
				* can know that the element adapter has handled this drag
				*
				* We used to wrap this `setData()` in a `try/catch` for Firefox,
				* but it looks like that was not needed.
				*
				* Tested using: https://codesandbox.io/s/checking-firefox-throw-behaviour-on-dragstart-qt8h4f
				*
				* - ✅ Firefox@70.0 (Oct 2019) on macOS Sonoma
				* - ✅ Firefox@70.0 (Oct 2019) on macOS Big Sur
				* - ✅ Firefox@70.0 (Oct 2019) on Windows 10
				*
				* // just checking a few more combinations to be super safe
				*
				* - ✅ Chrome@78 (Oct 2019) on macOS Big Sur
				* - ✅ Chrome@78 (Oct 2019) on Windows 10
				* - ✅ Safari@14.1 on macOS Big Sur
				*/
				event.dataTransfer.setData(elementAdapterNativeDataKey, "");
				var dragType = {
					type: "element",
					payload: {
						element: entry.element,
						dragHandle: (_entry$dragHandle2 = entry.dragHandle) !== null && _entry$dragHandle2 !== void 0 ? _entry$dragHandle2 : null,
						data: (_entry$getInitialData3 = (_entry$getInitialData4 = entry.getInitialData) === null || _entry$getInitialData4 === void 0 ? void 0 : _entry$getInitialData4.call(entry, feedback)) !== null && _entry$getInitialData3 !== void 0 ? _entry$getInitialData3 : {}
					},
					startedFrom: "internal"
				};
				api.start({
					event,
					dragType
				});
			}
		}));
	},
	dispatchEventToSource: function dispatchEventToSource(_ref) {
		var _draggableRegistry$ge;
		var _draggableRegistry$ge2;
		var eventName = _ref.eventName;
		var payload = _ref.payload;
		(_draggableRegistry$ge = draggableRegistry.get(payload.source.element)) === null || _draggableRegistry$ge === void 0 || (_draggableRegistry$ge2 = _draggableRegistry$ge[eventName]) === null || _draggableRegistry$ge2 === void 0 || _draggableRegistry$ge2.call(_draggableRegistry$ge, payload);
	},
	onPostDispatch: honeyPotFix.getOnPostDispatch()
});
var dropTargetForElements = adapter.dropTarget;
var monitorForElements = adapter.monitor;
function draggable(args) {
	return once(combine(adapter.registerUsage(), addToRegistry(args), addAttribute(args.element, {
		attribute: "draggable",
		value: "true"
	})));
}
/** Common event payload for all events */
/** A map containing payloads for all events */
/** Common event payload for all drop target events */
/** A map containing payloads for all events on drop targets */
/** Arguments given to all feedback functions (eg `canDrag()`) on for a `draggable()` */
/** Arguments given to all feedback functions (eg `canDrop()`) on a `dropTargetForElements()` */
/** Arguments given to all monitor feedback functions (eg `canMonitor()`) for a `monitorForElements` */
// node_modules/.pnpm/@atlaskit+pragmatic-drag-and-drop@1.8.1/node_modules/@atlaskit/pragmatic-drag-and-drop/dist/esm/public-utils/element/custom-native-drag-preview/set-custom-native-drag-preview.js
function ownKeys(e, r) {
	var t = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var o = Object.getOwnPropertySymbols(e);
		r && (o = o.filter(function(r) {
			return Object.getOwnPropertyDescriptor(e, r).enumerable;
		})), t.push.apply(t, o);
	}
	return t;
}
function _objectSpread(e) {
	for (var r = 1; r < arguments.length; r++) {
		var t = null != arguments[r] ? arguments[r] : {};
		r % 2 ? ownKeys(Object(t), !0).forEach(function(r) {
			_defineProperty(e, r, t[r]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function(r) {
			Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r));
		});
	}
	return e;
}
/** A function to remove the element that has been added to the `container`.
* @example () => ReactDOM.unmountComponentAtNode(container)
*/
/** A function that will render a preview element into a `container` `HTMLElement` */
/** By default we use the build in values for the native drag preview: {x: 0, y: 0} */
function defaultOffset() {
	return {
		x: 0,
		y: 0
	};
}
/** This function provides the ability to mount an element for it to be used as the native drag preview
*
* @example
* draggable({
*  onGenerateDragPreview: ({ nativeSetDragImage }) => {
*    setCustomNativeDragPreview({
*      render: ({ container }) => {
*        ReactDOM.render(<Preview item={item} />, container);
*        return () => ReactDOM.unmountComponentAtNode(container);
*      },
*      nativeSetDragImage,
*    });
*    },
* });
*/
function setCustomNativeDragPreview(_ref) {
	var render = _ref.render;
	var nativeSetDragImage = _ref.nativeSetDragImage;
	var _ref$getOffset = _ref.getOffset;
	var getOffset = _ref$getOffset === void 0 ? defaultOffset : _ref$getOffset;
	var container = document.createElement("div");
	if (supportsPopover()) container.setAttribute("popover", "manual");
	Object.assign(container.style, _objectSpread(_objectSpread({ position: "fixed" }, supportsPopover() ? popoverResetUserAgentStyles : { zIndex: maxZIndex }), {}, {
		top: 0,
		left: 0,
		pointerEvents: "none"
	}));
	document.body.append(container);
	if (supportsPopover()) container.showPopover();
	var unmount = render({ container });
	/**
	* Some frameworks (eg `react`) don't render into the container until the next microtask.
	* - This will run before the browser takes it's picture of the element
	* - This will run before the animation frame that removes `container`.
	* */
	queueMicrotask(function() {
		var previewOffset = getOffset({ container });
		/**
		* **Problem**
		* On `Safari@17.1` if a drag preview element has some opacity,
		* Safari will include elements behind the drag preview element
		* in the drag preview.
		* Bug: https://bugs.webkit.org/show_bug.cgi?id=266025
		*
		* **Fix**
		* We push the drag preview so it is _almost_ completely offscreen so that
		* there won't be any elements behind the drag preview element.
		* If the element is _completely_ offscreen, then the drag is cancelled by Safari.
		*
		* Using `-0.0001` so that any potential "see through" on the drag preview element
		* is effectively invisible 👻
		*
		* **Unsuccessful alternatives**
		* Setting a background color (eg "white") on the `container`
		* → Wrecks the opacity of the drag preview element
		*
		* Adding a parent element of the `container` with a background color (eg "white")
		* → Wrecks the opacity of the drag preview element
		*/
		/**
		* Update: this bug fix is no longer needed in `Safari@26.4` (and maybe earlier)
		* We can remove it in a future release
		*/
		if (isSafari()) {
			var rect = container.getBoundingClientRect();
			if (rect.width === 0) return;
			container.style.left = "-".concat(rect.width - 1e-4, "px");
		}
		nativeSetDragImage === null || nativeSetDragImage === void 0 || nativeSetDragImage(container, previewOffset.x, previewOffset.y);
	});
	function cleanup() {
		unbindMonitor();
		unmount === null || unmount === void 0 || unmount();
		document.body.removeChild(container);
	}
	var unbindMonitor = monitorForElements({
		onDragStart: cleanup,
		onDrop: cleanup
	});
}
// src/composables/usePragmaticDragAndDrop.ts
function usePragmaticDroppable(dropTargetElement, options) {
	let cleanup = () => {};
	onMounted(() => {
		cleanup = watch(() => toValue(dropTargetElement), (element, _previous, onCleanup) => {
			if (!element) return;
			onCleanup(dropTargetForElements({
				element,
				...options
			}));
		}, {
			immediate: true,
			flush: "post"
		});
	});
	onBeforeUnmount(() => {
		cleanup();
	});
}
function usePragmaticDraggable(draggableElement, options) {
	let cleanup = () => {};
	onMounted(() => {
		const element = toValue(draggableElement);
		if (!element) return;
		cleanup = draggable({
			element,
			...options
		});
	});
	onBeforeUnmount(() => {
		cleanup();
	});
}
// src/components/dialog/useModalLayoutLabels.ts
function useModalLayoutLabels() {
	const { t } = useI18n();
	return computed(() => ({
		showLeftPanel: t("g.showLeftPanel"),
		hideLeftPanel: t("g.hideLeftPanel"),
		showRightPanel: t("g.showRightPanel"),
		hideRightPanel: t("g.hideRightPanel"),
		close: t("g.closeDialog")
	}));
}
export { monitorForElements as a, setCustomNativeDragPreview as i, usePragmaticDraggable as n, BaseModalLayout_default as o, usePragmaticDroppable as r, useModalLayoutLabels as t };
