import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, Ft as reactive, G as defineComponent, I as createBlock, Kt as unref, L as createCommentVNode, Lt as ref, P as computed, St as watch, Yt as normalizeProps, et as mergeProps, pt as renderSlot, q as guardReactiveProps, st as onMounted, ut as openBlock, xt as useTemplateRef, z as createPropsRestProxy } from "./vendor-vue-core-xxWoVcO6.js";
import { An as injectDialogRootContext, Cn as DialogPortal_default$1, En as DialogContent_default$1, Fn as useForwardPropsEmits, Rn as ConfigProvider_default, kn as DialogRoot_default, wn as DialogOverlay_default$1, zn as injectConfigProviderContext, zr as useWindowSize } from "./vendor-reka-ui-CdjMsLQH.js";
import { i as cva } from "./Button-CoT2AfEN.js";
import { t as cn } from "./src-BVoFnOlM.js";
// packages/design-system/src/components/dialog/Dialog.vue
var Dialog_default = /* @__PURE__ */ defineComponent({
	__name: "Dialog",
	props: {
		open: { type: Boolean },
		defaultOpen: { type: Boolean },
		modal: { type: Boolean },
		unmountOnHide: { type: Boolean }
	},
	emits: ["update:open"],
	setup(__props, { emit: __emit }) {
		const forwarded = useForwardPropsEmits(__props, __emit);
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(DialogRoot_default), mergeProps({ "data-slot": "dialog" }, unref(forwarded)), {
				default: withCtx((slotProps) => [renderSlot(_ctx.$slots, "default", normalizeProps(guardReactiveProps(slotProps)))]),
				_: 3
			}, 16);
		};
	}
});
// packages/design-system/src/components/dialog/dialog.variants.ts
var dialogContentVariants = cva({
	base: "fixed flex flex-col outline-none data-[state=closed]:pointer-events-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
	variants: {
		surface: {
			card: "rounded-2xl border bg-background shadow-lg",
			none: ""
		},
		size: {
			sm: "sm:max-w-96",
			md: "sm:max-w-xl",
			lg: "sm:max-w-3xl",
			xl: "sm:max-w-5xl",
			full: "",
			fit: ""
		},
		maximized: {
			true: "inset-2 top-2 left-2 size-auto max-h-none max-w-none sm:max-w-none",
			false: "top-1/2 left-1/2 max-h-[85vh] w-[calc(100vw-1rem)] -translate-x-1/2 -translate-y-1/2"
		}
	},
	compoundVariants: [{
		size: "full",
		maximized: false,
		class: "h-[90vh] max-h-[90vh] w-[90vw] max-w-[90vw]"
	}, {
		size: "fit",
		maximized: false,
		class: "w-fit max-w-[calc(100vw-1rem)]"
	}],
	defaultVariants: {
		surface: "card",
		size: "md",
		maximized: false
	}
});
// packages/design-system/src/components/dialog/DialogContent.vue?vue&type=script&setup=true&lang.ts
var VIEWPORT_GUTTER_PX = 16;
// packages/design-system/src/components/dialog/DialogContent.vue
var DialogContent_default = /* @__PURE__ */ defineComponent({
	__name: "DialogContent",
	props: {
		forceMount: { type: Boolean },
		disableOutsidePointerEvents: { type: Boolean },
		asChild: { type: Boolean },
		as: {},
		class: {
			type: [
				Boolean,
				null,
				String,
				Object,
				Array
			],
			default: ""
		},
		maximized: {
			type: Boolean,
			default: false
		},
		growsDown: {
			type: Boolean,
			default: false
		},
		size: {},
		surface: {}
	},
	emits: [
		"escapeKeyDown",
		"pointerDownOutside",
		"focusOutside",
		"interactOutside",
		"openAutoFocus",
		"closeAutoFocus"
	],
	setup(__props, { emit: __emit }) {
		const restProps = createPropsRestProxy(__props, [
			"class",
			"maximized",
			"growsDown",
			"size",
			"surface"
		]);
		const forwarded = useForwardPropsEmits(restProps, __emit);
		const content = useTemplateRef("content");
		const openedHeight = ref();
		const { height: viewportHeight } = useWindowSize();
		function centeredTop(height) {
			return Math.max(VIEWPORT_GUTTER_PX, (viewportHeight.value - height) / 2);
		}
		const openedTop = ref();
		const pinnedTop = computed(() => {
			if (openedTop.value === void 0 || openedHeight.value === void 0) return;
			return Math.min(openedTop.value, centeredTop(openedHeight.value));
		});
		onMounted(() => {
			const element = content.value?.$el;
			if (!__props.growsDown || !(element instanceof HTMLElement)) return;
			openedHeight.value = element.offsetHeight;
			openedTop.value = centeredTop(element.offsetHeight);
		});
		function focusAutofocusTarget(event) {
			if (event.defaultPrevented || !(event.target instanceof HTMLElement)) return;
			const target = event.target.querySelector("[autofocus]");
			if (!target) return;
			target.focus();
			if (document.activeElement === target) event.preventDefault();
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(DialogContent_default$1), mergeProps({
				ref_key: "content",
				ref: content
			}, unref(forwarded), {
				"data-reka-dialog-content": "",
				"data-maximized": __props.maximized || void 0,
				class: unref(cn)(unref(dialogContentVariants)({
					maximized: __props.maximized,
					size: __props.size,
					surface: __props.surface
				}), __props.class, __props.maximized && "top-2 left-2 size-auto max-h-none max-w-none sm:max-w-none", pinnedTop.value !== void 0 && "translate-y-0"),
				style: pinnedTop.value === void 0 ? void 0 : {
					top: `${pinnedTop.value}px`,
					maxHeight: `calc(100dvh - ${pinnedTop.value + VIEWPORT_GUTTER_PX}px)`
				},
				onOpenAutoFocus: focusAutofocusTarget,
				onFocus: focusAutofocusTarget
			}), {
				default: withCtx(() => [renderSlot(_ctx.$slots, "default")]),
				_: 3
			}, 16, [
				"data-maximized",
				"class",
				"style"
			]);
		};
	}
});
// packages/design-system/src/components/dialog/DialogOverlay.vue
var DialogOverlay_default = /* @__PURE__ */ defineComponent({
	__name: "DialogOverlay",
	props: {
		forceMount: { type: Boolean },
		asChild: { type: Boolean },
		as: {},
		class: {
			type: [
				Boolean,
				null,
				String,
				Object,
				Array
			],
			default: ""
		}
	},
	setup(__props) {
		const delegated = createPropsRestProxy(__props, ["class"]);
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(DialogOverlay_default$1), mergeProps(delegated, {
				"data-slot": "dialog-overlay",
				"data-testid": "dialog-overlay",
				class: unref(cn)("fixed inset-0 bg-black/70 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0", __props.class)
			}), null, 16, ["class"]);
		};
	}
});
// packages/design-system/src/components/dialog/DialogPortal.vue
var DialogPortal_default = /* @__PURE__ */ defineComponent({
	__name: "DialogPortal",
	props: {
		to: {},
		disabled: { type: Boolean },
		defer: { type: Boolean },
		forceMount: { type: Boolean }
	},
	setup(__props) {
		const props = __props;
		const { open, unmountOnHide, triggerElement } = injectDialogRootContext();
		const config = reactive(injectConfigProviderContext(null) ?? {});
		const portalTarget = useTemplateRef("portalTarget");
		const openCount = ref(0);
		watch(open, (isOpen) => {
			if (!isOpen) return;
			if (unmountOnHide.value) {
				openCount.value++;
				return;
			}
			const opener = document.activeElement;
			if (opener instanceof HTMLElement && opener !== document.body) triggerElement.value = opener;
		});
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(DialogPortal_default$1), mergeProps({ key: openCount.value }, props), {
				default: withCtx(() => [createBaseVNode("div", {
					ref_key: "portalTarget",
					ref: portalTarget,
					"data-slot": "dialog-portal",
					class: "pointer-events-none fixed inset-0 z-overlay *:pointer-events-auto empty:hidden"
				}, [portalTarget.value ? (openBlock(), createBlock(unref(ConfigProvider_default), mergeProps({ key: 0 }, config, { "teleport-to": portalTarget.value }), {
					default: withCtx(() => [renderSlot(_ctx.$slots, "default")]),
					_: 3
				}, 16, ["teleport-to"])) : createCommentVNode("", true)], 512)]),
				_: 3
			}, 16);
		};
	}
});
export { Dialog_default as i, DialogOverlay_default as n, DialogContent_default as r, DialogPortal_default as t };
