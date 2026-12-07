import "./rolldown-runtime-BRpiWFbD.js";
import { Jr as toRef, Zr as useDebounceFn } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as isEqual } from "./isEqual-7EiYd8jm.js";
import { Lt as ref, St as watch, Vt as toRaw, f as getActivePinia } from "./vendor-vue-core-xxWoVcO6.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { t as useChainCallback } from "./useChainCallback-C6Dt8atY.js";
import { t as Load3dUtils } from "./Load3dUtils-B32JF7b3.js";
import { t as createLoad3d } from "./createLoad3d-Br3DZIRS.js";
import { t as load3dHost } from "./load3dHost-D97NjAdk.js";
import { t as isLoad3dResultViewerNode } from "./nodeTypes-Dc-cVgq6.js";
import { t as recordModelChange } from "./recordModelChange-BoVbV-J1.js";
import { t as reportLoadModelOutcome } from "./reportLoadModelOutcome-DptWgql4.js";
import { i as persistThumbnail, r as isAssetPreviewSupported } from "./assetPreviewUtil-k4sMgbYg.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { t as LiteGraph } from "./litegraph-CwPlehmj.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { n as useCanvasStore } from "./canvasStore-DwYa2U-2.js";
import { n as api } from "./api-DTnuz4nY.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { o as keepingLoadedModel } from "./load3dInstances-CYISC0a0.js";
// src/extensions/core/load3d/composables/useLoad3d.ts
var nodeToLoad3dMap = /* @__PURE__ */ new Map();
var load3dSceneDirty = /* @__PURE__ */ new WeakMap();
var load3dSceneRevisions = /* @__PURE__ */ new WeakMap();
var load3dOutputCache = /* @__PURE__ */ new WeakMap();
var markLoad3dSceneDirty = (node) => {
	if (!node) return;
	load3dSceneRevisions.set(node, (load3dSceneRevisions.get(node) ?? 0) + 1);
	load3dSceneDirty.set(node, true);
};
var getLoad3dSceneRevision = (node) => load3dSceneRevisions.get(node) ?? 0;
var isLoad3dSceneDirty = (node) => load3dSceneDirty.get(node) !== false;
var getLoad3dOutputCache = (node) => load3dOutputCache.get(node);
var setLoad3dOutputCache = (node, output, sceneRevision = getLoad3dSceneRevision(node)) => {
	if (getLoad3dSceneRevision(node) !== sceneRevision) return false;
	load3dOutputCache.set(node, output);
	load3dSceneDirty.set(node, false);
	return true;
};
var pendingCallbacks = /* @__PURE__ */ new Map();
var persistentReadyCallbacks = /* @__PURE__ */ new Map();
var nodesWithCleanup = /* @__PURE__ */ new WeakSet();
var rootGraphOfRemovedNodes = /* @__PURE__ */ new WeakMap();
var rootGraphIdOf = (node) => node.graph?.rootGraph.id;
var ensureNodeCleanupChained = (node) => {
	if (nodesWithCleanup.has(node)) return;
	nodesWithCleanup.add(node);
	node.onRemoved = useChainCallback(node.onRemoved, () => {
		const rootGraphId = rootGraphIdOf(node);
		if (rootGraphId) rootGraphOfRemovedNodes.set(node, rootGraphId);
		pendingCallbacks.delete(node);
		persistentReadyCallbacks.delete(node);
	});
};
var isReloadedCopy = (node, previous) => node.type === previous.type && rootGraphIdOf(node) !== void 0 && rootGraphOfRemovedNodes.get(previous) === rootGraphIdOf(node);
var reattachedNodes = /* @__PURE__ */ new WeakSet();
var hasGizmoTransform = ({ position, rotation, scale }) => [
	position.x,
	position.y,
	position.z,
	rotation.x,
	rotation.y,
	rotation.z
].some((value) => value !== 0) || [
	scale.x,
	scale.y,
	scale.z
].some((value) => value !== 1);
var invokePersistentReadyCallback = (node, callback, instance) => {
	if (reattachedNodes.has(node)) keepingLoadedModel(instance, () => invokeReadyCallback(callback, instance));
	else invokeReadyCallback(callback, instance);
};
var nodeShowing = (instance) => {
	for (const [node, shown] of nodeToLoad3dMap) if (shown === instance) return node;
	return null;
};
var dimensionsOf = (node) => {
	const width = node?.widgets?.find((w) => w.name === "width")?.value;
	const height = node?.widgets?.find((w) => w.name === "height")?.value;
	return typeof width === "number" && typeof height === "number" ? {
		width,
		height
	} : null;
};
var invokeReadyCallback = (callback, instance) => {
	try {
		callback(instance);
	} catch (error) {
		console.error("Load3d ready callback failed:", error);
	}
};
var useLoad3d = (nodeOrRef) => {
	const nodeRef = toRef(nodeOrRef);
	let load3d = null;
	let viewerContainer = null;
	let isFirstModelLoad = true;
	const markDirty = () => {
		const rawNode = toRaw(nodeRef.value);
		if (rawNode) markLoad3dSceneDirty(rawNode);
	};
	const debouncedHandleResize = useDebounceFn(() => {
		load3d?.handleResize();
	}, 150);
	watch(() => getActivePinia() ? useCanvasStore().appScalePercentage : 0, debouncedHandleResize);
	const defaultSceneConfig = () => ({
		showGrid: true,
		backgroundColor: getActivePinia() ? "#" + useSettingStore().get("Comfy.Load3D.BackgroundColor") : "#282828",
		backgroundImage: "",
		backgroundRenderMode: "tiled"
	});
	const defaultGizmoConfig = () => ({
		enabled: false,
		mode: "translate",
		position: {
			x: 0,
			y: 0,
			z: 0
		},
		rotation: {
			x: 0,
			y: 0,
			z: 0
		},
		scale: {
			x: 1,
			y: 1,
			z: 1
		}
	});
	const defaultModelConfig = () => ({
		upDirection: "original",
		materialMode: "original",
		showSkeleton: false,
		gizmo: defaultGizmoConfig()
	});
	const defaultCameraConfig = () => ({
		cameraType: "perspective",
		fov: 75,
		hasCustomUp: false
	});
	const defaultLightConfig = () => ({
		intensity: 5,
		hdri: {
			enabled: false,
			hdriPath: "",
			showAsBackground: false,
			intensity: 1
		}
	});
	const sceneConfig = ref(defaultSceneConfig());
	const modelConfig = ref(defaultModelConfig());
	const hasSkeleton = ref(false);
	const modelStats = ref(null);
	let modelStatsAbort = null;
	const cameraConfig = ref(defaultCameraConfig());
	const lightConfig = ref(defaultLightConfig());
	const lastNonHdriLightIntensity = ref(lightConfig.value.intensity);
	const isRecording = ref(false);
	const hasRecording = ref(false);
	const recordingDuration = ref(0);
	const animations = ref([]);
	const playing = ref(false);
	const selectedSpeed = ref(1);
	const selectedAnimation = ref(0);
	const animationProgress = ref(0);
	const animationDuration = ref(0);
	const loading = ref(false);
	const loadingMessage = ref("");
	const isPreview = ref(false);
	const isSplatModel = ref(false);
	const isPlyModel = ref(false);
	const sourceFormat = ref(null);
	const canFitToViewer = ref(true);
	const canCenterCameraOnModel = ref(false);
	const canUseGizmo = ref(true);
	const canUseLighting = ref(true);
	const canExport = ref(true);
	const materialModes = ref([
		"original",
		"clay",
		"normal",
		"wireframe"
	]);
	const createNodeLoad3d = (container, node) => {
		let instance = null;
		const shownNode = () => (instance && nodeShowing(instance)) ?? node;
		const dimensions = dimensionsOf(node);
		instance = createLoad3d(container, load3dHost, {
			width: dimensions?.width,
			height: dimensions?.height,
			getDimensions: dimensions ? () => dimensionsOf(shownNode()) : void 0,
			getZoomScale: () => {
				return useApp().canvas.ds.scale;
			},
			onContextMenu: (event) => {
				const target = shownNode();
				const menuOptions = useApp().canvas.getNodeMenuOptions(target);
				new LiteGraph.ContextMenu(menuOptions, {
					event,
					title: target.type,
					extra: target
				});
			}
		});
		return instance;
	};
	const initializeLoad3dKeeping = async (containerRef, kept) => {
		viewerContainer = containerRef;
		const rawNode = toRaw(nodeRef.value);
		if (!containerRef || !rawNode) return;
		const node = rawNode;
		try {
			const comfyClass = node.constructor.comfyClass;
			if (typeof comfyClass === "string" && (isLoad3dResultViewerNode(comfyClass) || comfyClass.startsWith("Preview")) || !dimensionsOf(node)) isPreview.value = true;
			if (kept) reattachedNodes.add(node);
			load3d = kept ?? createNodeLoad3d(containerRef, node);
			const instance = load3d;
			await restoreConfigurationsFromNode(instance, node);
			if (!isCurrentInitialization(instance, node)) return;
			if (kept) {
				applyEntireGizmoConfig(kept);
				refreshModelStats();
			}
			node.onMouseEnter = useChainCallback(node.onMouseEnter, () => {
				load3d?.refreshViewport();
				load3d?.updateStatusMouseOnNode(true);
			});
			node.onMouseLeave = useChainCallback(node.onMouseLeave, () => {
				load3d?.updateStatusMouseOnNode(false);
			});
			node.onResize = useChainCallback(node.onResize, () => {
				load3d?.handleResize();
			});
			node.onDrawBackground = useChainCallback(node.onDrawBackground, function() {
				if (load3d) load3d.domElement.hidden = this.flags.collapsed ?? false;
			});
			ensureNodeCleanupChained(node);
			nodeToLoad3dMap.set(node, load3d);
			handleEvents("add");
			const initializedLoad3d = load3d;
			const callbacks = pendingCallbacks.get(node);
			if (callbacks) {
				callbacks.forEach((callback) => {
					invokeReadyCallback(callback, initializedLoad3d);
				});
				pendingCallbacks.delete(node);
			}
			const persistent = persistentReadyCallbacks.get(node);
			if (persistent) persistent.forEach((callback) => {
				invokePersistentReadyCallback(node, callback, initializedLoad3d);
			});
		} catch (error) {
			console.error("Error initializing Load3d:", error);
			useToast().warning(t("toastMessages.failedToInitializeLoad3dViewer"));
		}
	};
	const initializeLoad3d = (containerRef) => initializeLoad3dKeeping(containerRef, null);
	const savedSceneConfigOf = (node) => {
		const saved = node.properties["Scene Config"];
		if (!saved) return defaultSceneConfig();
		return {
			...defaultSceneConfig(),
			...saved,
			backgroundRenderMode: saved.backgroundRenderMode || "tiled"
		};
	};
	const savedModelConfigOf = (node) => {
		const saved = node.properties["Model Config"];
		if (!saved) return defaultModelConfig();
		return {
			...defaultModelConfig(),
			...saved,
			gizmo: {
				...defaultGizmoConfig(),
				...saved.gizmo,
				scale: saved.gizmo?.scale ?? defaultGizmoConfig().scale
			}
		};
	};
	const savedLightConfigOf = (node) => {
		const saved = node.properties["Light Config"];
		const defaults = defaultLightConfig();
		return {
			hdriEnabled: saved?.hdri?.enabled ?? false,
			config: {
				intensity: saved?.intensity ?? defaults.intensity,
				hdri: {
					...defaults.hdri,
					...saved?.hdri,
					enabled: false
				}
			}
		};
	};
	const restoreSceneConfig = (node, instance) => {
		const next = savedSceneConfigOf(node);
		const backgroundImageWatched = sceneConfig.value.backgroundImage !== next.backgroundImage;
		replaceConfig(sceneConfig, next);
		if (!backgroundImageWatched && next.backgroundImage) instance.setBackgroundImage(next.backgroundImage);
	};
	const isCurrentInitialization = (instance, node) => load3d === instance && toRaw(nodeRef.value) === node;
	const restoreHdri = async (instance, node, enable) => {
		const hdriPath = lightConfig.value.hdri?.hdriPath;
		if (!hdriPath) return;
		const hdriUrl = api.apiURL(Load3dUtils.getResourceURL(...Load3dUtils.splitFilePath(hdriPath), "input"));
		try {
			if (!Load3dUtils.isSameResourceURL(instance.hdriManager.loadedUrl, hdriUrl)) await instance.loadHDRI(hdriUrl);
		} catch (error) {
			if (!isCurrentInitialization(instance, node)) return;
			console.warn("Failed to restore HDRI:", error);
			lightConfig.value = {
				...lightConfig.value,
				hdri: {
					...lightConfig.value.hdri,
					hdriPath: "",
					enabled: false
				}
			};
			return;
		}
		if (enable && isCurrentInitialization(instance, node)) lightConfig.value = {
			...lightConfig.value,
			hdri: {
				...lightConfig.value.hdri,
				enabled: true
			}
		};
	};
	const restoreConfigurationsFromNode = async (instance, node) => {
		restoreSceneConfig(node, instance);
		replaceConfig(modelConfig, savedModelConfigOf(node));
		replaceConfig(cameraConfig, node.properties["Camera Config"] ?? defaultCameraConfig());
		const savedLight = savedLightConfigOf(node);
		replaceConfig(lightConfig, savedLight.config);
		lastNonHdriLightIntensity.value = lightConfig.value.intensity;
		await restoreHdri(instance, node, savedLight.hdriEnabled);
		if (!isCurrentInitialization(instance, node)) return;
		applySceneConfigToLoad3d();
		applyLightConfigToLoad3d();
	};
	const applySceneConfigToLoad3d = () => {
		if (!load3d) return;
		const cfg = sceneConfig.value;
		load3d.toggleGrid(cfg.showGrid);
		if (!lightConfig.value.hdri?.enabled) load3d.setBackgroundColor(cfg.backgroundColor);
		if (cfg.backgroundRenderMode) load3d.setBackgroundRenderMode(cfg.backgroundRenderMode);
	};
	const applyEntireGizmoConfig = (instance) => {
		const { gizmo } = modelConfig.value;
		if (!gizmo) return;
		const { position, rotation, scale } = hasGizmoTransform(gizmo) ? gizmo : instance.getGizmoManager().getInitialTransform();
		instance.applyGizmoTransform(position, rotation, scale);
		instance.setGizmoEnabled(gizmo.enabled);
		instance.setGizmoMode(gizmo.mode);
	};
	const applyGizmoConfigToLoad3d = () => {
		if (!load3d) return;
		const gizmo = modelConfig.value.gizmo;
		if (!gizmo) return;
		if (hasGizmoTransform(gizmo)) load3d.applyGizmoTransform(gizmo.position, gizmo.rotation, gizmo.scale);
		if (gizmo.enabled) load3d.setGizmoEnabled(true);
		if (gizmo.mode !== "translate") load3d.setGizmoMode(gizmo.mode);
	};
	const applyLightConfigToLoad3d = () => {
		if (!load3d) return;
		const cfg = lightConfig.value;
		load3d.setLightIntensity(cfg.intensity);
		const hdri = cfg.hdri;
		if (!hdri) return;
		load3d.setHDRIIntensity(hdri.intensity);
		load3d.setHDRIAsBackground(hdri.showAsBackground);
		load3d.setHDRIEnabled(hdri.enabled);
	};
	const replaceConfig = (config, next) => {
		if (!isEqual(config.value, next)) config.value = next;
	};
	const writeNodeConfig = (key, value, defaults) => {
		const properties = nodeRef.value?.properties;
		if (!properties) return;
		if (!(key in properties) && isEqual(value, defaults)) return;
		properties[key] = value;
	};
	const persistLightConfigToNode = () => {
		writeNodeConfig("Light Config", lightConfig.value, defaultLightConfig());
		markDirty();
	};
	const waitForLoad3d = (callback) => {
		const node = toRaw(nodeRef.value);
		if (!node) return;
		const existingInstance = nodeToLoad3dMap.get(node);
		if (existingInstance) {
			invokeReadyCallback(callback, existingInstance);
			return;
		}
		if (!pendingCallbacks.has(node)) pendingCallbacks.set(node, []);
		pendingCallbacks.get(node).push(callback);
		ensureNodeCleanupChained(node);
	};
	const onLoad3dReady = (callback) => {
		const node = toRaw(nodeRef.value);
		if (!node) return;
		if (!persistentReadyCallbacks.has(node)) persistentReadyCallbacks.set(node, []);
		persistentReadyCallbacks.get(node).push(callback);
		ensureNodeCleanupChained(node);
		const existingInstance = nodeToLoad3dMap.get(node);
		if (existingInstance) invokePersistentReadyCallback(node, callback, existingInstance);
	};
	watch(sceneConfig, (newValue) => {
		writeNodeConfig("Scene Config", newValue, defaultSceneConfig());
		markDirty();
	}, { deep: true });
	watch(() => sceneConfig.value.showGrid, (showGrid) => {
		load3d?.toggleGrid(showGrid);
	});
	watch(() => sceneConfig.value.backgroundColor, (color) => {
		if (!load3d || lightConfig.value.hdri?.enabled) return;
		load3d.setBackgroundColor(color);
	});
	watch(() => sceneConfig.value.backgroundImage, async (image) => {
		if (!load3d) return;
		await load3d.setBackgroundImage(image || "");
	});
	watch(() => sceneConfig.value.backgroundRenderMode, (mode) => {
		if (mode) load3d?.setBackgroundRenderMode(mode);
	});
	watch(modelConfig, (newValue) => {
		writeNodeConfig("Model Config", newValue, defaultModelConfig());
		markDirty();
	}, { deep: true });
	watch(() => modelConfig.value.upDirection, (newValue) => {
		if (load3d) load3d.setUpDirection(newValue);
	});
	watch(() => modelConfig.value.materialMode, (newValue) => {
		if (load3d) load3d.setMaterialMode(newValue);
	});
	watch(() => modelConfig.value.showSkeleton, (newValue) => {
		if (load3d) load3d.setShowSkeleton(newValue);
	});
	watch(cameraConfig, (newValue) => {
		if (load3d && nodeRef.value) {
			writeNodeConfig("Camera Config", newValue, defaultCameraConfig());
			load3d.toggleCamera(newValue.cameraType);
			load3d.setFOV(newValue.fov);
			if (newValue.hasCustomUp) load3d.setUseCustomUp(newValue.useCustomUp);
		}
		markDirty();
	}, { deep: true });
	watch(() => lightConfig.value.intensity, (intensity) => {
		if (!load3d || !nodeRef.value) return;
		if (!lightConfig.value.hdri?.enabled) lastNonHdriLightIntensity.value = intensity;
		persistLightConfigToNode();
		load3d.setLightIntensity(intensity);
	});
	watch(() => lightConfig.value.hdri?.intensity, (intensity) => {
		if (!load3d || !nodeRef.value) return;
		if (intensity === void 0) return;
		persistLightConfigToNode();
		load3d.setHDRIIntensity(intensity);
	});
	watch(() => lightConfig.value.hdri?.showAsBackground, (show) => {
		if (!load3d || !nodeRef.value) return;
		if (show === void 0) return;
		persistLightConfigToNode();
		load3d.setHDRIAsBackground(show);
	});
	watch(() => lightConfig.value.hdri?.enabled, (enabled, prevEnabled) => {
		if (!load3d || !nodeRef.value) return;
		if (enabled === void 0) return;
		if (enabled && prevEnabled === false) lastNonHdriLightIntensity.value = lightConfig.value.intensity;
		if (!enabled && prevEnabled === true) lightConfig.value = {
			...lightConfig.value,
			intensity: lastNonHdriLightIntensity.value
		};
		persistLightConfigToNode();
		load3d.setHDRIEnabled(enabled);
	});
	watch(playing, (newValue) => {
		if (load3d) load3d.toggleAnimation(newValue);
		markDirty();
	});
	watch(selectedSpeed, (newValue) => {
		if (load3d && newValue) load3d.setAnimationSpeed(newValue);
		markDirty();
	});
	watch(selectedAnimation, (newValue) => {
		if (load3d) load3d.updateSelectedAnimation(newValue);
		markDirty();
	});
	const handleMouseEnter = () => {
		load3d?.updateStatusMouseOnScene(true);
	};
	const handleMouseLeave = () => {
		load3d?.updateStatusMouseOnScene(false);
	};
	const handleStartRecording = async () => {
		if (load3d) {
			await load3d.startRecording();
			isRecording.value = true;
			markDirty();
		}
	};
	const handleStopRecording = () => {
		if (load3d) {
			load3d.stopRecording();
			isRecording.value = false;
			recordingDuration.value = load3d.getRecordingDuration();
			hasRecording.value = recordingDuration.value > 0;
			if (hasRecording.value) markDirty();
		}
	};
	const handleExportRecording = () => {
		if (load3d) {
			const filename = `${(/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-")}-scene-recording.mp4`;
			load3d.exportRecording(filename);
		}
	};
	const handleClearRecording = () => {
		if (load3d) {
			load3d.clearRecording();
			hasRecording.value = false;
			recordingDuration.value = 0;
			markDirty();
		}
	};
	const handleSeek = (progress) => {
		if (load3d && animationDuration.value > 0) {
			const time = progress / 100 * animationDuration.value;
			load3d.setAnimationTime(time);
			markDirty();
		}
	};
	const handleHDRIFileUpdate = async (file) => {
		const capturedLoad3d = load3d;
		if (!capturedLoad3d) return;
		if (!file) {
			lightConfig.value = {
				...lightConfig.value,
				hdri: {
					...lightConfig.value.hdri,
					hdriPath: "",
					enabled: false,
					showAsBackground: false
				}
			};
			capturedLoad3d.clearHDRI();
			return;
		}
		const resourceFolder = nodeRef.value?.properties["Resource Folder"] || "";
		const subfolder = resourceFolder.trim() ? `3d/${resourceFolder.trim()}` : "3d";
		const uploadedPath = await Load3dUtils.uploadFile(file, subfolder);
		if (!uploadedPath) return;
		if (load3d !== capturedLoad3d) return;
		const hdriUrl = api.apiURL(Load3dUtils.getResourceURL(...Load3dUtils.splitFilePath(uploadedPath), "input"));
		try {
			loading.value = true;
			loadingMessage.value = t("load3d.loadingHDRI");
			await capturedLoad3d.loadHDRI(hdriUrl);
			if (load3d !== capturedLoad3d) return;
			let sceneMin = 1;
			let sceneMax = 10;
			if (getActivePinia() != null) {
				const settingStore = useSettingStore();
				sceneMin = settingStore.get("Comfy.Load3D.LightIntensityMinimum");
				sceneMax = settingStore.get("Comfy.Load3D.LightIntensityMaximum");
			}
			const mappedHdriIntensity = Load3dUtils.mapSceneLightIntensityToHdri(lightConfig.value.intensity, sceneMin, sceneMax);
			lightConfig.value = {
				...lightConfig.value,
				hdri: {
					...lightConfig.value.hdri,
					hdriPath: uploadedPath,
					enabled: true,
					showAsBackground: true,
					intensity: mappedHdriIntensity
				}
			};
		} catch (error) {
			console.error("Failed to load HDRI:", error);
			capturedLoad3d.clearHDRI();
			lightConfig.value = {
				...lightConfig.value,
				hdri: {
					...lightConfig.value.hdri,
					hdriPath: "",
					enabled: false,
					showAsBackground: false
				}
			};
			useToast().warning(t("toastMessages.failedToLoadHDRI"));
		} finally {
			loading.value = false;
			loadingMessage.value = "";
		}
	};
	const handleBackgroundImageUpdate = async (file) => {
		if (!file) {
			sceneConfig.value.backgroundImage = "";
			await load3d?.setBackgroundImage("");
			return;
		}
		const resourceFolder = nodeRef.value?.properties["Resource Folder"] || "";
		const subfolder = resourceFolder.trim() ? `3d/${resourceFolder.trim()}` : "3d";
		const uploadedPath = await Load3dUtils.uploadFile(file, subfolder);
		if (!uploadedPath) return;
		sceneConfig.value.backgroundRenderMode = "tiled";
		sceneConfig.value.backgroundImage = uploadedPath;
		await load3d?.setBackgroundImage(uploadedPath);
	};
	const handleExportModel = async (format) => {
		if (!load3d) {
			useToast().warning(t("toastMessages.no3dSceneToExport"));
			return;
		}
		try {
			await load3d.exportModel(format);
		} catch (error) {
			console.error("Error exporting model:", error);
			useToast().warning(t("toastMessages.failedToExportModel", { format: format.toUpperCase() }));
		}
	};
	const handleModelDrop = async (file) => {
		if (!load3d) {
			useToast().warning(t("toastMessages.no3dScene"));
			return;
		}
		const node = toRaw(nodeRef.value);
		if (!node) return;
		try {
			const resourceFolder = node.properties["Resource Folder"] || "";
			const subfolder = resourceFolder.trim() ? `3d/${resourceFolder.trim()}` : "3d";
			loading.value = true;
			loadingMessage.value = t("load3d.uploadingModel");
			const uploadedPath = await Load3dUtils.uploadFile(file, subfolder);
			if (!uploadedPath) {
				useToast().warning(t("toastMessages.fileUploadFailed"));
				return;
			}
			const modelUrl = api.apiURL(Load3dUtils.getResourceURL(...Load3dUtils.splitFilePath(uploadedPath), isPreview.value ? "output" : "input"));
			loadingMessage.value = t("load3d.loadingModel");
			const outcome = await load3d.loadModel(modelUrl);
			reportLoadModelOutcome(outcome);
			if (outcome !== "loaded") return;
			const modelWidget = node.widgets?.find((w) => w.name === "model_file");
			if (modelWidget) {
				const options = modelWidget.options;
				if (options?.values && !options.values.includes(uploadedPath)) options.values.push(uploadedPath);
				modelWidget.value = uploadedPath;
				recordModelChange();
			}
		} catch (error) {
			console.error("Model drop failed:", error);
			useToast().warning(t("toastMessages.failedToLoadModel"));
		} finally {
			loading.value = false;
			loadingMessage.value = "";
		}
	};
	const syncSceneModels = () => {
		const modelInfo = load3d?.getModelInfo();
		sceneConfig.value.models = modelInfo ? [modelInfo] : [];
	};
	const eventConfig = {
		materialModeChange: (value) => {
			modelConfig.value.materialMode = value;
		},
		backgroundColorChange: (value) => {
			sceneConfig.value.backgroundColor = value;
		},
		backgroundRenderModeChange: (value) => {
			sceneConfig.value.backgroundRenderMode = value;
		},
		lightIntensityChange: (value) => {
			lightConfig.value.intensity = value;
		},
		fovChange: (value) => {
			cameraConfig.value.fov = value;
		},
		cameraTypeChange: (value) => {
			cameraConfig.value.cameraType = value;
		},
		cameraUpStateChange: (value) => {
			const { cameraType, fov, state } = cameraConfig.value;
			cameraConfig.value = value.hasCustomUp ? {
				cameraType,
				fov,
				state,
				hasCustomUp: true,
				useCustomUp: value.usingCustomUp
			} : {
				cameraType,
				fov,
				state,
				hasCustomUp: false
			};
		},
		showGridChange: (value) => {
			sceneConfig.value.showGrid = value;
		},
		upDirectionChange: (value) => {
			modelConfig.value.upDirection = value;
		},
		backgroundImageChange: (value) => {
			sceneConfig.value.backgroundImage = value;
		},
		backgroundImageLoadingStart: () => {
			loadingMessage.value = t("load3d.loadingBackgroundImage");
			loading.value = true;
		},
		backgroundImageLoadingEnd: () => {
			loadingMessage.value = "";
			loading.value = false;
		},
		modelLoadingStart: () => {
			loadingMessage.value = t("load3d.loadingModel");
			loading.value = true;
			clearModelStats();
			if (!isFirstModelLoad) modelConfig.value = {
				upDirection: "original",
				materialMode: "original",
				showSkeleton: false,
				gizmo: {
					enabled: false,
					mode: "translate",
					position: {
						x: 0,
						y: 0,
						z: 0
					},
					rotation: {
						x: 0,
						y: 0,
						z: 0
					},
					scale: {
						x: 1,
						y: 1,
						z: 1
					}
				}
			};
		},
		modelCleared: () => clearModelStats(),
		modelLoadingEnd: () => {
			loadingMessage.value = "";
			loading.value = false;
			isSplatModel.value = load3d?.isSplatModel() ?? false;
			isPlyModel.value = load3d?.isPlyModel() ?? false;
			sourceFormat.value = load3d?.getSourceFormat() ?? null;
			canCenterCameraOnModel.value = isSplatModel.value || isPlyModel.value;
			const caps = load3d?.getCurrentModelCapabilities();
			canFitToViewer.value = caps?.fitToViewer ?? true;
			canUseGizmo.value = caps?.gizmoTransform ?? true;
			canUseLighting.value = caps?.lighting ?? true;
			canExport.value = caps?.exportable ?? true;
			materialModes.value = caps?.materialModes ?? [
				"original",
				"normal",
				"wireframe"
			];
			hasSkeleton.value = load3d?.hasSkeleton() ?? false;
			refreshModelStats();
			applyGizmoConfigToLoad3d();
			syncSceneModels();
			isFirstModelLoad = false;
		},
		modelReady: () => {
			if (!load3d || !isAssetPreviewSupported()) return;
			const node = nodeRef.value;
			if (node?.properties["Last Time Model Folder"] === "temp") return;
			const widgetValue = (node?.widgets?.find((w) => w.name === "model_file" || w.name === "image"))?.value;
			const value = typeof widgetValue === "string" && widgetValue.trim() ? widgetValue : node?.properties["Last Time Model File"];
			if (typeof value !== "string" || !value) return;
			const filename = value.trim().replace(/\s*\[output\]$/, "");
			const modelName = Load3dUtils.splitFilePath(filename)[1];
			load3d.captureThumbnail(256, 256).then((dataUrl) => fetch(dataUrl).then((r) => r.blob())).then((blob) => persistThumbnail(modelName, blob)).catch(() => {});
		},
		skeletonVisibilityChange: (value) => {
			modelConfig.value.showSkeleton = value;
		},
		exportLoadingStart: (message) => {
			loadingMessage.value = message || t("load3d.exportingModel");
			loading.value = true;
		},
		exportLoadingEnd: () => {
			loadingMessage.value = "";
			loading.value = false;
		},
		recordingStatusChange: (value) => {
			isRecording.value = value;
			if (!value && load3d) {
				recordingDuration.value = load3d.getRecordingDuration();
				hasRecording.value = recordingDuration.value > 0;
			}
		},
		animationListChange: (newValue) => {
			animations.value = newValue;
		},
		animationProgressChange: (data) => {
			animationProgress.value = data.progress;
			animationDuration.value = data.duration;
		},
		cameraChanged: (cameraState) => {
			const rawNode = toRaw(nodeRef.value);
			if (rawNode) {
				const node = rawNode;
				const cameraConfigProp = node.properties["Camera Config"];
				if (cameraConfigProp) cameraConfigProp.state = cameraState;
				else node.properties["Camera Config"] = {
					cameraType: cameraConfig.value.cameraType,
					fov: cameraConfig.value.fov,
					state: cameraState
				};
				markLoad3dSceneDirty(node);
			}
		},
		gizmoTransformChange: (data) => {
			if (modelConfig.value.gizmo && nodeRef.value) {
				modelConfig.value.gizmo.position = data.position;
				modelConfig.value.gizmo.rotation = data.rotation;
				modelConfig.value.gizmo.scale = data.scale;
				modelConfig.value.gizmo.enabled = data.enabled;
				modelConfig.value.gizmo.mode = data.mode;
			}
			syncSceneModels();
		}
	};
	const handleToggleGizmo = (enabled) => {
		if (load3d && modelConfig.value.gizmo) {
			modelConfig.value.gizmo.enabled = enabled;
			load3d.setGizmoEnabled(enabled);
		}
	};
	const handleSetGizmoMode = (mode) => {
		if (load3d && modelConfig.value.gizmo) {
			modelConfig.value.gizmo.mode = mode;
			load3d.setGizmoMode(mode);
		}
	};
	const handleFitToViewer = () => {
		if (!load3d) return;
		load3d.fitToViewer();
		if (!modelConfig.value.gizmo) return;
		const transform = load3d.getGizmoTransform();
		modelConfig.value.gizmo.position = transform.position;
		modelConfig.value.gizmo.scale = transform.scale;
		syncSceneModels();
	};
	const handleCenterCameraOnModel = () => {
		if (!load3d) return;
		load3d.centerCameraOnModel();
		markDirty();
	};
	const handleResetGizmoTransform = () => {
		if (load3d) load3d.resetGizmoTransform();
	};
	const handleEvents = (action) => {
		Object.entries(eventConfig).forEach(([event, handler]) => {
			const method = `${action}EventListener`;
			load3d?.[method](event, handler);
		});
	};
	const abortModelStats = () => {
		modelStatsAbort?.abort();
		modelStatsAbort = null;
	};
	const clearModelStats = () => {
		abortModelStats();
		modelStats.value = null;
	};
	const refreshModelStats = () => {
		abortModelStats();
		const controller = new AbortController();
		modelStatsAbort = controller;
		load3d?.getModelStats(controller.signal).then((stats) => {
			if (modelStatsAbort !== controller) return;
			modelStats.value = stats;
		}).catch((error) => {
			if (controller.signal.aborted) return;
			reportError(error, {
				errorType: "error_computing_load3d_model_stats",
				surface: "graph"
			});
		});
	};
	const releaseLoad3d = (keep = false) => {
		if (keep) abortModelStats();
		else clearModelStats();
		handleEvents("remove");
		const released = load3d;
		load3d = null;
		if (!released) return null;
		const shownBy = nodeShowing(released);
		if (shownBy) nodeToLoad3dMap.delete(shownBy);
		if (keep) return released;
		released.remove();
		return null;
	};
	const cleanup = () => releaseLoad3d();
	watch(nodeRef, (node, previous) => {
		const current = node ? toRaw(node) : null;
		const replaced = previous ? toRaw(previous) : null;
		const kept = replaced ? releaseLoad3d(!!current && isReloadedCopy(current, replaced)) : null;
		if (!node) viewerContainer = null;
		else if (viewerContainer) initializeLoad3dKeeping(viewerContainer, kept);
	});
	return {
		load3d,
		sceneConfig,
		modelConfig,
		cameraConfig,
		lightConfig,
		isRecording,
		isPreview,
		isSplatModel,
		isPlyModel,
		sourceFormat,
		canFitToViewer,
		canCenterCameraOnModel,
		canUseGizmo,
		canUseLighting,
		canExport,
		materialModes,
		hasSkeleton,
		modelStats,
		hasRecording,
		recordingDuration,
		animations,
		playing,
		selectedSpeed,
		selectedAnimation,
		animationProgress,
		animationDuration,
		loading,
		loadingMessage,
		initializeLoad3d,
		waitForLoad3d,
		onLoad3dReady,
		handleMouseEnter,
		handleMouseLeave,
		handleStartRecording,
		handleStopRecording,
		handleExportRecording,
		handleClearRecording,
		handleSeek,
		handleBackgroundImageUpdate,
		handleHDRIFileUpdate,
		handleExportModel,
		handleModelDrop,
		handleToggleGizmo,
		handleSetGizmoMode,
		handleResetGizmoTransform,
		handleFitToViewer,
		handleCenterCameraOnModel,
		cleanup
	};
};
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.useLoad3d = window.comfyAPI.useLoad3d || {};
window.comfyAPI.useLoad3d.nodeToLoad3dMap = nodeToLoad3dMap;
window.comfyAPI.useLoad3d.markLoad3dSceneDirty = markLoad3dSceneDirty;
window.comfyAPI.useLoad3d.getLoad3dSceneRevision = getLoad3dSceneRevision;
window.comfyAPI.useLoad3d.isLoad3dSceneDirty = isLoad3dSceneDirty;
window.comfyAPI.useLoad3d.getLoad3dOutputCache = getLoad3dOutputCache;
window.comfyAPI.useLoad3d.setLoad3dOutputCache = setLoad3dOutputCache;
window.comfyAPI.useLoad3d.useLoad3d = useLoad3d;
export { nodeToLoad3dMap as a, markLoad3dSceneDirty as i, getLoad3dSceneRevision as n, setLoad3dOutputCache as o, isLoad3dSceneDirty as r, useLoad3d as s, getLoad3dOutputCache as t };
