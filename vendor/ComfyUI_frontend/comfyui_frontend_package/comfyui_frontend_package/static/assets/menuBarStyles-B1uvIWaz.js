import "./rolldown-runtime-BRpiWFbD.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { n as menuContentClass } from "./menuStyles-CY1HWrHK.js";
// src/extensions/core/load3d/components/menubar/menuBarStyles.ts
var chipClass = "shrink-0 gap-1.5 rounded-lg bg-popover px-2.5 py-1 hover:bg-muted";
var formPanelClass = "max-h-80 flex flex-col gap-0.5 p-1.5 rounded-lg border-border bg-popover";
var menuPanelClass = cn(menuContentClass, "flex max-h-80 w-48 flex-col");
function actionClass(active) {
	return cn("shrink-0 gap-1.5 px-2 py-1", active && "bg-muted");
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.menuBarStyles = window.comfyAPI.menuBarStyles || {};
window.comfyAPI.menuBarStyles.chipClass = chipClass;
window.comfyAPI.menuBarStyles.formPanelClass = formPanelClass;
window.comfyAPI.menuBarStyles.menuPanelClass = menuPanelClass;
window.comfyAPI.menuBarStyles.actionClass = actionClass;
export { menuPanelClass as i, chipClass as n, formPanelClass as r, actionClass as t };
