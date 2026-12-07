import "./rolldown-runtime-BRpiWFbD.js";
import { s as useAppMode } from "./canvasStore-DwYa2U-2.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { t as safeLocalStorage } from "./safeStorage-BBAnGJwN.js";
import { t as getExecutionContext } from "./getExecutionContext-Dqkt8p4q.js";
import { n as getWorkspaceTelemetryContext } from "./useBillingCapabilities-Bg_ipG6r.js";
// src/platform/telemetry/utils/getActionbarDockState.ts
function getActionbarDockState() {
	return safeLocalStorage.getItem("Comfy.MenuPosition.Docked") === "false" ? "floating" : "docked";
}
// src/platform/telemetry/utils/getAgentPanelOpen.ts
/** Last persisted `useAgentPanelStore` open preference; the key is shared across windows. */
function getAgentPanelOpen() {
	return safeLocalStorage.getItem("Comfy.AgentPanel.open") === "true";
}
// src/composables/useRunButtonTelemetry.ts
function getRunButtonTelemetryProperties(options) {
	const executionContext = getExecutionContext();
	const { mode, isAppMode } = useAppMode();
	return {
		subscribe_to_run: options?.subscribe_to_run ?? false,
		workflow_type: executionContext.is_template ? "template" : "custom",
		workflow_name: executionContext.workflow_name ?? "untitled",
		custom_node_count: executionContext.custom_node_count,
		total_node_count: executionContext.total_node_count,
		subgraph_count: executionContext.subgraph_count,
		has_api_nodes: executionContext.has_api_nodes,
		api_node_names: executionContext.api_node_names,
		has_toolkit_nodes: executionContext.has_toolkit_nodes,
		toolkit_node_names: executionContext.toolkit_node_names,
		trigger_source: options?.trigger_source,
		view_mode: mode.value,
		is_app_mode: isAppMode.value,
		dock_state: getActionbarDockState(),
		agent_panel_open: getAgentPanelOpen(),
		...getWorkspaceTelemetryContext()
	};
}
function useRunButtonTelemetry() {
	function trackRunButton(options) {
		const telemetry = useTelemetry();
		if (!telemetry) return;
		try {
			telemetry.trackRunButton(getRunButtonTelemetryProperties(options));
		} catch (error) {
			console.error("[Telemetry] Run button tracking failed", error);
		}
	}
	return { trackRunButton };
}
export { getActionbarDockState as n, useRunButtonTelemetry as t };
