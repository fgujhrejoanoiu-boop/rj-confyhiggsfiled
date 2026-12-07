import "./rolldown-runtime-BRpiWFbD.js";
import { Bt as shallowRef, It as readonly, Lt as ref, P as computed } from "./vendor-vue-core-xxWoVcO6.js";
import { S as object, T as string, f as discriminatedUnion, k as url, v as literal } from "./vendor-zod-D92eNrQO.js";
// src/platform/auth/desktopHost/desktopHostSession.ts
var session = shallowRef({ status: "inactive" });
var bridge;
var bridgeReportsSignInFailures = false;
var unsubscribe;
/** Bumped on every session change, so a reply that raced one is dropped. */
var revision = 0;
var lastTokenReadFailed = false;
var recoveredTokenReads = ref(0);
/** Counts credential reads that succeeded right after a failed one. */
var desktopHostTokenRecoveries = readonly(recoveredTokenReads);
function toSession(state) {
	if (state.status === "disabled") return { status: "inactive" };
	if (state.status === "signed_out") return { status: "signed_out" };
	const { userId, email, name, workspaceId } = state;
	return {
		status: "signed_in",
		user: {
			id: userId,
			email,
			name,
			workspaceId
		}
	};
}
function apply(state) {
	const next = toSession(state);
	if (next.status === "inactive") {
		stopDesktopHostSession();
		return;
	}
	const current = session.value;
	if (!(next.status === "signed_in" && current.status === "signed_in" && next.user.id === current.user.id && next.user.workspaceId === current.user.workspaceId)) revision++;
	session.value = next;
}
/** The Desktop account signed in to this view, or null. */
var desktopHostUser = computed(() => session.value.status === "signed_in" ? session.value.user : null);
/** True while Desktop shares its session with this view, signed in or not. */
function isDesktopHostSessionActive() {
	return session.value.status !== "inactive";
}
/** Changes whenever the Desktop account or workspace changes. */
function desktopHostSessionRevision() {
	return revision;
}
/** True while a Desktop account is signed in; only then does it own auth. */
function isDesktopHostSignedIn() {
	return desktopHostUser.value !== null;
}
/**
* Makes the Desktop account the identity for this page when Desktop shares
* its session. Stays inactive, leaving Firebase in charge, when Desktop
* answers `disabled` or the bridge fails.
*/
async function startDesktopHostSession(hostBridge, { reportsSignInFailures = false } = {}) {
	stopDesktopHostSession();
	bridge = hostBridge;
	bridgeReportsSignInFailures = reportsSignInFailures;
	try {
		unsubscribe = hostBridge.onChanged(apply);
		const before = revision;
		const initial = await hostBridge.getState();
		if (bridge === hostBridge && revision === before) apply(initial);
	} catch {
		if (bridge === hostBridge) stopDesktopHostSession();
	}
}
/** True when the session tells the person itself why a sign-in did not finish. */
function desktopHostReportsSignInFailures() {
	return bridgeReportsSignInFailures;
}
function stopDesktopHostSession() {
	unsubscribe?.();
	bridgeReportsSignInFailures = false;
	lastTokenReadFailed = false;
	unsubscribe = void 0;
	bridge = void 0;
	revision++;
	session.value = { status: "inactive" };
}
/**
* Desktop's credential for `workspaceId`, released only when its session is
* scoped to exactly that workspace. This is the API-node credential.
*/
function desktopHostWorkspaceToken(workspaceId) {
	return fetchToken((current) => current.getWorkspaceToken(workspaceId), { tracksRecovery: true });
}
/**
* The partner-node token Desktop minted and renews for `workspaceId`, under
* the same rules as {@link desktopHostWorkspaceToken}. Resolves undefined when
* Desktop has none or its build cannot mint one.
*/
function desktopHostPartnerNodeToken(workspaceId) {
	return fetchToken(async (current) => await current.getPartnerNodeToken?.(workspaceId) ?? null);
}
async function fetchToken(read, { tracksRecovery = false } = {}) {
	const current = bridge;
	if (!current || session.value.status !== "signed_in") return void 0;
	const before = revision;
	const token = await read(current).catch(() => null);
	if (revision !== before) return void 0;
	if (tracksRecovery) {
		if (token && lastTokenReadFailed) recoveredTokenReads.value++;
		lastTokenReadFailed = !token;
	}
	return token ?? void 0;
}
/** Runs Desktop's browser sign-in. Resolves true when it ends signed in. */
async function requestDesktopHostSignIn() {
	const current = bridge;
	if (!current) return false;
	const before = revision;
	const next = await current.requestSignIn().catch(() => void 0);
	if (next && bridge === current && revision === before) apply(next);
	return desktopHostUser.value !== null;
}
/** Signs Desktop out of its account. Resolves true once no Desktop user remains. */
async function requestDesktopHostSignOut() {
	const current = bridge;
	if (!current) return true;
	const before = revision;
	const next = await current.signOut().catch(() => void 0);
	if (next && bridge === current && revision === before) apply(next);
	return desktopHostUser.value === null;
}
var zDesktopHostBillingHandoff = discriminatedUnion("status", [
	object({
		status: literal("issued"),
		entryUrl: url({ protocol: /^https$/ })
	}),
	object({ status: literal("sign_in_again") }),
	object({
		status: literal("refused"),
		code: string().optional(),
		message: string().optional()
	}),
	object({ status: literal("disabled") })
]);
var UNEXPLAINED_REFUSAL = { status: "refused" };
var BILLING_HANDOFF_TIMEOUT_MS = 4e4;
function refusedAfter(ms) {
	let timer;
	return {
		refusal: new Promise((resolve) => {
			timer = setTimeout(() => resolve(UNEXPLAINED_REFUSAL), ms);
		}),
		cancel: () => clearTimeout(timer)
	};
}
function canDesktopHostIssueBillingHandoff() {
	return isDesktopHostSignedIn() && bridge?.issueBillingHandoff !== void 0;
}
/** Asks Desktop to issue a billing handoff with its own credential; only the entry URL comes back. */
async function issueDesktopHostBillingHandoff(workspaceId, receiver, intent, amountCents) {
	const current = bridge;
	if (!current?.issueBillingHandoff || !isDesktopHostSignedIn()) return { status: "disabled" };
	const deadline = refusedAfter(BILLING_HANDOFF_TIMEOUT_MS);
	const answer = await Promise.race([Promise.resolve().then(() => current.issueBillingHandoff?.(workspaceId, receiver, intent, amountCents)).catch(() => UNEXPLAINED_REFUSAL), deadline.refusal]).finally(deadline.cancel);
	const parsed = zDesktopHostBillingHandoff.safeParse(answer);
	return parsed.success ? parsed.data : UNEXPLAINED_REFUSAL;
}
/** True when this Desktop can re-scope its session to another workspace. */
function canDesktopHostSwitchWorkspace() {
	return isDesktopHostSignedIn() && bridge?.switchWorkspace !== void 0;
}
/**
* Asks Desktop to re-scope its session to `workspaceId`, which may run browser
* consent. Resolves true once the session is on that workspace.
*/
async function requestDesktopHostWorkspaceSwitch(workspaceId) {
	const current = bridge;
	if (!current?.switchWorkspace || !isDesktopHostSignedIn()) return false;
	const before = revision;
	const next = await current.switchWorkspace(workspaceId).catch(() => void 0);
	if (next && bridge === current && revision === before) apply(next);
	return desktopHostUser.value?.workspaceId === workspaceId;
}
export { desktopHostSessionRevision as a, desktopHostWorkspaceToken as c, issueDesktopHostBillingHandoff as d, requestDesktopHostSignIn as f, stopDesktopHostSession as g, startDesktopHostSession as h, desktopHostReportsSignInFailures as i, isDesktopHostSessionActive as l, requestDesktopHostWorkspaceSwitch as m, canDesktopHostSwitchWorkspace as n, desktopHostTokenRecoveries as o, requestDesktopHostSignOut as p, desktopHostPartnerNodeToken as r, desktopHostUser as s, canDesktopHostIssueBillingHandoff as t, isDesktopHostSignedIn as u };
