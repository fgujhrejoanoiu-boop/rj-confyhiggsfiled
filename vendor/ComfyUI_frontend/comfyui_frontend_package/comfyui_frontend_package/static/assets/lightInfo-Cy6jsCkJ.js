import "./rolldown-runtime-BRpiWFbD.js";
// src/extensions/core/load3d/lightInfo.ts
var lightInfoExtension = {
	name: "Comfy.CreateLightInfo",
	nodeCreated(node) {
		if (node.constructor.comfyClass !== "CreateLightInfo") return;
		const [oldWidth, oldHeight] = node.size;
		node.setSize([Math.max(oldWidth, 360), Math.max(oldHeight, 580)]);
	}
};
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.lightInfo = window.comfyAPI.lightInfo || {};
window.comfyAPI.lightInfo.lightInfoExtension = lightInfoExtension;
export { lightInfoExtension };
