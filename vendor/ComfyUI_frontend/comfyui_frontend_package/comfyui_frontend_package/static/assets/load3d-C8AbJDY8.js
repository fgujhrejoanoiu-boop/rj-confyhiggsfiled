import "./rolldown-runtime-BRpiWFbD.js";
import { tt as nextTick } from "./vendor-vue-core-xxWoVcO6.js";
import { t as Load3dViewerContent_default } from "./Load3dViewerContent-CpxzRQxn.js";
import { t as LOAD3D_VIEWER_DIALOG_PROPS } from "./load3dViewerDialog-Dyplr7m6.js";
import { a as nodeToLoad3dMap, i as markLoad3dSceneDirty, n as getLoad3dSceneRevision, o as setLoad3dOutputCache, r as isLoad3dSceneDirty, s as useLoad3d, t as getLoad3dOutputCache } from "./useLoad3d-B7YPPDTn.js";
import { r as createNodeExportMenuItems, t as Load3DConfiguration } from "./Load3DConfiguration-DCbXoA4R.js";
import { n as findNumericWidget, t as snapshotLoad3dState } from "./load3dSerialize-DqfSg4qR.js";
import { t as readModel3DOutput } from "./model3dOutput-BmjAPVGP.js";
import { t as Load3dUtils } from "./Load3dUtils-B32JF7b3.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { _ as getNodeByLocatorId } from "./graphTraversalUtil-DQ0GPUCP.js";
import { t as ComfyApp } from "./app-CuNc7xvR.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { t as useLoad3dService } from "./load3dService-fw1mODde.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
import { f as isLoad3dNode } from "./litegraphUtil-DXmsMHBb.js";
import { kt as selectedCanvasNodes } from "./litegraph-CwPlehmj.js";
// src/extensions/core/load3d/load3d.ts
/** Extra captures allowed when the scene changes mid-capture. */
var MAX_STALE_CAPTURE_RETRIES = 2;
var load3dExtension = {
	name: "Comfy.Load3D",
	commands: [{
		id: "Comfy.3DViewer.Open3DViewer",
		icon: "icon-[lucide--pencil]",
		label: "Open 3D Viewer (Beta) for Selected Node",
		function: () => {
			const selectedNodes = selectedCanvasNodes(useApp().canvas);
			if (selectedNodes.length !== 1) return;
			const [selectedNode] = selectedNodes;
			if (!isLoad3dNode(selectedNode)) return;
			ComfyApp.copyToClipspace(selectedNode);
			ComfyApp.clipspace_return_node = selectedNode;
			const props = { node: selectedNode };
			useDialogStore().showDialog({
				key: "global-load3d-viewer",
				title: t("load3d.viewer.title"),
				component: Load3dViewerContent_default,
				props,
				dialogComponentProps: {
					...LOAD3D_VIEWER_DIALOG_PROPS,
					onClose: async () => {
						await useLoad3dService().handleViewerClose(props.node);
					}
				}
			});
		}
	}],
	getNodeMenuItems(node) {
		if (node.constructor.comfyClass !== "Load3D") return [];
		return createNodeExportMenuItems(node);
	},
	async nodeCreated(node) {
		if (node.constructor.comfyClass !== "Load3D") return;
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
				height,
				onSceneInvalidated: () => markLoad3dSceneDirty(node)
			});
		});
		useLoad3d(node).waitForLoad3d(() => {
			const modelWidget = node.widgets?.find((w) => w.name === "model_file");
			const width = node.widgets?.find((w) => w.name === "width");
			const height = node.widgets?.find((w) => w.name === "height");
			const sceneWidget = node.widgets?.find((w) => w.name === "image");
			if (modelWidget && width && height && sceneWidget) sceneWidget.serializeValue = async () => {
				const currentLoad3d = nodeToLoad3dMap.get(node);
				if (!currentLoad3d) {
					console.error("No load3d instance found for node");
					return null;
				}
				for (let attempt = 0;; attempt++) {
					if (!isLoad3dSceneDirty(node)) {
						const cached = getLoad3dOutputCache(node);
						if (cached) return cached;
					}
					const sceneRevision = getLoad3dSceneRevision(node);
					await currentLoad3d.whenLoadIdle();
					const { camera_info, model_3d_info } = snapshotLoad3dState(node, currentLoad3d);
					const { scene: imageData, mask: maskData, normal: normalData } = await currentLoad3d.captureScene(width.value, height.value);
					const [data, dataMask, dataNormal] = await Promise.all([
						Load3dUtils.uploadTempImage(imageData, "scene"),
						Load3dUtils.uploadTempImage(maskData, "scene_mask"),
						Load3dUtils.uploadTempImage(normalData, "scene_normal")
					]);
					currentLoad3d.handleResize();
					const returnVal = {
						image: `threed/${data.name} [temp]`,
						mask: `threed/${dataMask.name} [temp]`,
						normal: `threed/${dataNormal.name} [temp]`,
						camera_info,
						recording: "",
						model_3d_info
					};
					const recordingData = currentLoad3d.getRecordingData();
					if (recordingData) returnVal.recording = `threed/${(await Load3dUtils.uploadTempImage(recordingData, "recording", "mp4")).name} [temp]`;
					if (setLoad3dOutputCache(node, returnVal, sceneRevision)) return returnVal;
					if (attempt >= MAX_STALE_CAPTURE_RETRIES) {
						reportError(/* @__PURE__ */ new Error("Load3D scene did not stabilize during capture"), {
							surface: "assets",
							errorType: "error_capturing_load3d_scene_unstable"
						});
						return null;
					}
				}
			};
		});
	}
};
function applyPreview3DOutput(node, result) {
	const filePath = result[0];
	const cameraState = result[1];
	const bgImagePath = result[2];
	const extrinsics = result[3];
	const intrinsics = result[4];
	if (!filePath) return;
	const modelWidget = node.widgets?.find((w) => w.name === "model_file");
	if (!modelWidget) return;
	const normalizedPath = filePath.replaceAll("\\", "/");
	modelWidget.value = normalizedPath;
	node.properties["Last Time Model File"] = normalizedPath;
	useLoad3d(node).waitForLoad3d((load3d) => {
		new Load3DConfiguration(load3d, node.properties).configure({
			loadFolder: "output",
			modelWidget,
			cameraState,
			bgImagePath,
			silentOnNotFound: true
		});
		if (bgImagePath) load3d.setBackgroundImage(bgImagePath);
		if (extrinsics && intrinsics) {
			const targetGeneration = load3d.currentLoadGeneration;
			load3d.whenLoadIdle().then(() => {
				if (load3d.currentLoadGeneration !== targetGeneration) return;
				load3d.setCameraFromMatrices(extrinsics, intrinsics);
			}).catch((error) => {
				console.error("Failed to apply camera matrices from Preview3D output:", error);
			});
		}
	});
}
var preview3DExtension = {
	name: "Comfy.Preview3D",
	onNodeOutputsUpdated(nodeOutputs) {
		const rootGraph = useApp().rootGraphOrUndefined;
		if (!rootGraph) return;
		for (const [locatorId, output] of Object.entries(nodeOutputs)) {
			const result = output.result;
			if (!result?.[0]) continue;
			const node = getNodeByLocatorId(rootGraph, locatorId);
			if (!node || node.constructor.comfyClass !== "Preview3D") continue;
			applyPreview3DOutput(node, result);
		}
	},
	getNodeMenuItems(node) {
		if (node.constructor.comfyClass !== "Preview3D") return [];
		return createNodeExportMenuItems(node);
	},
	async nodeCreated(node) {
		if (node.constructor.comfyClass !== "Preview3D") return;
		const [oldWidth, oldHeight] = node.size;
		node.setSize([Math.max(oldWidth, 400), Math.max(oldHeight, 550)]);
		await nextTick();
		const onExecuted = node.onExecuted;
		useLoad3d(node).onLoad3dReady((load3d) => {
			const modelWidget = node.widgets?.find((w) => w.name === "model_file");
			if (!modelWidget) return;
			const lastTimeModelFile = node.properties["Last Time Model File"];
			if (!lastTimeModelFile) return;
			modelWidget.value = lastTimeModelFile;
			const cameraState = node.properties["Camera Config"]?.state;
			new Load3DConfiguration(load3d, node.properties).configure({
				loadFolder: "output",
				modelWidget,
				cameraState,
				silentOnNotFound: true
			});
		});
		useLoad3d(node).waitForLoad3d((load3d) => {
			const config = new Load3DConfiguration(load3d, node.properties);
			const modelWidget = node.widgets?.find((w) => w.name === "model_file");
			if (modelWidget) node.onExecuted = function(output) {
				onExecuted?.call(this, output);
				const result = output.result;
				const filePath = result?.[0];
				if (!filePath) {
					const msg = t("toastMessages.unableToGetModelFilePath");
					console.error(msg);
					useToast().warning(msg);
				}
				const cameraState = result?.[1];
				const bgImagePath = result?.[2];
				const extrinsics = result?.[3];
				const intrinsics = result?.[4];
				const modelFilePath = filePath?.replaceAll("\\", "/");
				modelWidget.value = modelFilePath;
				node.properties["Last Time Model File"] = modelFilePath;
				const settings = {
					loadFolder: "output",
					modelWidget,
					cameraState,
					bgImagePath,
					silentOnNotFound: true
				};
				config.configure(settings);
				if (bgImagePath) load3d.setBackgroundImage(bgImagePath);
				if (filePath && extrinsics && intrinsics) {
					const targetGeneration = load3d.currentLoadGeneration;
					load3d.whenLoadIdle().then(() => {
						if (load3d.currentLoadGeneration !== targetGeneration) return;
						load3d.setCameraFromMatrices(extrinsics, intrinsics);
					}).catch((error) => {
						console.error("Failed to apply camera matrices from Preview3D output:", error);
					});
				}
			};
		});
	}
};
function applyPreview3DAdvancedResult(node, load3d, reported, loadFolder, comfyClass) {
	const normalizedPath = reported.filePath.replaceAll("\\", "/");
	const folder = reported.folder ?? loadFolder;
	node.properties["Last Time Model File"] = normalizedPath;
	node.properties["Last Time Model Folder"] = folder;
	new Load3DConfiguration(load3d, node.properties).configureForSaveMesh(folder, normalizedPath, { silentOnNotFound: true });
	const { cameraState, modelTransform } = reported;
	if (!cameraState && !modelTransform) return;
	const targetGeneration = load3d.currentLoadGeneration;
	load3d.whenLoadIdle().then(() => {
		if (load3d.currentLoadGeneration !== targetGeneration) return;
		if (cameraState) load3d.setCameraState(cameraState);
		if (modelTransform) load3d.applyModelTransform(modelTransform);
	}).catch((error) => {
		console.error(`Failed to apply input camera_info / model_3d_info from ${comfyClass}:`, error);
	});
}
function createPreview3DAdvancedExtension(comfyClass, extensionName, loadFolder) {
	return {
		name: extensionName,
		onNodeOutputsUpdated(nodeOutputs) {
			const rootGraph = useApp().rootGraphOrUndefined;
			if (!rootGraph) return;
			for (const [locatorId, output] of Object.entries(nodeOutputs)) {
				const reported = readModel3DOutput(output);
				if (!reported) continue;
				const node = getNodeByLocatorId(rootGraph, locatorId);
				if (!node || node.constructor.comfyClass !== comfyClass) continue;
				useLoad3d(node).waitForLoad3d((load3d) => {
					applyPreview3DAdvancedResult(node, load3d, reported, loadFolder, comfyClass);
				});
			}
		},
		getNodeMenuItems(node) {
			if (node.constructor.comfyClass !== comfyClass) return [];
			return createNodeExportMenuItems(node);
		},
		async nodeCreated(node) {
			if (node.constructor.comfyClass !== comfyClass) return;
			const [oldWidth, oldHeight] = node.size;
			node.setSize([Math.max(oldWidth, 400), Math.max(oldHeight, 550)]);
			await nextTick();
			const onExecuted = node.onExecuted;
			const { onLoad3dReady, waitForLoad3d } = useLoad3d(node);
			node.onExecuted = function(output) {
				onExecuted?.call(this, output);
				const reported = readModel3DOutput(output);
				if (!reported) {
					const msg = t("toastMessages.unableToGetModelFilePath");
					console.error(msg);
					useToast().warning(msg);
					return;
				}
				waitForLoad3d((load3d) => {
					applyPreview3DAdvancedResult(node, nodeToLoad3dMap.get(node) ?? load3d, reported, loadFolder, comfyClass);
				});
			};
			onLoad3dReady((load3d) => {
				const lastTimeModelFile = node.properties["Last Time Model File"];
				if (!lastTimeModelFile) return;
				const lastTimeModelFolder = node.properties["Last Time Model Folder"];
				const folder = lastTimeModelFolder === "temp" || lastTimeModelFolder === "output" ? lastTimeModelFolder : loadFolder;
				new Load3DConfiguration(load3d, node.properties).configureForSaveMesh(folder, lastTimeModelFile, { silentOnNotFound: true });
				const cameraState = node.properties["Camera Config"]?.state;
				if (!cameraState) return;
				const targetGeneration = load3d.currentLoadGeneration;
				load3d.whenLoadIdle().then(() => {
					if (load3d.currentLoadGeneration !== targetGeneration) return;
					load3d.setCameraState(cameraState);
					load3d.forceRender();
				}).catch((error) => {
					console.error(`Failed to restore camera state for ${comfyClass}:`, error);
				});
			});
			waitForLoad3d((load3d) => {
				const sceneWidget = node.widgets?.find((w) => w.name === "viewport_state");
				if (!sceneWidget) return;
				const resolveLoad3d = () => nodeToLoad3dMap.get(node) ?? load3d;
				const widthWidget = node.widgets?.find((w) => w.name === "width");
				const heightWidget = node.widgets?.find((w) => w.name === "height");
				if (widthWidget && heightWidget) {
					load3d.setTargetSize(widthWidget.value, heightWidget.value);
					widthWidget.callback = (value) => {
						resolveLoad3d().setTargetSize(value, heightWidget.value);
					};
					heightWidget.callback = (value) => {
						resolveLoad3d().setTargetSize(widthWidget.value, value);
					};
				}
				sceneWidget.serializeValue = async () => {
					const currentLoad3d = nodeToLoad3dMap.get(node);
					if (!currentLoad3d) {
						console.error("No load3d instance found for node");
						return null;
					}
					const cameraConfig = node.properties["Camera Config"] || {
						cameraType: currentLoad3d.getCurrentCameraType(),
						fov: currentLoad3d.cameraManager.perspectiveCamera.fov
					};
					const cameraState = currentLoad3d.getCameraState();
					cameraConfig.state = cameraState;
					node.properties["Camera Config"] = cameraConfig;
					const modelInfo = currentLoad3d.getModelInfo();
					return {
						image: "",
						mask: "",
						normal: "",
						camera_info: cameraState,
						recording: "",
						model_3d_info: modelInfo ? [modelInfo] : []
					};
				};
			});
		}
	};
}
var preview3DAdvancedExtension = createPreview3DAdvancedExtension("Preview3DAdvanced", "Comfy.Preview3DAdvanced", "temp");
var save3DAdvancedExtension = createPreview3DAdvancedExtension("Save3DAdvanced", "Comfy.Save3DAdvanced", "output");
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.load3d = window.comfyAPI.load3d || {};
window.comfyAPI.load3d.load3dExtension = load3dExtension;
window.comfyAPI.load3d.preview3DExtension = preview3DExtension;
window.comfyAPI.load3d.preview3DAdvancedExtension = preview3DAdvancedExtension;
window.comfyAPI.load3d.save3DAdvancedExtension = save3DAdvancedExtension;
export { load3dExtension, preview3DAdvancedExtension, preview3DExtension, save3DAdvancedExtension };
