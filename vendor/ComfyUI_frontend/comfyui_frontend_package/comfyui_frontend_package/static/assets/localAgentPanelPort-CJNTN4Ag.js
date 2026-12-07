import "./rolldown-runtime-BRpiWFbD.js";
import { Lt as ref, X as inject } from "./vendor-vue-core-xxWoVcO6.js";
// src/platform/openOnCloud/localAgentPanelPort.ts
var LocalAgentPanelPortKey = Symbol("localAgentPanelPort");
var NO_AGENT = {
	enabled: ref(false),
	isOpening: ref(false),
	open: async () => false
};
function useLocalAgentPanelPort() {
	return inject(LocalAgentPanelPortKey, NO_AGENT);
}
export { useLocalAgentPanelPort as n, LocalAgentPanelPortKey as t };
