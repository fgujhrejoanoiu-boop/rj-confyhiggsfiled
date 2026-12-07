const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./useLoad3d-BI3CvD6q.js","./useLoad3d-B7YPPDTn.js","./rolldown-runtime-BRpiWFbD.js","./vendor-reka-ui-CdjMsLQH.js","./vendor-vue-core-xxWoVcO6.js","./isEqual-7EiYd8jm.js","./noop-CWUDMooX.js","./cloneDeep-CMKFoWak.js","./globalThis-DFbHzJPE.js","./isPlainObject-CdSPyrbw.js","./isEqualsSameValueZero-DLLDQsYR.js","./reportError-CUQVjaiG.js","./errorUtil-BGbSgWl-.js","./useChainCallback-C6Dt8atY.js","./Load3dUtils-B32JF7b3.js","./i18n-OvyeX6hR.js","./vendor-i18n-n2l7ieho.js","./preload-helper-DoZtAiAe.js","./formatUtil-CVVfOH6u.js","./commands-BXYA0RaQ.js","./main-CA5XIWnE.js","./nodeDefs-CYW1KujQ.js","./settings-C2cS1pKl.js","./toastStore-CzWiSO09.js","./api-DTnuz4nY.js","./requestTimeout-GIQqyddr.js","./vendor-zod-D92eNrQO.js","./vendor-axios-P5YX29hy.js","./get-BuKyhOX3.js","./toString-C_t_qRR4.js","./vendor-sentry-CWdnZE7U.js","./src-lQcnQeYD.js","./workflowSchema-B6huQDkk.js","./devFeatureFlagOverride-BdUcDOk3.js","./safeStorage-BBAnGJwN.js","./vendor-firebase-fr9S0oI4.js","./firebase-CFq09Dz3.js","./remoteConfigStore-ClYoBq9k.js","./useSafeStorage-CuwDwrON.js","./appInstance-r1LPhlrK.js","./assert-DvgcKY-c.js","./uploadTempFile-D1Nh2FzZ.js","./createLoad3d-Br3DZIRS.js","./ViewHelperManager-C7skGSQW.js","./vendor-three-C55VgIXk.js","./sharedWebGLRenderer-DaVynKXK.js","./delay-B4tJnmgk.js","./SceneModelManager-BjY6iJ1B.js","./constants-6Ctkc_XQ.js","./load3dHost-D97NjAdk.js","./settingStore-BaLbTeox.js","./nodeTypes-Dc-cVgq6.js","./recordModelChange-BoVbV-J1.js","./workflowStore-m2IvrHtU.js","./treeUtil-CvZUKZzY.js","./dialogService-BYfPDCyq.js","./isArguments-C5y-5OMs.js","./isArrayLike-CYjZQ44x.js","./Button-CoT2AfEN.js","./src-BVoFnOlM.js","./dialogStore-Ddforclw.js","./DialogTitle-B0XWzFI2.js","./useCopyToClipboard-ti-NZhzH.js","./currentUserAccess-C16fB32U.js","./systemStatsStore-BNWzVqbh.js","./Input-D7kAYU0d.js","./useFeatureFlags-C-Rah0yy.js","./desktopHostSession-CnllDGOS.js","./iteratee-mbu4VF3U.js","./isObject-D5BYTiTQ.js","./storageIO-BoX-YI3j.js","./graphTraversalUtil-DQ0GPUCP.js","./vendor-yjs-Bh2hYDwU.js","./litegraph-CwPlehmj.js","./vendor-markdown-Dlj6kCMz.js","./omit-LTwel6GD.js","./colorUtil-D-D-whVk.js","./reportLoadModelOutcome-DptWgql4.js","./assetPreviewUtil-k4sMgbYg.js","./assetsStore-l_XrSCSE.js","./teamWorkspaceStore-CSah9ulw.js","./authStoreAccess-rKrdW6_E.js","./telemetry-9npY_Iva.js","./errors-DUzXSAQw.js","./ssoRequiredDialogKey-DdXjbZmC.js","./metadata-BhFZHsYK.js","./deploymentPickStore-B7S3usnZ.js","./nodeDefStore-Co79OQLa.js","./inputSpecInterpreter-DKSWh6vk.js","./vendor-vueuse-qu2e9WpZ.js","./quick-lru-YztcFUna.js","./taskItem-Yy7EL3K0.js","./resultItemUrl-vskUnnaC.js","./hdrFormatUtil-CpyXDJMB.js","./cloudPreviewUtil-aUD6Vduw.js","./createAnnotatedPath-D5CVF9Gx.js","./canvasStore-DwYa2U-2.js","./litegraphUtil-DXmsMHBb.js","./load3dInstances-CYISC0a0.js","./useLoad3dViewer-D3RT8V4t.js","./useLoad3dViewer-hgx4_4N8.js"])))=>i.map(i=>d[i]);
import "./rolldown-runtime-BRpiWFbD.js";
import { Vt as toRaw } from "./vendor-vue-core-xxWoVcO6.js";
import { r as getNodeToLoad3dMapSync, s as removeLoad3d, t as cacheNodeToLoad3dMap } from "./load3dInstances-CYISC0a0.js";
import { t as __vitePreload } from "./preload-helper-DoZtAiAe.js";
// src/extensions/core/load3d/services/load3dService.ts
/**
* Load3D Service - provides access to Load3D instances
*
* This service uses lazy imports to avoid pulling THREE.js into the main bundle.
* The nodeToLoad3dMap is accessed lazily - it will only be available after
* the load3d extension has been loaded.
*/
var cachedUseLoad3dViewer = null;
async function loadNodeToLoad3dMap() {
	const cached = getNodeToLoad3dMapSync();
	if (cached) return cached;
	const module = await __vitePreload(() => import("./useLoad3d-BI3CvD6q.js"), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98]), import.meta.url);
	cacheNodeToLoad3dMap(module.nodeToLoad3dMap);
	return module.nodeToLoad3dMap;
}
async function loadUseLoad3dViewer() {
	if (!cachedUseLoad3dViewer) cachedUseLoad3dViewer = (await __vitePreload(() => import("./useLoad3dViewer-D3RT8V4t.js"), __vite__mapDeps([99,100,2,4,90,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,11,12,32,33,34,35,36,37,3,38,39,40,41,42,43,44,45,46,8,47,48,49,50,7,51,77,78,66,67,79,73,74,71,72,75,76,5,6,9,10,69,80,63,81,82,70,83,84,60,54,85,86,87,57,88,89,91,92,93,94,95,98]), import.meta.url)).useLoad3dViewer;
	return cachedUseLoad3dViewer;
}
var viewerInstances = /* @__PURE__ */ new Map();
var Load3dService = class Load3dService {
	static instance;
	constructor() {}
	static getInstance() {
		if (!Load3dService.instance) Load3dService.instance = new Load3dService();
		return Load3dService.instance;
	}
	/**
	* Get Load3d instance for a node (synchronous).
	* Returns null if the load3d module hasn't been loaded yet.
	*/
	getLoad3d(node) {
		const rawNode = toRaw(node);
		const map = getNodeToLoad3dMapSync();
		if (!map) return null;
		return map.get(rawNode) || null;
	}
	/**
	* Get Load3d instance for a node (async, loads module if needed).
	*/
	async getLoad3dAsync(node) {
		const rawNode = toRaw(node);
		return (await loadNodeToLoad3dMap()).get(rawNode) || null;
	}
	clear() {
		const map = getNodeToLoad3dMapSync();
		if (!map) return;
		for (const [node] of map) removeLoad3d(node);
	}
	/**
	* Get or create viewer (async, loads module if needed).
	* Use this for initial viewer creation.
	*/
	async getOrCreateViewer(node) {
		const nodeId = node.id;
		if (!viewerInstances.has(nodeId)) {
			const useLoad3dViewer = await loadUseLoad3dViewer();
			viewerInstances.set(nodeId, useLoad3dViewer(node));
		}
		return viewerInstances.get(nodeId);
	}
	/**
	* Get or create viewer (sync version).
	* Only works after useLoad3dViewer has been loaded.
	* Returns null if module not yet loaded - use async version instead.
	*/
	getOrCreateViewerSync(node, useLoad3dViewer) {
		const nodeId = node.id;
		if (!viewerInstances.has(nodeId)) viewerInstances.set(nodeId, useLoad3dViewer(node));
		return viewerInstances.get(nodeId);
	}
	removeViewer(node) {
		const nodeId = node.id;
		const viewer = viewerInstances.get(nodeId);
		if (viewer) viewer.cleanup();
		viewerInstances.delete(nodeId);
	}
	async handleViewerClose(node) {
		const viewer = await useLoad3dService().getOrCreateViewer(node);
		if (!viewer) return;
		if (viewer.needApplyChanges.value) {
			await viewer.applyChanges();
			const load3DNode = node;
			if (load3DNode.syncLoad3dConfig) load3DNode.syncLoad3dConfig();
		}
		useLoad3dService().removeViewer(node);
	}
};
var useLoad3dService = () => {
	return Load3dService.getInstance();
};
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.load3dService = window.comfyAPI.load3dService || {};
window.comfyAPI.load3dService.useLoad3dService = useLoad3dService;
export { useLoad3dService as t };
