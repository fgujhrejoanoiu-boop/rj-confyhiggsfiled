import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, Et as withCtx, G as defineComponent, I as createBlock, Jt as normalizeClass, Kt as unref, R as createElementBlock, pt as renderSlot, ut as openBlock, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { i as cva, t as Button_default } from "./Button-CoT2AfEN.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { t as Input_default } from "./Input-D7kAYU0d.js";
// packages/design-system/src/components/input-group/InputGroup.vue
var InputGroup_default = /* @__PURE__ */ defineComponent({
	__name: "InputGroup",
	props: { class: { type: [
		Boolean,
		null,
		String,
		Object,
		Array
	] } },
	setup(__props) {
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				"data-slot": "input-group",
				role: "group",
				class: normalizeClass(unref(cn)("group/input-group relative flex h-10 w-full min-w-0 items-center rounded-lg bg-secondary text-sm text-foreground outline-none", "[&:has(>[data-align=inline-start])>[data-slot=input-group-control]]:pl-2", "[&:has(>[data-align=inline-end])>[data-slot=input-group-control]]:pr-2", "has-[[data-slot=input-group-control]:focus-visible]:ring-1 has-[[data-slot=input-group-control]:focus-visible]:ring-ring", "has-[[data-slot=input-group-control][aria-invalid=true]]:ring-1 has-[[data-slot=input-group-control][aria-invalid=true]]:ring-destructive", __props.class))
			}, [renderSlot(_ctx.$slots, "default")], 2);
		};
	}
});
// packages/design-system/src/components/input-group/inputGroup.variants.ts
var inputGroupAddonVariants = cva({
	base: "flex h-auto cursor-text items-center justify-center gap-2 py-1.5 text-sm font-medium text-muted-foreground select-none [[data-slot=input-group]:has([data-slot=input-group-control]:disabled)_&]:opacity-50",
	variants: { align: {
		"inline-start": "order-first pl-3 has-[>button]:pl-1",
		"inline-end": "order-last pr-3 has-[>button]:pr-1"
	} },
	defaultVariants: { align: "inline-start" }
});
var inputGroupButtonVariants = cva({
	base: "flex items-center gap-2 text-sm",
	variants: { size: {
		xs: "h-6 gap-1 rounded-sm px-2",
		sm: "h-8 gap-1.5 rounded-md px-2.5",
		"icon-xs": "size-6 rounded-sm p-0",
		"icon-sm": "size-8 p-0"
	} },
	defaultVariants: { size: "xs" }
});
// packages/design-system/src/components/input-group/InputGroupAddon.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = ["data-align"];
// packages/design-system/src/components/input-group/InputGroupAddon.vue
var InputGroupAddon_default = /* @__PURE__ */ defineComponent({
	__name: "InputGroupAddon",
	props: {
		align: { default: "inline-start" },
		class: { type: [
			Boolean,
			null,
			String,
			Object,
			Array
		] }
	},
	setup(__props) {
		function focusControl(event) {
			if (!(event.target instanceof Element) || event.target.closest("button")) return;
			if (!(event.currentTarget instanceof HTMLElement)) return;
			event.currentTarget.parentElement?.querySelector("input")?.focus();
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				role: "group",
				"data-slot": "input-group-addon",
				"data-align": __props.align,
				class: normalizeClass(unref(cn)(unref(inputGroupAddonVariants)({ align: __props.align }), __props.class)),
				onClick: focusControl
			}, [renderSlot(_ctx.$slots, "default")], 10, _hoisted_1);
		};
	}
});
// packages/design-system/src/components/input-group/InputGroupButton.vue
var InputGroupButton_default = /* @__PURE__ */ defineComponent({
	__name: "InputGroupButton",
	props: {
		variant: { default: "muted-textonly" },
		size: { default: "xs" },
		class: { type: [
			Boolean,
			null,
			String,
			Object,
			Array
		] }
	},
	setup(__props) {
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(Button_default), {
				type: "button",
				"data-slot": "input-group-button",
				"data-size": __props.size,
				variant: __props.variant,
				size: "unset",
				class: normalizeClass(unref(cn)(unref(inputGroupButtonVariants)({ size: __props.size }), __props.class))
			}, {
				default: withCtx(() => [renderSlot(_ctx.$slots, "default")]),
				_: 3
			}, 8, [
				"data-size",
				"variant",
				"class"
			]);
		};
	}
});
// packages/design-system/src/components/input-group/InputGroupInput.vue
var InputGroupInput_default = /* @__PURE__ */ defineComponent({
	__name: "InputGroupInput",
	props: /*@__PURE__*/ mergeModels({ class: { type: [
		Boolean,
		null,
		String,
		Object,
		Array
	] } }, {
		"modelValue": {},
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const modelValue = useModel(__props, "modelValue");
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(Input_default), {
				modelValue: modelValue.value,
				"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => modelValue.value = $event),
				"data-slot": "input-group-control",
				class: normalizeClass(unref(cn)("flex-1 rounded-none bg-transparent text-inherit focus-visible:ring-0 aria-invalid:ring-0", __props.class))
			}, null, 8, ["modelValue", "class"]);
		};
	}
});
export { InputGroup_default as i, InputGroupButton_default as n, InputGroupAddon_default as r, InputGroupInput_default as t };
