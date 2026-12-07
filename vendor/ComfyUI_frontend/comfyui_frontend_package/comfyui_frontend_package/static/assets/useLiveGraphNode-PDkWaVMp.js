import "./rolldown-runtime-BRpiWFbD.js";
import { ur as useEventListener } from "./vendor-reka-ui-CdjMsLQH.js";
import { Bt as shallowRef, P as computed, Tt as watchSyncEffect } from "./vendor-vue-core-xxWoVcO6.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
// src/composables/useLiveGraphNode.ts
/** The node `resolve` returns, resolved again each time the root graph is configured. */
function useLiveGraphNode(resolve) {
	const node = shallowRef();
	const refresh = () => node.value = resolve() ?? void 0;
	watchSyncEffect(refresh);
	useEventListener(() => useApp().rootGraphOrUndefined?.events, "configured", refresh);
	return computed(() => node.value);
}
export { useLiveGraphNode as t };
