import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, E as withModifiers, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, O as Fragment, P as computed, R as createElementBlock, U as createVNode, Zt as toDisplayString, ft as renderList, ht as resolveDynamicComponent, ut as openBlock, vt as useId, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { Dt as PopoverTrigger_default, Nt as PopoverRoot_default, jt as PopoverArrow_default } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as PopoverContent_default } from "./PopoverContent-VZGp3LJg.js";
import { r as widgetControl } from "./widgetEntity-DqL2Den1.js";
import { t as camelCase } from "./camelCase-VjJdFBsZ.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { n as RadioGroup_default, t as RadioGroupItem_default } from "./RadioGroupItem-MGSbG9G8.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
// src/renderer/extensions/vueNodes/widgets/components/ValueControlButton.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = ["aria-label"];
var _hoisted_2$1 = {
	key: 1,
	class: "text-xs font-normal text-foreground"
};
// src/renderer/extensions/vueNodes/widgets/components/ValueControlButton.vue
var ValueControlButton_default = /* @__PURE__ */ defineComponent({
	__name: "ValueControlButton",
	props: { mode: {} },
	setup(__props) {
		const { t } = useI18n();
		const iconMap = {
			fixed: "icon-[lucide--pencil-off]",
			randomize: "icon-[lucide--shuffle]",
			increment: null,
			decrement: null,
			"increment-wrap": "icon-[lucide--repeat]"
		};
		const textMap = {
			increment: "+1",
			decrement: "-1",
			fixed: null,
			randomize: null,
			"increment-wrap": null
		};
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("button", {
				"data-testid": "value-control",
				type: "button",
				"aria-label": unref(t)(`widgets.valueControl.${unref(camelCase)(__props.mode)}`),
				class: normalizeClass(unref(cn)("flex shrink-0 cursor-pointer items-center justify-center border-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:outline-none", "h-full max-h-5 w-9 rounded-full", __props.mode !== "fixed" ? "bg-foreground/10 hover:bg-foreground/20" : "bg-transparent"))
			}, [iconMap[__props.mode] ? (openBlock(), createElementBlock("i", {
				key: 0,
				"aria-hidden": "true",
				class: normalizeClass(unref(cn)(iconMap[__props.mode] ?? "", "size-3.5", __props.mode === "fixed" ? "text-muted-foreground" : "text-foreground"))
			}, null, 2)) : textMap[__props.mode] ? (openBlock(), createElementBlock("span", _hoisted_2$1, toDisplayString(textMap[__props.mode]), 1)) : createCommentVNode("", true)], 10, _hoisted_1$1);
		};
	}
});
// src/renderer/extensions/vueNodes/widgets/components/ValueControlPopover.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "w-113 max-w-md space-y-4 p-4" };
var _hoisted_2 = { class: "text-sm/tight text-muted-foreground" };
var _hoisted_3 = { class: "font-medium text-foreground" };
var _hoisted_4 = ["for"];
var _hoisted_5 = { class: "flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/50 bg-secondary" };
var _hoisted_6 = {
	key: 1,
	class: "text-xs font-normal text-foreground"
};
var _hoisted_7 = { class: "flex min-w-0 flex-1 flex-col gap-0.5 text-sm/tight font-normal" };
var _hoisted_8 = { class: "text-foreground" };
var _hoisted_9 = { class: "text-muted-foreground" };
// src/renderer/extensions/vueNodes/widgets/components/ValueControlPopover.vue
var ValueControlPopover_default = /* @__PURE__ */ defineComponent({
	__name: "ValueControlPopover",
	props: /*@__PURE__*/ mergeModels({ modes: {} }, {
		"modelValue": {},
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const settingStore = useSettingStore();
		const radioIdPrefix = useId();
		const allControlOptions = [
			{
				mode: "fixed",
				icon: "icon-[lucide--pencil-off]",
				title: "fixed",
				description: "fixedDesc"
			},
			{
				mode: "increment",
				text: "+1",
				title: "increment",
				description: "incrementDesc"
			},
			{
				mode: "increment-wrap",
				icon: "icon-[lucide--repeat]",
				title: "incrementWrap",
				description: "incrementWrapDesc"
			},
			{
				mode: "decrement",
				text: "-1",
				title: "decrement",
				description: "decrementDesc"
			},
			{
				mode: "randomize",
				icon: "icon-[lucide--shuffle]",
				title: "randomize",
				description: "randomizeDesc"
			}
		];
		const controlOptions = computed(() => allControlOptions.filter((option) => __props.modes.includes(option.mode)));
		const widgetControlMode = computed(() => settingStore.get("Comfy.WidgetControlMode"));
		const controlMode = useModel(__props, "modelValue");
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [createBaseVNode("div", _hoisted_2, [
				createTextVNode(toDisplayString(_ctx.$t("widgets.valueControl.header.prefix")) + " ", 1),
				createBaseVNode("span", _hoisted_3, toDisplayString(widgetControlMode.value === "before" ? _ctx.$t("widgets.valueControl.header.before") : _ctx.$t("widgets.valueControl.header.after")), 1),
				createTextVNode(" " + toDisplayString(_ctx.$t("widgets.valueControl.header.postfix")), 1)
			]), createVNode(unref(RadioGroup_default), {
				modelValue: controlMode.value,
				"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => controlMode.value = $event),
				class: "flex-col space-y-2"
			}, {
				default: withCtx(() => [(openBlock(true), createElementBlock(Fragment, null, renderList(controlOptions.value, (option) => {
					return openBlock(), createElementBlock("div", {
						key: option.mode,
						class: "flex h-[unset] w-full items-center justify-between gap-7 py-2 text-left"
					}, [createBaseVNode("label", {
						for: `${unref(radioIdPrefix)}-${option.mode}`,
						class: "flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-wrap"
					}, [createBaseVNode("div", _hoisted_5, [option.icon ? (openBlock(), createElementBlock("i", {
						key: 0,
						class: normalizeClass([option.icon, "text-base text-foreground"])
					}, null, 2)) : createCommentVNode("", true), option.text ? (openBlock(), createElementBlock("span", _hoisted_6, toDisplayString(option.text), 1)) : createCommentVNode("", true)]), createBaseVNode("div", _hoisted_7, [createBaseVNode("div", _hoisted_8, [createBaseVNode("span", null, toDisplayString(_ctx.$t(`widgets.valueControl.${option.title}`)), 1)]), createBaseVNode("div", _hoisted_9, toDisplayString(_ctx.$t(`widgets.valueControl.${option.description}`)), 1)])], 8, _hoisted_4), createVNode(unref(RadioGroupItem_default), {
						id: `${unref(radioIdPrefix)}-${option.mode}`,
						class: "shrink",
						value: option.mode
					}, null, 8, ["id", "value"])]);
				}), 128))]),
				_: 1
			}, 8, ["modelValue"])]);
		};
	}
});
// src/renderer/extensions/vueNodes/widgets/components/WidgetWithControl.vue
var WidgetWithControl_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetWithControl",
	props: /*@__PURE__*/ mergeModels({
		widgetId: {},
		displayLabel: {},
		component: {}
	}, {
		"modelValue": {},
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const modelValue = useModel(__props, "modelValue");
		const controlModes = computed(() => widgetControl(__props.widgetId)?.modes ?? []);
		const controlModel = computed({
			get: () => widgetControl(__props.widgetId)?.value,
			set: (mode) => widgetControl(__props.widgetId)?.update(mode)
		});
		return (_ctx, _cache) => {
			return openBlock(), createBlock(resolveDynamicComponent(__props.component), {
				modelValue: modelValue.value,
				"onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => modelValue.value = $event),
				class: "relative",
				"widget-id": __props.widgetId,
				"display-label": __props.displayLabel
			}, {
				between: withCtx(() => [controlModel.value ? (openBlock(), createBlock(unref(PopoverRoot_default), { key: 0 }, {
					default: withCtx(() => [createVNode(unref(PopoverTrigger_default), { "as-child": "" }, {
						default: withCtx(() => [createVNode(ValueControlButton_default, {
							mode: controlModel.value,
							class: "mx-1 self-center",
							onPointerdown: _cache[0] || (_cache[0] = withModifiers(() => {}, ["stop"])),
							onPointermove: _cache[1] || (_cache[1] = withModifiers(() => {}, ["stop"])),
							onPointerup: _cache[2] || (_cache[2] = withModifiers(() => {}, ["stop"]))
						}, null, 8, ["mode"])]),
						_: 1
					}), createVNode(unref(PopoverContent_default), {
						align: "start",
						"side-offset": 5,
						"dismiss-on-viewport-change": "",
						class: "w-auto overflow-visible rounded-lg border-border/50 p-2 shadow-sm"
					}, {
						default: withCtx(() => [createVNode(ValueControlPopover_default, {
							modelValue: controlModel.value,
							"onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => controlModel.value = $event),
							modes: controlModes.value
						}, null, 8, ["modelValue", "modes"]), createVNode(unref(PopoverArrow_default), { class: "fill-background stroke-border/50" })]),
						_: 1
					})]),
					_: 1
				})) : createCommentVNode("", true)]),
				_: 1
			}, 8, [
				"modelValue",
				"widget-id",
				"display-label"
			]);
		};
	}
});
export { WidgetWithControl_default as t };
