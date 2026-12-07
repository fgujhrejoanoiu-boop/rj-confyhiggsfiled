import "./rolldown-runtime-BRpiWFbD.js";
import { t as Load3dUtils } from "./Load3dUtils-B32JF7b3.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { n as api } from "./api-DTnuz4nY.js";
// src/extensions/core/load3d/load3dHost.ts
var ROOT_FOLDERS = /* @__PURE__ */ new Set(["temp", "output"]);
function resolveImageURL(uploadPath) {
	const [subfolder, filename] = Load3dUtils.splitFilePath(uploadPath);
	const url = ROOT_FOLDERS.has(subfolder) ? Load3dUtils.getResourceURL("", filename, subfolder) : Load3dUtils.getResourceURL(subfolder, filename, "input");
	return url.startsWith("/api") ? url : "/api" + url;
}
var load3dHost = {
	fetchApi: (route, init) => api.fetchApi(route, init),
	getPLYEngine: () => useSettingStore().get("Comfy.Load3D.PLYEngine"),
	resolveImageURL
};
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.load3dHost = window.comfyAPI.load3dHost || {};
window.comfyAPI.load3dHost.load3dHost = load3dHost;
export { load3dHost as t };
