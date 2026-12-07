import "./rolldown-runtime-BRpiWFbD.js";
import { Bt as shallowRef, Et as withCtx, F as createBaseVNode, G as defineComponent, I as createBlock, Lt as ref, P as computed, St as watch, d as defineStore, pt as renderSlot, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { m as rgbToHsl } from "./colorUtil-D-D-whVk.js";
import { n as setNodeWidgetValue } from "./nodeWidgetValues-CW-sGpup.js";
import { r as ColorComparisonMethod, t as useMaskEditorStore } from "./maskEditorStore-D6ipfcbv.js";
// packages/mask-editor/src/useCanvasTools.ts
var getPixelAlpha = (data, x, y, width) => {
	return data[(y * width + x) * 4 + 3];
};
var getPixelColor = (data, x, y, width) => {
	const index = (y * width + x) * 4;
	return {
		r: data[index],
		g: data[index + 1],
		b: data[index + 2]
	};
};
var setPixel = (data, x, y, width, alpha, color) => {
	const index = (y * width + x) * 4;
	data[index] = color.r;
	data[index + 1] = color.g;
	data[index + 2] = color.b;
	data[index + 3] = alpha;
};
var rgbToHSL = (r, g, b) => {
	const hsl = rgbToHsl({
		r,
		g,
		b
	});
	return {
		h: hsl.h * 360,
		s: hsl.s * 100,
		l: hsl.l * 100
	};
};
var rgbToLab = (rgb) => {
	let r = rgb.r / 255;
	let g = rgb.g / 255;
	let b = rgb.b / 255;
	r = r > .04045 ? Math.pow((r + .055) / 1.055, 2.4) : r / 12.92;
	g = g > .04045 ? Math.pow((g + .055) / 1.055, 2.4) : g / 12.92;
	b = b > .04045 ? Math.pow((b + .055) / 1.055, 2.4) : b / 12.92;
	r *= 100;
	g *= 100;
	b *= 100;
	const x = r * .4124 + g * .3576 + b * .1805;
	const y = r * .2126 + g * .7152 + b * .0722;
	const z = r * .0193 + g * .1192 + b * .9505;
	const xyz = [
		x / 95.047,
		y / 100,
		z / 108.883
	];
	for (let i = 0; i < xyz.length; i++) xyz[i] = xyz[i] > .008856 ? Math.pow(xyz[i], 1 / 3) : 7.787 * xyz[i] + 16 / 116;
	return {
		l: 116 * xyz[1] - 16,
		a: 500 * (xyz[0] - xyz[1]),
		b: 200 * (xyz[1] - xyz[2])
	};
};
var isPixelInRangeSimple = (pixel, target, tolerance) => {
	return Math.sqrt(Math.pow(pixel.r - target.r, 2) + Math.pow(pixel.g - target.g, 2) + Math.pow(pixel.b - target.b, 2)) <= tolerance;
};
var isPixelInRangeHSL = (pixel, target, tolerance) => {
	const pixelHSL = rgbToHSL(pixel.r, pixel.g, pixel.b);
	const targetHSL = rgbToHSL(target.r, target.g, target.b);
	const hueDiff = Math.abs(pixelHSL.h - targetHSL.h);
	const satDiff = Math.abs(pixelHSL.s - targetHSL.s);
	const lightDiff = Math.abs(pixelHSL.l - targetHSL.l);
	return Math.sqrt(Math.pow(hueDiff / 360 * 255, 2) + Math.pow(satDiff / 100 * 255, 2) + Math.pow(lightDiff / 100 * 255, 2)) <= tolerance;
};
var isPixelInRangeLab = (pixel, target, tolerance) => {
	const pixelLab = rgbToLab(pixel);
	const targetLab = rgbToLab(target);
	return Math.sqrt(Math.pow(pixelLab.l - targetLab.l, 2) + Math.pow(pixelLab.a - targetLab.a, 2) + Math.pow(pixelLab.b - targetLab.b, 2)) / 100 * 255 <= tolerance;
};
var isPixelInRange = (pixel, target, tolerance, method) => {
	switch (method) {
		case ColorComparisonMethod.Simple: return isPixelInRangeSimple(pixel, target, tolerance);
		case ColorComparisonMethod.HSL: return isPixelInRangeHSL(pixel, target, tolerance);
		case ColorComparisonMethod.LAB: return isPixelInRangeLab(pixel, target, tolerance);
		default: return isPixelInRangeSimple(pixel, target, tolerance);
	}
};
function useCanvasTools() {
	const store = useMaskEditorStore();
	const lastColorSelectPoint = ref(null);
	const paintBucketFill = (point) => {
		const ctx = store.maskCtx;
		const canvas = store.maskCanvas;
		if (!ctx || !canvas) return;
		const startX = Math.floor(point.x);
		const startY = Math.floor(point.y);
		const width = canvas.width;
		const height = canvas.height;
		if (startX < 0 || startX >= width || startY < 0 || startY >= height) return;
		const imageData = ctx.getImageData(0, 0, width, height);
		const data = imageData.data;
		const targetAlpha = getPixelAlpha(data, startX, startY, width);
		const isFillMode = targetAlpha !== 255;
		if (targetAlpha === -1) return;
		const maskColor = store.maskColor;
		const tolerance = store.paintBucketTolerance;
		const fillOpacity = Math.floor(store.fillOpacity / 100 * 255);
		const stack = [];
		const visited = new Uint8Array(width * height);
		const shouldProcessPixel = (currentAlpha, targetAlpha, tolerance, isFillMode) => {
			if (currentAlpha === -1) return false;
			if (isFillMode) return currentAlpha !== 255 && Math.abs(currentAlpha - targetAlpha) <= tolerance;
			else return currentAlpha === 255 || Math.abs(currentAlpha - targetAlpha) <= tolerance;
		};
		if (shouldProcessPixel(targetAlpha, targetAlpha, tolerance, isFillMode)) stack.push([startX, startY]);
		while (stack.length > 0) {
			const [x, y] = stack.pop();
			const visitedIndex = y * width + x;
			if (visited[visitedIndex]) continue;
			if (!shouldProcessPixel(getPixelAlpha(data, x, y, width), targetAlpha, tolerance, isFillMode)) continue;
			visited[visitedIndex] = 1;
			setPixel(data, x, y, width, isFillMode ? fillOpacity : 0, maskColor);
			const checkNeighbor = (nx, ny) => {
				if (nx < 0 || nx >= width || ny < 0 || ny >= height) return;
				if (!visited[ny * width + nx]) {
					const alpha = getPixelAlpha(data, nx, ny, width);
					if (shouldProcessPixel(alpha, targetAlpha, tolerance, isFillMode)) stack.push([nx, ny]);
				}
			};
			checkNeighbor(x - 1, y);
			checkNeighbor(x + 1, y);
			checkNeighbor(x, y - 1);
			checkNeighbor(x, y + 1);
		}
		ctx.putImageData(imageData, 0, 0);
		store.canvasHistory.saveState();
	};
	const colorSelectFill = async (point) => {
		const maskCtx = store.maskCtx;
		const imgCtx = store.imgCtx;
		const imgCanvas = store.imgCanvas;
		if (!maskCtx || !imgCtx || !imgCanvas) return;
		const width = imgCanvas.width;
		const height = imgCanvas.height;
		lastColorSelectPoint.value = point;
		const maskData = maskCtx.getImageData(0, 0, width, height);
		const maskDataArray = maskData.data;
		const imageDataArray = imgCtx.getImageData(0, 0, width, height).data;
		const tolerance = store.colorSelectTolerance;
		const method = store.colorComparisonMethod;
		const maskColor = store.maskColor;
		const selectOpacity = Math.floor(store.selectionOpacity / 100 * 255);
		const applyWholeImage = store.applyWholeImage;
		const maskBoundary = store.maskBoundary;
		const maskTolerance = store.maskTolerance;
		if (applyWholeImage) {
			const targetPixel = getPixelColor(imageDataArray, Math.floor(point.x), Math.floor(point.y), width);
			const CHUNK_SIZE = 1e4;
			for (let i = 0; i < width * height; i += CHUNK_SIZE) {
				const endIndex = Math.min(i + CHUNK_SIZE, width * height);
				for (let pixelIndex = i; pixelIndex < endIndex; pixelIndex++) {
					const x = pixelIndex % width;
					const y = Math.floor(pixelIndex / width);
					if (isPixelInRange(getPixelColor(imageDataArray, x, y, width), targetPixel, tolerance, method)) setPixel(maskDataArray, x, y, width, selectOpacity, maskColor);
				}
				await new Promise((resolve) => setTimeout(resolve, 0));
			}
		} else {
			const startX = Math.floor(point.x);
			const startY = Math.floor(point.y);
			if (startX < 0 || startX >= width || startY < 0 || startY >= height) return;
			const targetPixel = getPixelColor(imageDataArray, startX, startY, width);
			const stack = [];
			const visited = new Uint8Array(width * height);
			stack.push([startX, startY]);
			while (stack.length > 0) {
				const [x, y] = stack.pop();
				const visitedIndex = y * width + x;
				if (visited[visitedIndex] || !isPixelInRange(getPixelColor(imageDataArray, x, y, width), targetPixel, tolerance, method)) continue;
				visited[visitedIndex] = 1;
				setPixel(maskDataArray, x, y, width, selectOpacity, maskColor);
				const checkNeighbor = (nx, ny) => {
					if (nx < 0 || nx >= width || ny < 0 || ny >= height) return;
					if (visited[ny * width + nx]) return;
					if (!isPixelInRange(getPixelColor(imageDataArray, nx, ny, width), targetPixel, tolerance, method)) return;
					if (maskBoundary && 255 - getPixelAlpha(maskDataArray, nx, ny, width) <= maskTolerance) return;
					stack.push([nx, ny]);
				};
				checkNeighbor(x - 1, y);
				checkNeighbor(x + 1, y);
				checkNeighbor(x, y - 1);
				checkNeighbor(x, y + 1);
			}
		}
		maskCtx.putImageData(maskData, 0, 0);
		store.canvasHistory.saveState();
	};
	const invertMask = () => {
		const ctx = store.maskCtx;
		const canvas = store.maskCanvas;
		if (!ctx || !canvas) return;
		const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
		const data = imageData.data;
		let maskR = 0;
		let maskG = 0;
		let maskB = 0;
		for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 0) {
			maskR = data[i];
			maskG = data[i + 1];
			maskB = data[i + 2];
			break;
		}
		for (let i = 0; i < data.length; i += 4) {
			const alpha = data[i + 3];
			data[i + 3] = 255 - alpha;
			if (alpha === 0) {
				data[i] = maskR;
				data[i + 1] = maskG;
				data[i + 2] = maskB;
			}
		}
		ctx.putImageData(imageData, 0, 0);
		store.canvasHistory.saveState();
	};
	const clearMask = () => {
		const maskCtx = store.maskCtx;
		const maskCanvas = store.maskCanvas;
		const rgbCtx = store.rgbCtx;
		const rgbCanvas = store.rgbCanvas;
		if (maskCtx && maskCanvas) maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
		if (rgbCtx && rgbCanvas) rgbCtx.clearRect(0, 0, rgbCanvas.width, rgbCanvas.height);
		store.canvasHistory.saveState();
	};
	const clearLastColorSelectPoint = () => {
		lastColorSelectPoint.value = null;
	};
	watch([
		() => store.colorSelectTolerance,
		() => store.colorComparisonMethod,
		() => store.selectionOpacity
	], async () => {
		if (lastColorSelectPoint.value && store.colorSelectLivePreview && store.canUndo) {
			store.canvasHistory.undo();
			await colorSelectFill(lastColorSelectPoint.value);
		}
	});
	return {
		paintBucketFill,
		colorSelectFill,
		clearLastColorSelectPoint,
		invertMask,
		clearMask
	};
}
// packages/mask-editor/src/ui/components/controls/MenuTriggerButton.vue
var MenuTriggerButton_default = /* @__PURE__ */ defineComponent({
	__name: "MenuTriggerButton",
	setup(__props) {
		return (_ctx, _cache) => {
			return openBlock(), createBlock(Button_default, {
				type: "button",
				variant: "secondary",
				size: "unset",
				class: "flex h-8 gap-1 rounded-lg px-2 font-normal whitespace-normal duration-100"
			}, {
				default: withCtx(() => [renderSlot(_ctx.$slots, "default"), _cache[0] || (_cache[0] = createBaseVNode("i", {
					class: "icon-[lucide--chevron-down] size-3 text-muted-foreground",
					"aria-hidden": "true"
				}, null, -1))]),
				_: 3
			});
		};
	}
});
// src/renderer/extensions/maskEditor/composables/imageWidgetAdapter.ts
var IMAGE_WIDGET = "image";
function writeImageWidgetValue(node, value) {
	if (!setNodeWidgetValue(node, "image", value)) return;
	node.properties[IMAGE_WIDGET] = value;
}
// src/renderer/extensions/maskEditor/stores/maskEditorDataStore.ts
var useMaskEditorDataStore = defineStore("maskEditorData", () => {
	const inputData = ref(null);
	const outputData = ref(null);
	const sourceNode = shallowRef(null);
	const isLoading = ref(false);
	const loadError = ref(null);
	const hasValidInput = computed(() => inputData.value !== null);
	const hasValidOutput = computed(() => outputData.value !== null);
	const isReady = computed(() => hasValidInput.value && !isLoading.value);
	const reset = () => {
		inputData.value = null;
		outputData.value = null;
		sourceNode.value = null;
		isLoading.value = false;
		loadError.value = null;
	};
	const setLoading = (loading, error) => {
		isLoading.value = loading;
		if (error) loadError.value = error;
	};
	return {
		inputData,
		outputData,
		sourceNode,
		isLoading,
		loadError,
		hasValidInput,
		hasValidOutput,
		isReady,
		reset,
		setLoading
	};
});
// src/renderer/extensions/maskEditor/composables/layerFilenames.ts
var paintedMaskedImagePrefix = "clipspace-painted-masked-";
function imageLayerFilenamesByTimestamp(timestamp) {
	return {
		maskedImage: `clipspace-mask-${timestamp}.png`,
		paint: `clipspace-paint-${timestamp}.png`,
		paintedImage: `clipspace-painted-${timestamp}.png`,
		paintedMaskedImage: `${paintedMaskedImagePrefix}${timestamp}.png`
	};
}
function imageLayerFilenamesIfApplicable(inputImageFilename) {
	if (!inputImageFilename.startsWith(paintedMaskedImagePrefix)) return void 0;
	const suffix = inputImageFilename.slice(25);
	return imageLayerFilenamesByTimestamp(parseInt(suffix.split(".")[0], 10));
}
export { writeImageWidgetValue as a, IMAGE_WIDGET as i, imageLayerFilenamesIfApplicable as n, MenuTriggerButton_default as o, useMaskEditorDataStore as r, useCanvasTools as s, imageLayerFilenamesByTimestamp as t };
