import "./rolldown-runtime-BRpiWFbD.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
// src/extensions/core/load3d/recordModelChange.ts
function recordModelChange() {
	useWorkflowStore().activeWorkflow?.changeTracker.captureCanvasState();
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.recordModelChange = window.comfyAPI.recordModelChange || {};
window.comfyAPI.recordModelChange.recordModelChange = recordModelChange;
export { recordModelChange as t };
