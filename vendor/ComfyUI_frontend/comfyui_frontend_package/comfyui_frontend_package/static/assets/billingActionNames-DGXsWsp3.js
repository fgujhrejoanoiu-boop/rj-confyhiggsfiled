import "./rolldown-runtime-BRpiWFbD.js";
// src/platform/billing/utils/billingActionNames.ts
/** Stable RUM action names for billing CTAs; frustration monitors match the `billing.` prefix. */
var BILLING_ACTION_NAME = {
	addCreditsPopover: "billing.add_credits.popover",
	addCreditsTile: "billing.add_credits.credits_tile",
	addCreditsStatusBanner: "billing.add_credits.status_banner",
	topUpPrimary: "billing.top_up.primary",
	managePlanPopover: "billing.manage_plan.popover",
	upgradePlanPanel: "billing.upgrade_plan.panel",
	subscribeToRun: "billing.subscribe.run_button",
	subscribeTopbar: "billing.subscribe.topbar",
	subscribeTeamPlan: "billing.plan_cta.team"
};
function planCtaActionName(tierKey) {
	return `billing.plan_cta.${tierKey}`;
}
export { planCtaActionName as n, BILLING_ACTION_NAME as t };
