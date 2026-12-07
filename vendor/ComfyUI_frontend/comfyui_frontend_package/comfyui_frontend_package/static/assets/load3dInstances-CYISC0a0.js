const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./SkeletonUtils-bMnEY8Fk.js","./vendor-three-C55VgIXk.js","./rolldown-runtime-BRpiWFbD.js"])))=>i.map(i=>d[i]);
import "./rolldown-runtime-BRpiWFbD.js";
import { Vt as toRaw } from "./vendor-vue-core-xxWoVcO6.js";
import { r as adoptClonedModel } from "./createLoad3d-Br3DZIRS.js";
import { r as shareObject3DResources } from "./SceneModelManager-BjY6iJ1B.js";
import { t as reportLoadModelOutcome } from "./reportLoadModelOutcome-DptWgql4.js";
import { t as __vitePreload } from "./preload-helper-DoZtAiAe.js";
// src/extensions/core/load3d/load3dInstances.ts
var cachedNodeToLoad3dMap = null;
var cachedSkeletonUtils = null;
var load3dsKeepingModel = /* @__PURE__ */ new WeakSet();
function keepingLoadedModel(load3d, run) {
	load3dsKeepingModel.add(load3d);
	try {
		run();
	} finally {
		load3dsKeepingModel.delete(load3d);
	}
}
function isKeepingLoadedModel(load3d) {
	return load3dsKeepingModel.has(load3d);
}
/** Returns null until `useLoad3dService().getLoad3dAsync` has loaded the map. */
function getNodeToLoad3dMapSync() {
	return cachedNodeToLoad3dMap;
}
function cacheNodeToLoad3dMap(map) {
	cachedNodeToLoad3dMap = map;
}
async function loadSkeletonUtils() {
	if (!cachedSkeletonUtils) cachedSkeletonUtils = await __vitePreload(() => import("./SkeletonUtils-bMnEY8Fk.js"), __vite__mapDeps([0,1,2]), import.meta.url);
	return cachedSkeletonUtils;
}
function getNodeByLoad3d(load3d) {
	const map = getNodeToLoad3dMapSync();
	if (!map) return null;
	for (const [node, instance] of map) if (instance === load3d) return node;
	return null;
}
function removeLoad3d(node) {
	const rawNode = toRaw(node);
	const map = getNodeToLoad3dMapSync();
	if (!map) return;
	const instance = map.get(rawNode);
	if (instance) {
		instance.remove();
		map.delete(rawNode);
	}
}
async function copyLoad3dState(source, target) {
	const sourceModel = source.modelManager.currentModel;
	const gizmoWasEnabled = target.getGizmoManager().isEnabled();
	const showSkeleton = target.getModelManager().showSkeleton;
	target.getGizmoManager().detach();
	if (sourceModel) {
		target.getModelManager().disposeCurrentModel();
		if (source.isSplatModel()) {
			const originalURL = source.modelManager.originalURL;
			if (originalURL) {
				const outcome = await target.loadModel(originalURL);
				reportLoadModelOutcome(outcome);
				if (outcome !== "loaded") return;
			}
		} else {
			const modelClone = (await loadSkeletonUtils()).clone(sourceModel);
			adoptClonedModel(modelClone, sourceModel, source.getModelManager().originalMaterials);
			shareObject3DResources(modelClone);
			target.getModelManager().materialMode = "original";
			target.getModelManager().currentModel = modelClone;
			target.getSceneManager().scene.add(modelClone);
			target.getModelManager().setupModelMaterials(modelClone);
			const sourceOriginalModel = source.getModelManager().originalModel;
			if (sourceOriginalModel) target.getModelManager().originalModel = sourceOriginalModel;
			target.getModelManager().currentUpDirection = source.getModelManager().currentUpDirection;
			const appliedTexture = source.getModelManager().appliedTexture;
			if (appliedTexture) target.getModelManager().borrowAppliedTexture(appliedTexture.clone(), true);
			target.setMaterialMode(source.getModelManager().materialMode);
			target.setUpDirection(source.getModelManager().currentUpDirection);
			target.setShowSkeleton(showSkeleton);
			const sourceInitial = source.getGizmoManager().getInitialTransform();
			modelClone.position.set(sourceInitial.position.x, sourceInitial.position.y, sourceInitial.position.z);
			modelClone.rotation.set(sourceInitial.rotation.x, sourceInitial.rotation.y, sourceInitial.rotation.z);
			modelClone.scale.set(sourceInitial.scale.x, sourceInitial.scale.y, sourceInitial.scale.z);
			target.getGizmoManager().setupForModel(modelClone);
			const gizmoTransform = source.getGizmoTransform();
			target.applyGizmoTransform(gizmoTransform.position, gizmoTransform.rotation, gizmoTransform.scale);
			if (gizmoWasEnabled || source.getGizmoManager().isEnabled()) target.setGizmoEnabled(true);
			if (source.hasAnimations()) target.animationManager.setupModelAnimations(modelClone, sourceOriginalModel);
		}
	}
	const sourceCameraType = source.getCurrentCameraType();
	const sourceCameraState = source.getCameraState();
	target.toggleCamera(sourceCameraType);
	target.setCameraState(sourceCameraState);
	target.setBackgroundColor(source.getSceneManager().currentBackgroundColor);
	target.toggleGrid(source.getSceneManager().gridHelper.visible);
	if (source.getSceneManager().getCurrentBackgroundInfo().type === "image") {
		const backgroundPath = (getNodeByLoad3d(source)?.properties["Scene Config"])?.backgroundImage;
		if (backgroundPath) await target.setBackgroundImage(backgroundPath);
	} else await target.setBackgroundImage("");
	target.setLightIntensity(source.getLightingManager().lights[1]?.intensity || 1);
	if (sourceCameraType === "perspective") target.setFOV(source.getCameraManager().perspectiveCamera.fov);
}
function handleViewportRefresh(load3d) {
	if (!load3d) return;
	load3d.handleResize();
	const currentType = load3d.getCurrentCameraType();
	load3d.toggleCamera(currentType === "perspective" ? "orthographic" : "perspective");
	load3d.toggleCamera(currentType);
	load3d.getControlsManager().controls.update();
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.load3dInstances = window.comfyAPI.load3dInstances || {};
window.comfyAPI.load3dInstances.keepingLoadedModel = keepingLoadedModel;
window.comfyAPI.load3dInstances.isKeepingLoadedModel = isKeepingLoadedModel;
window.comfyAPI.load3dInstances.getNodeToLoad3dMapSync = getNodeToLoad3dMapSync;
window.comfyAPI.load3dInstances.cacheNodeToLoad3dMap = cacheNodeToLoad3dMap;
window.comfyAPI.load3dInstances.getNodeByLoad3d = getNodeByLoad3d;
window.comfyAPI.load3dInstances.removeLoad3d = removeLoad3d;
window.comfyAPI.load3dInstances.copyLoad3dState = copyLoad3dState;
window.comfyAPI.load3dInstances.handleViewportRefresh = handleViewportRefresh;
export { isKeepingLoadedModel as a, handleViewportRefresh as i, copyLoad3dState as n, keepingLoadedModel as o, getNodeToLoad3dMapSync as r, removeLoad3d as s, cacheNodeToLoad3dMap as t };
