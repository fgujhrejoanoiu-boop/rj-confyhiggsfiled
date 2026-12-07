import "./rolldown-runtime-BRpiWFbD.js";
import { $r as useThrottleFn, Hr as createSharedComposable, Yr as tryOnScopeDispose } from "./vendor-reka-ui-CdjMsLQH.js";
import { Lt as ref, P as computed, St as watch } from "./vendor-vue-core-xxWoVcO6.js";
import { t as useCurrentUser } from "./useCurrentUser-DZl2tIO8.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { a as firebaseIdentity, n as api } from "./api-DTnuz4nY.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { i as useNodeDefStore } from "./nodeDefStore-Co79OQLa.js";
import { O as reduceAllNodes } from "./graphTraversalUtil-DQ0GPUCP.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { i as useAuthStore, p as useApiKeyAuthStore } from "./authStore-DmAXxuET.js";
// src/composables/node/usePartnerNodesInGraph.ts
/**
* Scan the active graph (subgraphs included) for partner nodes right now,
* deduped by def name. Synchronous and unthrottled so callers that gate a
* queue decision see the current graph, not a throttled snapshot.
*/
function scanPartnerNodesInGraph() {
	if (!useApp().isGraphReady) return [];
	const nodeDefStore = useNodeDefStore();
	return [...reduceAllNodes(useApp().rootGraph, (found, node) => {
		const nodeDef = nodeDefStore.fromLGraphNode(node);
		if (nodeDef?.api_node) found.set(nodeDef.name, {
			nodeName: nodeDef.name,
			displayName: nodeDef.display_name || nodeDef.name
		});
		return found;
	}, /* @__PURE__ */ new Map()).values()];
}
/**
* Reactive list of partner nodes (node defs with `api_node: true`) in the
* active graph, including nodes nested in subgraphs, deduped by def name.
*/
var usePartnerNodesInGraph = createSharedComposable(() => {
	const workflowStore = useWorkflowStore();
	const graphVersion = ref(0);
	const bumpGraphVersion = useThrottleFn(() => {
		graphVersion.value++;
	}, 200, true, true);
	const onGraphChanged = () => {
		bumpGraphVersion();
	};
	api.addEventListener("graphChanged", onGraphChanged);
	tryOnScopeDispose(() => {
		api.removeEventListener("graphChanged", onGraphChanged);
	});
	watch(() => workflowStore.activeWorkflow, () => {
		bumpGraphVersion();
	});
	const partnerNodes = computed(() => {
		graphVersion.value;
		return scanPartnerNodesInGraph();
	});
	return {
		partnerNodes,
		hasPartnerNodes: computed(() => partnerNodes.value.length > 0)
	};
});
// src/platform/auth/partnerNode/usePartnerNodesRunGate.ts
function reportGateBlocked(trigger, partnerNodes, apiKeyStore) {
	const hasFirebaseSession = firebaseIdentity.currentUser() !== null;
	const hasStoredApiKey = Boolean(apiKeyStore.getApiKey());
	reportError(/* @__PURE__ */ new Error(`Partner run gate blocked ${trigger}`), {
		surface: "billing",
		errorType: "partner_run_gate_blocked",
		level: "warning",
		sentryMode: hasFirebaseSession || hasStoredApiKey ? "once_per_page" : "never",
		tags: {
			trigger,
			hasFirebaseSession,
			hasStoredApiKey,
			partnerNodeCount: partnerNodes.length
		},
		context: { partnerNodeTypes: partnerNodes.map((n) => n.nodeName) }
	});
}
/**
* A signed-in user reads as logged-out until Firebase resolves and a stored
* API key validates; never gate on that transient state.
*/
function isAuthResolving(apiKeyStore) {
	return !useAuthStore().isInitialized || Boolean(apiKeyStore.getApiKey()) && !apiKeyStore.isAuthenticated;
}
/**
* Synchronous, unthrottled gate for the queue boundary: true when a local
* signed-out user's current graph contains partner nodes they cannot run.
* Every auto-queue path consults this before submitting, so no throttled
* reactive snapshot can let a gated graph slip through.
*/
function partnerRunGateBlocksAutoQueue() {
	if (!useFeatureFlags().flags.partnerRunGateEnabled) return false;
	const apiKeyStore = useApiKeyAuthStore();
	if (isAuthResolving(apiKeyStore)) return false;
	const { isLoggedIn } = useCurrentUser();
	if (isLoggedIn.value) return false;
	const partnerNodes = scanPartnerNodesInGraph();
	if (partnerNodes.length === 0) return false;
	reportGateBlocked("auto-queue", partnerNodes, apiKeyStore);
	return true;
}
/**
* Decides whether the local/desktop Run button must be replaced because the
* graph contains partner nodes the user cannot run yet. Cloud has its own
* billing-driven gating (CloudRunButtonWrapper) and always resolves 'none'.
*/
var usePartnerNodesRunGate = createSharedComposable(() => {
	const { partnerNodes, hasPartnerNodes } = usePartnerNodesInGraph();
	const { isLoggedIn } = useCurrentUser();
	const { flags } = useFeatureFlags();
	const apiKeyStore = useApiKeyAuthStore();
	const gate = computed(() => flags.partnerRunGateEnabled && !isAuthResolving(apiKeyStore) && hasPartnerNodes.value && !isLoggedIn.value ? "sign-in" : "none");
	watch(gate, (value) => {
		if (value !== "sign-in") return;
		reportGateBlocked("run-button", partnerNodes.value, apiKeyStore);
	}, { immediate: true });
	return {
		gate,
		partnerNodes
	};
});
export { usePartnerNodesRunGate as n, usePartnerNodesInGraph as r, partnerRunGateBlocksAutoQueue as t };
