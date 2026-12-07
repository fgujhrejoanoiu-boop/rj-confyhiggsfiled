import "./rolldown-runtime-BRpiWFbD.js";
import { Hr as createSharedComposable } from "./vendor-reka-ui-CdjMsLQH.js";
import { P as computed } from "./vendor-vue-core-xxWoVcO6.js";
import { t as useBillingCapabilities } from "./useBillingCapabilities-Bg_ipG6r.js";
import { t as useBillingContext, y as useBillingRouting } from "./useBillingContext-D5ZiGR-n.js";
import { t as useWorkspaceBillingStateStore } from "./workspaceBillingStateStore-DPYQZ0_L.js";
import { r as pendingServerFact } from "./currentUserAccess-C16fB32U.js";
import { t as useWorkspaceIdentity } from "./workspaceIdentity-BwPVoJEf.js";
// src/platform/billing/composables/useBillingUI.ts
function useBillingUIInternal() {
	const workspace = useWorkspaceIdentity();
	const billingState = useWorkspaceBillingStateStore();
	const { canAccessSubscriptionFeatures, isTeamPlan, subscription } = useBillingContext();
	const { shouldUseWorkspaceBilling } = useBillingRouting();
	const { canReactivate, canSubscribeSelfServe, snapshotAuthoritative, canManageSubscription, canDowngradeToPersonal } = useBillingCapabilities();
	const permissions = computed(() => ({
		canManageSubscription: canManageSubscription.value,
		canManageSubscriptionLifecycle: canManageSubscription.value,
		canDowngradeToPersonal: canDowngradeToPersonal.value
	}));
	const canReactivatePlan = computed(() => pendingServerFact("BE-23885", canManageSubscription.value));
	const canOpenPricingSurface = computed(() => pendingServerFact("BE-23885", canManageSubscription.value));
	const isSubscriptionCancelled = computed(() => subscription.value?.isCancelled ?? false);
	return {
		permissions,
		canReactivatePlan,
		canOpenPricingSurface,
		workspaceType: computed(() => workspace.activeWorkspace?.type ?? "personal"),
		isInPersonalWorkspace: computed(() => workspace.isInPersonalWorkspace),
		isWorkspaceSubscribed: computed(() => billingState.isWorkspaceSubscribed),
		canAccessSubscriptionFeatures,
		isSubscriptionCancelled,
		isTeamPlanCancelled: computed(() => isTeamPlan.value && isSubscriptionCancelled.value)
	};
}
var useBillingUI = createSharedComposable(useBillingUIInternal);
export { useBillingUI as t };
