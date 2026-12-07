const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./useSessionCookie-DGLoE2Qf.js","./useSessionCookie-FTJIFPft.js","./rolldown-runtime-BRpiWFbD.js","./currentUserAccess-C16fB32U.js","./assert-DvgcKY-c.js","./cloudWebSessionStore-CEd_r6v0.js","./vendor-reka-ui-CdjMsLQH.js","./vendor-vue-core-xxWoVcO6.js","./api-DTnuz4nY.js","./requestTimeout-GIQqyddr.js","./vendor-zod-D92eNrQO.js","./vendor-axios-P5YX29hy.js","./get-BuKyhOX3.js","./toString-C_t_qRR4.js","./vendor-sentry-CWdnZE7U.js","./src-lQcnQeYD.js","./reportError-CUQVjaiG.js","./errorUtil-BGbSgWl-.js","./workflowSchema-B6huQDkk.js","./toastStore-CzWiSO09.js","./i18n-OvyeX6hR.js","./vendor-i18n-n2l7ieho.js","./preload-helper-DoZtAiAe.js","./formatUtil-CVVfOH6u.js","./commands-BXYA0RaQ.js","./main-CA5XIWnE.js","./nodeDefs-CYW1KujQ.js","./settings-C2cS1pKl.js","./devFeatureFlagOverride-BdUcDOk3.js","./safeStorage-BBAnGJwN.js","./vendor-firebase-fr9S0oI4.js","./firebase-CFq09Dz3.js","./remoteConfigStore-ClYoBq9k.js","./useSafeStorage-CuwDwrON.js","./telemetry-9npY_Iva.js","./teamWorkspaceStore-CSah9ulw.js","./useFeatureFlags-C-Rah0yy.js","./desktopHostSession-CnllDGOS.js","./delay-B4tJnmgk.js","./globalThis-DFbHzJPE.js","./authStoreAccess-rKrdW6_E.js","./storageIO-BoX-YI3j.js","./errors-DUzXSAQw.js","./isPlainObject-CdSPyrbw.js","./ssoRequiredDialogKey-DdXjbZmC.js","./dialogStore-Ddforclw.js"])))=>i.map(i=>d[i]);
import { r as __name } from "./rolldown-runtime-BRpiWFbD.js";
import { Sr as useMemoize, ur as useEventListener } from "./vendor-reka-ui-CdjMsLQH.js";
import { c as getAdditionalUserInfo, t as AUTH_ERROR_CODES_MAP_DO_NOT_USE_INTERNALLY, x as FirebaseError } from "./vendor-firebase-fr9S0oI4.js";
import { Lt as ref, P as computed, St as watch, d as defineStore, tt as nextTick } from "./vendor-vue-core-xxWoVcO6.js";
import { G as ssoRequiredOrganizationId, N as webSessionRequests, P as webSessionResourceHeader, W as isSsoRequiredRefusal, a as firebaseIdentity } from "./api-DTnuz4nY.js";
import { s as getComfyApiBaseUrl, t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { c as desktopHostWorkspaceToken, p as requestDesktopHostSignOut, s as desktopHostUser, u as isDesktopHostSignedIn } from "./desktopHostSession-CnllDGOS.js";
import { Tt as zExchangeTokenResponse, wt as zErrorResponse } from "./requestTimeout-GIQqyddr.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { _ as getPreservedQueryParam, a as fetchWithUnifiedRemint, d as provideEnsureSessionCookie, g as clearPreservedQuery, m as PRESERVED_QUERY_NAMESPACES, n as useWorkspaceAuthStore, t as useTeamWorkspaceStore, x as ingestApiUrl } from "./teamWorkspaceStore-CSah9ulw.js";
import { n as useCloudWebSessionStore } from "./cloudWebSessionStore-CEd_r6v0.js";
import { t as DISTRIBUTION } from "./types-qcWAupLx.js";
import { n as safeSessionStorage, t as safeLocalStorage } from "./safeStorage-BBAnGJwN.js";
import { t as invalidateRemoteConfig } from "./refreshRemoteConfig-vMnksu9g.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { r as useDialogService } from "./dialogService-BYfPDCyq.js";
import { t as useErrorHandling } from "./useErrorHandling-ZZUipK13.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { n as useAuthStoreAccess, t as provideAuthStore } from "./authStoreAccess-rKrdW6_E.js";
import "./storageIO-BoX-YI3j.js";
import { t as __vitePreload } from "./preload-helper-DoZtAiAe.js";
// src/stores/apiKeyAuthStore.ts
var STORAGE_KEY = "comfy_api_key";
var SAVE_FAILURE_DETAIL = {
	gone: "auth.apiKey.storedForSessionDetail",
	kept: "auth.apiKey.storedForSessionPreviousKeptDetail",
	unreadable: "auth.apiKey.storedForSessionBlockedDetail"
};
var useApiKeyAuthStore = defineStore("apiKeyAuth", () => {
	const authStore = useAuthStoreAccess();
	let storageFailureReported = false;
	const reportStorageFailure = (error) => {
		if (error instanceof DOMException && error.name === "SecurityError") return;
		if (storageFailureReported) return;
		storageFailureReported = true;
		reportError(error, {
			surface: "auth",
			errorType: "api_key_storage_failed",
			level: "warning"
		});
	};
	const apiKey = ref(safeLocalStorage.getItem(STORAGE_KEY));
	useEventListener(window, "storage", (event) => {
		if (event.key !== null && event.key !== STORAGE_KEY) return;
		if (!safeLocalStorage.isStorageArea(event.storageArea)) return;
		apiKey.value = event.newValue;
	});
	const persistKey = (key) => {
		if (safeLocalStorage.backend !== "localStorage") return false;
		const outcome = safeLocalStorage.write(STORAGE_KEY, key);
		if (outcome.result === "ok") return true;
		reportStorageFailure(outcome.error);
		return false;
	};
	const forgetPersistedKey = () => {
		if (safeLocalStorage.backend !== "localStorage") return "unreadable";
		const before = safeLocalStorage.read(STORAGE_KEY);
		if (!before.ok) {
			reportStorageFailure(before.error);
			return "unreadable";
		}
		if (before.value === null) return "gone";
		const removal = safeLocalStorage.remove(STORAGE_KEY);
		const after = safeLocalStorage.read(STORAGE_KEY);
		if (!after.ok) {
			reportStorageFailure(removal.ok ? after.error : removal.error);
			return "unreadable";
		}
		if (after.value === null) return "gone";
		reportStorageFailure(removal.ok ? /* @__PURE__ */ new Error("API key storage removal failed") : removal.error);
		return "kept";
	};
	const toast = useToast();
	const { wrapWithErrorHandlingAsync, toastErrorHandler } = useErrorHandling();
	const currentUser = ref(null);
	const isAuthenticated = computed(() => !!currentUser.value);
	const initializeUserFromApiKey = async (watchedApiKey) => {
		const createCustomerResponse = await authStore.createCustomer().catch((err) => {
			console.error(err);
		});
		if (apiKey.value !== watchedApiKey) return;
		if (!createCustomerResponse) {
			forgetPersistedKey();
			apiKey.value = null;
			throw new Error(t("auth.login.noAssociatedUser"));
		}
		currentUser.value = createCustomerResponse;
	};
	watch(apiKey, async (watchedApiKey) => {
		currentUser.value = null;
		if (watchedApiKey) {
			await nextTick();
			if (apiKey.value !== watchedApiKey) return;
			initializeUserFromApiKey(watchedApiKey);
		}
	}, { immediate: true });
	const reportError$1 = /* @__PURE__ */ __name((error) => {
		if (error instanceof Error && error.message === "STORAGE_FAILED") toast.error(t("auth.apiKey.storageFailed"), { description: t("auth.apiKey.storageFailedDetail") });
		else toastErrorHandler(error);
	}, "reportError");
	const storeApiKey = wrapWithErrorHandlingAsync(async (newApiKey) => {
		const persisted = persistKey(newApiKey);
		apiKey.value = newApiKey;
		if (!persisted) {
			toast.warning(t("auth.apiKey.storedForSession"), {
				description: t(SAVE_FAILURE_DETAIL[forgetPersistedKey()]),
				duration: 8e3
			});
			return true;
		}
		toast.success(t("auth.apiKey.stored"), {
			description: t("auth.apiKey.storedDetail"),
			duration: 5e3
		});
		return true;
	}, reportError$1);
	const clearStoredApiKey = wrapWithErrorHandlingAsync(async () => {
		const removal = forgetPersistedKey();
		apiKey.value = null;
		if (removal !== "gone") {
			toast.warning(t("auth.apiKey.clearedForSession"), {
				description: t(removal === "kept" ? "auth.apiKey.clearedForSessionDetail" : "auth.apiKey.clearedForSessionBlockedDetail"),
				duration: 8e3
			});
			return true;
		}
		toast.success(t("auth.apiKey.cleared"), {
			description: t("auth.apiKey.clearedDetail"),
			duration: 5e3
		});
		return true;
	}, reportError$1);
	const getApiKey = () => apiKey.value;
	/**
	* Retrieves the appropriate authentication header for API requests if an
	* API key is available, otherwise returns null.
	*/
	const getAuthHeader = () => {
		const comfyOrgApiKey = getApiKey();
		if (comfyOrgApiKey) return { "X-API-KEY": comfyOrgApiKey };
		return null;
	};
	return {
		currentUser,
		isAuthenticated,
		storeApiKey,
		clearStoredApiKey,
		getAuthHeader,
		getApiKey
	};
});
// packages/account-core/src/provisioning.ts
/**
* Email sign-up: create the Firebase user, then provision the Comfy customer.
*
* Provisioning is where a Turnstile token gets validated server-side; if it
* fails (rejection, 5xx, network) the Firebase user is already created and,
* without rollback, the account is orphaned — every retry then fails
* "email already in use", permanently bricking signup. So a provisioning
* failure deletes the just-created user (best-effort with one retried
* delete, so a single transient blip cannot orphan the account; a cleanup
* failure never masks the original error) and rethrows.
*/
async function signUpWithProvisioning(deps) {
	const credential = await deps.createUser();
	try {
		await deps.provisionCustomer(credential);
	} catch (error) {
		try {
			try {
				await credential.user.delete();
			} catch {
				await credential.user.delete();
			}
		} catch (rollbackError) {
			try {
				deps.onRollbackFailure?.(rollbackError);
			} catch {}
		}
		throw error;
	}
	return credential;
}
/**
* Social sign-in: the popup, then find-or-create the Comfy customer — always,
* because a social user's first touch may be this host and skipping the
* customer record produces accounts where billing surfaces fail.
* `provisionCustomer` must tolerate an already-provisioned account. No
* rollback here: the signed-in user may be a long-standing account, and
* deleting it over a provisioning hiccup would destroy it — a provisioning
* failure propagates with the user still signed in.
*/
async function socialSignInWithProvisioning(deps) {
	const credential = await deps.signIn();
	await deps.provisionCustomer(credential);
	return credential;
}
// src/platform/auth/partnerNode/partnerNodeTokenSource.ts
var PARTNER_NODE_RESOURCE = "partner-node";
/**
* Ingest route that revokes partner-node sessions. A sign-in credential
* revokes every session of that login, including ones an earlier page load
* minted; a partner-node token (even expired) revokes only its own session.
*/
var PARTNER_NODE_REVOKE_ROUTE = "/auth/token/revoke";
/** An ingest that predates sign-in revoke refuses the sign-in with this code. */
var SIGN_IN_REVOKE_UNSUPPORTED = "auth_type_not_allowed";
var zPartnerNodeTokenResponse = zExchangeTokenResponse.pick({
	token: true,
	expires_at: true,
	workspace: true
});
function createPartnerNodeTokenSource({ apiUrl, now = () => Date.now() }) {
	const minted = /* @__PURE__ */ new Map();
	const inFlight = /* @__PURE__ */ new Map();
	let generation = 0;
	const keyOf = ({ ownerUid, workspaceId }) => `${ownerUid}:${workspaceId}`;
	async function mint(target) {
		const credential = await target.credential();
		if (!credential) return {
			ok: false,
			reason: "no_identity"
		};
		const body = {
			workspace_id: target.workspaceId,
			resource: PARTNER_NODE_RESOURCE
		};
		let response;
		try {
			response = await fetch(apiUrl("/auth/token"), {
				method: "POST",
				headers: {
					Authorization: `Bearer ${credential}`,
					"Content-Type": "application/json"
				},
				body: JSON.stringify(body)
			});
		} catch {
			return {
				ok: false,
				reason: "network"
			};
		}
		if (!response.ok) return {
			ok: false,
			reason: "http",
			status: response.status
		};
		let json;
		try {
			json = await response.json();
		} catch {
			return {
				ok: false,
				reason: "malformed"
			};
		}
		const parsed = zPartnerNodeTokenResponse.safeParse(json);
		if (!parsed.success) return {
			ok: false,
			reason: "malformed"
		};
		if (parsed.data.workspace.id !== target.workspaceId) return {
			ok: false,
			reason: "workspace_mismatch"
		};
		const expiresAt = Date.parse(parsed.data.expires_at);
		if (!(expiresAt > now())) return {
			ok: false,
			reason: "expired"
		};
		return {
			ok: true,
			token: parsed.data.token,
			expiresAt
		};
	}
	async function requestRevoke(bearer) {
		let response;
		try {
			response = await fetch(apiUrl(PARTNER_NODE_REVOKE_ROUTE), {
				method: "POST",
				headers: { Authorization: `Bearer ${bearer}` }
			});
		} catch {
			return {
				ok: false,
				reason: "network"
			};
		}
		if (response.ok) return { ok: true };
		const body = await response.json().catch(() => void 0);
		const code = zErrorResponse.safeParse(body).data?.code;
		return {
			ok: false,
			reason: "http",
			status: response.status,
			code
		};
	}
	function reportRevokeFailure(outcome) {
		reportError(/* @__PURE__ */ new Error("Partner-node session revoke failed"), {
			surface: "auth",
			errorType: "failure_revoking_partner_node_sessions",
			level: "warning",
			tags: outcome.reason === "http" ? {
				reason: outcome.reason,
				status: outcome.status
			} : { reason: outcome.reason }
		});
	}
	async function revokeWith(token) {
		const outcome = await requestRevoke(token);
		if (!outcome.ok) reportRevokeFailure(outcome);
	}
	/** Forgets every minted token, returning one held token per account. */
	function forgetAll() {
		generation += 1;
		inFlight.clear();
		const tokenPerOwner = /* @__PURE__ */ new Map();
		for (const { ownerUid, token } of minted.values()) tokenPerOwner.set(ownerUid, token);
		minted.clear();
		return [...tokenPerOwner.values()];
	}
	function reusableToken(key) {
		const entry = minted.get(key);
		if (!entry) return void 0;
		return entry.expiresAt - now() > 36e5 ? entry.token : void 0;
	}
	/**
	* A partner-node token for the target, reused while it has comfortable life
	* left, minted once for concurrent callers. Undefined when minting failed,
	* so the caller keeps the workspace token.
	*/
	function tokenFor(target) {
		const key = keyOf(target);
		const reusable = reusableToken(key);
		if (reusable) return Promise.resolve(reusable);
		const pending = inFlight.get(key);
		if (pending) return pending;
		const mintGeneration = generation;
		const request = mint(target).then((outcome) => {
			if (!outcome.ok) {
				reportError(/* @__PURE__ */ new Error("Partner-node token mint failed"), {
					surface: "auth",
					errorType: "failure_minting_partner_node_token",
					level: "warning",
					tags: {
						reason: outcome.reason,
						status: outcome.status
					}
				});
				return;
			}
			if (mintGeneration !== generation) {
				revokeWith(outcome.token);
				return;
			}
			minted.set(key, {
				ownerUid: target.ownerUid,
				token: outcome.token,
				expiresAt: outcome.expiresAt
			});
			return outcome.token;
		});
		inFlight.set(key, request);
		request.finally(() => {
			if (inFlight.get(key) === request) inFlight.delete(key);
		});
		return request;
	}
	/**
	* Forgets every minted token and revokes with the ones this page load still
	* holds. Used when the sign-in credential is already gone.
	*/
	async function revokeAll() {
		await Promise.all(forgetAll().map(revokeWith));
	}
	/**
	* Forgets every minted token and revokes every partner-node session of the
	* login `credential` signed in, whichever page load minted them. Falls back
	* to the held tokens when there is no credential or the ingest does not
	* take a sign-in on this route yet.
	*/
	async function revokeLogin(credential) {
		const held = forgetAll();
		if (credential) {
			const outcome = await requestRevoke(credential);
			if (outcome.ok) return;
			if (!(outcome.reason === "http" && outcome.code === SIGN_IN_REVOKE_UNSUPPORTED)) {
				reportRevokeFailure(outcome);
				return;
			}
		}
		await Promise.all(held.map(revokeWith));
	}
	return {
		tokenFor,
		revokeAll,
		revokeLogin
	};
}
// src/platform/auth/partnerNode/partnerNodeTokens.ts
var partnerNodeTokens = createPartnerNodeTokenSource({ apiUrl: ingestApiUrl });
// src/platform/onboarding/onboardingReplay.ts
var REPLAY_KEY = "Comfy.OnboardingReplay";
function reportStorageError(error, operation) {
	reportError(error, {
		surface: "platform",
		errorType: `error_${operation}_onboarding_replay_request`
	});
}
function isReplayRequest(value) {
	if (typeof value !== "object" || value === null) return false;
	return "survey" in value && typeof value.survey === "boolean" && "firstRun" in value && typeof value.firstRun === "boolean" && "ownerId" in value && typeof value.ownerId === "string";
}
function writeReplayRequest(request) {
	const outcome = safeSessionStorage.write(REPLAY_KEY, JSON.stringify(request));
	if (outcome.result === "ok") return true;
	reportStorageError(outcome.error, "writing");
	return false;
}
function readReplayRequest(ownerId) {
	if (ownerId === void 0) return;
	try {
		const stored = safeSessionStorage.getItem(REPLAY_KEY);
		if (stored === null) return;
		const request = JSON.parse(stored);
		if (!isReplayRequest(request) || request.ownerId !== ownerId) {
			safeSessionStorage.removeItem(REPLAY_KEY);
			return;
		}
		return request;
	} catch (error) {
		reportStorageError(error, "reading");
	}
}
function consumeReplayRequest(gate, ownerId) {
	const request = readReplayRequest(ownerId);
	if (!request) return;
	const next = {
		...request,
		[gate]: false
	};
	const outcome = safeSessionStorage.write(REPLAY_KEY, JSON.stringify(next));
	if (outcome.result === "ok") return;
	reportStorageError(outcome.error, "clearing");
}
function isSurveyReplayRequested(ownerId) {
	return readReplayRequest(ownerId)?.survey === true;
}
function consumeSurveyReplayRequest(ownerId) {
	consumeReplayRequest("survey", ownerId);
}
function restoreSurveyReplayRequest(ownerId) {
	const current = readReplayRequest(ownerId);
	if (!current) return;
	writeReplayRequest({
		ownerId: current.ownerId,
		survey: true,
		firstRun: current.firstRun
	});
}
function isFirstRunReplayRequested(ownerId) {
	return readReplayRequest(ownerId)?.firstRun === true;
}
function consumeFirstRunReplayRequest(ownerId) {
	consumeReplayRequest("firstRun", ownerId);
}
function requestOnboardingReplay(ownerId) {
	return true;
}
function clearOnboardingReplay(ownerId) {
	const removal = safeSessionStorage.remove(REPLAY_KEY);
	if (removal.ok) return;
	reportStorageError(removal.error, "clearing");
	if (ownerId) writeReplayRequest({
		ownerId,
		survey: false,
		firstRun: false
	});
}
// src/stores/authStore.ts
/** `AuthStoreError.code` for a `/customers/*` call skipped because the account has no personal workspace. */
var NO_PERSONAL_WORKSPACE = "no_personal_workspace";
var AuthStoreError = class extends Error {
	status;
	code;
	constructor(message, status, code) {
		super(message);
		this.name = "AuthStoreError";
		this.status = status;
		this.code = code;
	}
};
/** The account belongs to an SSO organization, so it must sign in with SSO. */
var SsoRequiredAuthError = class extends AuthStoreError {
	organizationId;
	constructor(organizationId) {
		super(t("auth.sso.required.body"), 403, "sso_required");
		this.name = "SsoRequiredAuthError";
		this.organizationId = organizationId;
	}
};
var SSO_SIGN_IN_PROVIDERS = /* @__PURE__ */ new Set(["saml.workos", "oidc.workos"]);
async function webSessionRunToken(requests) {
	const scope = await requests.scope();
	if (!scope) return void 0;
	const result = await requests.workspaceToken(scope);
	if (result.status === "ok") return result.credential.token;
	if (result.httpStatus !== 401) reportError(/* @__PURE__ */ new Error(`Run token mint failed: ${result.code}`), {
		surface: "auth",
		errorType: "web_session_run_token_failure",
		level: "warning",
		tags: {
			failure_code: result.code,
			http_status: result.httpStatus ?? 0
		}
	});
}
var useAuthStore = defineStore("auth", () => {
	const { flags } = useFeatureFlags();
	const cloudWebSessionStore = useCloudWebSessionStore();
	const loading = ref(false);
	const currentUser = ref(null);
	const isInitialized = ref(false);
	const mintUnifiedToken = useMemoize((uid) => useWorkspaceAuthStore().mintAtLogin().then((success) => {
		if (!success) mintUnifiedToken.delete(uid);
		return success;
	}));
	const tokenRefreshTrigger = ref(0);
	const buildApiUrl = (path) => `${getComfyApiBaseUrl()}${path}`;
	const sessionUser = computed(() => cloudWebSessionStore.signedInUser);
	const isAuthenticated = computed(() => isDesktopHostSignedIn() || !!currentUser.value || !!sessionUser.value);
	const userEmail = computed(() => isDesktopHostSignedIn() ? desktopHostUser.value?.email : sessionUser.value?.email ?? currentUser.value?.email);
	const userId = computed(() => isDesktopHostSignedIn() ? desktopHostUser.value?.id : sessionUser.value?.id ?? currentUser.value?.uid);
	/** False only when SSO is on and the session says there is no personal workspace. */
	const hasPersonalWorkspace = computed(() => !(flags.ssoEnabled && sessionUser.value?.hasPersonalWorkspace === false));
	const assertHasPersonalWorkspace = () => {
		if (!hasPersonalWorkspace.value) throw new AuthStoreError(t("toastMessages.noPersonalWorkspace"), void 0, NO_PERSONAL_WORKSPACE);
	};
	/** With SSO on, the session's user when no Firebase user signed this tab in. */
	const sessionOnlyUser = computed(() => flags.ssoEnabled && currentUser.value === null ? sessionUser.value : void 0);
	/** With SSO on, whether the server says the session signed in through SSO. */
	const signedInWithSso = computed(() => flags.ssoEnabled && SSO_SIGN_IN_PROVIDERS.has(sessionUser.value?.signInProvider ?? ""));
	const sessionOnlyRequests = () => sessionOnlyUser.value ? webSessionRequests() : void 0;
	function getShareAuthMetadata() {
		const shareId = getPreservedQueryParam(PRESERVED_QUERY_NAMESPACES.SHARE_AUTH, "share");
		if (shareId) clearPreservedQuery(PRESERVED_QUERY_NAMESPACES.SHARE_AUTH);
		return shareId ? { share_id: shareId } : {};
	}
	/**
	* Drops the previous account's state when the signed-in identity changes
	* or signs out, whichever source (Firebase or the Desktop host) changed it.
	*/
	const resetAccountState = (previousUserId, nextUserId) => {
		const identityChanged = previousUserId !== null && previousUserId !== nextUserId;
		if (nextUserId === null || identityChanged) {
			useWorkspaceAuthStore().clearWorkspaceContext();
			mintUnifiedToken.clear();
			partnerNodeTokens.revokeAll();
		}
		if (identityChanged) {
			clearOnboardingReplay(previousUserId);
			useTeamWorkspaceStore().resetForIdentityChange();
			invalidateRemoteConfig();
		}
	};
	firebaseIdentity.onUserChanged((user) => {
		resetAccountState(currentUser.value?.uid ?? null, user?.uid ?? null);
		currentUser.value = user;
		isInitialized.value = true;
	});
	watch(currentUser, (user, previousUser) => {}, { flush: "sync" });
	watch(() => desktopHostUser.value?.id ?? null, (nextUserId, previousUserId) => resetAccountState(previousUserId, nextUserId));
	watch(() => desktopHostUser.value?.id ?? null, (userId, previousUserId) => {
		if (userId === null || false) return;
		const teamWorkspaceStore = useTeamWorkspaceStore();
		if (previousUserId == null && teamWorkspaceStore.initState !== "uninitialized") {
			useWorkspaceAuthStore().clearWorkspaceContext();
			teamWorkspaceStore.resetForIdentityChange();
		}
		teamWorkspaceStore.initialize().catch(() => void 0);
	}, { immediate: true });
	/** Bumps the token-refresh trigger after the unified refresh lifecycle mints a fresh Cloud JWT. */
	const notifyTokenRefreshed = () => {
		tokenRefreshTrigger.value++;
	};
	/**
	* While Desktop shares its session, every credential comes from Desktop;
	* otherwise the existing Firebase / web-session / API-key paths answer.
	*/
	const preferDesktopHost = (fromHost, otherwise) => () => isDesktopHostSignedIn() ? fromHost() : otherwise();
	const desktopHostTabHeader = async () => headerFromToken(await desktopHostTabToken());
	const getFirebaseIdToken = async () => {
		const user = currentUser.value;
		if (!user) return;
		try {
			const token = await user.getIdToken();
			return currentUser.value?.uid === user.uid ? token : void 0;
		} catch (error) {
			if (currentUser.value?.uid !== user.uid) return;
			if (error instanceof FirebaseError && error.code === AUTH_ERROR_CODES_MAP_DO_NOT_USE_INTERNALLY.NETWORK_REQUEST_FAILED) {
				console.warn("Could not authenticate with Firebase. Features requiring authentication might not work.");
				return;
			}
			useDialogService().showErrorDialog(error, {
				title: t("errorDialog.defaultTitle"),
				reportType: "authenticationError"
			});
			console.error(error);
		}
	};
	const getFreshFirebaseIdToken = async () => {
		const user = currentUser.value;
		const minted = await user?.getIdToken(true).catch((error) => {
			reportError(error, {
				surface: "auth",
				errorType: "auth_id_token_refresh_failed"
			});
		});
		if (currentUser.value?.uid !== user?.uid) return;
		return minted ?? getFirebaseIdToken();
	};
	const getAccountAuthHeader = async () => {
		const sessionOnly = sessionOnlyRequests();
		if (sessionOnly) return headerFromToken(await webSessionRunToken(sessionOnly));
		if (webSessionRequests()) return getUserAuthHeader();
		const token = await getIdToken();
		if (token) return { Authorization: `Bearer ${token}` };
		return useApiKeyAuthStore().getAuthHeader();
	};
	/**
	* Returns Firebase auth header for user-scoped endpoints (e.g., /customers/*).
	* Use this for endpoints that need user identity, not workspace context.
	*/
	const headerFromToken = (token) => token ? { Authorization: `Bearer ${token}` } : null;
	const getFirebaseAuthHeader = async () => headerFromToken(await getIdToken());
	/**
	* Returns the user-identity auth header for user-scoped endpoints
	* (e.g., /customers/*): the Firebase token for signed-in sessions, the
	* stored API key for API-key sessions. Never a workspace-scoped token.
	*/
	const getUserAuthHeader = async () => currentUser.value === null && !isDesktopHostSignedIn() ? useApiKeyAuthStore().getAuthHeader() : await getFirebaseAuthHeader();
	const getCustomerAuthHeader = async () => await webSessionResourceHeader() ?? await getUserAuthHeader();
	const currentUserIdentity = () => isDesktopHostSignedIn() ? desktopHostUser.value?.id ?? null : sessionUser.value?.id ?? currentUser.value?.uid ?? useApiKeyAuthStore().getApiKey();
	const assertIdentityUnchanged = (requestOwner) => {
		if (currentUserIdentity() !== requestOwner) throw new AuthStoreError(t("toastMessages.userNotAuthenticated"));
	};
	/**
	* Desktop's credential, always requested for an explicit workspace: the
	* tab's active workspace, else the one Desktop's session reports. Desktop
	* releases nothing on a mismatch, and with neither there is no credential.
	*/
	const desktopHostTabWorkspaceId = () => useTeamWorkspaceStore().activeWorkspaceId ?? desktopHostUser.value?.workspaceId;
	const desktopHostTabToken = async () => {
		const workspaceId = desktopHostTabWorkspaceId();
		if (!workspaceId) return void 0;
		const token = await desktopHostWorkspaceToken(workspaceId);
		return desktopHostTabWorkspaceId() === workspaceId ? token : void 0;
	};
	const getAccountWorkspaceAuthContext = async (requireWorkspace) => {
		const sessionOnly = sessionOnlyRequests();
		if (sessionOnly) return { headers: headerFromToken(await webSessionRunToken(sessionOnly)) };
		if (currentUser.value === null) {
			const apiKeyHeader = useApiKeyAuthStore().getAuthHeader();
			if (apiKeyHeader) return { headers: apiKeyHeader };
		}
		if (requireWorkspace && !await resolveLocalWorkspace()) return { headers: null };
		const workspaceId = useTeamWorkspaceStore().activeWorkspaceId;
		if (!workspaceId) return { headers: requireWorkspace ? null : await getFirebaseAuthHeader() };
		return {
			headers: await useWorkspaceAuthStore().ensureWorkspaceAuthHeader(workspaceId),
			workspaceId
		};
	};
	/** The raw auth token for WebSocket connections and backend node auth: the unified Cloud JWT on Cloud, else the Firebase token. */
	const getAccountAuthToken = async ({ forceRefresh = false } = {}) => {
		const sessionOnly = sessionOnlyRequests();
		if (sessionOnly) return webSessionRunToken(sessionOnly);
		return forceRefresh ? await getFreshIdToken() : await getIdToken();
	};
	/**
	* A local Firebase session resolves its workspace before its first run.
	* False when that resolution failed.
	*/
	const resolveLocalWorkspace = async () => {
		const teamWorkspaceStore = useTeamWorkspaceStore();
		if (!(currentUser.value !== null && !teamWorkspaceStore.activeWorkspaceId && teamWorkspaceStore.initState !== "ready")) return true;
		try {
			await teamWorkspaceStore.initialize();
			return true;
		} catch {
			return false;
		}
	};
	/** The run token for the tab's active workspace off Cloud. */
	const activeWorkspaceRunToken = async () => {
		const activeWorkspaceId = useTeamWorkspaceStore().activeWorkspaceId;
		if (currentUser.value && !activeWorkspaceId) return void 0;
		if (!activeWorkspaceId) return await getIdToken() ?? void 0;
		return await useWorkspaceAuthStore().ensureWorkspaceToken(activeWorkspaceId) ?? void 0;
	};
	const getAccountWorkspaceAuthToken = async () => {
		const requests = webSessionRequests();
		if (requests) return webSessionRunToken(requests);
		if (currentUser.value === null && useApiKeyAuthStore().isAuthenticated) return;
		if (!await resolveLocalWorkspace()) return void 0;
		return activeWorkspaceRunToken();
	};
	const getIdToken = preferDesktopHost(() => desktopHostTabToken(), getFirebaseIdToken);
	/** An ID token minted now; the cached one when minting fails. */
	const getFreshIdToken = preferDesktopHost(() => desktopHostTabToken(), getFreshFirebaseIdToken);
	/** Account auth header for API requests; null when no credential is available. */
	const getAuthHeader = preferDesktopHost(desktopHostTabHeader, getAccountAuthHeader);
	const getWorkspaceAuthContext = async ({ requireWorkspace = false } = {}) => {
		if (isDesktopHostSignedIn()) {
			const workspaceId = desktopHostTabWorkspaceId();
			return {
				headers: await desktopHostTabHeader(),
				workspaceId
			};
		}
		return getAccountWorkspaceAuthContext(requireWorkspace);
	};
	const getWorkspaceAuthHeader = async () => (await getWorkspaceAuthContext()).headers;
	const getAuthToken = (request) => isDesktopHostSignedIn() ? desktopHostTabToken() : getAccountAuthToken(request);
	const getWorkspaceAuthToken = preferDesktopHost(() => desktopHostTabToken(), getAccountWorkspaceAuthToken);
	const getAuthHeaderOrThrow = async () => {
		const authHeader = await getAuthHeader();
		if (!authHeader) throw new AuthStoreError(t("toastMessages.userNotAuthenticated"));
		return authHeader;
	};
	const getFirebaseAuthHeaderOrThrow = async () => {
		const authHeader = await getFirebaseAuthHeader();
		if (!authHeader) throw new AuthStoreError(t("toastMessages.userNotAuthenticated"));
		return authHeader;
	};
	const getWorkspaceAuthHeaderOrThrow = async () => {
		const authHeader = await getWorkspaceAuthHeader();
		if (!authHeader) throw new AuthStoreError(t("toastMessages.userNotAuthenticated"));
		return authHeader;
	};
	const getWorkspaceAuthTokenOrThrow = async () => {
		const token = await getWorkspaceAuthToken();
		if (!token) throw new AuthStoreError(t("toastMessages.userNotAuthenticated"));
		return token;
	};
	const createCustomer = async (payload, completedCredential) => {
		const completedUser = completedCredential?.user;
		if (!completedUser) assertHasPersonalWorkspace();
		const sessionIdentity = completedUser?.uid ?? currentUserIdentity();
		const authHeader = completedUser ? headerFromToken(await completedUser.getIdToken()) : await getCustomerAuthHeader();
		if (!authHeader) throw new AuthStoreError(t("toastMessages.userNotAuthenticated"));
		const body = {
			...payload,
			signup_source: DISTRIBUTION
		};
		const createCustomerRes = await fetchWithUnifiedRemint(buildApiUrl("/customers"), {
			method: "POST",
			headers: {
				...authHeader,
				"Content-Type": "application/json"
			},
			body: JSON.stringify(body)
		}, false);
		if (!createCustomerRes.ok) {
			if (!completedUser) assertIdentityUnchanged(sessionIdentity);
			const refusal = await createCustomerRes.clone().json().catch(() => void 0);
			if (isSsoRequiredRefusal(createCustomerRes.status, refusal)) throw new SsoRequiredAuthError(ssoRequiredOrganizationId(refusal));
			throw new AuthStoreError(t("toastMessages.failedToCreateCustomer", { error: createCustomerRes.statusText }), createCustomerRes.status);
		}
		const createCustomerResJson = await createCustomerRes.json();
		if (!createCustomerResJson.id) throw new AuthStoreError(t("toastMessages.failedToCreateCustomer", { error: "No customer ID returned" }));
		if (!completedUser) assertIdentityUnchanged(sessionIdentity);
		return createCustomerResJson;
	};
	const executeAuthAction = async (action, options = {}) => {
		loading.value = true;
		try {
			const result = await action();
			if (options.createCustomer) await provisionCustomerForSignedInUser(options.customerPayload);
			return result;
		} finally {
			loading.value = false;
		}
	};
	const login = async (email, password) => {
		const result = await executeAuthAction(() => firebaseIdentity.signInWithEmail(email, password), { createCustomer: true });
		useCloudWebSessionStore().signedInInteractively(result.user);
		useTelemetry()?.trackAuth({
			method: "email",
			is_new_user: false,
			user_id: result.user.uid,
			email: result.user.email ?? void 0,
			...getShareAuthMetadata()
		});
		return result;
	};
	const register = async (email, password, turnstileToken) => {
		const result = await executeAuthAction(() => signUpWithProvisioning({
			createUser: () => firebaseIdentity.createUserWithEmail(email, password),
			provisionCustomer: (credential) => createCustomer(turnstileToken ? { turnstile_token: turnstileToken } : void 0, credential),
			onRollbackFailure: (error) => {
				reportError(error, {
					surface: "auth",
					errorType: "auth_signup_rollback_failed"
				});
				console.warn("Failed to roll back orphaned Firebase user after customer creation failed", error);
			}
		}));
		useCloudWebSessionStore().signedInInteractively(result.user);
		useTelemetry()?.trackAuth({
			method: "email",
			is_new_user: true,
			user_id: result.user.uid,
			email: result.user.email ?? void 0,
			...getShareAuthMetadata()
		});
		return result;
	};
	const provisionCustomerForSignedInUser = async (payload, completedCredential) => {
		if (!(completedCredential ? await completedCredential.user.getIdToken() : await getIdToken())) throw new AuthStoreError(t("toastMessages.userNotAuthenticated"));
		await createCustomer(payload, completedCredential);
	};
	const loginWithGoogle = async (options) => {
		const result = await executeAuthAction(() => socialSignInWithProvisioning({
			signIn: () => options?.resumed ?? firebaseIdentity.signInWithGoogle(options?.popup),
			provisionCustomer: (credential) => provisionCustomerForSignedInUser(void 0, credential)
		}));
		const additionalUserInfo = getAdditionalUserInfo(result);
		useCloudWebSessionStore().signedInInteractively(result.user);
		useTelemetry()?.trackAuth({
			method: "google",
			is_new_user: options?.isNewUser || additionalUserInfo?.isNewUser || false,
			user_id: result.user.uid,
			email: result.user.email ?? void 0,
			...getShareAuthMetadata()
		});
		return result;
	};
	const loginWithGithub = async (options) => {
		const result = await executeAuthAction(() => socialSignInWithProvisioning({
			signIn: () => options?.resumed ?? firebaseIdentity.signInWithGitHub(options?.popup),
			provisionCustomer: (credential) => provisionCustomerForSignedInUser(void 0, credential)
		}));
		const additionalUserInfo = getAdditionalUserInfo(result);
		useCloudWebSessionStore().signedInInteractively(result.user);
		useTelemetry()?.trackAuth({
			method: "github",
			is_new_user: options?.isNewUser || additionalUserInfo?.isNewUser || false,
			user_id: result.user.uid,
			email: result.user.email ?? void 0,
			...getShareAuthMetadata()
		});
		return result;
	};
	const revokePartnerNodeLogin = async () => {
		if (!flags.partnerNodeTokenEnabled) return;
		const credential = isDesktopHostSignedIn() ? await desktopHostTabToken() : await revokingFirebaseIdToken();
		partnerNodeTokens.revokeLogin(credential);
	};
	const revokingFirebaseIdToken = async () => {
		const user = currentUser.value;
		const token = await user?.getIdToken().catch(() => void 0);
		return currentUser.value?.uid === user?.uid ? token : void 0;
	};
	async function logout() {
		try {
			await executeAuthAction(async () => {
				await revokePartnerNodeLogin();
				const signsOutDesktopHost = isDesktopHostSignedIn();
				if (signsOutDesktopHost && !await requestDesktopHostSignOut()) throw new AuthStoreError(t("auth.desktopHost.signOutFailed"));
				const storedApiKeyWouldTakeOver = signsOutDesktopHost;
				const apiKeyStore = useApiKeyAuthStore();
				if (storedApiKeyWouldTakeOver && apiKeyStore.getApiKey() !== null) await apiKeyStore.clearStoredApiKey();
				await useCloudWebSessionStore().signOut();
				if (currentUser.value) await firebaseIdentity.signOut();
			});
		} catch (error) {
			throw error;
		}
	}
	const sendPasswordReset = async (email) => executeAuthAction(() => firebaseIdentity.sendPasswordReset(email));
	/** Update password for current user */
	const _updatePassword = async (newPassword) => {
		if (!currentUser.value) throw new AuthStoreError(t("toastMessages.userNotAuthenticated"));
		await firebaseIdentity.updatePassword(newPassword);
	};
	return {
		loading,
		currentUser,
		isInitialized,
		tokenRefreshTrigger,
		isAuthenticated,
		sessionUser,
		hasPersonalWorkspace,
		sessionOnlyUser,
		signedInWithSso,
		userEmail,
		userId,
		login,
		register,
		logout,
		createCustomer,
		getIdToken,
		getFreshIdToken,
		loginWithGoogle,
		loginWithGithub,
		sendPasswordReset,
		updatePassword: _updatePassword,
		getAuthHeader,
		getAuthHeaderOrThrow,
		getFirebaseAuthHeader,
		getFirebaseAuthHeaderOrThrow,
		getUserAuthHeader,
		currentUserIdentity,
		getWorkspaceAuthContext,
		getWorkspaceAuthHeader,
		getWorkspaceAuthHeaderOrThrow,
		getAuthToken,
		getWorkspaceAuthToken,
		getWorkspaceAuthTokenOrThrow,
		notifyTokenRefreshed
	};
});
provideAuthStore(useAuthStore);
provideEnsureSessionCookie(async () => {
	const { useSessionCookie } = await __vitePreload(async () => {
		const { useSessionCookie } = await import("./useSessionCookie-DGLoE2Qf.js");
		return { useSessionCookie };
	}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45]), import.meta.url);
	await useSessionCookie().ensureSessionCookie();
});
export { clearOnboardingReplay as a, isFirstRunReplayRequested as c, restoreSurveyReplayRequest as d, partnerNodeTokens as f, useAuthStore as i, isSurveyReplayRequested as l, NO_PERSONAL_WORKSPACE as n, consumeFirstRunReplayRequest as o, useApiKeyAuthStore as p, SsoRequiredAuthError as r, consumeSurveyReplayRequest as s, AuthStoreError as t, requestOnboardingReplay as u };
