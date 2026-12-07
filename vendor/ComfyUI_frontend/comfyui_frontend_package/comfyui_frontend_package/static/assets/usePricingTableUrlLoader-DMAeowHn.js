import "./rolldown-runtime-BRpiWFbD.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { c as useRoute, l as useRouter } from "./vendor-vue-core-xxWoVcO6.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { t as useBillingContext } from "./useBillingContext-D5ZiGR-n.js";
import { t as useSubscriptionDialog } from "./useSubscriptionDialog-elvv4Tun.js";
import { g as clearPreservedQuery, m as PRESERVED_QUERY_NAMESPACES, v as hydratePreservedQuery, y as mergePreservedQueryIntoQuery } from "./teamWorkspaceStore-CSah9ulw.js";
import { t as useBillingCapabilities } from "./useBillingCapabilities-Bg_ipG6r.js";
import { t as useBillingUI } from "./useBillingUI-DOMMxmUz.js";
// src/platform/billing/subscription/composables/usePricingTableUrlLoader.ts
var NAMESPACE = PRESERVED_QUERY_NAMESPACES.PRICING;
function isCheckoutTier(value) {
	return value === "standard" || value === "creator" || value === "pro";
}
function isBillingCycle(value) {
	return value === "monthly" || value === "yearly";
}
function getTeamCheckoutRequest(pricing, stop, cycle) {
	if (pricing !== "team" || typeof stop !== "string" || !stop || !isBillingCycle(cycle)) return;
	return {
		stop,
		billingCycle: cycle
	};
}
function getPricingCheckoutSelection(pricing, stop, cycle, teamCreditStops) {
	if (isCheckoutTier(pricing)) {
		if (stop !== void 0 || !isBillingCycle(cycle)) return;
		return {
			planMode: "personal",
			tierKey: pricing,
			billingCycle: cycle
		};
	}
	const teamCheckoutRequest = getTeamCheckoutRequest(pricing, stop, cycle);
	if (!teamCheckoutRequest) return;
	const catalogStop = teamCreditStops?.stops.find((candidate) => candidate.id === teamCheckoutRequest.stop);
	if (!catalogStop) return;
	return {
		planMode: "team",
		stop: {
			id: catalogStop.id,
			credits: catalogStop.credits,
			usd: catalogStop[teamCheckoutRequest.billingCycle].list_price_cents / 100,
			discountedUsd: catalogStop[teamCheckoutRequest.billingCycle].price_cents / 100,
			periodChargeUsd: {
				monthly: catalogStop.monthly.period_charge_cents / 100,
				yearly: catalogStop.yearly.period_charge_cents / 100
			}
		},
		billingCycle: teamCheckoutRequest.billingCycle
	};
}
function usePricingTableUrlLoader() {
	const route = useRoute();
	const router = useRouter();
	const subscriptionDialog = useSubscriptionDialog();
	const { teamCreditStops, fetchPlans } = useBillingContext();
	const { permissions, canOpenPricingSurface } = useBillingUI();
	const { initialize: initializeCapabilities } = useBillingCapabilities();
	function reportRefusal(reason, phase) {
		useTelemetry()?.trackBillingEvent({
			operation: "entry",
			stage: "pricing_link_refused",
			outcome: "pending",
			reason,
			phase
		});
	}
	async function loadPricingTableFromUrl({ workspaceLinkRefused = false } = {}) {
		hydratePreservedQuery(NAMESPACE);
		const query = mergePreservedQueryIntoQuery(NAMESPACE, route.query) ?? route.query;
		const param = query.pricing;
		if (param === void 0 && query.stop === void 0 && query.cycle === void 0) return;
		const cleanQuery = { ...query };
		delete cleanQuery.pricing;
		delete cleanQuery.stop;
		delete cleanQuery.cycle;
		router.replace({ query: cleanQuery }).catch((error) => {
			console.warn("[usePricingTableUrlLoader] Failed to clean URL params:", error);
		});
		clearPreservedQuery(NAMESPACE);
		if (typeof param !== "string" || !param) return;
		if (workspaceLinkRefused) {
			useToast().info(t("workspace.deepLinkPricingRefused"));
			return;
		}
		await initializeCapabilities();
		if (!permissions.value.canManageSubscription) {
			reportRefusal("cannot_manage_subscription", "before_catalog_fetch");
			return;
		}
		if (!canOpenPricingSurface.value) {
			reportRefusal("pricing_surface_unavailable", "before_catalog_fetch");
			return;
		}
		const teamCheckoutRequest = getTeamCheckoutRequest(param, query.stop, query.cycle);
		if (teamCheckoutRequest && !teamCreditStops.value) {
			try {
				await fetchPlans();
			} catch (error) {
				console.error("[usePricingTableUrlLoader] Failed to load Team pricing plans:", error);
			}
			if (permissions.value.canManageSubscription !== true) {
				reportRefusal("cannot_manage_subscription", "after_catalog_fetch");
				return;
			}
			if (canOpenPricingSurface.value !== true) {
				reportRefusal("pricing_surface_unavailable", "after_catalog_fetch");
				return;
			}
			if (!teamCreditStops.value) {
				await subscriptionDialog.showPricingTable({
					reason: "deep_link",
					sameTab: true,
					planMode: "team"
				});
				return;
			}
		}
		const initialCheckout = getPricingCheckoutSelection(param, query.stop, query.cycle, teamCreditStops.value);
		if (isCheckoutTier(param) && !initialCheckout) return;
		if (teamCheckoutRequest && !initialCheckout) {
			await subscriptionDialog.showPricingTable({
				reason: "deep_link",
				sameTab: true,
				planMode: "team"
			});
			return;
		}
		if (!initialCheckout && (query.stop !== void 0 || query.cycle !== void 0)) return;
		const planMode = initialCheckout ? initialCheckout.planMode : param === "team" || param === "personal" ? param : void 0;
		if (!initialCheckout && ![
			"1",
			"team",
			"personal"
		].includes(param)) return;
		if (permissions.value.canManageSubscription !== true) return;
		await subscriptionDialog.showPricingTable({
			reason: "deep_link",
			sameTab: true,
			planMode,
			initialCheckout
		});
	}
	return { loadPricingTableFromUrl };
}
export { usePricingTableUrlLoader as n, getPricingCheckoutSelection as t };
