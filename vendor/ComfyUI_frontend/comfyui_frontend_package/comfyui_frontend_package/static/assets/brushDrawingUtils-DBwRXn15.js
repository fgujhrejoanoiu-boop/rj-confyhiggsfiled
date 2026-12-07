import { a as __toESM } from "./rolldown-runtime-BRpiWFbD.js";
import { t as require_quick_lru } from "./quick-lru-YztcFUna.js";
import { i as hexToRgb } from "./colorUtil-D-D-whVk.js";
import { n as BrushShape } from "./maskEditorStore-D6ipfcbv.js";
// packages/mask-editor/src/color.ts
var import_quick_lru = /* @__PURE__ */ __toESM(require_quick_lru(), 1);
var BLACK = {
	r: 0,
	g: 0,
	b: 0
};
/** Parses a hex, `rgb()` or `rgba()` colour; anything else is black. */
function parseToRgb(color) {
	if (color.startsWith("#")) return hexToRgb(color);
	const channels = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(color);
	if (!channels) return BLACK;
	return {
		r: Number(channels[1]),
		g: Number(channels[2]),
		b: Number(channels[3])
	};
}
// packages/mask-editor/src/brushDrawingUtils.ts
var brushTextureCache = new import_quick_lru.default({ maxSize: 20 });
function resetDirtyRect() {
	return {
		minX: Infinity,
		minY: Infinity,
		maxX: -Infinity,
		maxY: -Infinity
	};
}
function updateDirtyRect(rect, x, y, radius) {
	const padding = 2;
	return {
		minX: Math.min(rect.minX, x - radius - padding),
		minY: Math.min(rect.minY, y - radius - padding),
		maxX: Math.max(rect.maxX, x + radius + padding),
		maxY: Math.max(rect.maxY, y + radius + padding)
	};
}
function formatRgba(hex, alpha) {
	const { r, g, b } = hexToRgb(hex);
	return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
function premultiplyData(data) {
	for (let i = 0; i < data.length; i += 4) {
		const a = data[i + 3] / 255;
		data[i] = Math.round(data[i] * a);
		data[i + 1] = Math.round(data[i + 1] * a);
		data[i + 2] = Math.round(data[i + 2] * a);
	}
}
function drawShapeOnContext(ctx, brushType, x, y, radius) {
	ctx.beginPath();
	if (brushType === BrushShape.Rect) ctx.rect(x - radius, y - radius, radius * 2, radius * 2);
	else ctx.arc(x, y, radius, 0, Math.PI * 2, false);
	ctx.fill();
}
function createBrushGradient(ctx, x, y, radius, hardness, color, opacity, isErasing) {
	if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(radius)) return ctx.createRadialGradient(0, 0, 0, 0, 0, 0);
	const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
	if (isErasing) {
		gradient.addColorStop(0, `rgba(255, 255, 255, ${opacity})`);
		gradient.addColorStop(hardness, `rgba(255, 255, 255, ${opacity})`);
		gradient.addColorStop(1, `rgba(255, 255, 255, 0)`);
	} else {
		const { r, g, b } = parseToRgb(color);
		gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${opacity})`);
		gradient.addColorStop(hardness, `rgba(${r}, ${g}, ${b}, ${opacity})`);
		gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
	}
	return gradient;
}
function getCachedBrushTexture(radius, hardness, color, opacity) {
	const cacheKey = `${radius}_${hardness}_${color}`;
	const cached = brushTextureCache.get(cacheKey);
	if (cached) return cached;
	const size = Math.max(1, Math.ceil(radius * 2));
	if (!Number.isFinite(size)) throw new Error(`Invalid brush radius: ${radius}`);
	const tempCanvas = document.createElement("canvas");
	tempCanvas.width = size;
	tempCanvas.height = size;
	const tempCtx = tempCanvas.getContext("2d");
	if (!tempCtx) throw new Error("Unable to create 2D canvas context for brush texture");
	const centerX = size / 2;
	const centerY = size / 2;
	const hardRadius = radius * hardness;
	const imageData = tempCtx.createImageData(size, size);
	const data = imageData.data;
	const { r, g, b } = parseToRgb(color);
	const fadeRange = radius - hardRadius;
	for (let y = 0; y < size; y++) {
		const dy = y + .5 - centerY;
		for (let x = 0; x < size; x++) {
			const dx = x + .5 - centerX;
			const index = (y * size + x) * 4;
			const distFromEdge = Math.max(Math.abs(dx), Math.abs(dy));
			let pixelOpacity = 0;
			if (distFromEdge <= hardRadius) pixelOpacity = opacity;
			else if (distFromEdge <= radius) {
				const fadeProgress = (distFromEdge - hardRadius) / fadeRange;
				pixelOpacity = opacity * Math.pow(1 - fadeProgress, 2);
			}
			data[index] = r;
			data[index + 1] = g;
			data[index + 2] = b;
			data[index + 3] = pixelOpacity * 255;
		}
	}
	tempCtx.putImageData(imageData, 0, 0);
	brushTextureCache.set(cacheKey, tempCanvas);
	return tempCanvas;
}
function drawRgbShape(ctx, point, brushType, brushRadius, hardness, opacity, rgbColor) {
	const { x, y } = point;
	if (brushType === BrushShape.Rect && hardness < 1) {
		const brushTexture = getCachedBrushTexture(brushRadius, hardness, formatRgba(rgbColor, opacity), opacity);
		ctx.drawImage(brushTexture, x - brushRadius, y - brushRadius);
		return;
	}
	if (hardness === 1) {
		ctx.fillStyle = formatRgba(rgbColor, opacity);
		drawShapeOnContext(ctx, brushType, x, y, brushRadius);
		return;
	}
	ctx.fillStyle = createBrushGradient(ctx, x, y, brushRadius, hardness, rgbColor, opacity, false);
	drawShapeOnContext(ctx, brushType, x, y, brushRadius);
}
function drawMaskShape(ctx, point, brushType, brushRadius, hardness, opacity, isErasing, maskColor) {
	const { x, y } = point;
	if (brushType === BrushShape.Rect && hardness < 1) {
		const brushTexture = getCachedBrushTexture(brushRadius, hardness, isErasing ? `rgba(255, 255, 255, ${opacity})` : `rgba(${maskColor.r}, ${maskColor.g}, ${maskColor.b}, ${opacity})`, opacity);
		ctx.drawImage(brushTexture, x - brushRadius, y - brushRadius);
		return;
	}
	if (hardness === 1) {
		ctx.fillStyle = isErasing ? `rgba(255, 255, 255, ${opacity})` : `rgba(${maskColor.r}, ${maskColor.g}, ${maskColor.b}, ${opacity})`;
		drawShapeOnContext(ctx, brushType, x, y, brushRadius);
		return;
	}
	ctx.fillStyle = createBrushGradient(ctx, x, y, brushRadius, hardness, `rgb(${maskColor.r}, ${maskColor.g}, ${maskColor.b})`, opacity, isErasing);
	drawShapeOnContext(ctx, brushType, x, y, brushRadius);
}
export { updateDirtyRect as a, resetDirtyRect as i, drawRgbShape as n, parseToRgb as o, premultiplyData as r, drawMaskShape as t };
