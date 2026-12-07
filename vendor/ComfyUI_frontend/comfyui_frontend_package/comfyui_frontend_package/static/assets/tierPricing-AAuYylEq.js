import "./rolldown-runtime-BRpiWFbD.js";
import { t as productLink } from "./productLink-CktLr1mG.js";
import { n as useRemoteConfigStore } from "./remoteConfigStore-ClYoBq9k.js";
// packages/account-ui/src/billing/catalog.ts
/**
* The self-serve tiers' list prices (USD per month, billed monthly or
* yearly) and monthly credit grants. The cloud app's pricing table and both
* checkout hosts read this one table, so a plan cannot price or grant
* differently between the app and billing-web.
*/
var TIER_CATALOG = {
	standard: {
		monthly: 20,
		yearly: 16,
		credits: 4200
	},
	creator: {
		monthly: 35,
		yearly: 28,
		credits: 7400
	},
	pro: {
		monthly: 100,
		yearly: 80,
		credits: 21100
	}
};
/**
* Reads the server's `team_credit_stops`: the yearly list price is the
* monthly list price, and the discount is the struck vs charged yearly price.
*/
function mapApiTeamCreditStops(stops) {
	return stops.map((stop) => {
		const listCents = stop.yearly.list_price_cents;
		const discountPercentYearly = listCents > 0 ? Math.round((listCents - stop.yearly.price_cents) / listCents * 100) : 0;
		return {
			id: stop.id,
			usd: Math.round(listCents / 100),
			credits: stop.credits,
			discountPercentYearly,
			priceUsd: {
				monthly: stop.monthly.price_cents / 100,
				yearly: stop.yearly.price_cents / 100
			},
			periodChargeUsd: {
				monthly: stop.monthly.period_charge_cents / 100,
				yearly: stop.yearly.period_charge_cents / 100
			}
		};
	});
}
/**
* The discounted monthly price of a credit stop for a billing cycle: the
* served price when the stop has one, else the list price less its discount.
*/
function getStopDiscountedMonthlyUsd(stop, cycle) {
	if (stop.priceUsd) return stop.priceUsd[cycle];
	const percent = cycle === "monthly" ? stop.discountPercentYearly / 2 : stop.discountPercentYearly;
	return Math.round(stop.usd * (1 - percent / 100));
}
// src/platform/billing/subscription/constants/tierPricing.ts
var TIER_TO_KEY = {
	FREE: "free",
	STANDARD: "standard",
	CREATOR: "creator",
	PRO: "pro",
	FOUNDERS_EDITION: "founder"
};
var KEY_TO_TIER = {
	free: "FREE",
	standard: "STANDARD",
	creator: "CREATOR",
	pro: "PRO",
	founder: "FOUNDERS_EDITION"
};
var TIER_PRICING = {
	standard: {
		...TIER_CATALOG.standard,
		videoEstimate: 380
	},
	creator: {
		...TIER_CATALOG.creator,
		videoEstimate: 670
	},
	pro: {
		...TIER_CATALOG.pro,
		videoEstimate: 1915
	}
};
var MONTHS_PER_YEAR = 12;
function amountForBillingCycle(monthlyAmount, isYearly) {
	return isYearly ? monthlyAmount * MONTHS_PER_YEAR : monthlyAmount;
}
var TIER_FEATURES = {
	free: {
		customLoRAs: false,
		maxMembers: 1
	},
	standard: {
		customLoRAs: false,
		maxMembers: 1
	},
	creator: {
		customLoRAs: true,
		maxMembers: 5
	},
	pro: {
		customLoRAs: true,
		maxMembers: 20
	},
	founder: {
		customLoRAs: false,
		maxMembers: 1
	}
};
var DEFAULT_TIER_KEY = "standard";
function isRegistrySubscriptionTier(tier) {
	return typeof tier === "string" && Object.prototype.hasOwnProperty.call(TIER_TO_KEY, tier);
}
function toTierKey(tier) {
	return isRegistrySubscriptionTier(tier) ? TIER_TO_KEY[tier] : null;
}
function isEnterprisePlanSlug(slug) {
	return slug?.toLowerCase().startsWith("enterprise") === true;
}
function isUnknownTier(tier) {
	if (tier == null || tier === "TEAM" || tier === "ENTERPRISE") return false;
	return toTierKey(tier) === null;
}
var ENTERPRISE_URL = productLink("https://comfy.org/cloud/enterprise/", "contact_sales");
function isSalesManagedTier(tier) {
	return tier === "ENTERPRISE" || isUnknownTier(tier);
}
function hasEndingNoticeStarted(startsAt, now = Date.now()) {
	if (!startsAt) return false;
	const start = Date.parse(startsAt);
	return !Number.isNaN(start) && now >= start;
}
function isWithinEnterpriseEndingNotice(endDate, now = Date.now()) {
	if (!endDate) return false;
	const end = Date.parse(endDate);
	return !Number.isNaN(end) && end - now <= 12096e5;
}
function hasActivePaidPlan(tier) {
	return tier != null && tier !== "FREE";
}
var FOUNDER_MONTHLY_PRICE = 20;
var FOUNDER_MONTHLY_CREDITS = 5461;
function getTierPrice(tierKey, isYearly = false) {
	if (tierKey === "free") return 0;
	if (tierKey === "founder") return FOUNDER_MONTHLY_PRICE;
	const pricing = TIER_PRICING[tierKey];
	return isYearly ? pricing.yearly : pricing.monthly;
}
function getTierCredits(tierKey) {
	if (tierKey === "free") return useRemoteConfigStore().config.free_tier_credits ?? null;
	if (tierKey === "founder") return FOUNDER_MONTHLY_CREDITS;
	return TIER_PRICING[tierKey]?.credits;
}
function getTierFeatures(tierKey) {
	return TIER_FEATURES[tierKey];
}
export { mapApiTeamCreditStops as _, amountForBillingCycle as a, getTierPrice as c, isEnterprisePlanSlug as d, isSalesManagedTier as f, getStopDiscountedMonthlyUsd as g, toTierKey as h, TIER_PRICING as i, hasActivePaidPlan as l, isWithinEnterpriseEndingNotice as m, ENTERPRISE_URL as n, getTierCredits as o, isUnknownTier as p, KEY_TO_TIER as r, getTierFeatures as s, DEFAULT_TIER_KEY as t, hasEndingNoticeStarted as u };
