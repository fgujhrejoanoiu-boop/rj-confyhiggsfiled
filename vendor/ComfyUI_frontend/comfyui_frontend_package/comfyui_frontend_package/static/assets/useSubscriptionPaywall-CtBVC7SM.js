import "./rolldown-runtime-BRpiWFbD.js";
import { t as useBillingContext } from "./useBillingContext-D5ZiGR-n.js";
import { n as useBillingDialogsAccess } from "./billingDialogsAccess-cmOViD-c.js";
import { n as useSubscriptionDialogAccess } from "./subscriptionDialogAccess-W81-RkYh.js";
// src/platform/billing/composables/useSubscriptionPaywall.ts
/**
* Opens the paywall for the active billing rail: workspace billing shows the
* pricing dialog directly, legacy billing goes through the
* `subscription_required` gate of `showSubscriptionRequiredDialog`. While the
* workspace type is still loading it waits for it, and drops the click if
* the type never loads or the workspace changes meanwhile.
*/
function useSubscriptionPaywall() {
	const { type, whenRoutingKnown } = useBillingContext();
	const { showSubscriptionRequiredDialog } = useBillingDialogsAccess();
	const subscriptionDialog = useSubscriptionDialogAccess();
	function showForRail(options) {
		if (type.value === "workspace") subscriptionDialog.show(options);
		else showSubscriptionRequiredDialog(options);
	}
	function showSubscriptionDialog(options) {
		if (type.value !== "unknown") return showForRail(options);
		whenRoutingKnown().then((known) => {
			if (known) showForRail(options);
		});
	}
	return { showSubscriptionDialog };
}
export { useSubscriptionPaywall as t };
