import "./rolldown-runtime-BRpiWFbD.js";
import { Bt as shallowRef, Ft as reactive, Lt as ref, P as computed, St as watch, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { Gr as clamp } from "./litegraph-CwPlehmj.js";
// packages/mask-editor/src/types.ts
var BrushShape = /* @__PURE__ */ function(BrushShape) {
	BrushShape["Arc"] = "arc";
	BrushShape["Rect"] = "rect";
	return BrushShape;
}({});
var Tools = /* @__PURE__ */ function(Tools) {
	Tools["MaskPen"] = "pen";
	Tools["PaintPen"] = "rgbPaint";
	Tools["Eraser"] = "eraser";
	Tools["MaskBucket"] = "paintBucket";
	Tools["MaskColorFill"] = "colorSelect";
	return Tools;
}({});
var allTools = [
	"pen",
	"rgbPaint",
	"eraser",
	"paintBucket",
	"colorSelect"
];
var CompositionOperation = /* @__PURE__ */ function(CompositionOperation) {
	CompositionOperation["SourceOver"] = "source-over";
	CompositionOperation["DestinationOut"] = "destination-out";
	return CompositionOperation;
}({});
var MaskBlendMode = /* @__PURE__ */ function(MaskBlendMode) {
	MaskBlendMode["Black"] = "black";
	MaskBlendMode["White"] = "white";
	MaskBlendMode["Negative"] = "negative";
	return MaskBlendMode;
}({});
var ColorComparisonMethod = /* @__PURE__ */ function(ColorComparisonMethod) {
	ColorComparisonMethod["Simple"] = "simple";
	ColorComparisonMethod["HSL"] = "hsl";
	ColorComparisonMethod["LAB"] = "lab";
	return ColorComparisonMethod;
}({});
// packages/mask-editor/src/useCanvasHistory.ts
function useCanvasHistory(layers, maxStates = 20) {
	const states = ref([]);
	const currentStateIndex = ref(-1);
	const initialized = ref(false);
	const canUndo = computed(() => states.value.length > 1 && currentStateIndex.value > 0);
	const canRedo = computed(() => {
		return states.value.length > 1 && currentStateIndex.value < states.value.length - 1;
	});
	const saveInitialState = () => {
		const { maskCtx, rgbCtx, imgCtx, maskCanvas, rgbCanvas, imgCanvas } = layers;
		if (!maskCtx || !rgbCtx || !imgCtx || !maskCanvas || !rgbCanvas || !imgCanvas) {
			requestAnimationFrame(saveInitialState);
			return;
		}
		if (!maskCanvas.width || !rgbCanvas.width || !imgCanvas.width) {
			requestAnimationFrame(saveInitialState);
			return;
		}
		states.value = [];
		const maskState = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
		const rgbState = rgbCtx.getImageData(0, 0, rgbCanvas.width, rgbCanvas.height);
		const imgState = imgCtx.getImageData(0, 0, imgCanvas.width, imgCanvas.height);
		states.value.push({
			mask: maskState,
			rgb: rgbState,
			img: imgState
		});
		currentStateIndex.value = 0;
		initialized.value = true;
	};
	const saveState = (providedMaskData, providedRgbData, providedImgData) => {
		const { maskCtx, rgbCtx, imgCtx, maskCanvas, rgbCanvas, imgCanvas } = layers;
		if (!maskCtx || !rgbCtx || !imgCtx || !maskCanvas || !rgbCanvas || !imgCanvas) return;
		if (!initialized.value || currentStateIndex.value === -1) {
			saveInitialState();
			return;
		}
		states.value = states.value.slice(0, currentStateIndex.value + 1);
		let maskState;
		let rgbState;
		let imgState;
		if (providedMaskData && providedRgbData && providedImgData) {
			maskState = providedMaskData;
			rgbState = providedRgbData;
			imgState = providedImgData;
		} else {
			maskState = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
			rgbState = rgbCtx.getImageData(0, 0, rgbCanvas.width, rgbCanvas.height);
			imgState = imgCtx.getImageData(0, 0, imgCanvas.width, imgCanvas.height);
		}
		states.value.push({
			mask: maskState,
			rgb: rgbState,
			img: imgState
		});
		currentStateIndex.value++;
		if (states.value.length > maxStates) {
			const removed = states.value.shift();
			if (removed) cleanupState(removed);
			currentStateIndex.value--;
		}
	};
	const undo = () => {
		if (!canUndo.value) return;
		currentStateIndex.value--;
		restoreState(states.value[currentStateIndex.value]);
	};
	const redo = () => {
		if (!canRedo.value) return;
		currentStateIndex.value++;
		restoreState(states.value[currentStateIndex.value]);
	};
	const restoreState = (state) => {
		const { maskCtx, rgbCtx, imgCtx, maskCanvas, rgbCanvas, imgCanvas } = layers;
		if (!maskCtx || !rgbCtx || !imgCtx || !maskCanvas || !rgbCanvas || !imgCanvas) return;
		const refData = state.mask;
		const newWidth = refData.width;
		const newHeight = refData.height;
		if (maskCanvas.width !== newWidth || maskCanvas.height !== newHeight) {
			maskCanvas.width = newWidth;
			maskCanvas.height = newHeight;
			rgbCanvas.width = newWidth;
			rgbCanvas.height = newHeight;
			imgCanvas.width = newWidth;
			imgCanvas.height = newHeight;
		}
		[
			{
				ctx: maskCtx,
				data: state.mask
			},
			{
				ctx: rgbCtx,
				data: state.rgb
			},
			{
				ctx: imgCtx,
				data: state.img
			}
		].forEach(({ ctx, data }) => {
			if (data instanceof ImageBitmap) {
				ctx.clearRect(0, 0, data.width, data.height);
				ctx.drawImage(data, 0, 0);
			} else ctx.putImageData(data, 0, 0);
		});
	};
	const cleanupState = (state) => {
		if (state.mask instanceof ImageBitmap) state.mask.close();
		if (state.rgb instanceof ImageBitmap) state.rgb.close();
		if (state.img instanceof ImageBitmap) state.img.close();
	};
	const clearStates = () => {
		states.value.forEach(cleanupState);
		states.value = [];
		currentStateIndex.value = -1;
		initialized.value = false;
	};
	return {
		canUndo,
		canRedo,
		currentStateIndex,
		saveInitialState,
		saveState,
		undo,
		redo,
		clearStates
	};
}
// packages/mask-editor/src/maskEditorStore.ts
var useMaskEditorStore = defineStore("maskEditor", () => {
	const brushSettings = ref({
		type: BrushShape.Arc,
		size: 10,
		opacity: .7,
		hardness: 1,
		stepSize: 10
	});
	const maskBlendMode = ref(MaskBlendMode.Black);
	const activeLayer = ref("mask");
	const rgbColor = ref("#FF0000");
	const currentTool = ref(Tools.MaskPen);
	const isAdjustingBrush = ref(false);
	const paintBucketTolerance = ref(5);
	const fillOpacity = ref(100);
	const colorSelectTolerance = ref(20);
	const colorSelectLivePreview = ref(false);
	const colorComparisonMethod = ref(ColorComparisonMethod.Simple);
	const applyWholeImage = ref(false);
	const maskBoundary = ref(false);
	const maskTolerance = ref(0);
	const selectionOpacity = ref(100);
	const zoomRatio = ref(1);
	const displayZoomRatio = ref(1);
	const panOffset = ref({
		x: 0,
		y: 0
	});
	const cursorPoint = ref({
		x: 0,
		y: 0
	});
	const resetZoomTrigger = ref(0);
	const clearTrigger = ref(0);
	const maskCanvas = ref(null);
	const maskCtx = ref(null);
	const rgbCanvas = ref(null);
	const rgbCtx = ref(null);
	const imgCanvas = ref(null);
	const imgCtx = ref(null);
	const canvasContainer = ref(null);
	const canvasBackground = ref(null);
	const pointerZone = ref(null);
	const image = ref(null);
	const maskOpacity = ref(.8);
	const brushVisible = ref(true);
	const isPanning = ref(false);
	const brushPreviewGradientVisible = ref(false);
	const canvasHistory = useCanvasHistory(reactive({
		maskCanvas,
		maskCtx,
		rgbCanvas,
		rgbCtx,
		imgCanvas,
		imgCtx
	}), 20);
	const tgpuRoot = shallowRef(null);
	const colorInput = ref(null);
	const gpuTexturesNeedRecreation = ref(false);
	const gpuTextureWidth = ref(0);
	const gpuTextureHeight = ref(0);
	const pendingGPUMaskData = ref(null);
	const pendingGPURgbData = ref(null);
	watch(maskCanvas, (canvas) => {
		if (canvas) maskCtx.value = canvas.getContext("2d", { willReadFrequently: true });
	});
	watch(rgbCanvas, (canvas) => {
		if (canvas) rgbCtx.value = canvas.getContext("2d", { willReadFrequently: true });
	});
	watch(imgCanvas, (canvas) => {
		if (canvas) imgCtx.value = canvas.getContext("2d", { willReadFrequently: true });
	});
	const canUndo = computed(() => {
		return canvasHistory.canUndo.value;
	});
	const canRedo = computed(() => {
		return canvasHistory.canRedo.value;
	});
	const maskColor = computed(() => {
		switch (maskBlendMode.value) {
			case MaskBlendMode.Black: return {
				r: 0,
				g: 0,
				b: 0
			};
			case MaskBlendMode.White: return {
				r: 255,
				g: 255,
				b: 255
			};
			case MaskBlendMode.Negative: return {
				r: 255,
				g: 255,
				b: 255
			};
			default: return {
				r: 0,
				g: 0,
				b: 0
			};
		}
	});
	function setBrushSize(size) {
		brushSettings.value.size = clamp(size, 1, 250);
	}
	function setBrushOpacity(opacity) {
		brushSettings.value.opacity = clamp(opacity, 0, 1);
	}
	function setBrushHardness(hardness) {
		brushSettings.value.hardness = clamp(hardness, 0, 1);
	}
	function setBrushStepSize(step) {
		brushSettings.value.stepSize = clamp(step, 1, 100);
	}
	function resetBrushToDefault() {
		brushSettings.value.type = BrushShape.Arc;
		brushSettings.value.size = 20;
		brushSettings.value.opacity = 1;
		brushSettings.value.hardness = 1;
		brushSettings.value.stepSize = 5;
	}
	function setPaintBucketTolerance(tolerance) {
		paintBucketTolerance.value = clamp(tolerance, 0, 255);
	}
	function setFillOpacity(opacity) {
		fillOpacity.value = clamp(opacity, 0, 100);
	}
	function setColorSelectTolerance(tolerance) {
		colorSelectTolerance.value = clamp(tolerance, 0, 255);
	}
	function setMaskTolerance(tolerance) {
		maskTolerance.value = clamp(tolerance, 0, 255);
	}
	function setSelectionOpacity(opacity) {
		selectionOpacity.value = clamp(opacity, 0, 100);
	}
	function setZoomRatio(ratio) {
		zoomRatio.value = Math.max(.1, Math.min(10, ratio));
	}
	function setPanOffset(offset) {
		panOffset.value = { ...offset };
	}
	function setCursorPoint(point) {
		cursorPoint.value = { ...point };
	}
	function resetZoom() {
		resetZoomTrigger.value++;
	}
	function triggerClear() {
		clearTrigger.value++;
	}
	function setMaskOpacity(opacity) {
		maskOpacity.value = clamp(opacity, 0, 1);
	}
	function resetState() {
		brushSettings.value = {
			type: BrushShape.Arc,
			size: 10,
			opacity: .7,
			hardness: 1,
			stepSize: 5
		};
		maskBlendMode.value = MaskBlendMode.Black;
		activeLayer.value = "mask";
		rgbColor.value = "#FF0000";
		currentTool.value = Tools.MaskPen;
		isAdjustingBrush.value = false;
		paintBucketTolerance.value = 5;
		fillOpacity.value = 100;
		colorSelectTolerance.value = 20;
		colorSelectLivePreview.value = false;
		colorComparisonMethod.value = ColorComparisonMethod.Simple;
		applyWholeImage.value = false;
		maskBoundary.value = false;
		maskTolerance.value = 0;
		selectionOpacity.value = 100;
		zoomRatio.value = 1;
		panOffset.value = {
			x: 0,
			y: 0
		};
		cursorPoint.value = {
			x: 0,
			y: 0
		};
		maskOpacity.value = .8;
		gpuTexturesNeedRecreation.value = false;
		gpuTextureWidth.value = 0;
		gpuTextureHeight.value = 0;
		pendingGPUMaskData.value = null;
		pendingGPURgbData.value = null;
	}
	return {
		brushSettings,
		maskBlendMode,
		activeLayer,
		rgbColor,
		currentTool,
		isAdjustingBrush,
		paintBucketTolerance,
		fillOpacity,
		colorSelectTolerance,
		colorSelectLivePreview,
		colorComparisonMethod,
		applyWholeImage,
		maskBoundary,
		maskTolerance,
		selectionOpacity,
		zoomRatio,
		displayZoomRatio,
		panOffset,
		cursorPoint,
		resetZoomTrigger,
		maskCanvas,
		maskCtx,
		rgbCanvas,
		rgbCtx,
		imgCanvas,
		imgCtx,
		canvasContainer,
		canvasBackground,
		pointerZone,
		image,
		maskOpacity,
		canUndo,
		canRedo,
		maskColor,
		brushVisible,
		isPanning,
		brushPreviewGradientVisible,
		canvasHistory,
		tgpuRoot,
		gpuTexturesNeedRecreation,
		gpuTextureWidth,
		gpuTextureHeight,
		pendingGPUMaskData,
		pendingGPURgbData,
		colorInput,
		setBrushSize,
		setBrushOpacity,
		setBrushHardness,
		setBrushStepSize,
		resetBrushToDefault,
		setPaintBucketTolerance,
		setFillOpacity,
		setColorSelectTolerance,
		setMaskTolerance,
		setSelectionOpacity,
		setZoomRatio,
		setPanOffset,
		setCursorPoint,
		resetZoom,
		triggerClear,
		clearTrigger,
		setMaskOpacity,
		resetState
	};
});
export { MaskBlendMode as a, CompositionOperation as i, BrushShape as n, Tools as o, ColorComparisonMethod as r, allTools as s, useMaskEditorStore as t };
