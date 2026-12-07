import "./rolldown-runtime-BRpiWFbD.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { At as effectScope } from "./vendor-vue-core-xxWoVcO6.js";
import { b as refreshBilling, g as registerRefreshOnReturn, m as openBillingUrl, r as createJourneyId } from "./checkoutJourney-DZjESAj8.js";
import { t as useBillingCapabilities } from "./useBillingCapabilities-Bg_ipG6r.js";
import { t as platformLink } from "./platformLink-CmNnauj3.js";
// src/platform/billing/openPlatformPlans.ts
var stopReturnRefresh = null;
async function refreshAfterPlans() {
	const scope = effectScope(true);
	const capabilities = scope.run(useBillingCapabilities);
	await Promise.allSettled([refreshBilling("account"), capabilities?.refresh()]);
	scope.stop();
}
function trackHandoff(correlationId) {
	useTelemetry()?.trackBillingEvent({
		operation: "platform_handoff",
		stage: "opened",
		outcome: "pending",
		correlation_id: correlationId,
		target: "plans"
	});
}
function refreshOnReturn() {
	stopReturnRefresh?.();
	stopReturnRefresh = registerRefreshOnReturn(refreshAfterPlans);
}
/** The platform Plans page for the active workspace, for a link the user follows, and what to run when they follow it. */
function platformPlansLink() {
	const correlationId = createJourneyId();
	return {
		href: platformLink("/profile/billing/plans", correlationId),
		onFollow: () => {
			trackHandoff(correlationId);
			refreshOnReturn();
		}
	};
}
/** Opens the platform Plans page for the active workspace in a new tab, as Manage does, and re-reads billing on return; `false` when the browser blocked it. */
function openPlatformPlans() {
	const { href, onFollow } = platformPlansLink();
	if (!openBillingUrl(href)) return false;
	onFollow();
	return true;
}
/** Leaves the app for the platform Plans page of the active workspace in this tab, and re-reads billing if a back navigation restores this page. */
function navigateToPlatformPlans() {
	const correlationId = createJourneyId();
	trackHandoff(correlationId);
	refreshOnReturn();
	window.location.assign(platformLink("/profile/billing/plans", correlationId));
}
export { openPlatformPlans as n, platformPlansLink as r, navigateToPlatformPlans as t };
