import "./rolldown-runtime-BRpiWFbD.js";
import { r as useDialogService } from "./dialogService-BYfPDCyq.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
import { a as useBillingSdkStore, i as useBillingOperationStore, t as useBillingContext, y as useBillingRouting } from "./useBillingContext-D5ZiGR-n.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { _ as mapApiTeamCreditStops, g as getStopDiscountedMonthlyUsd } from "./tierPricing-AAuYylEq.js";
import "./src-lQcnQeYD.js";
import "./reportError-CUQVjaiG.js";
import "./useBillingUI-DOMMxmUz.js";
import "./openPlatformPlans-Cd9Fgzb8.js";
import "./i18n-OvyeX6hR.js";
import { t as provideSubscriptionDialog } from "./subscriptionDialogAccess-W81-RkYh.js";
import "./billingPlanTelemetry-BSI0hNl0.js";
import { t as useWorkspaceIdentity } from "./workspaceIdentity-BwPVoJEf.js";
import "./useBillingCapabilities-Bg_ipG6r.js";
import { i as useAuthStore } from "./authStore-DmAXxuET.js";
import { n as clearPendingSubscriptionCheckoutIfTerminal, r as getPendingSubscriptionCheckout, t as clearPendingSubscriptionCheckout } from "./pendingSubscriptionCheckout-q0L_28Br.js";
import "./preload-helper-DoZtAiAe.js";
// src/platform/billing/subscription/composables/useSubscriptionDialog.ts
var DIALOG_KEY = "subscription-required";
var useSubscriptionDialog = () => {
	const { shouldUseWorkspaceBilling } = useBillingRouting();
	useDialogService();
	const dialogStore = useDialogStore();
	const workspaceStore = useWorkspaceIdentity();
	const { flags } = useFeatureFlags();
	function hide() {
		dialogStore.closeDialog({ key: DIALOG_KEY });
	}
	async function showPricingTable(options) {
		return false;
	}
	async function restoreCheckoutSelection(pending) {
		const selection = pending.selection;
		if (selection.planMode === "personal") return selection;
		const { fetchPlans, fetchStatus, teamCreditStops, currentTeamCreditStop, subscription, subscriptionStatus } = useBillingContext();
		await Promise.all([fetchPlans(), fetchStatus()]);
		const stop = mapApiTeamCreditStops(teamCreditStops.value?.stops ?? []).find(({ id }) => id === selection.teamCreditStopId);
		if (!stop?.id) return null;
		return {
			planMode: "team",
			stop: {
				id: stop.id,
				usd: stop.usd,
				credits: stop.credits,
				discountedUsd: getStopDiscountedMonthlyUsd(stop, selection.billingCycle),
				periodChargeUsd: stop.periodChargeUsd
			},
			billingCycle: selection.billingCycle,
			isChange: currentTeamCreditStop.value !== null && subscriptionStatus.value !== "ended" && (currentTeamCreditStop.value.id !== stop.id || (subscription.value?.duration === "MONTHLY" ? "monthly" : "yearly") !== selection.billingCycle)
		};
	}
	async function resumePendingCheckout(pending) {
		if (pending.workspaceId !== workspaceStore.activeWorkspaceId || pending.ownerUid !== useAuthStore().userId) {
			clearPendingSubscriptionCheckout(pending.operationId);
			return;
		}
		const operation = flags.billingSdkRailEnabled ? await useBillingSdkStore().recoverPendingOperation(pending.operationId) : await useBillingOperationStore().startOperation(pending.operationId, "subscription", {
			tier: pending.selection.planMode === "personal" ? pending.selection.tierKey : "team",
			cycle: pending.selection.billingCycle,
			attemptStartedAt: pending.attemptedAt
		});
		if (!operation) {
			clearPendingSubscriptionCheckout(pending.operationId);
			return;
		}
		clearPendingSubscriptionCheckoutIfTerminal(pending.operationId, operation.status);
		if (operation.status !== "failed") return;
		const initialCheckout = await restoreCheckoutSelection(pending);
		await showPricingTable({
			planMode: pending.selection.planMode,
			resumingCheckout: true,
			...initialCheckout && { initialCheckout }
		});
	}
	async function resumePendingPricingFlow() {
		const pendingCheckout = getPendingSubscriptionCheckout();
		if (pendingCheckout) return resumePendingCheckout(pendingCheckout);
	}
	return {
		show: showPricingTable,
		showPricingTable,
		hide,
		resumePendingPricingFlow
	};
};
provideSubscriptionDialog(useSubscriptionDialog);
export { useSubscriptionDialog as t };
