import "./rolldown-runtime-BRpiWFbD.js";
import { t as useBillingContext } from "./useBillingContext-D5ZiGR-n.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { n as useRemoteConfigStore } from "./remoteConfigStore-ClYoBq9k.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { l as billingApi } from "./useBillingCapabilities-Bg_ipG6r.js";
import { k as WorkspaceApiError } from "./teamWorkspaceStore-CSah9ulw.js";
import { t as useWorkspaceIdentity } from "./workspaceIdentity-BwPVoJEf.js";
// src/platform/billing/subscription/launchCancellationFlow.ts
function offersUnavailable(error) {
	return error instanceof WorkspaceApiError && (error.status === 422 || error.status === 503);
}
async function prepareRetentionFlow() {
	try {
		return await billingApi.prepareRetentionFlow();
	} catch (error) {
		if (!offersUnavailable(error)) reportError(error, {
			surface: "billing",
			errorType: "failure_preparing_retention_flow",
			level: "warning"
		});
		return null;
	}
}
async function recordRetentionFlowEvent(sessionId, event) {
	try {
		await billingApi.recordRetentionFlowEvent({
			session_id: sessionId,
			event
		});
		return "recorded";
	} catch (error) {
		if (error instanceof WorkspaceApiError && error.code === "RETENTION_SESSION_STALE") return "expired";
		reportError(error, {
			surface: "billing",
			errorType: "failure_recording_retention_flow_event",
			context: { event }
		});
		return "failed";
	}
}
var pendingLaunches = /* @__PURE__ */ new Map();
function launchCancellationFlow(options) {
	const launchWorkspaceId = options.launchWorkspaceId === void 0 ? useWorkspaceIdentity().activeWorkspaceId : options.launchWorkspaceId;
	const pending = pendingLaunches.get(launchWorkspaceId);
	if (pending) return pending;
	const done = showCancellationFlow(options.cancelAt, launchWorkspaceId, options.showFlow).finally(() => pendingLaunches.delete(launchWorkspaceId));
	pendingLaunches.set(launchWorkspaceId, done);
	return done;
}
function canOfferRetention(launchWorkspaceId) {
	const workspaceStore = useWorkspaceIdentity();
	return useBillingContext().type.value === "workspace" && !!launchWorkspaceId && workspaceStore.isInPersonalWorkspace;
}
function reportFlowNotShown(error, workspaceStillCurrent) {
	reportError(error, {
		surface: "billing",
		errorType: "error_showing_cancellation_flow",
		tags: { workspace_still_current: workspaceStillCurrent },
		level: workspaceStillCurrent ? "error" : "warning"
	});
	if (!workspaceStillCurrent) return;
	useToast().error(t("subscription.cancelDialog.failed"), { duration: 8e3 });
}
async function showCancellationFlow(cancelAt, launchWorkspaceId, showFlow) {
	const workspaceStore = useWorkspaceIdentity();
	const isScopeCurrent = launchWorkspaceId ? () => workspaceStore.activeWorkspaceId === launchWorkspaceId : () => true;
	const flow = canOfferRetention(launchWorkspaceId) ? await prepareRetentionFlow() : null;
	if (!isScopeCurrent()) return;
	try {
		await showFlow({
			cancelAt,
			surveyId: useRemoteConfigStore().config.cancellation_survey_id || void 0,
			flow,
			workspaceId: launchWorkspaceId,
			isScopeCurrent
		});
	} catch (error) {
		reportFlowNotShown(error, isScopeCurrent());
	}
}
export { recordRetentionFlowEvent as n, launchCancellationFlow as t };
