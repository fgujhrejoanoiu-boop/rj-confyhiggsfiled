import "./rolldown-runtime-BRpiWFbD.js";
import { t as useCurrentUser } from "./useCurrentUser-DZl2tIO8.js";
import { t as openFeedbackDialog$1 } from "./feedbackDialog-aaK30Jwq.js";
import { zt as createUuidv4 } from "./litegraph-CwPlehmj.js";
import { i as useAgentComposerStore, n as useAgentConsentStore } from "./agentConsentStore-WcGfQD1r.js";
import { t as useAgentConversationStore } from "./agentConversationStore-CNp_0wU4.js";
import { t as useAgentPanelStore } from "./agentPanelStore-DCJBY1jI.js";
// src/workbench/extensions/agent/agentClientSession.ts
var clientSessionId;
/** An opaque id for this page load. */
function agentClientSessionId() {
	clientSessionId ??= createUuidv4();
	return clientSessionId;
}
// src/workbench/extensions/agent/feedback.ts
function consentState(signedIn) {
	const consent = useAgentConsentStore();
	if (consent.accepted) return "accepted";
	if (!signedIn) return "signed_out";
	if (consent.isChecking) return "unchecked";
	return consent.checkFailed ? "check_failed" : "not_accepted";
}
function openFeedbackDialog(source) {
	if (!useAgentPanelStore().enabled) {
		openFeedbackDialog$1(source);
		return;
	}
	const { resolvedUserInfo } = useCurrentUser();
	const { heldSendGate } = useAgentPanelStore();
	openFeedbackDialog$1(source, {
		typeformId: "MZ6cjWIB",
		extraTags: {
			userid: resolvedUserInfo.value?.id,
			version: "1.61.13",
			os: navigator.platform,
			session: useAgentConversationStore().threadId,
			client: agentClientSessionId(),
			consent: consentState(Boolean(resolvedUserInfo.value?.id)),
			held: heldSendGate ?? "none",
			composer: useAgentComposerStore().gateHold ? "pending" : useAgentConversationStore().hasSendingPendingSend ? "pending" : "idle"
		}
	});
}
export { agentClientSessionId as n, openFeedbackDialog as t };
