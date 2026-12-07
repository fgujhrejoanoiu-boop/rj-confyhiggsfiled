import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, E as withModifiers, Et as withCtx, F as createBaseVNode, G as defineComponent, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, P as computed, R as createElementBlock, U as createVNode, ut as openBlock, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as Textarea_default } from "./Textarea-DGSuRaRT.js";
import { t as useCopyToClipboard } from "./useCopyToClipboard-ti-NZhzH.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { n as useCanvasStore } from "./canvasStore-DwYa2U-2.js";
import { n as api } from "./api-DTnuz4nY.js";
import { n as downloadFile } from "./downloadUtil-BdXvGyyC.js";
import { t as useNodeOutputStore } from "./nodeOutputStore-CAuJ228u.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { Kn as stripGraphPrefix, qn as useWidgetValueStore, sr as widgetId } from "./litegraph-CwPlehmj.js";
import { c as widgetName } from "./widgetEntity-DqL2Den1.js";
import { y as resolveNode } from "./litegraphUtil-DXmsMHBb.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { t as MarkdownView_default } from "./MarkdownView-DTo4GEJw.js";
import { t as WidgetInputBaseClass } from "./layout-CU3tQTqW.js";
// src/renderer/extensions/vueNodes/widgets/components/WidgetTextPreview.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "widget-text-preview group relative w-full" };
var _hoisted_2 = { class: "invisible absolute top-1.5 right-1.5 z-10 flex gap-1 group-focus-within:visible group-hover:visible" };
var MODE_WIDGET_NAME = "preview_mode";
// src/renderer/extensions/vueNodes/widgets/components/WidgetTextPreview.vue
var WidgetTextPreview_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetTextPreview",
	props: /*@__PURE__*/ mergeModels({
		widgetId: {},
		nodeId: {}
	}, {
		"modelValue": { default: "" },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const previewName = computed(() => widgetName(__props.widgetId));
		const modelValue = useModel(__props, "modelValue");
		const { t } = useI18n();
		const { copyToClipboard } = useCopyToClipboard();
		const canvasStore = useCanvasStore();
		const widgetValueStore = useWidgetValueStore();
		const nodeOutputStore = useNodeOutputStore();
		const { nodeToNodeLocatorId } = useWorkflowStore();
		const localNodeId = computed(() => __props.nodeId === void 0 ? null : stripGraphPrefix(__props.nodeId));
		const showMarkdown = computed(() => {
			const graphId = canvasStore.canvas?.graph?.rootGraph.id;
			if (!graphId || localNodeId.value === null) return false;
			return widgetValueStore.getWidget(widgetId(graphId, localNodeId.value, MODE_WIDGET_NAME))?.value === true;
		});
		const savedFile = computed(() => {
			if (__props.nodeId === void 0) return void 0;
			const node = resolveNode(__props.nodeId);
			if (!node) return void 0;
			return nodeOutputStore.nodeOutputs[nodeToNodeLocatorId(node)]?.files?.[0];
		});
		const downloadUrl = computed(() => {
			const file = savedFile.value;
			if (!file?.filename) return void 0;
			const params = new URLSearchParams({
				filename: file.filename,
				subfolder: file.subfolder ?? "",
				type: file.type ?? "output"
			});
			return api.apiURL(`/view?${params}`);
		});
		function handleCopy() {
			copyToClipboard(modelValue.value);
		}
		function handleDownload() {
			if (!downloadUrl.value) return;
			try {
				downloadFile(downloadUrl.value, savedFile.value?.filename, "node_preview");
			} catch {
				useToast().error(t("g.error"), { description: t("g.failedToDownloadFile") });
			}
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [createBaseVNode("div", _hoisted_2, [createVNode(unref(Button_default), {
				variant: "textonly",
				size: "icon",
				class: "hover:bg-foreground/10",
				title: _ctx.$t("g.copyToClipboard"),
				"aria-label": _ctx.$t("g.copyToClipboard"),
				onClick: handleCopy,
				onPointerdownCapture: _cache[0] || (_cache[0] = withModifiers(() => {}, ["stop"]))
			}, {
				default: withCtx(() => [..._cache[5] || (_cache[5] = [createBaseVNode("i", { class: "icon-[lucide--copy] text-foreground" }, null, -1)])]),
				_: 1
			}, 8, ["title", "aria-label"]), downloadUrl.value ? (openBlock(), createBlock(unref(Button_default), {
				key: 0,
				variant: "textonly",
				size: "icon",
				class: "hover:bg-foreground/10",
				title: _ctx.$t("g.download"),
				"aria-label": _ctx.$t("g.download"),
				onClick: handleDownload,
				onPointerdownCapture: _cache[1] || (_cache[1] = withModifiers(() => {}, ["stop"]))
			}, {
				default: withCtx(() => [..._cache[6] || (_cache[6] = [createBaseVNode("i", { class: "icon-[lucide--download] text-foreground" }, null, -1)])]),
				_: 1
			}, 8, ["title", "aria-label"])) : createCommentVNode("", true)]), showMarkdown.value ? (openBlock(), createBlock(MarkdownView_default, {
				key: 0,
				class: "text-sm",
				"aria-label": previewName.value,
				markdown: modelValue.value
			}, null, 8, ["aria-label", "markdown"])) : (openBlock(), createBlock(unref(Textarea_default), {
				key: 1,
				"model-value": modelValue.value,
				readonly: "",
				"aria-label": previewName.value,
				class: normalizeClass(unref(cn)(unref(WidgetInputBaseClass), "size-full min-h-0 resize-none font-mono text-(length:--comfy-textarea-font-size) leading-normal", "overflow-y-auto")),
				"data-capture-wheel": "true",
				onPointerdownCapture: _cache[2] || (_cache[2] = withModifiers(() => {}, ["stop"])),
				onPointermoveCapture: _cache[3] || (_cache[3] = withModifiers(() => {}, ["stop"])),
				onPointerupCapture: _cache[4] || (_cache[4] = withModifiers(() => {}, ["stop"]))
			}, null, 8, [
				"model-value",
				"aria-label",
				"class"
			]))]);
		};
	}
});
export { WidgetTextPreview_default as t };
