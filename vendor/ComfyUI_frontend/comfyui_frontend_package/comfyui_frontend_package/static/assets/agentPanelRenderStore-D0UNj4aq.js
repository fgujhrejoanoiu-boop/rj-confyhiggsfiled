import "./rolldown-runtime-BRpiWFbD.js";
import { ti as useTimeoutFn } from "./vendor-reka-ui-CdjMsLQH.js";
import { Lt as ref, St as watch, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { t as useAgentPanelStore } from "./agentPanelStore-DCJBY1jI.js";
// src/workbench/extensions/agent/stores/agent/agentPanelRenderStore.ts
var AGENT_PANEL_RENDER_STALL_MS = 3e3;
/** Tracks how far each opening of the agent panel gets toward drawn content. */
var useAgentPanelRenderStore = defineStore("agentPanelRender", () => {
	const agentPanelStore = useAgentPanelStore();
	const progress = ref("dock_unresolved");
	const stallTimer = useTimeoutFn(() => {
		const stage = progress.value;
		if (stage !== "drawn") useTelemetry()?.trackAgentPanelRenderStalled({ stage });
	}, AGENT_PANEL_RENDER_STALL_MS, { immediate: false });
	watch(() => agentPanelStore.isVisible, (visible) => {
		progress.value = "dock_unresolved";
		if (visible) stallTimer.start();
		else stallTimer.stop();
	}, { immediate: true });
	function reach(stage) {
		progress.value = stage;
	}
	return {
		progress,
		reach
	};
});
export { useAgentPanelRenderStore as t };
