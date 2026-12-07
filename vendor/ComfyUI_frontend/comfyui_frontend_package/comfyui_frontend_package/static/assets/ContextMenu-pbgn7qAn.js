import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, B as createSlots, Et as withCtx, G as defineComponent, I as createBlock, Kt as unref, U as createVNode, Wt as toValue, Yt as normalizeProps, et as mergeProps, pt as renderSlot, q as guardReactiveProps, ut as openBlock, yt as useModel, z as createPropsRestProxy } from "./vendor-vue-core-xxWoVcO6.js";
import { Fn as useForwardPropsEmits, Ft as ContextMenuTrigger_default, It as ContextMenuPortal_default, Lt as ContextMenuContent_default$1, Rt as ContextMenuRoot_default, zt as injectContextMenuRootContext } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { n as menuContentClass } from "./menuStyles-CY1HWrHK.js";
import { r as MenuItems_default } from "./Menu-LM5x33B4.js";
// packages/design-system/src/components/menu/ContextMenuContent.vue
var ContextMenuContent_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	__name: "ContextMenuContent",
	props: {
		forceMount: { type: Boolean },
		loop: { type: Boolean },
		memoDependencies: {},
		sideFlip: { type: Boolean },
		alignOffset: {},
		alignFlip: { type: Boolean },
		avoidCollisions: { type: Boolean },
		collisionBoundary: {},
		collisionPadding: {},
		hideShiftedArrow: { type: Boolean },
		sticky: {},
		hideWhenDetached: { type: Boolean },
		positionStrategy: {},
		disableUpdateOnLayoutShift: { type: Boolean },
		prioritizePosition: { type: Boolean },
		reference: {},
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
		"interactOutside",
		"openAutoFocus",
		"closeAutoFocus"
	],
	setup(__props, { emit: __emit }) {
		const restProps = createPropsRestProxy(__props, ["class"]);
		const forwarded = useForwardPropsEmits(restProps, __emit);
		const rootContext = injectContextMenuRootContext();
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(ContextMenuPortal_default), { key: Number(unref(rootContext).open.value) }, {
				default: withCtx(() => [createVNode(unref(ContextMenuContent_default$1), mergeProps({
					...unref(forwarded),
					..._ctx.$attrs
				}, { class: unref(cn)(unref(menuContentClass), __props.class) }), {
					default: withCtx(() => [renderSlot(_ctx.$slots, "default")]),
					_: 3
				}, 16, ["class"])]),
				_: 3
			});
		};
	}
});
// packages/design-system/src/components/menu/ContextMenu.vue
var ContextMenu_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	__name: "ContextMenu",
	props: /*@__PURE__*/ mergeModels({
		id: {},
		model: {}
	}, {
		"open": {
			type: Boolean,
			default: false
		},
		"openModifiers": {}
	}),
	emits: ["update:open"],
	setup(__props) {
		const open = useModel(__props, "open");
		function setOpen(value) {
			open.value = value && __props.model.some((item) => toValue(item.visible) !== false);
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(ContextMenuRoot_default), {
				open: open.value,
				modal: false,
				"onUpdate:open": setOpen
			}, {
				default: withCtx(() => [createVNode(unref(ContextMenuTrigger_default), { "as-child": "" }, {
					default: withCtx(() => [renderSlot(_ctx.$slots, "default")]),
					_: 3
				}), createVNode(ContextMenuContent_default, mergeProps({ id: __props.id }, _ctx.$attrs, { class: "max-h-(--reka-context-menu-content-available-height)" }), {
					default: withCtx(() => [createVNode(MenuItems_default, {
						items: __props.model,
						onSelect: _cache[0] || (_cache[0] = ($event) => open.value = false)
					}, createSlots({ _: 2 }, [_ctx.$slots.item ? {
						name: "item",
						fn: withCtx((slotProps) => [renderSlot(_ctx.$slots, "item", normalizeProps(guardReactiveProps(slotProps)))]),
						key: "0"
					} : void 0]), 1032, ["items"])]),
					_: 3
				}, 16, ["id"])]),
				_: 3
			}, 8, ["open"]);
		};
	}
});
export { ContextMenuContent_default as n, ContextMenu_default as t };
