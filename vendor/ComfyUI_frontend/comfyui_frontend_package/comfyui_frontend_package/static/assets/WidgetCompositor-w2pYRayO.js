import "./rolldown-runtime-BRpiWFbD.js";
import { E as withModifiers, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, Kt as unref, L as createCommentVNode, Lt as ref, P as computed, R as createElementBlock, St as watch, U as createVNode, Zt as toDisplayString, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { a as getCompositorInputsFingerprint, c as hasCompositorLayers, s as getCompositorPreviewOverride } from "./useCompositorLayers-isfr_Z2e.js";
import { n as LayerEditorDialogHeader, r as layerEditorDialogProps, t as LayerEditorDialogContent } from "./layerEditorDialog-CgmRLweI.js";
import { t as LAYER_EDITOR_DIALOG_KEY } from "./layerEditorDialogKey-DsguPwOs.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
import { t as downloadBlob } from "./downloadUtil-BdXvGyyC.js";
import { a as buildSessionPsdBlob, l as useLayerEditorSession, r as psdExportFilename, t as loadCompositorSession } from "./compositorSession-Ce12nOhA.js";
import { t as useWidgetHostNode } from "./useWidgetHostNode-B-7kBVdm.js";
import { t as useNodeOutputStore } from "./nodeOutputStore-CAuJ228u.js";
// src/renderer/extensions/layerEditor/compositor/useCompositorEditor.ts
function useCompositorEditor() {
	const { t } = useI18n();
	const openCompositorEditor = (node) => {
		if (!hasCompositorLayers(node) || !getCompositorInputsFingerprint(node)?.length) {
			useToast().info(t("layerEditor.title"), { description: t("compositor.runWorkflowFirst") });
			return;
		}
		useDialogStore().showDialog({
			key: LAYER_EDITOR_DIALOG_KEY,
			headerComponent: LayerEditorDialogHeader,
			component: LayerEditorDialogContent,
			props: {
				node,
				mode: "compositor"
			},
			dialogComponentProps: layerEditorDialogProps
		});
	};
	return { openCompositorEditor };
}
// src/renderer/extensions/layerEditor/compositor/useCompositorPsdDownload.ts
function useCompositorPsdDownload(createSession = () => useLayerEditorSession()) {
	const { t } = useI18n();
	const toast = useToast();
	const exporting = ref(false);
	async function downloadPsd(node) {
		if (exporting.value) return;
		exporting.value = true;
		let session = null;
		try {
			session = createSession();
			if (!session.glOk.value) {
				console.error("[Compositor] WebGL compositor unavailable");
				toast.error(t("g.error"), { description: t("layerEditor.webglUnavailable") });
				return;
			}
			const failed = await loadCompositorSession(session, node, (i) => t("layerEditor.layerN", { n: i + 1 }));
			if (failed > 0) {
				console.error(`[Compositor] ${failed} layer(s) failed to load`);
				toast.error(t("g.error"), { description: t("layerEditor.exportPsdFailed") });
				return;
			}
			const blob = await buildSessionPsdBlob(session);
			downloadBlob(psdExportFilename(/* @__PURE__ */ new Date()), blob);
		} catch (err) {
			console.warn("[Compositor] PSD export failed", err);
			toast.error(t("g.error"), { description: session && !session.glOk.value ? t("layerEditor.webglUnavailable") : t("layerEditor.exportPsdFailed") });
		} finally {
			session?.dispose();
			exporting.value = false;
		}
	}
	return {
		exporting,
		downloadPsd
	};
}
// src/renderer/extensions/layerEditor/compositor/WidgetCompositor.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = ["src"];
var _hoisted_2 = {
	key: 1,
	class: "text-muted-foreground",
	"data-testid": "compositor-empty"
};
var _hoisted_3 = {
	key: 2,
	class: "invisible absolute top-2 right-2 group-focus-within/preview:visible group-hover/preview:visible"
};
var _hoisted_4 = {
	key: 0,
	class: "text-center text-muted-foreground",
	"data-testid": "compositor-dimensions"
};
// src/renderer/extensions/layerEditor/compositor/WidgetCompositor.vue
var WidgetCompositor_default = /* @__PURE__ */ defineComponent({
	__name: "WidgetCompositor",
	props: { nodeId: {} },
	setup(__props) {
		const { t } = useI18n();
		const nodeOutputStore = useNodeOutputStore();
		const { openCompositorEditor } = useCompositorEditor();
		const { exporting, downloadPsd } = useCompositorPsdDownload();
		const naturalSize = ref(null);
		const outputUrl = ref(null);
		const litegraphNode = useWidgetHostNode(() => __props.nodeId);
		function updateOutputUrl() {
			const node = litegraphNode.value;
			outputUrl.value = node ? nodeOutputStore.getNodeImageUrls(node)?.[0] ?? null : null;
		}
		watch(() => nodeOutputStore.nodeOutputs, updateOutputUrl, {
			deep: true,
			immediate: true
		});
		watch(() => nodeOutputStore.nodePreviewImages, updateOutputUrl, { deep: true });
		watch(litegraphNode, updateOutputUrl);
		const previewUrl = computed(() => {
			const node = litegraphNode.value;
			return (node ? getCompositorPreviewOverride(node) : void 0) ?? outputUrl.value;
		});
		watch(previewUrl, () => {
			naturalSize.value = null;
		});
		const dimensionsLabel = computed(() => naturalSize.value ? `${naturalSize.value.w} × ${naturalSize.value.h}` : null);
		const canOpen = computed(() => {
			const node = litegraphNode.value;
			return !!node && hasCompositorLayers(node);
		});
		function onPreviewLoad(event) {
			const img = event.target;
			naturalSize.value = {
				w: img.naturalWidth,
				h: img.naturalHeight
			};
		}
		function openEditor() {
			const node = litegraphNode.value;
			if (node) openCompositorEditor(node);
		}
		function onDownloadPsd() {
			const node = litegraphNode.value;
			if (node) downloadPsd(node);
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				class: "widget-expands flex size-full flex-col gap-1",
				onPointerdown: _cache[1] || (_cache[1] = withModifiers(() => {}, ["stop"]))
			}, [
				createBaseVNode("div", {
					class: "group/preview relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-lg bg-node",
					"data-testid": "compositor-preview-area",
					onDblclick: withModifiers(openEditor, ["stop"])
				}, [previewUrl.value ? (openBlock(), createElementBlock("img", {
					key: 0,
					src: previewUrl.value,
					class: "max-h-full max-w-full object-contain",
					draggable: "false",
					"data-testid": "compositor-preview",
					onLoad: onPreviewLoad,
					onDragstart: _cache[0] || (_cache[0] = withModifiers(() => {}, ["prevent"]))
				}, null, 40, _hoisted_1)) : (openBlock(), createElementBlock("span", _hoisted_2, toDisplayString(unref(t)("compositor.empty")), 1)), canOpen.value ? (openBlock(), createElementBlock("div", _hoisted_3, [createVNode(unref(Button_default), {
					variant: "inverted",
					size: "icon",
					class: "shadow-md",
					disabled: unref(exporting),
					title: unref(t)("compositor.downloadPsd"),
					"aria-label": unref(t)("compositor.downloadPsd"),
					"data-testid": "compositor-download-psd",
					onClick: onDownloadPsd
				}, {
					default: withCtx(() => [..._cache[2] || (_cache[2] = [createBaseVNode("i", { class: "icon-[lucide--download]" }, null, -1)])]),
					_: 1
				}, 8, [
					"disabled",
					"title",
					"aria-label"
				])])) : createCommentVNode("", true)], 32),
				dimensionsLabel.value ? (openBlock(), createElementBlock("div", _hoisted_4, toDisplayString(dimensionsLabel.value), 1)) : createCommentVNode("", true),
				createVNode(unref(Button_default), {
					variant: "secondary",
					size: "md",
					class: "w-full",
					disabled: !canOpen.value,
					title: canOpen.value ? void 0 : unref(t)("compositor.runWorkflowFirst"),
					"data-testid": "compositor-open-button",
					onClick: openEditor
				}, {
					default: withCtx(() => [_cache[3] || (_cache[3] = createBaseVNode("i", { class: "icon-[lucide--layers]" }, null, -1)), createTextVNode(" " + toDisplayString(unref(t)("compositor.open")), 1)]),
					_: 1
				}, 8, ["disabled", "title"])
			], 32);
		};
	}
});
export { WidgetCompositor_default as default };
