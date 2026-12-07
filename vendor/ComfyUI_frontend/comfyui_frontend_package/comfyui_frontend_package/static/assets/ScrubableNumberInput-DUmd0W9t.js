import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, E as withModifiers, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, L as createCommentVNode, Lt as ref, Mt as isRef, P as computed, T as withKeys, U as createVNode, Wt as toValue, Zt as toDisplayString, et as mergeProps, pt as renderSlot, ut as openBlock, xt as useTemplateRef, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { fr as useFocus, kr as usePointerSwipe, ur as useEventListener } from "./vendor-reka-ui-CdjMsLQH.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { a as TooltipTrigger_default, c as Tooltip_default, s as TooltipContent_default, t as Button_default } from "./Button-CoT2AfEN.js";
import { v as useWidgetHeight } from "./widgetEntity-DqL2Den1.js";
import { t as cn } from "./src-BVoFnOlM.js";
// src/composables/useNumberScrub.ts
function useNumberScrub(target, { value, min, max, step, disabled, onScrub, onClick }) {
	let startValue = 0;
	let dragged = false;
	let blockedAtStart = true;
	const swipe = usePointerSwipe(target, {
		threshold: 3,
		onSwipeStart: (event) => {
			dragged = false;
			blockedAtStart = toValue(disabled) || isEditingControl(event.target);
		},
		onSwipe: () => {
			if (toValue(disabled) || blockedAtStart) return;
			if (!dragged) {
				if (!["left", "right"].includes(swipe.direction.value)) return;
				startValue = toValue(value);
			}
			dragged = true;
			if (!(Math.abs(startValue) <= Number.MAX_SAFE_INTEGER)) return;
			const offset = Math.round(-swipe.distanceX.value) * toValue(step);
			onScrub(Math.min(toValue(max), Math.max(toValue(min), startValue + offset)));
		}
	});
	useEventListener(target, "click", (event) => {
		if (dragged) event.preventDefault();
		else if (!toValue(disabled) && !isEditingControl(event.target)) onClick();
	});
}
function isEditingControl(target) {
	return target instanceof HTMLElement && !!target.closest("button, input");
}
// src/components/common/ScrubableNumberInput.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = ["data-value"];
var _hoisted_2 = [
	"value",
	"disabled",
	"onKeydown"
];
// src/components/common/ScrubableNumberInput.vue
var ScrubableNumberInput_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	__name: "ScrubableNumberInput",
	props: /*@__PURE__*/ mergeModels({
		class: { type: [
			Boolean,
			null,
			String,
			Object,
			Array
		] },
		min: { default: () => -Number.MAX_VALUE },
		max: { default: () => Number.MAX_VALUE },
		step: { default: 1 },
		disabled: {
			type: Boolean,
			default: false
		},
		hideButtons: {
			type: Boolean,
			default: false
		},
		displayValue: {},
		parseValue: { type: Function },
		inputAttrs: {}
	}, {
		"modelValue": { default: 0 },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const { t } = useI18n();
		const modelValue = useModel(__props, "modelValue");
		const draft = ref();
		let valueBeforeEditing = modelValue.value;
		const scrubElement = useTemplateRef("scrubElement");
		const inputField = useTemplateRef("inputField");
		const { focused } = useFocus(inputField);
		function clamp(value) {
			return Math.min(__props.max, Math.max(__props.min, value));
		}
		const canDecrement = computed(() => modelValue.value > __props.min && !__props.disabled && canStep.value);
		const canIncrement = computed(() => modelValue.value < __props.max && !__props.disabled && canStep.value);
		const canStep = computed(() => Number.isFinite(modelValue.value) && Math.abs(modelValue.value) <= Number.MAX_SAFE_INTEGER);
		function handleInput(event) {
			if (event.target instanceof HTMLInputElement) draft.value = event.target.value;
		}
		function commitDraft() {
			if (draft.value === void 0) return modelValue.value;
			const raw = draft.value.trim();
			const parsed = __props.parseValue ? __props.parseValue(raw) : raw === "" ? void 0 : Number(raw);
			draft.value = void 0;
			if (parsed != null && !isNaN(parsed)) {
				const value = clamp(parsed);
				modelValue.value = value;
				return value;
			}
			return modelValue.value;
		}
		function cancelTextEdit() {
			draft.value = void 0;
			modelValue.value = valueBeforeEditing;
			inputField.value?.blur();
		}
		function startTextEdit() {
			inputField.value?.focus();
			inputField.value?.select();
		}
		useNumberScrub(scrubElement, {
			value: modelValue,
			min: () => Math.max(__props.min, -Number.MAX_SAFE_INTEGER),
			max: () => Math.min(__props.max, Number.MAX_SAFE_INTEGER),
			step: () => __props.step,
			disabled: () => __props.disabled || focused.value,
			onScrub: (value) => {
				modelValue.value = value;
			},
			onClick: startTextEdit
		});
		function updateValueBy(delta) {
			modelValue.value = Math.min(__props.max, Math.max(__props.min, modelValue.value + delta));
			draft.value = void 0;
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(Tooltip_default), { disabled: canStep.value }, {
				default: withCtx(() => [createVNode(unref(TooltipTrigger_default), { "as-child": "" }, {
					default: withCtx(() => [createBaseVNode("div", mergeProps({
						ref_key: "scrubElement",
						ref: scrubElement,
						"data-part": "widget-number"
					}, _ctx.$attrs, { class: unref(cn)("relative isolate flex min-w-0 items-center overflow-visible rounded-(--node-widget-radius) border-(length:--node-widget-border-width) border-node-border bg-input text-xs text-foreground focus-within:ring focus-within:ring-ring", unref(useWidgetHeight)(), __props.class) }), [
						renderSlot(_ctx.$slots, "background"),
						!__props.hideButtons ? (openBlock(), createBlock(unref(Button_default), {
							key: 0,
							"aria-label": unref(t)("g.decrement"),
							"data-testid": "decrement",
							class: "h-full w-6 shrink-0 rounded-(--node-widget-radius)",
							"data-part": "widget-stepper",
							"data-direction": "decrement",
							variant: "muted-textonly",
							size: "icon-sm",
							disabled: !canDecrement.value,
							tabindex: "-1",
							onClick: _cache[0] || (_cache[0] = ($event) => modelValue.value = clamp(modelValue.value - __props.step))
						}, {
							default: withCtx(() => [..._cache[7] || (_cache[7] = [createBaseVNode("i", {
								class: "icon-[lucide--minus]",
								"data-part": "widget-stepper-icon"
							}, null, -1)])]),
							_: 1
						}, 8, ["aria-label", "disabled"])) : createCommentVNode("", true),
						renderSlot(_ctx.$slots, "label"),
						renderSlot(_ctx.$slots, "between"),
						createBaseVNode("div", {
							class: "relative my-0.25 ml-auto min-h-0 min-w-[4ch] touch-pan-y self-stretch px-2 py-1.5 before:invisible before:block before:truncate before:content-[attr(data-value)] after:absolute after:inset-0 after:z-10 after:cursor-ew-resize focus-within:touch-auto focus-within:after:hidden",
							"data-part": "widget-value",
							"data-value": draft.value ?? __props.displayValue ?? modelValue.value
						}, [createBaseVNode("input", mergeProps({
							ref_key: "inputField",
							ref: inputField
						}, __props.inputAttrs, {
							value: draft.value ?? __props.displayValue ?? modelValue.value,
							disabled: __props.disabled,
							class: "absolute inset-0 truncate border-0 bg-transparent p-1 pr-2 text-right text-xs focus:outline-0",
							"data-part": "widget-value",
							inputmode: "decimal",
							autocomplete: "off",
							autocorrect: "off",
							spellcheck: "false",
							onInput: handleInput,
							onFocus: _cache[1] || (_cache[1] = ($event) => isRef(valueBeforeEditing) ? valueBeforeEditing.value = modelValue.value : valueBeforeEditing = modelValue.value),
							onBlur: commitDraft,
							onKeyup: withKeys(commitDraft, ["enter"]),
							onKeydown: [
								withKeys(withModifiers(cancelTextEdit, ["prevent", "stop"]), ["esc"]),
								_cache[2] || (_cache[2] = withKeys(withModifiers(($event) => updateValueBy(__props.step), ["prevent"]), ["up"])),
								_cache[3] || (_cache[3] = withKeys(withModifiers(($event) => updateValueBy(-__props.step), ["prevent"]), ["down"])),
								_cache[4] || (_cache[4] = withKeys(withModifiers(($event) => updateValueBy(10 * __props.step), ["prevent"]), ["page-up"])),
								_cache[5] || (_cache[5] = withKeys(withModifiers(($event) => updateValueBy(-10 * __props.step), ["prevent"]), ["page-down"]))
							]
						}), null, 16, _hoisted_2)], 8, _hoisted_1),
						renderSlot(_ctx.$slots, "default"),
						!__props.hideButtons ? (openBlock(), createBlock(unref(Button_default), {
							key: 1,
							"aria-label": unref(t)("g.increment"),
							"data-testid": "increment",
							class: "h-full w-6 shrink-0 rounded-(--node-widget-radius)",
							"data-part": "widget-stepper",
							"data-direction": "increment",
							variant: "muted-textonly",
							size: "icon-sm",
							disabled: !canIncrement.value,
							tabindex: "-1",
							onClick: _cache[6] || (_cache[6] = ($event) => modelValue.value = clamp(modelValue.value + __props.step))
						}, {
							default: withCtx(() => [..._cache[8] || (_cache[8] = [createBaseVNode("i", {
								class: "icon-[lucide--plus]",
								"data-part": "widget-stepper-icon"
							}, null, -1)])]),
							_: 1
						}, 8, ["aria-label", "disabled"])) : createCommentVNode("", true)
					], 16)]),
					_: 3
				}), !canStep.value ? (openBlock(), createBlock(unref(TooltipContent_default), { key: 0 }, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("widgets.precisionLimit")), 1)]),
					_: 1
				})) : createCommentVNode("", true)]),
				_: 3
			}, 8, ["disabled"]);
		};
	}
});
export { ScrubableNumberInput_default as t };
