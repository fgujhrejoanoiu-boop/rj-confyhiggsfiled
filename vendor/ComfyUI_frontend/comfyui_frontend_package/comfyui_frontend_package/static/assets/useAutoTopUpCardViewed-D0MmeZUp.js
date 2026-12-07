import "./rolldown-runtime-BRpiWFbD.js";
import { f as refreshBillingAccount, t as useBillingContext } from "./useBillingContext-D5ZiGR-n.js";
import { Pt as onScopeDispose, St as watch } from "./vendor-vue-core-xxWoVcO6.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { g as registerRefreshOnReturn } from "./checkoutJourney-DZjESAj8.js";
// src/platform/billing/composables/useRefreshBillingOnReturn.ts
/** Re-reads plan, balance and capabilities on each return to this tab or window: always on local, on Cloud only with `includeCloud`. */
function useRefreshBillingOnReturn({ includeCloud = false } = {}) {
	const billing = useBillingContext();
	onScopeDispose(registerRefreshOnReturn(async (returned) => {
		if (!billing.isInitialized.value) return;
		await refreshBillingAccount(returned);
	}));
}
// src/platform/billing/composables/useAutoTopUpCardViewed.ts
function useAutoTopUpCardViewed(renderedStatus) {
	let reportedStatus;
	watch(renderedStatus, (status) => {
		if (!status || status === reportedStatus) return;
		reportedStatus = status;
		useTelemetry()?.trackBillingEvent({
			operation: "auto_top_up_card",
			stage: "viewed",
			outcome: "pending",
			status
		});
	}, { immediate: true });
}
export { useRefreshBillingOnReturn as n, useAutoTopUpCardViewed as t };
