import "./rolldown-runtime-BRpiWFbD.js";
// src/platform/billing/subscription/composables/subscriptionDialogAccess.ts
/** `useSubscriptionDialog` for the dialogs it opens, which cannot import it back. */
var useSubscriptionDialogAccess;
/** Called by `useSubscriptionDialog` when it loads. */
function provideSubscriptionDialog(useDialog) {
	useSubscriptionDialogAccess = useDialog;
}
export { useSubscriptionDialogAccess as n, provideSubscriptionDialog as t };
