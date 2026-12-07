import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, Et as withCtx, F as createBaseVNode, G as defineComponent, I as createBlock, Jt as normalizeClass, Kt as unref, U as createVNode, ut as openBlock, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { A as SwitchThumb_default, j as SwitchRoot_default } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as cn } from "./src-BVoFnOlM.js";
// packages/design-system/src/components/switch/Switch.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = {
	"data-testid": "switch-track",
	"data-part": "switch-track",
	class: "pointer-events-none inline-flex h-5 w-9 items-center rounded-full border border-transparent bg-border px-0.5 transition-colors group-data-[state=checked]:bg-foreground"
};
// packages/design-system/src/components/switch/Switch.vue
var Switch_default = /* @__PURE__ */ defineComponent({
	__name: "Switch",
	props: /*@__PURE__*/ mergeModels({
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
		disabled: {
			type: Boolean,
			default: false
		},
		readonly: {
			type: Boolean,
			default: false
		}
	}, {
		"modelValue": {
			type: Boolean,
			default: false
		},
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const modelValue = useModel(__props, "modelValue");
		let toggleRequestedByModifiedEnter = false;
		function trackModifiedEnter(event) {
			if (event.key !== "Enter" || !(event.ctrlKey || event.metaKey)) return;
			toggleRequestedByModifiedEnter = true;
			queueMicrotask(() => toggleRequestedByModifiedEnter = false);
		}
		function updateModelValue(value) {
			if (__props.readonly || toggleRequestedByModifiedEnter) return;
			modelValue.value = value;
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(SwitchRoot_default), {
				"model-value": modelValue.value,
				disabled: __props.disabled,
				"aria-readonly": __props.readonly || void 0,
				class: normalizeClass(unref(cn)("group inline-flex h-6 w-10 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full border-0 bg-transparent p-0 transition-shadow outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-readonly:cursor-default", __props.class)),
				onKeydown: trackModifiedEnter,
				"onUpdate:modelValue": updateModelValue
			}, {
				default: withCtx(() => [createBaseVNode("span", _hoisted_1, [createVNode(unref(SwitchThumb_default), {
					"data-part": "switch-thumb",
					class: "pointer-events-none block size-4 rounded-full bg-background shadow-sm transition-transform data-[state=checked]:translate-x-3.5 data-[state=unchecked]:translate-x-0"
				})])]),
				_: 1
			}, 8, [
				"model-value",
				"disabled",
				"aria-readonly",
				"class"
			]);
		};
	}
});
export { Switch_default as t };
