import "./rolldown-runtime-BRpiWFbD.js";
import { tt as nextTick } from "./vendor-vue-core-xxWoVcO6.js";
import { a as nodeToLoad3dMap, s as useLoad3d } from "./useLoad3d-B7YPPDTn.js";
import { n as createExportMenuItems, t as Load3DConfiguration } from "./Load3DConfiguration-DCbXoA4R.js";
import { n as findNumericWidget, t as snapshotLoad3dState } from "./load3dSerialize-DqfSg4qR.js";
import { t as useLoad3dService } from "./load3dService-fw1mODde.js";
// src/extensions/core/load3d/load3dAdvanced.ts
var load3dAdvancedExtension = {
	name: "Comfy.Load3DAdvanced",
	getNodeMenuItems(node) {
		if (node.constructor.comfyClass !== "Load3DAdvanced") return [];
		const load3d = useLoad3dService().getLoad3d(node);
		if (!load3d) return [];
		return createExportMenuItems(load3d);
	},
	async nodeCreated(node) {
		if (node.constructor.comfyClass !== "Load3DAdvanced") return;
		const [oldWidth, oldHeight] = node.size;
		node.setSize([Math.max(oldWidth, 300), Math.max(oldHeight, 600)]);
		await nextTick();
		useLoad3d(node).onLoad3dReady((load3d) => {
			const modelWidget = node.widgets?.find((w) => w.name === "model_file");
			const width = findNumericWidget(node.widgets, "width");
			const height = findNumericWidget(node.widgets, "height");
			if (!modelWidget || !width || !height) return;
			const cameraState = node.properties["Camera Config"]?.state;
			new Load3DConfiguration(load3d, node.properties).configure({
				loadFolder: "input",
				modelWidget,
				cameraState,
				width,
				height
			});
		});
		useLoad3d(node).waitForLoad3d(() => {
			const sceneWidget = node.widgets?.find((w) => w.name === "viewport_state");
			if (!sceneWidget) return;
			sceneWidget.serializeValue = async () => {
				const currentLoad3d = nodeToLoad3dMap.get(node);
				if (!currentLoad3d) {
					console.error("No load3d instance found for node");
					return null;
				}
				return snapshotLoad3dState(node, currentLoad3d);
			};
		});
	}
};
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.load3dAdvanced = window.comfyAPI.load3dAdvanced || {};
window.comfyAPI.load3dAdvanced.load3dAdvancedExtension = load3dAdvancedExtension;
export { load3dAdvancedExtension };
