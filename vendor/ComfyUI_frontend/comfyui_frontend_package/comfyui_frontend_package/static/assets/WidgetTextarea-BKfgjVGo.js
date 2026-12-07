import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, E as withModifiers, Et as withCtx, F as createBaseVNode, G as defineComponent, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, P as computed, R as createElementBlock, U as createVNode, Xt as normalizeStyle, Zt as toDisplayString, et as mergeProps, it as onBeforeUnmount, ut as openBlock, vt as useId, xt as useTemplateRef, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { Kr as refAutoReset } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as omit } from "./omit-LTwel6GD.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as Textarea_default } from "./Textarea-DGSuRaRT.js";
import { t as useCopyToClipboard } from "./useCopyToClipboard-ti-NZhzH.js";
import { i as isNodeOptionsOpen, r as showTextEditor, t as textareaMinHeight } from "./textareaFloor-BBblh4LQ.js";
import { n as useCanvasStore, s as useAppMode } from "./canvasStore-DwYa2U-2.js";
import { vt as usePromptPanelStore, xt as usePromptEditorExperimentStore, yt as usePropertiesPanelStore } from "./workflowService-D_zplbSg.js";
import { _ as useHideLayoutField, a as widgetLabel, c as widgetName, n as useWidgetBorderStyle, o as widgetLinkedUpstream, u as widgetOptions } from "./widgetEntity-DqL2Den1.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { a as filterWidgetProps, n as INPUT_EXCLUDED_PROPS } from "./widgetPropFilter-DqlyulLU.js";
// src/renderer/extensions/vueNodes/widgets/components/WidgetTextarea.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex h-6 shrink-0 items-center gap-2 px-3" };
var _hoisted_2 = ["for"];
var _hoisted_3 = ["aria-label"];
var _hoisted_4 = { class: "inline-flex items-center text-2xs text-muted-foreground tabular-nums after:mr-1 after:ml-1.5 after:h-3 after:w-px after:bg-border" };
var actionButtonClass = "pointer-events-none rounded-sm hover:bg-muted group-hover:pointer-events-auto pointer-coarse:pointer-events-auto";
// src/renderer/extensions/vueNodes/widgets/components/WidgetTextarea.vue
var WidgetTextarea_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetTextarea",
	props: /*@__PURE__*/ mergeModels({
		widgetId: {},
		nodeId: {},
		nodeTitle: {},
		placeholder: { default: "" }
	}, {
		"modelValue": { default: "" },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const options = computed(() => widgetOptions(__props.widgetId));
		const borderStyle = useWidgetBorderStyle(() => __props.widgetId);
		const textAreaRef = useTemplateRef("textAreaRef");
		const modelValue = useModel(__props, "modelValue");
		const text = computed(() => String(modelValue.value ?? ""));
		const isFocused = ref(false);
		function trackFocus() {
			isFocused.value = document.activeElement === textAreaRef.value?.$el;
		}
		const hideLayoutField = useHideLayoutField();
		const { copyToClipboard } = useCopyToClipboard();
		const isCopied = refAutoReset(false, 2e3);
		const filteredProps = computed(() => filterWidgetProps(options.value, INPUT_EXCLUDED_PROPS));
		const displayName = computed(() => widgetLabel(__props.widgetId) || widgetName(__props.widgetId));
		const { t, n } = useI18n();
		const characterCount = computed(() => t("textEditor.characterCount", { count: n(text.value.length) }, text.value.length));
		const id = useId();
		const isReadOnly = computed(() => Boolean(options.value.read_only || options.value.disabled));
		function handleContextMenu(e) {
			if (isNodeOptionsOpen() || isFocused.value) {
				e.stopPropagation();
				return;
			}
			e.preventDefault();
		}
		async function handleCopy() {
			isCopied.value = await copyToClipboard(text.value, { toastOnSuccess: false });
		}
		const canvasStore = useCanvasStore();
		const promptEditorExperiment = usePromptEditorExperimentStore();
		const promptPanelStore = usePromptPanelStore();
		const { isBuilderMode } = useAppMode();
		const propertiesPanelStore = usePropertiesPanelStore();
		const canOpenPromptPanel = computed(() => !hideLayoutField && !canvasStore.linearMode && !isBuilderMode.value && !promptPanelStore.isPanelHidden && propertiesPanelStore.isAvailable);
		let closeTextEditor;
		function openPromptPanel() {
			const node = __props.nodeId === void 0 ? void 0 : canvasStore.currentGraph?.getNodeById(__props.nodeId);
			const target = node?.widgets?.find(({ name }) => name === widgetName(__props.widgetId));
			if (!node || !target) return false;
			const next = {
				node,
				widget: target
			};
			if (!promptPanelStore.canOpen(next)) return false;
			promptEditorExperiment.expose("panel");
			promptPanelStore.open(next);
			canvasStore.canvas?.selectItems([node]);
			return true;
		}
		function openTextEditor() {
			const isPromptPanelArm = promptEditorExperiment.assignment === "panel";
			if (canOpenPromptPanel.value && isPromptPanelArm && openPromptPanel()) return;
			if (canOpenPromptPanel.value) promptEditorExperiment.expose("control");
			closeTextEditor = showTextEditor({
				readText: () => text.value,
				widgetLabel: displayName.value,
				nodeTitle: __props.nodeTitle,
				readOnly: () => isReadOnly.value,
				isInExperiment: canOpenPromptPanel.value,
				onEdit: (text) => modelValue.value = text,
				textareaAttributes: () => ({
					...omit(filteredProps.value, ["disabled"]),
					placeholder: __props.placeholder
				})
			});
		}
		onBeforeUnmount(() => closeTextEditor?.());
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				class: normalizeClass(unref(cn)("group relative flex size-full flex-col overflow-hidden rounded-md border-(length:--node-widget-border-width) border-node-border transition-all focus-within:ring focus-within:ring-ring", !options.value.disabled && (isReadOnly.value ? "bg-input/50" : "bg-input"), unref(borderStyle))),
				style: normalizeStyle({ minHeight: `${unref(textareaMinHeight)()}px` }),
				"data-part": "widget-textarea"
			}, [createBaseVNode("div", _hoisted_1, [!unref(hideLayoutField) ? (openBlock(), createElementBlock("label", {
				key: 0,
				for: unref(id),
				class: "min-w-0 truncate text-2xs text-node-foreground",
				onPointerdown: _cache[0] || (_cache[0] = withModifiers(() => {}, ["stop"])),
				onPointermove: _cache[1] || (_cache[1] = withModifiers(() => {}, ["stop"])),
				onPointerup: _cache[2] || (_cache[2] = withModifiers(() => {}, ["stop"]))
			}, toDisplayString(displayName.value), 41, _hoisted_2)) : createCommentVNode("", true), createBaseVNode("div", {
				role: "group",
				"aria-label": _ctx.$t("g.actions"),
				"data-part": "widget-textarea-actions",
				class: "ml-auto flex shrink-0 items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100"
			}, [
				createBaseVNode("span", _hoisted_4, toDisplayString(characterCount.value), 1),
				createVNode(unref(Button_default), {
					variant: "textonly",
					size: "icon-sm",
					class: normalizeClass(actionButtonClass),
					title: unref(isCopied) ? _ctx.$t("g.copied") : _ctx.$t("g.copyToClipboard"),
					"aria-label": unref(isCopied) ? _ctx.$t("g.copied") : _ctx.$t("g.copyToClipboard"),
					onClick: handleCopy,
					onPointerdownCapture: _cache[3] || (_cache[3] = withModifiers(() => {}, ["stop"]))
				}, {
					default: withCtx(() => [createBaseVNode("i", { class: normalizeClass(unref(cn)("size-3", unref(isCopied) ? "icon-[lucide--check]" : "icon-[lucide--copy]")) }, null, 2)]),
					_: 1
				}, 8, ["title", "aria-label"]),
				!unref(widgetLinkedUpstream)(__props.widgetId) ? (openBlock(), createBlock(unref(Button_default), {
					key: 0,
					variant: "textonly",
					size: "icon-sm",
					class: normalizeClass(actionButtonClass),
					title: _ctx.$t("textEditor.expand"),
					"aria-label": _ctx.$t("textEditor.expand"),
					onClick: openTextEditor,
					onPointerdownCapture: _cache[4] || (_cache[4] = withModifiers(() => {}, ["stop"]))
				}, {
					default: withCtx(() => [..._cache[8] || (_cache[8] = [createBaseVNode("i", { class: "icon-[lucide--maximize-2] size-3" }, null, -1)])]),
					_: 1
				}, 8, ["title", "aria-label"])) : createCommentVNode("", true)
			], 8, _hoisted_3)]), createVNode(unref(Textarea_default), mergeProps(filteredProps.value, {
				id: unref(id),
				ref_key: "textAreaRef",
				ref: textAreaRef,
				"model-value": text.value,
				class: "min-h-0 flex-1 resize-none overflow-hidden rounded-none bg-transparent pt-0 pr-4 font-mono text-(length:--comfy-textarea-font-size) leading-normal not-disabled:text-foreground hover:overflow-auto focus:overflow-auto focus-visible:ring-0",
				placeholder: __props.placeholder,
				readonly: isReadOnly.value,
				"data-capture-wheel": "true",
				onPointerdownCapture: withModifiers(trackFocus, ["stop"]),
				onPointermoveCapture: _cache[5] || (_cache[5] = withModifiers(() => {}, ["stop"])),
				onPointerupCapture: _cache[6] || (_cache[6] = withModifiers(() => {}, ["stop"])),
				onContextmenuCapture: handleContextMenu,
				"onUpdate:modelValue": _cache[7] || (_cache[7] = (value) => modelValue.value = String(value))
			}), null, 16, [
				"id",
				"model-value",
				"placeholder",
				"readonly"
			])], 6);
		};
	}
});
export { WidgetTextarea_default as default };
