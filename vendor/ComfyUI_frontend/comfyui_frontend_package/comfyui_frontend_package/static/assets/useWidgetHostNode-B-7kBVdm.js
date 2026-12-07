import "./rolldown-runtime-BRpiWFbD.js";
import { Wt as toValue } from "./vendor-vue-core-xxWoVcO6.js";
import { n as useCanvasStore } from "./canvasStore-DwYa2U-2.js";
import { t as useLiveGraphNode } from "./useLiveGraphNode-PDkWaVMp.js";
import { Nr as useNodeDataStore } from "./litegraph-CwPlehmj.js";
import { _ as getNodeByLocatorId, v as getNodeByState } from "./graphTraversalUtil-DQ0GPUCP.js";
// src/renderer/extensions/vueNodes/widgets/composables/useWidgetHostNode.ts
function useWidgetHostNode(nodeId, nodeLocatorId) {
	const canvasStore = useCanvasStore();
	const nodeDataStore = useNodeDataStore();
	return useLiveGraphNode(() => {
		const root = canvasStore.currentGraph?.rootGraph;
		if (!root) return void 0;
		const locatorId = toValue(nodeLocatorId);
		const owner = locatorId && getNodeByLocatorId(root, locatorId);
		if (owner) return owner;
		const state = nodeDataStore.getNode(root.id, toValue(nodeId));
		return state && getNodeByState(root, state);
	});
}
export { useWidgetHostNode as t };
