import "./rolldown-runtime-BRpiWFbD.js";
import { E as withModifiers, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, Lt as ref, R as createElementBlock, U as createVNode, Zt as toDisplayString, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as Menu_default } from "./Menu-LM5x33B4.js";
import { a as writeImageWidgetValue, o as MenuTriggerButton_default, r as useMaskEditorDataStore, s as useCanvasTools, t as imageLayerFilenamesByTimestamp } from "./layerFilenames-B_z31qRJ.js";
import { t as useCanvasTransform } from "./useCanvasTransform-BiKVVJr6.js";
import { t as useMaskEditorStore } from "./maskEditorStore-D6ipfcbv.js";
import { t as useNodeOutputStore } from "./nodeOutputStore-CAuJ228u.js";
import { n as api } from "./api-DTnuz4nY.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { t as encodeRgbaAsPng } from "./pngEncodeUtil-D828jgzy.js";
import { F as isResultItemType } from "./graphTraversalUtil-DQ0GPUCP.js";
import { t as createAnnotatedPath } from "./createAnnotatedPath-D5CVF9Gx.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
// packages/mask-editor/src/ui/EditorToolbar.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex w-full items-center justify-between gap-8 p-2" };
var _hoisted_2 = { class: "flex items-center gap-2" };
var _hoisted_3 = { class: "m-0 mr-8 text-lg font-semibold" };
var _hoisted_4 = { class: "text-sm font-medium" };
var _hoisted_5 = { class: "flex gap-2" };
// packages/mask-editor/src/ui/EditorToolbar.vue
var EditorToolbar_default = /* @__PURE__ */ defineComponent({
	__name: "EditorToolbar",
	props: { saving: { type: Boolean } },
	emits: ["save", "cancel"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const { t } = useI18n();
		const store = useMaskEditorStore();
		const canvasTools = useCanvasTools();
		const canvasTransform = useCanvasTransform();
		const imageDropdownOpen = ref(false);
		function onUndo() {
			store.canvasHistory.undo();
		}
		function onRedo() {
			store.canvasHistory.redo();
		}
		async function onRotateLeft() {
			try {
				await canvasTransform.rotateCounterclockwise();
			} catch (error) {
				console.error("[EditorToolbar] Rotate left failed:", error);
			}
		}
		async function onRotateRight() {
			try {
				await canvasTransform.rotateClockwise();
			} catch (error) {
				console.error("[EditorToolbar] Rotate right failed:", error);
			}
		}
		async function onMirrorHorizontal() {
			try {
				await canvasTransform.mirrorHorizontal();
			} catch (error) {
				console.error("[EditorToolbar] Mirror horizontal failed:", error);
			}
		}
		async function onMirrorVertical() {
			try {
				await canvasTransform.mirrorVertical();
			} catch (error) {
				console.error("[EditorToolbar] Mirror vertical failed:", error);
			}
		}
		function onInvert() {
			canvasTools.invertMask();
		}
		function onClear() {
			canvasTools.clearMask();
			store.triggerClear();
		}
		const imageMenuItems = [
			{
				key: "rotate-left",
				label: t("maskEditor.rotateLeft"),
				icon: "icon-[lucide--rotate-ccw]",
				command: onRotateLeft
			},
			{
				key: "rotate-right",
				label: t("maskEditor.rotateRight"),
				icon: "icon-[lucide--rotate-cw]",
				command: onRotateRight
			},
			{
				key: "mirror-horizontal",
				label: t("maskEditor.mirrorHorizontal"),
				icon: "icon-[lucide--flip-horizontal]",
				command: onMirrorHorizontal
			},
			{
				key: "mirror-vertical",
				label: t("maskEditor.mirrorVertical"),
				icon: "icon-[lucide--flip-vertical]",
				command: onMirrorVertical
			}
		];
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [createBaseVNode("div", _hoisted_2, [
				createBaseVNode("h3", _hoisted_3, toDisplayString(unref(t)("maskEditor.title")), 1),
				createVNode(unref(Button_default), {
					variant: "secondary",
					size: "md",
					class: "gap-1.5 px-2.5 text-sm",
					onClick: onUndo
				}, {
					default: withCtx(() => [_cache[4] || (_cache[4] = createBaseVNode("i", { class: "icon-[lucide--undo-2]" }, null, -1)), createTextVNode(" " + toDisplayString(unref(t)("maskEditor.undo")), 1)]),
					_: 1
				}),
				createVNode(unref(Button_default), {
					variant: "secondary",
					size: "md",
					class: "gap-1.5 px-2.5 text-sm",
					onClick: onRedo
				}, {
					default: withCtx(() => [_cache[5] || (_cache[5] = createBaseVNode("i", { class: "icon-[lucide--redo-2]" }, null, -1)), createTextVNode(" " + toDisplayString(unref(t)("maskEditor.redo")), 1)]),
					_: 1
				}),
				createVNode(unref(Menu_default), {
					open: imageDropdownOpen.value,
					"onUpdate:open": _cache[1] || (_cache[1] = ($event) => imageDropdownOpen.value = $event),
					modal: false,
					items: imageMenuItems,
					align: "start",
					"side-offset": 5,
					"collision-padding": 10
				}, {
					trigger: withCtx(() => [createVNode(MenuTriggerButton_default, { onPointerdown: _cache[0] || (_cache[0] = withModifiers(() => {}, ["stop"])) }, {
						default: withCtx(() => [createBaseVNode("span", _hoisted_4, toDisplayString(unref(t)("maskEditor.image")), 1)]),
						_: 1
					})]),
					_: 1
				}, 8, ["open"]),
				createVNode(unref(Button_default), {
					variant: "secondary",
					size: "md",
					class: "gap-1.5 px-2.5 text-sm",
					onClick: onInvert
				}, {
					default: withCtx(() => [_cache[6] || (_cache[6] = createBaseVNode("i", { class: "icon-[lucide--flip-vertical-2]" }, null, -1)), createTextVNode(" " + toDisplayString(unref(t)("maskEditor.invertMask")), 1)]),
					_: 1
				}),
				createVNode(unref(Button_default), {
					variant: "secondary",
					size: "md",
					class: "gap-1.5 px-2.5 text-sm",
					onClick: onClear
				}, {
					default: withCtx(() => [_cache[7] || (_cache[7] = createBaseVNode("i", { class: "icon-[lucide--trash-2]" }, null, -1)), createTextVNode(" " + toDisplayString(unref(t)("maskEditor.clear")), 1)]),
					_: 1
				})
			]), createBaseVNode("div", _hoisted_5, [createVNode(unref(Button_default), {
				variant: "primary",
				class: "gap-1.5 px-3",
				disabled: __props.saving,
				onClick: _cache[2] || (_cache[2] = ($event) => emit("save"))
			}, {
				default: withCtx(() => [_cache[8] || (_cache[8] = createBaseVNode("i", { class: "icon-[lucide--check]" }, null, -1)), createTextVNode(" " + toDisplayString(unref(t)(__props.saving ? "g.saving" : "g.save")), 1)]),
				_: 1
			}, 8, ["disabled"]), createVNode(unref(Button_default), {
				variant: "secondary",
				class: "gap-1.5 px-3",
				onClick: _cache[3] || (_cache[3] = ($event) => emit("cancel"))
			}, {
				default: withCtx(() => [_cache[9] || (_cache[9] = createBaseVNode("i", { class: "icon-[lucide--x]" }, null, -1)), createTextVNode(" " + toDisplayString(unref(t)("g.cancel")), 1)]),
				_: 1
			})])]);
		};
	}
});
// packages/mask-editor/src/imageOutput.ts
async function createImageOutput({ imgCanvas, maskCanvas, paintCanvas }) {
	const [maskedImage, paintLayer, paintedImage, paintedMaskedImage] = await Promise.all([
		createLayer(imgCanvas, null, maskCanvas),
		createLayer(paintCanvas),
		createLayer(imgCanvas, paintCanvas),
		createLayer(imgCanvas, paintCanvas, maskCanvas)
	]);
	return {
		maskedImage,
		paintLayer,
		paintedImage,
		paintedMaskedImage
	};
}
async function createLayer(source, paintCanvas = null, maskCanvas = null) {
	const canvas = document.createElement("canvas");
	canvas.width = source.width;
	canvas.height = source.height;
	const ctx = canvas.getContext("2d");
	ctx.drawImage(source, 0, 0);
	if (paintCanvas) {
		ctx.globalCompositeOperation = "source-over";
		ctx.drawImage(paintCanvas, 0, 0);
	}
	return {
		canvas,
		blob: maskCanvas ? await encodeRgbaAsPng(applyMaskAsAlpha(ctx, maskCanvas)) : await canvasToBlob(canvas)
	};
}
function applyMaskAsAlpha(ctx, maskCanvas) {
	const maskData = maskCanvas.getContext("2d").getImageData(0, 0, maskCanvas.width, maskCanvas.height);
	const imageData = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
	for (let i = 0; i < imageData.data.length; i += 4) imageData.data[i + 3] = 255 - maskData.data[i + 3];
	ctx.putImageData(imageData, 0, 0);
	return imageData;
}
function canvasToBlob(canvas) {
	return new Promise((resolve, reject) => {
		canvas.toBlob((blob) => {
			if (blob) resolve(blob);
			else reject(/* @__PURE__ */ new Error("Failed to create blob from canvas"));
		}, "image/png");
	});
}
// src/renderer/extensions/maskEditor/composables/useMaskEditorSaver.ts
var CLIPSPACE_SUBFOLDER = "clipspace";
function useMaskEditorSaver() {
	const dataStore = useMaskEditorDataStore();
	const editorStore = useMaskEditorStore();
	const nodeOutputStore = useNodeOutputStore();
	const save = async () => {
		const sourceNode = dataStore.sourceNode;
		if (!sourceNode || !dataStore.inputData) throw new Error("No source node or input data");
		try {
			const outputData = await prepareOutputData();
			dataStore.outputData = outputData;
			await updateNodePreview(sourceNode, outputData);
			await uploadAllLayers(outputData);
			updateNodeWithServerReferences(sourceNode, outputData);
			useApp().canvas.setDirty(true);
		} catch (error) {
			console.error("[MaskEditorSaver] Save failed:", error);
			throw error;
		}
	};
	async function prepareOutputData() {
		const maskCanvas = editorStore.maskCanvas;
		const paintCanvas = editorStore.rgbCanvas;
		const imgCanvas = editorStore.imgCanvas;
		if (!maskCanvas || !paintCanvas || !imgCanvas) throw new Error("Canvas not initialized");
		const filenames = imageLayerFilenamesByTimestamp(Date.now());
		const layers = await createImageOutput({
			imgCanvas,
			maskCanvas,
			paintCanvas
		});
		return {
			maskedImage: {
				...layers.maskedImage,
				ref: createFileRef(filenames.maskedImage)
			},
			paintLayer: {
				...layers.paintLayer,
				ref: createFileRef(filenames.paint)
			},
			paintedImage: {
				...layers.paintedImage,
				ref: createFileRef(filenames.paintedImage)
			},
			paintedMaskedImage: {
				...layers.paintedMaskedImage,
				ref: createFileRef(filenames.paintedMaskedImage)
			}
		};
	}
	async function uploadAllLayers(outputData) {
		const actualMaskedRef = await uploadLayer(outputData.maskedImage);
		const actualPaintRef = await uploadLayer(outputData.paintLayer);
		const actualPaintedRef = await uploadLayer(outputData.paintedImage);
		const actualPaintedMaskedRef = await uploadLayer(outputData.paintedMaskedImage);
		outputData.maskedImage.ref = actualMaskedRef;
		outputData.paintLayer.ref = actualPaintRef;
		outputData.paintedImage.ref = actualPaintedRef;
		outputData.paintedMaskedImage.ref = actualPaintedMaskedRef;
	}
	async function uploadLayer(layer) {
		const formData = new FormData();
		formData.append("image", layer.blob, layer.ref.filename);
		formData.append("type", "input");
		formData.append("subfolder", CLIPSPACE_SUBFOLDER);
		const response = await api.fetchApi("/upload/image", {
			method: "POST",
			body: formData
		});
		if (!response.ok) {
			const body = await response.text().catch(() => "");
			throw new Error(`Failed to upload ${layer.ref.filename} (${response.status}${body ? `: ${body}` : ""})`);
		}
		let data;
		try {
			data = await response.json();
		} catch (error) {
			throw new Error(`Invalid upload response for ${layer.ref.filename}: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
		}
		if (!data.name) throw new Error(`Upload response missing 'name' for ${layer.ref.filename}`);
		return {
			filename: data.name,
			subfolder: data.subfolder || "",
			type: data.type || "input"
		};
	}
	async function updateNodePreview(node, outputData) {
		node.imgs = [await loadImageFromUrl(outputData.paintedMaskedImage.canvas.toDataURL("image/png"))];
		useApp().canvas.setDirty(true);
	}
	function updateNodeWithServerReferences(node, outputData) {
		if (!node.graph) return;
		const mainRef = outputData.paintedMaskedImage.ref;
		const savedImage = {
			filename: mainRef.filename,
			subfolder: mainRef.subfolder,
			type: isResultItemType(mainRef.type) ? mainRef.type : "input"
		};
		writeImageWidgetValue(node, createAnnotatedPath(savedImage));
		node.imgs = void 0;
		nodeOutputStore.replaceNodeOutputImages(node, [savedImage]);
		node.graph.setDirtyCanvas(true);
	}
	function loadImageFromUrl(url) {
		return new Promise((resolve, reject) => {
			const img = new Image();
			img.crossOrigin = "anonymous";
			img.onload = () => resolve(img);
			img.onerror = (error) => {
				console.error("[MaskEditorSaver] Failed to load image:", url, error);
				reject(/* @__PURE__ */ new Error(`Failed to load image: ${url}`));
			};
			img.src = url;
		});
	}
	function createFileRef(filename) {
		return {
			filename,
			subfolder: CLIPSPACE_SUBFOLDER,
			type: "input"
		};
	}
	return { save };
}
// src/renderer/extensions/maskEditor/components/dialog/TopBarHeader.vue
var TopBarHeader_default = /* @__PURE__ */ defineComponent({
	__name: "TopBarHeader",
	setup(__props) {
		const store = useMaskEditorStore();
		const dialogStore = useDialogStore();
		const saver = useMaskEditorSaver();
		const saving = ref(false);
		const handleSave = async () => {
			saving.value = true;
			try {
				store.brushVisible = false;
				await saver.save();
				dialogStore.closeDialog();
			} catch (error) {
				console.error("[TopBarHeader] Save failed:", error);
				store.brushVisible = true;
				saving.value = false;
			}
		};
		const handleCancel = () => {
			dialogStore.closeDialog({ key: "global-mask-editor" });
		};
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(EditorToolbar_default), {
				saving: saving.value,
				onSave: handleSave,
				onCancel: handleCancel
			}, null, 8, ["saving"]);
		};
	}
});
export { TopBarHeader_default as default };
