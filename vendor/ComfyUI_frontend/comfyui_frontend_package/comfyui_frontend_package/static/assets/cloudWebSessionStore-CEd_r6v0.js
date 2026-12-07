import "./rolldown-runtime-BRpiWFbD.js";
import { Vr as createEventHook, Xr as until } from "./vendor-reka-ui-CdjMsLQH.js";
import { Bt as shallowRef, P as computed, Pt as onScopeDispose, St as watch, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { n as api, z as readWebSession } from "./api-DTnuz4nY.js";
import "./telemetry-9npY_Iva.js";
import { n as useWorkspaceAuthStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { S as object, T as string, a as _enum, f as discriminatedUnion, u as boolean, v as literal, x as number } from "./vendor-zod-D92eNrQO.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { i as endSsoFlow } from "./authStoreAccess-rKrdW6_E.js";
import { n as safeSessionStorage, t as safeLocalStorage } from "./safeStorage-BBAnGJwN.js";
import "./src-lQcnQeYD.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import "./toastStore-CzWiSO09.js";
import "./storageIO-BoX-YI3j.js";
var zSharedResult = discriminatedUnion("status", [object({
	status: literal("ok"),
	session: object({
		user: object({
			id: string(),
			email: string(),
			name: string().optional(),
			emailVerified: boolean(),
			signInProvider: string().optional(),
			hasPersonalWorkspace: boolean().optional()
		}),
		csrfToken: string(),
		expiresAt: number(),
		absoluteExpiresAt: number()
	})
}), object({
	status: literal("error"),
	code: literal("SESSION_REVOKED"),
	retryable: literal(false)
})]);
object({
	from: _enum([
		"heartbeat",
		"sign_in",
		"sign_out"
	]),
	result: zSharedResult
});
// src/platform/auth/session/interactiveSignInMarker.ts
var STORAGE_KEY = "Comfy.WebSession.InteractiveSignIn";
object({
	uid: string(),
	at: number()
});
function clearInteractiveSignIn() {
	safeSessionStorage.removeItem(STORAGE_KEY);
}
// src/platform/auth/session/ssoReentryStorage.ts
var HINT_KEY = "Comfy.WebSession.SsoHint";
var ATTEMPT_KEY = "Comfy.WebSession.SsoReentryAt";
var ATTEMPT_WINDOW_MS = 3e5;
var zHint = object({ email: string().min(1) });
var zAttemptAt = number();
function parseJson(raw) {
	if (raw === null) return void 0;
	try {
		return JSON.parse(raw);
	} catch {
		return;
	}
}
function forgetSsoHint() {
	safeLocalStorage.removeItem(HINT_KEY);
}
function readSsoHint() {
	const raw = safeLocalStorage.getItem(HINT_KEY);
	const hint = zHint.safeParse(parseJson(raw));
	return hint.success ? hint.data : null;
}
/** Unreadable storage counts as recent, so a tab that cannot remember never loops. */
function hasRecentSsoReentry(now = Date.now()) {
	if (!safeSessionStorage.isPersistent) return true;
	const attempt = safeSessionStorage.read(ATTEMPT_KEY);
	if (!attempt.ok) return true;
	const at = zAttemptAt.safeParse(parseJson(attempt.value));
	return at.success && now >= at.data && now - at.data < ATTEMPT_WINDOW_MS;
}
/** False when the attempt could not be recorded; the caller must not redirect. */
function markSsoReentry(now = Date.now()) {
	return safeSessionStorage.isPersistent && safeSessionStorage.setItem(ATTEMPT_KEY, JSON.stringify(now)) === "ok";
}
[.../* @__PURE__ */ new Set([
	"idle",
	"reading",
	"restoring"
])];
var RECONNECTING_AFTER_MS = 1e4;
var TOKEN_FAILURE_COPY = {
	NO_SESSION: "auth.webSession.token.ended",
	SESSION_EXPIRED: "auth.webSession.token.ended",
	SESSION_REVOKED: "auth.webSession.token.ended",
	IDENTITY_CHANGED: "auth.webSession.token.identityChanged",
	SESSION_UNAVAILABLE: "auth.webSession.token.unavailable",
	CSRF_STALE: "auth.webSession.token.refused",
	WORKSPACE_ACCESS_DENIED: "auth.webSession.token.workspaceDenied",
	SESSION_REQUEST_REFUSED: "auth.webSession.token.refused",
	SSO_REQUIRED: "auth.webSession.token.refused"
};
function webSessionFailureMessage(code) {
	if (code === "SSO_REQUIRED" && useFeatureFlags().flags.ssoEnabled) return t("auth.webSession.token.ssoRequired");
	return t(TOKEN_FAILURE_COPY[code]);
}
function selectedWorkspaceId() {
	const { currentWorkspace, deniedWorkspaceId } = useWorkspaceAuthStore();
	return currentWorkspace?.id ?? deniedWorkspaceId ?? void 0;
}
var SESSION_REQUEST_TIMEOUT_MS = 15e3;
function sessionOptions() {
	return {
		apiBaseUrl: api.apiURL(""),
		fetchImpl: (input, init) => fetch(input, init),
		timeoutMs: SESSION_REQUEST_TIMEOUT_MS
	};
}
/** One read of the session cookie that leaves the page load undecided. */
async function readsSignedInWebSession() {
	return (await readWebSession(sessionOptions())).status === "ok";
}
/** The cloud app's side of the shared web session, started once per page load on the Cloud build. */
var useCloudWebSessionStore = defineStore("cloudWebSession", () => {
	let decided = false;
	let ready = Promise.resolve();
	let creating = Promise.resolve(void 0);
	Promise.resolve();
	let reconnectTimer;
	const signedOutElsewhere = createEventHook();
	const state = shallowRef({ phase: "idle" });
	const signedInUser = computed(() => state.value.phase === "signed_in" ? state.value.session.user : void 0);
	watch(() => signedInUser.value?.id && JSON.stringify([signedInUser.value.id, selectedWorkspaceId()]), (socketScope) => {
		if (socketScope) api.reconnectSocket();
	});
	watch(() => signedInUser.value?.id, (userId) => {
		if (userId) useWorkspaceAuthStore().clearUnifiedContext();
	});
	const reconnecting = shallowRef(false);
	const readsFailing = computed(() => "failures" in state.value && state.value.failures > 0);
	watch(readsFailing, (failing) => {
		clearTimeout(reconnectTimer);
		reconnecting.value = false;
		if (failing) reconnectTimer = setTimeout(() => {
			reconnecting.value = true;
		}, RECONNECTING_AFTER_MS);
	});
	onScopeDispose(() => {
		clearTimeout(reconnectTimer);
	});
	/** Starts the session for this page load; true on the Cloud build. */
	function start() {
		if (decided) return false;
		decided = true;
		return false;
	}
	function sessionEnd() {}
	/** Only after an interactive sign-in; a token refresh never calls this. */
	function signedInInteractively(user) {
		endSsoFlow();
		if (!decided) user.uid;
	}
	async function signOut() {
		clearInteractiveSignIn();
		forgetSsoHint();
		const result = await void 0;
		if (result === void 0 || result.status === "ok") return;
		const error = /* @__PURE__ */ new Error(`Session cookie deletion failed: ${result.code}`);
		reportError(error, {
			surface: "auth",
			errorType: "auth_session_cookie_delete_failed",
			level: "error",
			tags: {
				failure_code: result.code,
				outcome: "degraded"
			}
		});
	}
	async function revokeAllSessions() {
		return {
			status: "error",
			code: "NO_SESSION",
			retryable: false
		};
	}
	async function whenDecided() {
		await until(state).toMatch(({ phase }) => phase === "signed_in" || phase === "signed_out");
		return state.value.phase === "signed_in" ? "signed_in" : "signed_out";
	}
	return {
		start,
		state,
		signedInUser,
		reconnecting,
		isActive: () => false,
		sessionEnd,
		whenReady: () => ready,
		whenSessionCreated: () => creating,
		whenDecided,
		/** The account left this tab without a sign-out here. */
		onSignedOutElsewhere: signedOutElsewhere.on,
		signedInInteractively,
		signOut,
		revokeAllSessions
	};
});
export { markSsoReentry as a, hasRecentSsoReentry as i, useCloudWebSessionStore as n, readSsoHint as o, webSessionFailureMessage as r, readsSignedInWebSession as t };
