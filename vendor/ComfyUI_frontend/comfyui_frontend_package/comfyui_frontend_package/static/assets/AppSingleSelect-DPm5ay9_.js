import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, B as createSlots, Et as withCtx, G as defineComponent, I as createBlock, Kt as unref, et as mergeProps, pt as renderSlot, ut as openBlock, yt as useModel, z as createPropsRestProxy } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as SingleSelect_default } from "./SingleSelect-BjfZhG02.js";
// src/components/common/AppSingleSelect.vue
var AppSingleSelect_default = /* @__PURE__ */ defineComponent({
	__name: "AppSingleSelect",
	props: /*@__PURE__*/ mergeModels({
		label: {},
		options: {},
		size: {},
		invalid: { type: Boolean },
		loading: { type: Boolean },
		disabled: { type: Boolean },
		searchPlaceholder: {},
		listMaxHeight: {},
		popoverMinWidth: {},
		popoverMaxWidth: {},
		contentStyle: { type: [
			Boolean,
			null,
			String,
			Object,
			Array
		] },
		searchable: { type: Boolean },
		accessibleLabel: {},
		searchLabel: {},
		emptyText: {}
	}, {
		"modelValue": { required: true },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const restProps = createPropsRestProxy(__props, [
			"label",
			"accessibleLabel",
			"searchLabel",
			"searchPlaceholder",
			"emptyText"
		]);
		const selectedItem = useModel(__props, "modelValue");
		const { t } = useI18n();
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(SingleSelect_default), mergeProps(restProps, {
				modelValue: selectedItem.value,
				"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => selectedItem.value = $event),
				label: __props.label,
				"accessible-label": __props.accessibleLabel ?? (__props.label || unref(t)("g.singleSelectDropdown")),
				"search-label": __props.searchLabel ?? unref(t)("g.search"),
				"search-placeholder": __props.searchPlaceholder ?? unref(t)("g.search"),
				"empty-text": __props.emptyText ?? unref(t)("g.noResultsFound")
			}), createSlots({ _: 2 }, [_ctx.$slots.icon ? {
				name: "icon",
				fn: withCtx(() => [renderSlot(_ctx.$slots, "icon")]),
				key: "0"
			} : void 0]), 1040, [
				"modelValue",
				"label",
				"accessible-label",
				"search-label",
				"search-placeholder",
				"empty-text"
			]);
		};
	}
});
export { AppSingleSelect_default as t };
