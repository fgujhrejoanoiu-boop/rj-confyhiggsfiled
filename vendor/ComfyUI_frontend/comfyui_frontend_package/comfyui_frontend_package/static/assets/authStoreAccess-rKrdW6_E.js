import "./rolldown-runtime-BRpiWFbD.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { t as assert } from "./assert-DvgcKY-c.js";
import { a as SSO_TELEMETRY_EVENT, c as ssoFlowStore, o as createSsoFlow } from "./telemetry-9npY_Iva.js";
// src/platform/auth/sso/ssoTelemetry.ts
/** The attempt that just signed in, until its first workspace opens. */
var signedInFlow;
function flowProperties({ flowId, surface }) {
	return {
		surface,
		flow_id: flowId
	};
}
/**
* Starts a new attempt each time SSO is required. A `redirect` leaves for SSO
* without a screen, so its attempt is already continued.
*/
function trackSsoRequiredShown(surface, trigger, presentation) {
	const telemetry = useTelemetry();
	if (!telemetry) return;
	const flow = ssoFlowStore.start(trigger === "customer_create" ? "cloud_customer_create" : surface, presentation === "redirect");
	telemetry.trackSsoEvent({
		name: SSO_TELEMETRY_EVENT.requiredShown,
		properties: {
			...flowProperties(flow),
			trigger,
			presentation
		}
	});
}
function trackSsoContinueClicked(surface) {
	const telemetry = useTelemetry();
	if (!telemetry) return;
	const flow = ssoFlowStore.markContinued(surface);
	telemetry.trackSsoEvent({
		name: SSO_TELEMETRY_EVENT.continueClicked,
		properties: flowProperties(flow)
	});
}
function trackSsoSignInFailed(reason, surface) {
	const telemetry = useTelemetry();
	if (!telemetry) return;
	const flow = ssoFlowStore.finish() ?? createSsoFlow(surface);
	telemetry.trackSsoEvent({
		name: SSO_TELEMETRY_EVENT.signInFailed,
		properties: {
			...flowProperties(flow),
			reason
		}
	});
}
/** An SSO session after an attempt this tab continued is that attempt's sign-in. */
function trackSsoSignInCompleted() {
	const flow = ssoFlowStore.finish();
	if (!flow?.continued) return;
	signedInFlow = flow;
	useTelemetry()?.trackSsoEvent({
		name: SSO_TELEMETRY_EVENT.signInCompleted,
		properties: flowProperties(flow)
	});
}
/** The SSO-required screen closed without the person continuing. */
function abandonSsoFlow() {
	ssoFlowStore.abandon();
}
/** Another sign-in method completed, so no SSO attempt is in flight. */
function endSsoFlow() {
	ssoFlowStore.finish();
}
function trackSsoWorkspaceLanded(landedInDefaultWorkspace) {
	const flow = signedInFlow;
	signedInFlow = void 0;
	if (!flow) return;
	useTelemetry()?.trackSsoEvent({
		name: SSO_TELEMETRY_EVENT.workspaceLanded,
		properties: {
			...flowProperties(flow),
			landed_in_default_workspace: landedInDefaultWorkspace
		}
	});
}
// src/platform/auth/authStoreAccess.ts
var providedUseAuthStore;
/** Called by `authStore` when it loads. */
function provideAuthStore(useStore) {
	providedUseAuthStore = useStore;
}
/** `useAuthStore` for the modules `authStore` depends on, which cannot import it back. */
function useAuthStoreAccess() {
	assert(providedUseAuthStore, "authStore has not provided itself");
	return providedUseAuthStore();
}
export { trackSsoContinueClicked as a, trackSsoSignInFailed as c, endSsoFlow as i, trackSsoWorkspaceLanded as l, useAuthStoreAccess as n, trackSsoRequiredShown as o, abandonSsoFlow as r, trackSsoSignInCompleted as s, provideAuthStore as t };
