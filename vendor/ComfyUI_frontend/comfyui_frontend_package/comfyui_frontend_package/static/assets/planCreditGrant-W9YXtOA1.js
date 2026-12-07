import "./rolldown-runtime-BRpiWFbD.js";
import { h as toTierKey, o as getTierCredits } from "./tierPricing-AAuYylEq.js";
// src/platform/billing/subscription/utils/planCreditGrant.ts
function getPlanCreditGrant({ tier, duration, teamMonthlyCredits }) {
	if (!tier) return null;
	const tierKey = toTierKey(tier);
	const monthlyCredits = teamMonthlyCredits ?? (tierKey ? getTierCredits(tierKey) : null);
	if (!monthlyCredits) return null;
	if (duration === "ANNUAL") return {
		credits: monthlyCredits * 12,
		cycle: "yearly"
	};
	if (duration === "MONTHLY" || tierKey === "founder") return {
		credits: monthlyCredits,
		cycle: "monthly"
	};
	return null;
}
export { getPlanCreditGrant as t };
