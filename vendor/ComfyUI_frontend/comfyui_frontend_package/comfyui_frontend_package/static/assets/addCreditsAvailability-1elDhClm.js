import "./rolldown-runtime-BRpiWFbD.js";
// packages/account-core/src/core/billing/billingTab/addCreditsAvailability.ts
var MEMBER_TOP_UP_DENIALS = /* @__PURE__ */ new Set(["not_workspace_owner", "not_a_member"]);
var REFUSAL_REASON_KEYS = {
	topup_purchases_paused: "credits.addCreditsRefusal.topupPurchasesPaused",
	payment_past_due: "credits.addCreditsRefusal.paymentPastDue"
};
var UNAVAILABLE_REASON_KEY = "credits.addCreditsRefusal.unavailable";
/** Whether the served `can_top_up` refusal names someone who is not the workspace owner. */
function isMemberTopUpDenial(denial) {
	return denial !== void 0 && MEMBER_TOP_UP_DENIALS.has(denial);
}
/** How Add credits renders for the served `can_top_up` and its denial reason. */
function addCreditsAvailability(facts) {
	if (facts.canTopUp) return { kind: "enabled" };
	if (!facts.resolved || isMemberTopUpDenial(facts.denial)) return { kind: "hidden" };
	return {
		kind: "disabled",
		reasonKey: (facts.denial && REFUSAL_REASON_KEYS[facts.denial]) ?? UNAVAILABLE_REASON_KEY
	};
}
export { isMemberTopUpDenial as n, addCreditsAvailability as t };
