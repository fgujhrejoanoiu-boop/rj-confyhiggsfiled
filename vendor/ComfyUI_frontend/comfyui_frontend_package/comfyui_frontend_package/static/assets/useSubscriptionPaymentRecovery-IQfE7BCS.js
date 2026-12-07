import "./rolldown-runtime-BRpiWFbD.js";
import { Bt as shallowRef, P as computed, St as watch } from "./vendor-vue-core-xxWoVcO6.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { l as billingApi, t as useBillingCapabilities } from "./useBillingCapabilities-Bg_ipG6r.js";
import { g as registerRefreshOnReturn, h as reserveBillingTab } from "./checkoutJourney-DZjESAj8.js";
import { d as hostedBillingRoute, t as useBillingContext } from "./useBillingContext-D5ZiGR-n.js";
import { t as useWorkspaceIdentity } from "./workspaceIdentity-BwPVoJEf.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
// src/platform/billing/composables/useSubscriptionPaymentRecovery.ts
var pendingPaymentRefresh = null;
function armPendingPaymentRefresh(source, refresh) {
	pendingPaymentRefresh?.stop();
	pendingPaymentRefresh = {
		source,
		stop: registerRefreshOnReturn(refresh)
	};
}
function disarmPendingPaymentRefresh(source) {
	if (pendingPaymentRefresh?.source !== source) return;
	pendingPaymentRefresh.stop();
	pendingPaymentRefresh = null;
}
/** Opens the served payment action for an unpaid initial-signup invoice, read from the plans or the status copy of the served fact. */
function useSubscriptionPaymentRecovery(source = "plans") {
	const billing = useBillingContext();
	const { fetchPlans, fetchStatus } = billing;
	const subscriptionPaymentRecovery = {
		plans: billing.subscriptionPaymentRecovery,
		status: billing.statusPaymentRecovery
	}[source];
	const capabilities = useBillingCapabilities();
	const { flags } = useFeatureFlags();
	const workspace = useWorkspaceIdentity();
	function paymentPageOf(opId, operation) {
		if (operation.action_url) return { kind: "hostedPage" };
		if (!operation.payment_intent_client_secret || !operation.plan) return { kind: "unavailable" };
		const checkout = hostedBillingRoute(flags.hostedBillingDestination, "checkout", {
			plan: operation.plan.slug,
			teamCreditStopId: operation.plan.team_credit_stop_id,
			operationId: opId,
			workspaceId: workspace.activeWorkspaceId ?? void 0
		});
		return checkout.kind === "billing_web" ? {
			kind: "clientSecretOnly",
			checkoutUrl: checkout.url.href
		} : { kind: "unavailable" };
	}
	function isServedRecovery(opId) {
		return subscriptionPaymentRecovery.value?.billing_op_id === opId;
	}
	const toast = useToast();
	const isOpeningPayment = shallowRef(false);
	const operationRead = shallowRef({ kind: "loading" });
	const recoveryPlanTier = computed(() => operationRead.value.kind === "read" ? operationRead.value.operation.plan?.tier ?? null : null);
	const recoveryPaymentPage = computed(() => {
		const read = operationRead.value;
		if (read.kind === "read") return paymentPageOf(read.opId, read.operation);
		return read.kind === "loading" ? { kind: "loading" } : { kind: "unavailable" };
	});
	watch(() => subscriptionPaymentRecovery.value?.billing_op_id, async (opId) => {
		operationRead.value = { kind: "loading" };
		if (!opId) {
			disarmPendingPaymentRefresh(source);
			return;
		}
		try {
			const operation = await billingApi.getBillingOpStatus(opId);
			if (!isServedRecovery(opId)) return;
			operationRead.value = {
				kind: "read",
				opId,
				operation
			};
		} catch (error) {
			if (isServedRecovery(opId)) operationRead.value = { kind: "failed" };
			reportError(error, {
				surface: "billing",
				errorType: "error_reading_signup_payment_recovery_plan"
			});
		}
	}, { immediate: true });
	function refreshBillingState() {
		return Promise.allSettled([
			fetchPlans(),
			fetchStatus(),
			capabilities.refresh()
		]);
	}
	function reportPaymentUnavailable() {
		toast.error(t("subscription.signupPaymentRecovery.unavailable"));
		refreshBillingState();
	}
	async function finishPayment() {
		const recovery = subscriptionPaymentRecovery.value;
		if (!recovery || isOpeningPayment.value) return;
		const tab = reserveBillingTab();
		if (!tab) {
			toast.warning(t("g.warning"), { description: t("subscription.preview.paymentPopupBlocked") });
			return;
		}
		isOpeningPayment.value = true;
		try {
			const operation = await billingApi.getBillingOpStatus(recovery.billing_op_id);
			if (!isServedRecovery(recovery.billing_op_id)) {
				tab.close();
				return;
			}
			if (!operation.action_url) {
				tab.close();
				reportPaymentUnavailable();
				return;
			}
			tab.navigate(operation.action_url);
			armPendingPaymentRefresh(source, refreshBillingState);
		} catch (error) {
			tab.close();
			reportError(error, {
				surface: "billing",
				errorType: "error_reading_signup_payment_recovery_action"
			});
			reportPaymentUnavailable();
		} finally {
			isOpeningPayment.value = false;
		}
	}
	function refreshOnVerificationReturn() {
		armPendingPaymentRefresh(source, refreshBillingState);
	}
	return {
		subscriptionPaymentRecovery,
		recoveryPlanTier,
		recoveryPaymentPage,
		isOpeningPayment,
		finishPayment,
		refreshOnVerificationReturn
	};
}
export { useSubscriptionPaymentRecovery as t };
