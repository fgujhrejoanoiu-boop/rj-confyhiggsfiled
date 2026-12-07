import "./rolldown-runtime-BRpiWFbD.js";
// src/renderer/extensions/layerEditor/compositor/widgetValue.ts
function emptyCompositorWidgetValue() {
	return {};
}
function isCompositorWidgetValue(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
export { isCompositorWidgetValue as n, emptyCompositorWidgetValue as t };
