import "./rolldown-runtime-BRpiWFbD.js";
import { P as computed } from "./vendor-vue-core-xxWoVcO6.js";
import { n as useCanvasStore } from "./canvasStore-DwYa2U-2.js";
import { qn as useWidgetValueStore } from "./litegraph-CwPlehmj.js";
import { ut as isBoundsObject } from "./graphTraversalUtil-DQ0GPUCP.js";
// src/composables/useUpstreamValue.ts
function useUpstreamValue(getLinkedUpstream, extractValue) {
	const canvasStore = useCanvasStore();
	const widgetValueStore = useWidgetValueStore();
	return computed(() => {
		const upstream = getLinkedUpstream();
		if (!upstream) return void 0;
		const graphId = canvasStore.rootGraphId;
		if (!graphId) return void 0;
		return extractValue(widgetValueStore.getNodeWidgets(graphId, upstream.nodeId), upstream.outputName);
	});
}
function singleValueExtractor(isValid) {
	return (widgets, outputName) => {
		if (outputName) {
			const matched = widgets.find((w) => w.name === outputName);
			if (matched && isValid(matched.value)) return matched.value;
		}
		const validValues = widgets.map((w) => w.value).filter(isValid);
		return validValues.length === 1 ? validValues[0] : void 0;
	};
}
function boundsExtractor() {
	const single = singleValueExtractor(isBoundsObject);
	return (widgets, outputName) => {
		const singleResult = single(widgets, outputName);
		if (singleResult) return singleResult;
		const getNum = (name) => {
			const w = widgets.find((w) => w.name === name);
			return typeof w?.value === "number" ? w.value : void 0;
		};
		const x = getNum("x");
		const y = getNum("y");
		const width = getNum("width");
		const height = getNum("height");
		if (x !== void 0 && y !== void 0 && width !== void 0 && height !== void 0) return {
			x,
			y,
			width,
			height
		};
	};
}
export { singleValueExtractor as n, useUpstreamValue as r, boundsExtractor as t };
