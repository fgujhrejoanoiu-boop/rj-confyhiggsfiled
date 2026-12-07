import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, G as defineComponent, I as createBlock, Kt as unref, P as computed, U as createVNode, Wt as toValue, et as mergeProps, pt as renderSlot, ut as openBlock, z as createPropsRestProxy } from "./vendor-vue-core-xxWoVcO6.js";
import { Fn as useForwardPropsEmits, Ot as PopoverPortal_default, Pt as injectPopoverRootContext, kt as PopoverContent_default$1, ur as useEventListener } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as cn } from "./src-BVoFnOlM.js";
// packages/design-system/src/components/popover/usePopoverViewportDismiss.ts
function usePopoverViewportDismiss(open, anchor) {
	useEventListener(() => open.value ? window : void 0, "resize", () => {
		open.value = false;
	});
	useEventListener(() => open.value ? window : void 0, "scroll", (event) => {
		if (event.target === document || event.target instanceof Window || event.target instanceof Element && event.target.contains(toValue(anchor) ?? null)) open.value = false;
	}, { capture: true });
}
// packages/design-system/src/components/popover/PopoverContent.vue
var PopoverContent_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	__name: "PopoverContent",
	props: {
		forceMount: { type: Boolean },
		memoDependencies: {},
		side: {},
		sideOffset: { default: 4 },
		sideFlip: { type: Boolean },
		align: { default: "center" },
		alignOffset: {},
		alignFlip: { type: Boolean },
		avoidCollisions: { type: Boolean },
		collisionBoundary: {},
		collisionPadding: { default: 8 },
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
		disableOutsidePointerEvents: { type: Boolean },
		class: { type: [
			Boolean,
			null,
			String,
			Object,
			Array
		] },
		dismissOnViewportChange: {
			type: Boolean,
			default: false
		}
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
			"align",
			"sideOffset",
			"collisionPadding",
			"class",
			"dismissOnViewportChange"
		]);
		const emits = __emit;
		const delegatedProps = computed(() => ({
			align: __props.align,
			sideOffset: __props.sideOffset,
			collisionPadding: __props.collisionPadding,
			...restProps
		}));
		const forwarded = useForwardPropsEmits(delegatedProps, emits);
		const rootContext = injectPopoverRootContext();
		usePopoverViewportDismiss(computed({
			get: () => __props.dismissOnViewportChange && rootContext.open.value,
			set: (open) => rootContext.onOpenChange(open)
		}), rootContext.triggerElement);
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(PopoverPortal_default), { key: Number(restProps.forceMount || unref(rootContext).open.value) }, {
				default: withCtx(() => [createVNode(unref(PopoverContent_default$1), mergeProps({ "data-slot": "popover-content" }, {
					...unref(forwarded),
					..._ctx.$attrs
				}, { class: unref(cn)("z-overlay w-72 origin-(--reka-popover-content-transform-origin) rounded-md border bg-background p-4 text-foreground shadow-md outline-none", "overflow-auto [:where(&)]:max-h-(--reka-popover-content-available-height) [:where(&)]:max-w-(--reka-popover-content-available-width)", "data-[state=closed]:animate-out data-[state=open]:animate-in", "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95", "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2", "data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2", __props.class) }), {
					default: withCtx(() => [renderSlot(_ctx.$slots, "default")]),
					_: 3
				}, 16, ["class"])]),
				_: 3
			});
		};
	}
});
export { usePopoverViewportDismiss as n, PopoverContent_default as t };
