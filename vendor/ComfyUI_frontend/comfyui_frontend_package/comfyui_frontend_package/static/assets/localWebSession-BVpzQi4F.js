import "./rolldown-runtime-BRpiWFbD.js";
import { c as getComfyCloudBaseUrl, t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { h as startDesktopHostSession } from "./desktopHostSession-CnllDGOS.js";
import { S as object, T as string, v as literal, w as record, x as number } from "./vendor-zod-D92eNrQO.js";
import { Jt as zOAuthTokenError, Yt as zOAuthTokenResponse, t as timedSignal } from "./requestTimeout-GIQqyddr.js";
import { t as omit } from "./omit-LTwel6GD.js";
import { n as safeSessionStorage, t as safeLocalStorage } from "./safeStorage-BBAnGJwN.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
// packages/account-core/src/oauthPkce.ts
var LOCAL_WEB_CLIENT_ID = "comfy-local-web";
var AUTHORIZE_PATH = "/oauth/authorize";
var TOKEN_PATH = "/oauth/token";
var REVOKE_PATH = "/oauth/revoke";
/** The `comfy-cloud` resource is seeded issuer-relative at `/api`. */
var CLOUD_RESOURCE_PATH = "/api";
var DEFAULT_TOKEN_TIMEOUT_MS = 15e3;
/** 32 bytes encode to the 43-character minimum verifier length. */
var RANDOM_BYTES = 32;
var LOOPBACK_HOSTS = /* @__PURE__ */ new Set([
	"localhost",
	"127.0.0.1",
	"[::1]"
]);
function base64Url(bytes) {
	const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");
	return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function randomToken() {
	return base64Url(crypto.getRandomValues(new Uint8Array(RANDOM_BYTES)));
}
async function codeChallengeS256(verifier) {
	const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
	return base64Url(new Uint8Array(digest));
}
/** A fresh verifier, its S256 challenge, and an unguessable `state`. */
async function createPkceRequest() {
	const verifier = randomToken();
	return {
		verifier,
		challenge: await codeChallengeS256(verifier),
		state: randomToken()
	};
}
/** The redirect URI registered for a page served at `origin`. */
function localRedirectUri(origin) {
	return new URL("/", origin).href;
}
/** Where the browser navigates to sign in; never fetched. */
function authorizeUrl(options) {
	const url = new URL(AUTHORIZE_PATH, options.issuer);
	url.search = new URLSearchParams({
		response_type: "code",
		client_id: options.clientId,
		redirect_uri: options.redirectUri,
		code_challenge: options.challenge,
		code_challenge_method: "S256",
		state: options.state,
		resource: new URL(CLOUD_RESOURCE_PATH, options.issuer).href
	}).toString();
	return url.href;
}
/**
* Reads the authorize redirect (RFC 6749 §4.1.2) off the page URL. A response
* whose `state` is not the one this browser sent is never used.
*/
function readAuthorizationResponse(params, expectedState) {
	const code = params.get("code");
	const error = params.get("error");
	if (code === null && error === null) return { kind: "none" };
	const state = params.get("state");
	if (expectedState === void 0 || state !== expectedState) return { kind: "state-mismatch" };
	if (error !== null) return {
		kind: "denied",
		error
	};
	return code ? {
		kind: "code",
		code
	} : {
		kind: "denied",
		error: "invalid_request"
	};
}
function toTokens(body, now) {
	return {
		accessToken: body.access_token,
		refreshToken: body.refresh_token,
		expiresAt: now + body.expires_in * 1e3,
		scope: body.scope
	};
}
async function readJson(response) {
	try {
		return await response.json();
	} catch {
		return;
	}
}
function classify(status, body, now) {
	if (status === 200) {
		const parsed = zOAuthTokenResponse.safeParse(body);
		return parsed.success ? {
			ok: true,
			tokens: toTokens(parsed.data, now)
		} : {
			ok: false,
			reason: "unavailable"
		};
	}
	const error = zOAuthTokenError.safeParse(body);
	if (status < 400 || status >= 500 || !error.success) return {
		ok: false,
		reason: "unavailable"
	};
	return {
		ok: false,
		reason: error.data.error === "invalid_grant" ? "invalid_grant" : "rejected",
		error: error.data.error
	};
}
function oauthEndpoint(path, issuer) {
	const url = new URL(path, issuer);
	if (url.protocol === "https:") return url;
	if (url.protocol === "http:" && LOOPBACK_HOSTS.has(url.hostname)) return url;
}
async function postTokenGrant(form, options) {
	const { signal, release } = timedSignal(options.signal, options.timeoutMs ?? DEFAULT_TOKEN_TIMEOUT_MS);
	try {
		const endpoint = oauthEndpoint(TOKEN_PATH, options.issuer);
		if (!endpoint) return {
			ok: false,
			reason: "unavailable"
		};
		const response = await options.fetchImpl(endpoint.href, {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body: new URLSearchParams({
				...form,
				client_id: options.clientId
			}),
			signal
		});
		return classify(response.status, await readJson(response), options.now());
	} catch {
		return {
			ok: false,
			reason: "unavailable"
		};
	} finally {
		release();
	}
}
/** Trades the authorize redirect's code for tokens. Never throws. */
function exchangeAuthorizationCode(grant, options) {
	return postTokenGrant({
		grant_type: "authorization_code",
		code: grant.code,
		code_verifier: grant.verifier,
		redirect_uri: grant.redirectUri
	}, options);
}
/**
* Trades a refresh token for a new pair. The server rotates on every success
* and revokes the family when an old one is replayed, so the caller must keep
* only the returned refresh token. Never throws.
*/
function refreshAccessToken(refreshToken, options) {
	return postTokenGrant({
		grant_type: "refresh_token",
		refresh_token: refreshToken
	}, options);
}
/**
* Asks the server to end the sign-in a refresh token belongs to (RFC 7009).
* Sent with keepalive so it survives the page closing. Never throws.
*/
async function revokeRefreshToken(refreshToken, options) {
	const { signal, release } = timedSignal(options.signal, options.timeoutMs ?? DEFAULT_TOKEN_TIMEOUT_MS);
	try {
		const endpoint = oauthEndpoint(REVOKE_PATH, options.issuer);
		if (!endpoint) return false;
		return (await options.fetchImpl(endpoint.href, {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body: new URLSearchParams({
				token: refreshToken,
				token_type_hint: "refresh_token",
				client_id: options.clientId
			}),
			signal,
			keepalive: true,
			redirect: "error"
		})).ok;
	} catch {
		return false;
	} finally {
		release();
	}
}
// src/platform/auth/localWeb/accessTokenIdentity.ts
var zClaims = object({
	sub: string().min(1),
	email: string().optional(),
	name: string().optional(),
	workspace_id: string().optional()
});
function decodeSegment(segment) {
	const base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
	const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
	return JSON.parse(new TextDecoder().decode(bytes));
}
/**
* The account and workspace the Cloud access token was issued for, read from
* its claims as Desktop does. Nothing here grants access: Cloud verifies the
* signature on every request.
*/
function readAccessTokenIdentity(accessToken) {
	const payload = accessToken.split(".").at(1);
	if (payload === void 0) return void 0;
	let decoded;
	try {
		decoded = decodeSegment(payload);
	} catch {
		return;
	}
	const claims = zClaims.safeParse(decoded);
	if (!claims.success) return void 0;
	const { sub, email, name, workspace_id } = claims.data;
	return {
		userId: sub,
		email,
		name,
		workspaceId: workspace_id
	};
}
// src/platform/auth/localWeb/pendingSignIn.ts
var PENDING_KEY = "Comfy.LocalWebSignIn.Pending";
var zPendingSignIn = object({
	verifier: string().min(1),
	state: string().min(1)
});
/** False when storage refuses the write, so no redirect starts. */
function savePendingSignIn(storage, pending) {
	try {
		storage.setItem(PENDING_KEY, JSON.stringify(pending));
		return true;
	} catch {
		return false;
	}
}
/** Reads and forgets the pending sign-in: a verifier is good for one try. */
function takePendingSignIn(storage) {
	try {
		const raw = storage.getItem(PENDING_KEY);
		storage.removeItem(PENDING_KEY);
		if (raw === null) return void 0;
		const parsed = zPendingSignIn.safeParse(JSON.parse(raw));
		return parsed.success ? parsed.data : void 0;
	} catch {
		return;
	}
}
// src/platform/auth/localWeb/localWebAuthBridge.ts
var REFRESH_MARGIN_MS = 6e4;
var CALLBACK_PATH = "/oauth/local-callback.html";
var CALLBACK_MESSAGE_TYPE = "comfy-local-web-sign-in";
var POPUP_POLL_MS = 500;
var UNREACHABLE_TOKEN_RETRY_DELAYS_MS = [
	5e3,
	1e4,
	2e4,
	4e4,
	6e4,
	6e4,
	6e4,
	6e4
];
var TAB_WORKSPACE_KEY = "Comfy.LocalWebSignIn.TabWorkspace";
var CALLBACK_PARAMS = [
	"code",
	"state",
	"error",
	"error_description",
	"error_uri",
	"iss"
];
var zCallbackMessage = object({
	type: literal(CALLBACK_MESSAGE_TYPE),
	search: string()
});
/**
* The Desktop auth bridge contract served from the browser itself: the page
* signs in to Cloud with authorization code + PKCE and hands out the OAuth
* access token as the workspace credential, exactly as Desktop does.
*/
function createLocalWebAuthBridge(env) {
	const listeners = /* @__PURE__ */ new Set();
	let refreshing;
	let tokenUnreachable = false;
	let unreachableTokenRetry;
	let unreachableTokenRetryRound = 0;
	let signingIn;
	const tokenOptions = () => ({
		issuer: env.issuer,
		clientId: LOCAL_WEB_CLIENT_ID,
		fetchImpl: env.fetchImpl,
		now: env.now
	});
	function tabWorkspaceId() {
		try {
			return env.tabStorage.getItem(TAB_WORKSPACE_KEY) ?? void 0;
		} catch {
			return;
		}
	}
	function pinTab(workspaceId) {
		try {
			if (workspaceId) env.tabStorage.setItem(TAB_WORKSPACE_KEY, workspaceId);
			else env.tabStorage.removeItem(TAB_WORKSPACE_KEY);
			return true;
		} catch {
			return false;
		}
	}
	function workspaceOf(tokens) {
		return tokens && readAccessTokenIdentity(tokens.accessToken)?.workspaceId;
	}
	function activeTokens() {
		const pinned = tabWorkspaceId();
		if (pinned) return env.tokens.readWorkspace(pinned);
		const shared = env.tokens.read();
		const sharedWorkspace = workspaceOf(shared);
		if (shared && sharedWorkspace) {
			if (!env.tokens.readWorkspace(sharedWorkspace)) env.tokens.writeWorkspace(sharedWorkspace, shared);
			pinTab(sharedWorkspace);
		}
		return shared;
	}
	function currentState() {
		const tokens = activeTokens();
		const identity = tokens && readAccessTokenIdentity(tokens.accessToken);
		return identity ? {
			status: "signed_in",
			...identity
		} : { status: "signed_out" };
	}
	function emit() {
		const state = currentState();
		listeners.forEach((listener) => listener(state));
	}
	function isDefaultForNewTabs(workspaceId) {
		const sharedWorkspace = workspaceOf(env.tokens.read());
		return !sharedWorkspace || sharedWorkspace === workspaceId;
	}
	function keepForTab(workspaceId, tokens) {
		return env.tokens.writeWorkspace(workspaceId, tokens) && pinTab(workspaceId);
	}
	function adopt(tokens, { forNewTabs }) {
		const identity = readAccessTokenIdentity(tokens.accessToken);
		if (!identity) return "invalid-token";
		const { workspaceId } = identity;
		const writesShared = forNewTabs || isDefaultForNewTabs(workspaceId);
		if (!workspaceId && !writesShared) return "storage-unavailable";
		const previousPin = tabWorkspaceId();
		if (workspaceId && !keepForTab(workspaceId, tokens)) return "storage-unavailable";
		if (writesShared && !env.tokens.write(tokens)) {
			pinTab(previousPin);
			return "storage-unavailable";
		}
		return "adopted";
	}
	function forgetOtherAccount(tokens) {
		const incoming = readAccessTokenIdentity(tokens.accessToken)?.userId;
		const kept = activeTokens() ?? env.tokens.read();
		const previous = kept && readAccessTokenIdentity(kept.accessToken)?.userId;
		if (previous && incoming && previous !== incoming) revokeSignIns(env.tokens.clear());
	}
	function abandonSignIn() {
		signingIn?.cancel();
		signingIn?.popup.close();
		signingIn = void 0;
	}
	function signOutLocally() {
		abandonSignIn();
		revokeSignIns(env.tokens.clear());
		pinTab(void 0);
		emit();
		return currentState();
	}
	function revokeSignIns(tokens) {
		new Set(tokens.map((t) => t.refreshToken)).forEach((refreshToken) => void revokeRefreshToken(refreshToken, tokenOptions()));
	}
	function isFresh(tokens) {
		return tokens.expiresAt - env.now() > REFRESH_MARGIN_MS;
	}
	async function refreshStoredTokens() {
		const stale = activeTokens();
		if (!stale) return void 0;
		if (isFresh(stale)) return stale;
		const result = await refreshAccessToken(stale.refreshToken, tokenOptions());
		if (activeTokens()?.refreshToken !== stale.refreshToken) return void 0;
		if (result.ok && adopt(result.tokens, { forNewTabs: false }) === "adopted") return result.tokens;
		if (!result.ok && result.reason === "unavailable") return void 0;
		signOutLocally();
	}
	function keptFor(workspaceId, userId) {
		const kept = env.tokens.readWorkspace(workspaceId);
		return kept && readAccessTokenIdentity(kept.accessToken)?.userId === userId ? kept : void 0;
	}
	async function keptWorkspaceTokens(workspaceId, userId) {
		const kept = keptFor(workspaceId, userId);
		if (!kept) return { kind: "missing" };
		if (isFresh(kept)) return {
			kind: "kept",
			tokens: kept
		};
		const result = await refreshAccessToken(kept.refreshToken, tokenOptions());
		if (result.ok) return {
			kind: "kept",
			tokens: result.tokens
		};
		if (result.reason === "unavailable") return { kind: "unavailable" };
		env.tokens.forgetWorkspace(workspaceId, kept);
		return { kind: "missing" };
	}
	async function freshTokens() {
		const tokens = activeTokens();
		if (!tokens) return void 0;
		if (isFresh(tokens)) return tokens;
		refreshing ??= env.withRefreshLock(refreshStoredTokens).finally(() => {
			refreshing = void 0;
		});
		return refreshing;
	}
	function stopUnreachableTokenRetry() {
		clearTimeout(unreachableTokenRetry?.timer);
		unreachableTokenRetry = void 0;
	}
	function markTokenReachable() {
		stopUnreachableTokenRetry();
		if (!tokenUnreachable) return;
		tokenUnreachable = false;
		emit();
	}
	function markTokenUnreachable() {
		tokenUnreachable = true;
		if (unreachableTokenRetry) return;
		unreachableTokenRetry = {
			round: ++unreachableTokenRetryRound,
			timer: void 0
		};
		retryUnreachableToken(unreachableTokenRetry.round, 0);
	}
	function retryUnreachableToken(round, attempt) {
		if (unreachableTokenRetry?.round !== round) return;
		if (attempt >= UNREACHABLE_TOKEN_RETRY_DELAYS_MS.length) {
			stopUnreachableTokenRetry();
			return;
		}
		unreachableTokenRetry.timer = setTimeout(() => {
			freshTokens().catch(() => void 0).then((tokens) => {
				if (unreachableTokenRetry?.round !== round) return;
				if (tokens) {
					markTokenReachable();
					return;
				}
				if (!activeTokens()) {
					tokenUnreachable = false;
					stopUnreachableTokenRetry();
					return;
				}
				retryUnreachableToken(round, attempt + 1);
			});
		}, UNREACHABLE_TOKEN_RETRY_DELAYS_MS[attempt]);
	}
	env.tokens.subscribe(emit);
	const callbackUri = new URL(CALLBACK_PATH, env.issuer).href;
	const issuerOrigin = new URL(env.issuer).origin;
	function readCallbackSearch(data) {
		const message = zCallbackMessage.safeParse(data);
		return message.success ? message.data.search : void 0;
	}
	function callbackFrom(popup) {
		return new Promise((resolve) => {
			const finish = (search) => {
				stopListening();
				clearInterval(closedPoll);
				resolve(search);
			};
			const stopListening = env.onMessage((message) => {
				if (message.origin !== issuerOrigin || message.source !== popup) return;
				const search = readCallbackSearch(message.data);
				if (search !== void 0) finish(search);
			});
			const closedPoll = setInterval(() => {
				if (popup.closed) finish(void 0);
			}, POPUP_POLL_MS);
		});
	}
	async function finishSignIn(params, redirectUri, stillWanted = () => true) {
		const pending = takePendingSignIn(env.tabStorage);
		const response = readAuthorizationResponse(params, pending?.state);
		if (response.kind === "denied") return {
			kind: "failed",
			reason: "denied",
			error: response.error
		};
		if (response.kind !== "code" || !pending) return {
			kind: "failed",
			reason: "state-mismatch"
		};
		const result = await exchangeAuthorizationCode({
			code: response.code,
			verifier: pending.verifier,
			redirectUri
		}, tokenOptions());
		if (!result.ok) return {
			kind: "failed",
			reason: result.reason,
			error: result.error
		};
		if (!stillWanted()) return { kind: "none" };
		forgetOtherAccount(result.tokens);
		const adopted = adopt(result.tokens, { forNewTabs: true });
		if (adopted !== "adopted") return {
			kind: "failed",
			reason: adopted
		};
		emit();
		return { kind: "signed_in" };
	}
	function isSignedInAs(userId) {
		const state = currentState();
		return state.status === "signed_in" && state.userId === userId;
	}
	async function preparedAuthorizeUrl(stillWanted) {
		if (!stillWanted()) return void 0;
		const pkce = await createPkceRequest().catch(() => void 0);
		if (!pkce || !stillWanted()) return void 0;
		const pageOrigin = new URL(env.pageUrl()).origin;
		const state = `${pkce.state}~${encodeURIComponent(pageOrigin)}`;
		if (!savePendingSignIn(env.tabStorage, {
			verifier: pkce.verifier,
			state
		})) {
			env.reportSignInFailure({
				kind: "failed",
				reason: "storage-unavailable"
			});
			return;
		}
		return authorizeUrl({
			issuer: env.issuer,
			clientId: LOCAL_WEB_CLIENT_ID,
			redirectUri: callbackUri,
			challenge: pkce.challenge,
			state
		});
	}
	async function finishPopupSignIn(search, stillWanted) {
		const outcome = await finishSignIn(new URLSearchParams(search), callbackUri, stillWanted);
		if (outcome.kind === "failed" && outcome.reason !== "denied") env.reportSignInFailure(outcome);
	}
	async function signInThroughPopup(popup, stillWanted) {
		const url = await preparedAuthorizeUrl(stillWanted);
		if (!url) {
			popup.close();
			return currentState();
		}
		popup.location.href = url;
		const search = await callbackFrom(popup);
		if (search !== void 0 && stillWanted()) await finishPopupSignIn(search, stillWanted);
		return currentState();
	}
	function requestSignIn(stillWanted = () => true) {
		if (signingIn) return signingIn.done;
		const popup = env.openPopup();
		if (!popup) {
			env.reportSignInFailure({
				kind: "failed",
				reason: "popup-blocked"
			});
			return Promise.resolve(currentState());
		}
		let canceled = false;
		const done = signInThroughPopup(popup, () => !canceled && stillWanted()).finally(() => {
			if (signingIn?.done === done) signingIn = void 0;
		});
		signingIn = {
			popup,
			cancel: () => canceled = true,
			done
		};
		return done;
	}
	return {
		getState: async () => currentState(),
		onChanged(callback) {
			listeners.add(callback);
			return () => listeners.delete(callback);
		},
		async getWorkspaceToken(workspaceId) {
			const tokens = await freshTokens();
			if (!tokens) {
				if (activeTokens()) markTokenUnreachable();
				else {
					tokenUnreachable = false;
					stopUnreachableTokenRetry();
				}
				return null;
			}
			markTokenReachable();
			return readAccessTokenIdentity(tokens.accessToken)?.workspaceId === workspaceId ? tokens.accessToken : null;
		},
		requestSignIn: () => requestSignIn(),
		async switchWorkspace(workspaceId) {
			const current = currentState();
			if (current.status !== "signed_in") return requestSignIn();
			if (current.workspaceId === workspaceId) return current;
			const stillSignedIn = () => isSignedInAs(current.userId);
			if (!keptFor(workspaceId, current.userId)) return requestSignIn(stillSignedIn);
			if (await env.withRefreshLock(async () => {
				const kept = await keptWorkspaceTokens(workspaceId, current.userId);
				return kept.kind === "kept" && adopt(kept.tokens, { forNewTabs: false }) === "adopted";
			})) emit();
			return currentState();
		},
		signOut: () => env.withRefreshLock(async () => signOutLocally()),
		async completeSignIn() {
			const url = new URL(env.pageUrl());
			if (!(url.searchParams.has("code") || url.searchParams.has("error"))) return { kind: "none" };
			const params = new URLSearchParams(url.searchParams);
			CALLBACK_PARAMS.forEach((param) => url.searchParams.delete(param));
			env.replaceUrl(url.href);
			return finishSignIn(params, localRedirectUri(url.origin));
		}
	};
}
// src/platform/auth/localWeb/localWebTokenStore.ts
var LOCAL_WEB_TOKENS_KEY = "Comfy.LocalWebSignIn.Tokens";
var LOCAL_WEB_WORKSPACE_TOKENS_KEY = "Comfy.LocalWebSignIn.WorkspaceTokens";
var zStoredTokens = object({
	accessToken: string(),
	refreshToken: string(),
	expiresAt: number(),
	scope: string()
});
var zStoredWorkspaceTokens = record(string(), zStoredTokens);
function parseStoredTokens(raw) {
	if (raw === null) return void 0;
	try {
		const parsed = zStoredTokens.safeParse(JSON.parse(raw));
		return parsed.success ? parsed.data : void 0;
	} catch {
		return;
	}
}
function parseStoredWorkspaceTokens(raw) {
	if (raw === null) return {};
	try {
		const parsed = zStoredWorkspaceTokens.safeParse(JSON.parse(raw));
		return parsed.success ? parsed.data : {};
	} catch {
		return {};
	}
}
function ignoringStorageErrors(access, fallback) {
	try {
		return access();
	} catch {
		return fallback;
	}
}
/**
* Keeps the tokens in origin storage so a reload or a new tab stays signed
* in, the same persistence Firebase sign-in already uses on this origin.
*/
function createStorageTokenStore(storage, storageEvents) {
	const readWorkspaces = () => parseStoredWorkspaceTokens(ignoringStorageErrors(() => storage.getItem(LOCAL_WEB_WORKSPACE_TOKENS_KEY), null));
	const readActive = () => parseStoredTokens(ignoringStorageErrors(() => storage.getItem(LOCAL_WEB_TOKENS_KEY), null));
	return {
		read: readActive,
		write: (tokens) => ignoringStorageErrors(() => {
			storage.setItem(LOCAL_WEB_TOKENS_KEY, JSON.stringify(tokens));
			return true;
		}, false),
		readWorkspace: (workspaceId) => readWorkspaces()[workspaceId],
		writeWorkspace: (workspaceId, tokens) => ignoringStorageErrors(() => {
			storage.setItem(LOCAL_WEB_WORKSPACE_TOKENS_KEY, JSON.stringify({
				...readWorkspaces(),
				[workspaceId]: tokens
			}));
			return true;
		}, false),
		forgetWorkspace(workspaceId, stale) {
			ignoringStorageErrors(() => {
				const workspaces = readWorkspaces();
				if (workspaces[workspaceId]?.refreshToken !== stale.refreshToken) return;
				storage.setItem(LOCAL_WEB_WORKSPACE_TOKENS_KEY, JSON.stringify(omit(workspaces, [workspaceId])));
			}, void 0);
		},
		clear() {
			const active = readActive();
			const forgotten = [...active ? [active] : [], ...Object.values(readWorkspaces())];
			ignoringStorageErrors(() => {
				storage.removeItem(LOCAL_WEB_TOKENS_KEY);
				storage.removeItem(LOCAL_WEB_WORKSPACE_TOKENS_KEY);
			}, void 0);
			return forgotten;
		},
		subscribe(listener) {
			const onStorage = (event) => {
				const key = "key" in event ? event.key : void 0;
				if (key === "Comfy.LocalWebSignIn.Tokens" || key === LOCAL_WEB_WORKSPACE_TOKENS_KEY || key === null) listener();
			};
			storageEvents.addEventListener("storage", onStorage);
			return () => storageEvents.removeEventListener("storage", onStorage);
		}
	};
}
// src/platform/auth/localWeb/localWebSession.ts
/**
* Hosts whose origin Cloud allows to read `/oauth/token` responses. `[::1]` is
* a registered redirect but has no CORS origin, so it cannot finish a sign-in.
*/
var LOOPBACK_HOSTNAMES = /* @__PURE__ */ new Set(["127.0.0.1", "localhost"]);
var REFRESH_LOCK_NAME = "Comfy.LocalWebSignIn.Refresh";
var POPUP_FEATURES = "popup,width=520,height=720";
function reportSignInFailure(failure) {
	reportError(/* @__PURE__ */ new Error(`local web sign-in failed: ${failure.reason}`), {
		errorType: "local_web_sign_in_failed",
		surface: "auth",
		context: {
			reason: failure.reason,
			oauthError: failure.error
		}
	});
}
function withOriginLock(task) {
	return navigator.locks.request(REFRESH_LOCK_NAME, task);
}
function browserEnvironment({ onPopupBlocked, onSignInFailed }) {
	return {
		issuer: getComfyCloudBaseUrl(),
		pageUrl: () => window.location.href,
		replaceUrl: (url) => window.history.replaceState(window.history.state, "", url),
		tabStorage: safeSessionStorage.asStorage(),
		tokens: createStorageTokenStore(safeLocalStorage.asStorage(), window),
		withRefreshLock: withOriginLock,
		fetchImpl: (input, init) => fetch(input, init),
		now: () => Date.now(),
		openPopup: () => window.open("about:blank", "_blank", POPUP_FEATURES),
		onMessage(listener) {
			const onMessage = (event) => listener(event);
			window.addEventListener("message", onMessage);
			return () => window.removeEventListener("message", onMessage);
		},
		reportSignInFailure(failure) {
			reportSignInFailure(failure);
			if (failure.reason === "popup-blocked") onPopupBlocked();
			else onSignInFailed();
		}
	};
}
/**
* Signs a local ComfyUI in to Cloud from the browser when Desktop does not
* host it. Off unless `local_web_sso` is on and the page is on a loopback
* host; a sign-in the redirect brought back is finished before the session
* starts, so the first state consumers read already includes it.
* `sign-in-failed` means the returned sign-in failed for a reason other than
* the person declining consent, so the page should say so once it mounts.
*/
async function startLocalWebSession(notices, env = browserEnvironment(notices)) {
	if (!useFeatureFlags().flags.localWebSsoEnabled) return "off";
	if (!LOOPBACK_HOSTNAMES.has(new URL(env.pageUrl()).hostname)) return "off";
	const bridge = createLocalWebAuthBridge(env);
	const outcome = await bridge.completeSignIn();
	const failed = outcome.kind === "failed" && outcome.reason !== "denied";
	if (failed) reportSignInFailure(outcome);
	await startDesktopHostSession(bridge, { reportsSignInFailures: true });
	return failed ? "sign-in-failed" : "started";
}
export { startLocalWebSession };
