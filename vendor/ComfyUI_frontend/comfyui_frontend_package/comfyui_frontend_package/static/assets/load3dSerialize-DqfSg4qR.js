import "./rolldown-runtime-BRpiWFbD.js";
import { Vt as toRaw } from "./vendor-vue-core-xxWoVcO6.js";
// src/extensions/core/load3d/findNumericWidget.ts
/** Finds the numeric widget with the given name. */
function findNumericWidget(widgets, name) {
	return widgets?.find((w) => w.name === name && w.type === "number");
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.findNumericWidget = window.comfyAPI.findNumericWidget || {};
window.comfyAPI.findNumericWidget.findNumericWidget = findNumericWidget;
// src/extensions/core/load3d/load3dSerialize.ts
function snapshotLoad3dState(node, load3d) {
	const properties = toRaw(node.properties);
	const cameraConfig = properties["Camera Config"] || {
		cameraType: load3d.getCurrentCameraType(),
		fov: load3d.cameraManager.perspectiveCamera.fov
	};
	cameraConfig.state = load3d.getCameraState();
	properties["Camera Config"] = cameraConfig;
	load3d.stopRecording();
	const modelInfo = load3d.getModelInfo();
	const model_3d_info = modelInfo ? [modelInfo] : [];
	return {
		camera_info: cameraConfig.state ?? null,
		model_3d_info
	};
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.load3dSerialize = window.comfyAPI.load3dSerialize || {};
window.comfyAPI.load3dSerialize.snapshotLoad3dState = snapshotLoad3dState;
export { findNumericWidget as n, snapshotLoad3dState as t };
