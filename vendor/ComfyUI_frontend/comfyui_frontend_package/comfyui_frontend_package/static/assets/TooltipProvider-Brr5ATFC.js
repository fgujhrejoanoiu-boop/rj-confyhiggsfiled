import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, G as defineComponent, I as createBlock, Kt as unref, dt as provide, et as mergeProps, pt as renderSlot, ut as openBlock, z as createPropsRestProxy } from "./vendor-vue-core-xxWoVcO6.js";
import { In as useForwardProps, u as TooltipProvider_default$1 } from "./vendor-reka-ui-CdjMsLQH.js";
import { l as tooltipSkipDelayKey, o as appTooltipProviderDefaults } from "./Button-CoT2AfEN.js";
// packages/design-system/src/components/tooltip/TooltipProvider.vue
var TooltipProvider_default = /* @__PURE__ */ defineComponent({
	__name: "TooltipProvider",
	props: {
		delayDuration: { default: () => appTooltipProviderDefaults.delayDuration },
		skipDelayDuration: { default: () => appTooltipProviderDefaults.skipDelayDuration },
		disableClosingTrigger: { type: Boolean },
		disabled: { type: Boolean },
		ignoreNonKeyboardFocus: {
			type: Boolean,
			default: () => appTooltipProviderDefaults.ignoreNonKeyboardFocus
		},
		content: {}
	},
	setup(__props) {
		const restProps = createPropsRestProxy(__props, [
			"delayDuration",
			"skipDelayDuration",
			"ignoreNonKeyboardFocus"
		]);
		const forwarded = useForwardProps(restProps);
		provide(tooltipSkipDelayKey, () => __props.skipDelayDuration);
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(TooltipProvider_default$1), mergeProps(unref(forwarded), {
				"delay-duration": __props.delayDuration,
				"skip-delay-duration": __props.skipDelayDuration,
				"ignore-non-keyboard-focus": __props.ignoreNonKeyboardFocus,
				"disable-hoverable-content": unref(appTooltipProviderDefaults).disableHoverableContent
			}), {
				default: withCtx(() => [renderSlot(_ctx.$slots, "default")]),
				_: 3
			}, 16, [
				"delay-duration",
				"skip-delay-duration",
				"ignore-non-keyboard-focus",
				"disable-hoverable-content"
			]);
		};
	}
});
export { TooltipProvider_default as t };
