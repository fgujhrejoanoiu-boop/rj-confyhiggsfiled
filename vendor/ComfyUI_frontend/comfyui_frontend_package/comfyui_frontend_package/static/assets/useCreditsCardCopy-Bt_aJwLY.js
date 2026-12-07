import "./rolldown-runtime-BRpiWFbD.js";
import { b as useFreeTierQuota, t as useBillingContext } from "./useBillingContext-D5ZiGR-n.js";
import { P as computed } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { f as isSalesManagedTier } from "./tierPricing-AAuYylEq.js";
import { t as useBillingCapabilities } from "./useBillingCapabilities-Bg_ipG6r.js";
import { T as derivePlanRow } from "./useBillingDialogs-djulJQA5.js";
import { r as resolveSubscriptionTierKey, t as useScheduledPlanChange } from "./useScheduledPlanChange-o0IUjRuu.js";
// packages/account-core/src/core/billing/billingTab/creditsCard.ts
var PLAN_USAGE_SHOWN = {
	awaiting_payment_method: true,
	pending_payment: true,
	paid: true,
	payment_failed: true,
	paused: false,
	inactive: true
};
/** Maps the served balance and plan state onto the Credits card. */
function deriveCreditsCard(facts) {
	const { balance } = facts;
	if (!balance || balance.effectiveBalanceAuthoritative === false) return { kind: "unavailable" };
	const availableCents = balance.effectiveBalanceMicros ?? balance.amountMicros;
	if (facts.planKind === "noPlan" || facts.planKind === "ended" || facts.periodCreditGrant?.state === "none") return {
		kind: "noPlan",
		availableCents
	};
	const overdrawn = availableCents < 0;
	const planCents = overdrawn ? 0 : balance.cloudCreditDisplayBalanceCents ?? balance.cloudCreditBalanceMicros ?? 0;
	const topUpCents = overdrawn ? 0 : balance.prepaidBalanceMicros ?? 0;
	return {
		kind: "plan",
		availableCents,
		pendingChargesCents: overdrawn ? void 0 : balance.pendingChargesCents,
		planCents: facts.billingStatus === "paused" ? 0 : planCents,
		planPoolCredits: planPoolCreditsFor(facts),
		topUpCents,
		topUpInUse: planCents === 0 && topUpCents > 0,
		showUsage: facts.billingStatus ? PLAN_USAGE_SHOWN[facts.billingStatus] : true,
		planDate: planDateFor(facts)
	};
}
/** White when out of credits, auto top-up won't refill, and no plan action already takes white. */
function addCreditsEmphasis(facts) {
	return facts.availableCents !== null && facts.availableCents <= 0 && facts.canTopUp && facts.autoTopUpStatus !== "on" && !facts.planActionIsPrimary ? "inverted" : "secondary";
}
function planPoolCreditsFor(facts) {
	const grant = facts.periodCreditGrant;
	if (!grant) return facts.planPoolCredits;
	return grant.state === "amount" ? grant.credits ?? null : null;
}
function planDateFor(facts) {
	if (facts.billingStatus === "paused") return { kind: "afterPayment" };
	switch (facts.planKind) {
		case "ending": return {
			kind: "availableUntil",
			date: facts.endDate
		};
		default: return {
			kind: "refills",
			date: facts.nextCreditRefillAt
		};
	}
}
// src/platform/billing/components/billingTab/useBillingPlanRow.ts
function useBillingPlanRow() {
	const { t } = useI18n();
	const { subscription, subscriptionStatus, subscriptionState, billingStatus, isTeamPlan } = useBillingContext();
	const { quotaEnabled, available, maxAvailable } = useFreeTierQuota();
	const scheduled = useScheduledPlanChange();
	const { planKind } = useBillingCapabilities();
	function planNameFor(tier) {
		if (tier === null || isSalesManagedTier(tier)) return null;
		if (isTeamPlan.value) return t("subscription.teamPlanName");
		return t(`subscription.tiers.${resolveSubscriptionTierKey(tier)}.name`);
	}
	const scheduledChange = computed(() => {
		const change = scheduled.scheduledChange.value;
		const planName = scheduled.planNameWithPeriod.value;
		return change && planName ? {
			planName,
			effectiveAt: change.effective_at
		} : null;
	});
	const freeRuns = computed(() => quotaEnabled.value ? {
		remaining: available.value,
		total: maxAvailable.value
	} : null);
	const subscriptionFacts = computed(() => {
		const current = subscription.value;
		if (!current) return {
			duration: null,
			planName: null,
			renewalDate: null,
			endDate: null
		};
		return {
			duration: current.duration,
			planName: planNameFor(current.tier),
			renewalDate: current.renewalDate,
			endDate: current.endDate,
			endedAt: current.endedAt
		};
	});
	return { state: computed(() => derivePlanRow({
		...subscriptionFacts.value,
		subscriptionStatus: subscriptionStatus.value,
		subscriptionState: subscriptionState.value,
		billingStatus: billingStatus.value,
		scheduledChange: scheduledChange.value,
		freeRuns: freeRuns.value,
		planKind: planKind.value
	})) };
}
// src/platform/billing/composables/useCreditsCardCopy.ts
var k = "workspacePanel.billingTab.credits";
/** The Billing tab Credits card strings in the app locale. */
function useCreditsCardCopy() {
	const { t } = useI18n();
	return computed(() => ({
		title: t(`${k}.title`),
		rateInfo: t(`${k}.tooltipLabel`),
		rateTooltip: t(`${k}.tooltip`),
		available: t(`${k}.available`),
		unavailable: t(`${k}.unavailable`),
		tryAgain: t("workspacePanel.billingTab.tryAgain"),
		overdrawn: (count, credits) => t(`${k}.overdrawn`, { count }, credits),
		pendingUsage: (count, credits) => t(`${k}.pendingUsage`, { count }, credits),
		plan: t(`${k}.plan`),
		planTooltip: t(`${k}.planTooltip`),
		planOfPool: t(`${k}.planOfPool`, {
			remaining: "{remaining}",
			total: "{total}"
		}),
		planUsed: (percent) => t(`${k}.planUsed`, { percent }),
		refills: (date) => t("subscription.refillsDate", { date }),
		refillsAfterPayment: t("subscription.refillsAfterPayment"),
		availableUntil: (date) => t(`${k}.availableUntil`, { date }),
		topUp: t(`${k}.topUp`),
		topUpTooltip: t(`${k}.topUpTooltip`),
		inUse: t(`${k}.inUse`),
		addCredits: t(`${k}.addCredits`),
		addCreditsReason: (reasonKey) => t(reasonKey)
	}));
}
/** The credits flyout breakdown strings in the app locale. */
function useCreditsBreakdownCopy() {
	const { t } = useI18n();
	return computed(() => ({
		planCredits: t("profileMenu.planCredits"),
		topUpCredits: t("profileMenu.topUpCredits"),
		pendingUsage: (count, credits) => t(`${k}.pendingUsage`, { count }, credits),
		planOfPool: t(`${k}.planOfPool`, {
			remaining: "{remaining}",
			total: "{total}"
		}),
		refills: (date) => t("subscription.refillsDate", { date }),
		refillsAfterPayment: t("subscription.refillsAfterPayment"),
		availableUntil: (date) => t(`${k}.availableUntil`, { date }),
		unavailable: t("profileMenu.balanceUnavailable")
	}));
}
export { deriveCreditsCard as a, addCreditsEmphasis as i, useCreditsCardCopy as n, useBillingPlanRow as r, useCreditsBreakdownCopy as t };
