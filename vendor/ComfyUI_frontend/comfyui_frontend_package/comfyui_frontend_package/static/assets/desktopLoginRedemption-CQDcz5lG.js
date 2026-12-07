import "./rolldown-runtime-BRpiWFbD.js";
import { $ as createTimeoutSignal, n as api } from "./api-DTnuz4nY.js";
import { At as effectScope, Bt as shallowRef, St as watch } from "./vendor-vue-core-xxWoVcO6.js";
import { n as safeSessionStorage } from "./safeStorage-BBAnGJwN.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { _ as getPreservedQueryParam, g as clearPreservedQuery, m as PRESERVED_QUERY_NAMESPACES } from "./teamWorkspaceStore-CSah9ulw.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { r as useDialogService } from "./dialogService-BYfPDCyq.js";
import { i as useAuthStore } from "./authStore-DmAXxuET.js";
// src/platform/cloud/onboarding/desktopLoginRedemption.ts
var NAMESPACE = PRESERVED_QUERY_NAMESPACES.DESKTOP_LOGIN;
var DESKTOP_LOGIN_CODE_KEY = "desktop_login_code";
var DESKTOP_LOGIN_CODE_PATTERN = /^dlc_[A-Za-z0-9_-]{20,256}$/;
var TERMINAL_REDEEM_STATUSES = /* @__PURE__ */ new Set([
	400,
	403,
	404,
	409,
	410
]);
var MAX_REDEEM_ATTEMPTS = 2;
var RETRY_DELAY_MS = 5e3;
var REDEEM_TIMEOUT_MS = 1e4;
var codeStates = /* @__PURE__ */ new Map();
var draining = false;
var retriggerRequested = false;
var authWatcherInstalled = false;
var activeRouter = null;
function onAuthHandoffRoute() {
	return activeRouter?.currentRoute.value.meta.defersDesktopLoginRedemption === true;
}
function getCodeState(code) {
	const existing = codeStates.get(code);
	if (existing) return existing;
	const fresh = {
		attempts: 0,
		approvedUserUid: null,
		settled: false,
		forceTokenRefresh: false
	};
	codeStates.set(code, fresh);
	return fresh;
}
function clearStashIfHolds(code) {
	if (getPreservedQueryParam(NAMESPACE, DESKTOP_LOGIN_CODE_KEY) === code) clearPreservedQuery(NAMESPACE);
}
function settle(code, state) {
	state.settled = true;
	clearStashIfHolds(code);
}
function handleTransientFailure(code, state, reason) {
	console.warn(`[DesktopLoginRedemption] Redeem request failed: ${reason}`);
	if (state.attempts < MAX_REDEEM_ATTEMPTS) {
		setTimeout(() => {
			redeemPendingDesktopLoginCode();
		}, RETRY_DELAY_MS);
		return;
	}
	settle(code, state);
	reportSettledStatus("failed");
	useToast().error(t("desktopLogin.failedSummary"), {
		description: t("desktopLogin.failedDetail"),
		duration: 6e3
	});
}
async function confirmRedemption(state, uid) {
	if (state.approvedUserUid === uid) return true;
	if (await useDialogService().confirm({
		key: "global-desktop-login-confirm",
		title: t("desktopLogin.confirmSummary"),
		message: t("desktopLogin.confirmMessage")
	}) !== true) return false;
	state.approvedUserUid = uid;
	return true;
}
function settledForSsoSession(code, state) {
	const auth = useAuthStore();
	if (auth.currentUser !== null || !auth.signedInWithSso) return false;
	settle(code, state);
	reportSettledStatus("sso_unavailable");
	useToast().warning(t("desktopLogin.ssoUnavailableSummary"), {
		description: t("desktopLogin.ssoUnavailableDetail"),
		duration: 8e3
	});
	return true;
}
async function redeemCode(code) {
	const state = getCodeState(code);
	if (state.settled) {
		clearStashIfHolds(code);
		return;
	}
	if (settledForSsoSession(code, state)) return;
	const user = useAuthStore().currentUser;
	if (!user) return;
	if (onAuthHandoffRoute()) return;
	desktopLoginRedemptionStatus.value = "awaiting_approval";
	forgetShownOutcome();
	if (!await confirmRedemption(state, user.uid)) {
		settle(code, state);
		reportSettledStatus("declined");
		return;
	}
	const approvedUser = useAuthStore().currentUser;
	if (!approvedUser || approvedUser.uid !== state.approvedUserUid) {
		desktopLoginRedemptionStatus.value = "idle";
		return;
	}
	desktopLoginRedemptionStatus.value = "redeeming";
	state.attempts++;
	let idToken;
	try {
		idToken = await approvedUser.getIdToken(state.forceTokenRefresh);
	} catch {
		handleTransientFailure(code, state, "could not get id token");
		return;
	}
	let response;
	try {
		response = await fetch(api.apiURL("/auth/desktop-login-codes/redeem"), {
			method: "POST",
			headers: {
				Authorization: `Bearer ${idToken}`,
				"Content-Type": "application/json"
			},
			body: JSON.stringify({ code }),
			signal: createTimeoutSignal(REDEEM_TIMEOUT_MS)
		});
	} catch (error) {
		handleTransientFailure(code, state, error instanceof Error && error.name === "TimeoutError" ? "request timed out" : "network error");
		return;
	}
	if (response.ok) {
		settle(code, state);
		reportSettledStatus("redeemed");
		useToast().success(t("desktopLogin.successSummary"), {
			description: t("desktopLogin.successDetail"),
			duration: 4e3
		});
		return;
	}
	if (TERMINAL_REDEEM_STATUSES.has(response.status)) {
		settle(code, state);
		reportSettledStatus("expired");
		useToast().error(t("desktopLogin.expiredSummary"), {
			description: t("desktopLogin.expiredDetail"),
			duration: 6e3
		});
		return;
	}
	if (response.status === 401) state.forceTokenRefresh = true;
	handleTransientFailure(code, state, `status ${response.status}`);
}
var desktopLoginRedemptionStatus = shallowRef("idle");
var IN_FLIGHT_STATUSES = /* @__PURE__ */ new Set([
	"idle",
	"awaiting_approval",
	"redeeming"
]);
var SETTLED_STATUSES = /* @__PURE__ */ new Set([
	"redeemed",
	"failed",
	"expired",
	"declined",
	"sso_unavailable"
]);
function isDesktopLoginRedemptionSettled(status) {
	return !IN_FLIGHT_STATUSES.has(status);
}
var pendingStatusRelease = null;
function cancelStatusRelease() {
	pendingStatusRelease?.stop();
	pendingStatusRelease = null;
}
var statusClaimed = false;
function onApprovalRoute() {
	return activeRouter?.currentRoute.value.name === "cloud-desktop-login";
}
var SHOWN_OUTCOME_KEY = "Comfy.DesktopLogin.ShownOutcome";
var SHOWN_OUTCOME_TTL_MS = 9e5;
function rememberShownOutcome(status) {
	safeSessionStorage.setItem(SHOWN_OUTCOME_KEY, JSON.stringify({
		status,
		at: Date.now()
	}));
}
function forgetShownOutcome() {
	safeSessionStorage.removeItem(SHOWN_OUTCOME_KEY);
}
function readShownOutcome() {
	const raw = safeSessionStorage.getItem(SHOWN_OUTCOME_KEY);
	if (!raw) return null;
	try {
		const parsed = JSON.parse(raw);
		if (typeof parsed !== "object" || parsed === null) return null;
		const { status, at } = parsed;
		const age = typeof at === "number" ? Date.now() - at : Infinity;
		if (typeof status !== "string" || !SETTLED_STATUSES.has(status) || age < 0 || age > SHOWN_OUTCOME_TTL_MS) return null;
		return status;
	} catch {
		return null;
	}
}
function reportSettledStatus(status) {
	if (statusClaimed || onApprovalRoute()) {
		desktopLoginRedemptionStatus.value = status;
		rememberShownOutcome(status);
		return;
	}
	cancelStatusRelease();
	desktopLoginRedemptionStatus.value = "idle";
}
/** Shows the redemption outcome on the current approval-page visit. */
function claimDesktopLoginRedemptionStatus() {
	cancelStatusRelease();
	statusClaimed = true;
}
/**
* On an approval-page visit with nothing to approve, shows the outcome this
* tab already showed there (the page was reloaded). False when there is none.
*/
function restoreShownDesktopLoginRedemptionStatus() {
	const status = readShownOutcome();
	if (!status) {
		forgetShownOutcome();
		return false;
	}
	desktopLoginRedemptionStatus.value = status;
	return true;
}
function releaseDesktopLoginRedemptionStatus() {
	cancelStatusRelease();
	statusClaimed = false;
	forgetShownOutcome();
	if (isDesktopLoginRedemptionSettled(desktopLoginRedemptionStatus.value)) {
		desktopLoginRedemptionStatus.value = "idle";
		return;
	}
	const scope = effectScope(true);
	pendingStatusRelease = scope;
	scope.run(() => watch(desktopLoginRedemptionStatus, (status) => {
		if (!isDesktopLoginRedemptionSettled(status)) return;
		cancelStatusRelease();
		desktopLoginRedemptionStatus.value = "idle";
	}, { flush: "sync" }));
}
function hasPendingDesktopLoginCode() {
	const code = getPreservedQueryParam(NAMESPACE, DESKTOP_LOGIN_CODE_KEY);
	return code !== void 0 && DESKTOP_LOGIN_CODE_PATTERN.test(code);
}
async function redeemPendingDesktopLoginCode() {
	if (draining) {
		retriggerRequested = true;
		return;
	}
	draining = true;
	try {
		do {
			retriggerRequested = false;
			const code = getPreservedQueryParam(NAMESPACE, DESKTOP_LOGIN_CODE_KEY);
			if (!code) continue;
			if (!DESKTOP_LOGIN_CODE_PATTERN.test(code)) {
				clearPreservedQuery(NAMESPACE);
				continue;
			}
			await redeemCode(code);
			if (code !== getPreservedQueryParam(NAMESPACE, DESKTOP_LOGIN_CODE_KEY)) retriggerRequested = true;
		} while (retriggerRequested);
	} catch (error) {
		console.error("[DesktopLoginRedemption] Redemption failed:", error);
		clearPreservedQuery(NAMESPACE);
		reportSettledStatus("failed");
	} finally {
		draining = false;
	}
}
function installAuthWatcherOnce() {
	if (authWatcherInstalled) return;
	authWatcherInstalled = true;
	watch(() => useAuthStore().currentUser, () => {
		redeemPendingDesktopLoginCode();
	});
}
/**
* Redeems desktop login codes (`?desktop_login_code=dlc_...`).
*
* The desktop app opens the browser with an opaque one-time code and polls
* the cloud backend; redeeming the code from a signed-in browser session,
* with the user's approval, releases a one-time custom token to that poll
* and signs the desktop app in. The preserved-query tracker (configured in
* router.ts) strips the code from the URL at capture time, so the
* sessionStorage-backed stash is the only place it lives.
*
* Routes flagged `meta.defersDesktopLoginRedemption` suppress the prompt:
* the auth handoff ends in a hard reload that only the stash survives.
*/
function installDesktopLoginRedemption(router) {
	activeRouter = router;
	router.afterEach(() => {
		installAuthWatcherOnce();
		redeemPendingDesktopLoginCode();
	});
}
export { isDesktopLoginRedemptionSettled as a, installDesktopLoginRedemption as i, desktopLoginRedemptionStatus as n, releaseDesktopLoginRedemptionStatus as o, hasPendingDesktopLoginCode as r, restoreShownDesktopLoginRedemptionStatus as s, claimDesktopLoginRedemptionStatus as t };
