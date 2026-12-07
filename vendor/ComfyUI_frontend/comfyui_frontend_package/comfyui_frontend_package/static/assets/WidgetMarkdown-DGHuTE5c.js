import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, E as withModifiers, G as defineComponent, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, R as createElementBlock, U as createVNode, tt as nextTick, ut as openBlock, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { t as Textarea_default } from "./Textarea-DGSuRaRT.js";
import { c as widgetName, u as widgetOptions } from "./widgetEntity-DqL2Den1.js";
import { t as MarkdownView_default } from "./MarkdownView-DTo4GEJw.js";
// src/renderer/extensions/vueNodes/widgets/components/WidgetMarkdown.vue
var WidgetMarkdown_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetMarkdown",
	props: /*@__PURE__*/ mergeModels({ widgetId: {} }, {
		"modelValue": { default: "" },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const modelValue = useModel(__props, "modelValue");
		const isEditing = ref(false);
		const textareaRef = ref();
		async function startEditing() {
			if (isEditing.value || widgetOptions(__props.widgetId).read_only) return;
			isEditing.value = true;
			await nextTick();
			textareaRef.value?.focus();
		}
		function handleBlur() {
			isEditing.value = false;
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				class: "widget-markdown relative w-full",
				onDblclick: startEditing
			}, [createVNode(MarkdownView_default, {
				class: normalizeClass(isEditing.value && "invisible"),
				"aria-label": unref(widgetName)(__props.widgetId) || _ctx.$t("g.markdown"),
				markdown: modelValue.value
			}, null, 8, [
				"class",
				"aria-label",
				"markdown"
			]), isEditing.value ? (openBlock(), createBlock(unref(Textarea_default), {
				key: 0,
				ref_key: "textareaRef",
				ref: textareaRef,
				modelValue: modelValue.value,
				"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => modelValue.value = $event),
				"aria-label": `${_ctx.$t("g.edit")} ${unref(widgetName)(__props.widgetId) || _ctx.$t("g.markdown")} ${_ctx.$t("g.content")}`,
				class: "absolute inset-0 min-h-[60px] resize-none font-mono text-(length:--comfy-textarea-font-size)",
				"data-capture-wheel": "true",
				onBlur: handleBlur,
				onPointerdownCapture: _cache[1] || (_cache[1] = withModifiers(() => {}, ["stop"])),
				onPointermoveCapture: _cache[2] || (_cache[2] = withModifiers(() => {}, ["stop"])),
				onPointerupCapture: _cache[3] || (_cache[3] = withModifiers(() => {}, ["stop"])),
				onClick: _cache[4] || (_cache[4] = withModifiers(() => {}, ["stop"])),
				onKeydown: _cache[5] || (_cache[5] = withModifiers(() => {}, ["stop"]))
			}, null, 8, ["modelValue", "aria-label"])) : createCommentVNode("", true)], 32);
		};
	}
});
export { WidgetMarkdown_default as default };
