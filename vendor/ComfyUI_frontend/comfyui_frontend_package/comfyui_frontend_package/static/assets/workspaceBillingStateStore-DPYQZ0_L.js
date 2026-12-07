import "./rolldown-runtime-BRpiWFbD.js";
import { Bt as shallowRef, P as computed, St as watch, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { t as useWorkspaceIdentity } from "./workspaceIdentity-BwPVoJEf.js";
// src/platform/billing/stores/workspaceBillingStateStore.ts
var useWorkspaceBillingStateStore = defineStore("workspaceBillingState", () => {
	const workspace = useWorkspaceIdentity();
	const summaries = shallowRef({});
	function getSummary(workspace) {
		return {
			isSubscribed: workspace.type === "personal" || !!workspace.subscription_tier,
			subscriptionPlan: null,
			subscriptionTier: workspace.subscription_tier ?? null,
			...summaries.value[workspace.id]
		};
	}
	const activeSummary = computed(() => workspace.activeWorkspace ? getSummary(workspace.activeWorkspace) : null);
	const isWorkspaceSubscribed = computed(() => activeSummary.value?.isSubscribed ?? false);
	function updateSummary(id, summary) {
		summaries.value = {
			...summaries.value,
			[id]: {
				...summaries.value[id],
				...summary
			}
		};
	}
	function reset() {
		summaries.value = {};
	}
	watch(() => workspace.identityGeneration, reset, { flush: "sync" });
	return {
		getSummary,
		activeSummary,
		isWorkspaceSubscribed,
		updateSummary
	};
});
export { useWorkspaceBillingStateStore as t };
