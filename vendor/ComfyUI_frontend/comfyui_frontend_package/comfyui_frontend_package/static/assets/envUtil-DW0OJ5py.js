import "./rolldown-runtime-BRpiWFbD.js";
// src/utils/envUtil.ts
function electronAPI() {
	return window.electronAPI;
}
function showNativeSystemMenu() {
	electronAPI().showContextMenu();
}
function isNativeWindow() {
	return false;
}
function isLocalDesktopHost() {
	const bridge = window.__comfyDesktop2;
	return !(bridge?.isRemote?.() ?? window.__comfyDesktop2Remote ?? false) && bridge !== void 0;
}
/** A browser on a self-hosted ComfyUI, outside Cloud and every Desktop shell. */
function isSelfHostedBrowser() {
	return window.__comfyDesktop2 === void 0;
}
export { showNativeSystemMenu as a, isSelfHostedBrowser as i, isLocalDesktopHost as n, isNativeWindow as r, electronAPI as t };
