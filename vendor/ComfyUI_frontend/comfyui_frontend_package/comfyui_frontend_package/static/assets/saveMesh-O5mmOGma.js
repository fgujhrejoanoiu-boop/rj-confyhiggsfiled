import "./rolldown-runtime-BRpiWFbD.js";
import { tt as nextTick } from "./vendor-vue-core-xxWoVcO6.js";
import { s as useLoad3d } from "./useLoad3d-B7YPPDTn.js";
import { r as createNodeExportMenuItems, t as Load3DConfiguration } from "./Load3DConfiguration-DCbXoA4R.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { _ as getNodeByLocatorId } from "./graphTraversalUtil-DQ0GPUCP.js";
// src/extensions/core/load3d/saveMesh.ts
function applySaveGLBOutput(node, fileInfo) {
	const filePath = (fileInfo.subfolder ?? "") + "/" + (fileInfo.filename ?? "");
	const loadFolder = fileInfo.type;
	const modelWidget = node.widgets?.find((w) => w.name === "image");
	if (!modelWidget) return;
	if (modelWidget.value === filePath && node.properties["Last Time Model File"] === filePath && node.properties["Last Time Model Folder"] === loadFolder) return;
	modelWidget.value = filePath;
	node.properties["Last Time Model File"] = filePath;
	node.properties["Last Time Model Folder"] = loadFolder;
	useLoad3d(node).waitForLoad3d((load3d) => {
		new Load3DConfiguration(load3d, node.properties).configureForSaveMesh(loadFolder, filePath, { silentOnNotFound: true });
	});
}
var saveMeshExtension = {
	name: "Comfy.SaveGLB",
	onNodeOutputsUpdated(nodeOutputs) {
		const rootGraph = useApp().rootGraphOrUndefined;
		if (!rootGraph) return;
		for (const [locatorId, output] of Object.entries(nodeOutputs)) {
			const fileInfo = output["3d"]?.[0];
			if (!fileInfo) continue;
			const node = getNodeByLocatorId(rootGraph, locatorId);
			if (!node || node.constructor.comfyClass !== "SaveGLB") continue;
			applySaveGLBOutput(node, fileInfo);
		}
	},
	getNodeMenuItems(node) {
		if (node.constructor.comfyClass !== "SaveGLB") return [];
		return createNodeExportMenuItems(node);
	},
	async nodeCreated(node) {
		if (node.constructor.comfyClass !== "SaveGLB") return;
		const [oldWidth, oldHeight] = node.size;
		node.setSize([Math.max(oldWidth, 400), Math.max(oldHeight, 550)]);
		await nextTick();
		useLoad3d(node).onLoad3dReady((load3d) => {
			const modelWidget = node.widgets?.find((w) => w.name === "image");
			if (!modelWidget) return;
			const lastTimeModelFile = node.properties["Last Time Model File"];
			const lastTimeModelFolder = node.properties["Last Time Model Folder"] ?? "output";
			if (!lastTimeModelFile) return;
			modelWidget.value = lastTimeModelFile;
			new Load3DConfiguration(load3d, node.properties).configureForSaveMesh(lastTimeModelFolder, lastTimeModelFile, { silentOnNotFound: true });
		});
		const onExecuted = node.onExecuted;
		node.onExecuted = function(output) {
			onExecuted?.call(this, output);
			const fileInfo = output["3d"]?.[0];
			if (!fileInfo) return;
			useLoad3d(node).waitForLoad3d((load3d) => {
				const modelWidget = node.widgets?.find((w) => w.name === "image");
				if (modelWidget) {
					const filePath = (fileInfo.subfolder ?? "") + "/" + (fileInfo.filename ?? "");
					modelWidget.value = filePath;
					const config = new Load3DConfiguration(load3d, node.properties);
					const loadFolder = fileInfo.type;
					node.properties["Last Time Model File"] = filePath;
					node.properties["Last Time Model Folder"] = loadFolder;
					config.configureForSaveMesh(loadFolder, filePath, { silentOnNotFound: true });
				}
			});
		};
	}
};
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.saveMesh = window.comfyAPI.saveMesh || {};
window.comfyAPI.saveMesh.saveMeshExtension = saveMeshExtension;
export { saveMeshExtension };
