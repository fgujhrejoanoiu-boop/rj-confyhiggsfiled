import { r as __name } from "./rolldown-runtime-BRpiWFbD.js";
import { Cn as zWebSessionUser, Mt as zGetSessionResponse, Ot as zGetEmbeddingsResponse, Qt as zPostAssetsFromWorkflowResponse, Rt as zJobBudgetHold, Tt as zExchangeTokenResponse, Ut as zJobsCancelResponse, Vt as zJobEntry, ct as zCreateSessionResponse, ht as zDeleteSessionResponse, kt as zGetExtensionsResponse, ln as zRevokeAllSessionsResponse, nt as zBudgetHeldJobsResumeResult, rn as zPromptOutputsSkippedNodeError, t as timedSignal, wt as zErrorResponse, zt as zJobCancelResponse } from "./requestTimeout-GIQqyddr.js";
import { r as axios } from "./vendor-axios-P5YX29hy.js";
import { t as get } from "./get-BuKyhOX3.js";
import { Bt as shallowRef, Lt as ref } from "./vendor-vue-core-xxWoVcO6.js";
import { D as union, O as unknown, S as object, T as string, a as _enum, l as array, u as boolean, w as record, x as number } from "./vendor-zod-D92eNrQO.js";
import { i as addBreadcrumb } from "./vendor-sentry-CWdnZE7U.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { l as zNodeId, t as validateComfyWorkflow } from "./workflowSchema-B6huQDkk.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { t as getDevOverride } from "./devFeatureFlagOverride-BdUcDOk3.js";
import { _ as signOut, a as browserPopupRedirectResolver, b as initializeApp, d as initializeAuth, f as onAuthStateChanged, g as signInWithPopup, h as signInWithEmailAndPassword, i as browserLocalPersistence, l as getAuth, m as sendPasswordResetEmail, n as GithubAuthProvider, o as browserSessionPersistence, p as onIdTokenChanged, r as GoogleAuthProvider, s as createUserWithEmailAndPassword, u as indexedDBLocalPersistence, v as updatePassword, x as FirebaseError, y as getApps } from "./vendor-firebase-fr9S0oI4.js";
import { t as getFirebaseConfig } from "./firebase-CFq09Dz3.js";
import { n as useRemoteConfigStore } from "./remoteConfigStore-ClYoBq9k.js";
import "./safeStorage-BBAnGJwN.js";
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/array/chunk.mjs
/**
* Splits an array into smaller arrays of a specified length.
*
* This function takes an input array and divides it into multiple smaller arrays,
* each of a specified length. If the input array cannot be evenly divided,
* the final sub-array will contain the remaining elements.
*
* @template T The type of elements in the array.
* @param arr - The array to be chunked into smaller arrays.
* @param size - The size of each smaller array. Must be a positive integer.
* @returns A two-dimensional array where each sub-array has a maximum length of `size`.
* @throws {Error} Throws an error if `size` is not a positive integer.
*
* @example
* // Splits an array of numbers into sub-arrays of length 2
* chunk([1, 2, 3, 4, 5], 2);
* // Returns: [[1, 2], [3, 4], [5]]
*
* @example
* // Splits an array of strings into sub-arrays of length 3
* chunk(['a', 'b', 'c', 'd', 'e', 'f', 'g'], 3);
* // Returns: [['a', 'b', 'c'], ['d', 'e', 'f'], ['g']]
*/
function chunk(arr, size) {
	if (!Number.isInteger(size) || size <= 0) throw new Error("Size must be an integer greater than zero.");
	const chunkLength = Math.ceil(arr.length / size);
	const result = Array(chunkLength);
	for (let index = 0; index < chunkLength; index++) {
		const start = index * size;
		const end = start + size;
		result[index] = arr.slice(start, end);
	}
	return result;
}
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/string/trimEnd.mjs
/**
* Removes trailing whitespace or specified characters from a string.
*
* If `chars` is a string, it should be a single character. To trim a string with multiple characters,
* provide an array instead.
*
* @param str - The string from which trailing characters will be trimmed.
* @param chars - The character(s) to remove from the end of the string.
* @returns The resulting string after the specified trailing character has been removed.
*
* @example
* const trimmedStr1 = trimEnd('hello---', '-') // returns 'hello'
* const trimmedStr2 = trimEnd('123000', '0') // returns '123'
* const trimmedStr3 = trimEnd('abcabcabc', 'c') // returns 'abcabcab'
* const trimmedStr4 = trimEnd('trimmedxxx', 'x') // returns 'trimmed'
*/
function trimEnd(str, chars) {
	if (chars === void 0) return str.trimEnd();
	let endIndex = str.length;
	switch (typeof chars) {
		case "string":
			if (chars.length !== 1) throw new Error(`The 'chars' parameter should be a single character string.`);
			while (endIndex > 0 && str[endIndex - 1] === chars) endIndex--;
			break;
		case "object": while (endIndex > 0 && chars.includes(str[endIndex - 1])) endIndex--;
	}
	return str.substring(0, endIndex);
}
// packages/api-client/src/abortSignal.ts
function combineAbortSignals(signals) {
	if (typeof AbortSignal.any === "function") return AbortSignal.any([...signals]);
	const controller = new AbortController();
	const aborted = signals.find((signal) => signal.aborted);
	if (aborted) {
		controller.abort(aborted.reason);
		return controller.signal;
	}
	const listeners = [];
	for (const signal of signals) {
		const abort = () => {
			for (const listener of listeners) listener.signal.removeEventListener("abort", listener.abort);
			controller.abort(signal.reason);
		};
		listeners.push({
			signal,
			abort
		});
		signal.addEventListener("abort", abort, { once: true });
	}
	return controller.signal;
}
function createTimeoutSignal(milliseconds) {
	if (typeof AbortSignal.timeout === "function") return AbortSignal.timeout(milliseconds);
	const controller = new AbortController();
	setTimeout(() => controller.abort(new DOMException("The operation timed out.", "TimeoutError")), milliseconds);
	return controller.signal;
}
/** Native `signal.throwIfAborted()` is missing on Chrome < 100 and Safari < 15.4. */
function throwIfAborted(signal) {
	if (!signal?.aborted) return;
	throw signal.reason === void 0 ? new DOMException("This operation was aborted", "AbortError") : signal.reason;
}
/** Stops waiting on an operation whose underlying API does not accept a signal. */
function awaitWithAbort(operation, signal) {
	if (!signal) return operation;
	return new Promise((resolve, reject) => {
		const onAbort = () => reject(signal.reason ?? new DOMException("Aborted", "AbortError"));
		if (signal.aborted) onAbort();
		else signal.addEventListener("abort", onAbort, { once: true });
		operation.then(resolve, reject).finally(() => signal.removeEventListener("abort", onAbort));
	});
}
var clientFeatureFlags_default = {
	supports_preview_metadata: true,
	supports_manager_v4_ui: true,
	supports_progress_text_metadata: true
};
// packages/api-client/src/apiAuthProvider.ts
var anonymousApiAuthProvider = {
	waitForInitialization: async () => {},
	getAuthHeader: async () => null,
	getAuthToken: async () => void 0,
	shouldRetryOn401: async () => false,
	fetch: (input, init) => fetch(input, init)
};
// packages/api-client/src/authCredential.ts
var HEADER_CREDENTIAL = {
	Authorization: "bearer",
	"X-API-KEY": "api-key"
};
/** The credential kind an auth header carries; `none` when it carries neither. */
function authCredentialOf(header) {
	if (header === null) return "none";
	const headerKey = Object.keys(HEADER_CREDENTIAL).find((key) => key in header);
	return headerKey === void 0 ? "none" : HEADER_CREDENTIAL[headerKey];
}
/**
* Delivers a credential kind to a diagnostics callback without letting the
* callback affect the request: telemetry must fail open.
*/
function notifyAuthCredential(callback, credential) {
	try {
		callback?.(credential);
	} catch (error) {
		console.warn("onAuthCredential callback failed:", error);
	}
}
// packages/api-client/src/sessionMediaUrl.ts
var MEDIA_ROUTE = /^(?:\/api)?\/(?:view|viewvideo|vhs\/viewvideo|vhs\/viewaudio|assets\/[^/?#]+\/content)(?:[?#]|$)/;
function isMediaRoute(route) {
	return MEDIA_ROUTE.test(route);
}
/**
* Names the workspace on a media route, which an image or video tag loads
* without headers; absent means the personal workspace.
*/
function scopeMediaRoute(route, workspaceId) {
	if (!workspaceId || !isMediaRoute(route)) return route;
	const hashStart = route.indexOf("#");
	const path = hashStart === -1 ? route : route.slice(0, hashStart);
	const fragment = hashStart === -1 ? "" : route.slice(hashStart);
	if (/[?&]workspace_id=/.test(path)) return route;
	return `${path}${path.includes("?") ? "&" : "?"}workspace_id=${encodeURIComponent(workspaceId)}${fragment}`;
}
// packages/api-client/src/reconnectBackoff.ts
var BASE_DELAY_MS = 300;
var MAX_DELAY_MS = 3e4;
var JITTER_RATIO = .25;
function reconnectDelayMs(attempt) {
	if (attempt <= 0) return BASE_DELAY_MS;
	const baseDelayMs = Math.min(BASE_DELAY_MS * 2 ** attempt, MAX_DELAY_MS);
	const jitterMs = Math.floor(Math.random() * baseDelayMs * JITTER_RATIO);
	return Math.min(baseDelayMs + jitterMs, MAX_DELAY_MS);
}
// packages/api-client/src/socketReconnectDelay.ts
var FIXED_RECONNECT_DELAY_MS = 300;
var CLOUD_RECONNECT_WINDOW_MS = 1500;
/**
* Delay before reopening a closed socket; backs off exponentially while the
* socket keeps failing to open.
*/
function socketReconnectDelayMs({ isCloud, opened, failedConnects }, random = Math.random) {
	if (!opened) return reconnectDelayMs(failedConnects);
	if (!isCloud) return FIXED_RECONNECT_DELAY_MS;
	return random() * CLOUD_RECONNECT_WINDOW_MS;
}
// packages/account-core/src/core/requestAuth.ts
/**
* Decides the credential headers for one request, and nothing else: callers
* send, retry, and track scope. A cookie session authorizes ingest itself;
* every other service takes a Bearer workspace token. Firebase and API-key
* principals keep the single header they send today, whatever the target.
*/
var COMFY_CLIENT = `@comfyorg/account-core/1.0.0-alpha.13`;
var SAFE_METHODS = /* @__PURE__ */ new Set([
	"GET",
	"HEAD",
	"OPTIONS"
]);
function sessionHeaders(session, { method, workspaceId }, installId) {
	return {
		"X-Comfy-Client": COMFY_CLIENT,
		...installId ? { "X-Comfy-Install-Id": installId } : {},
		...workspaceId === void 0 ? {} : { "X-Comfy-Workspace-ID": workspaceId },
		...SAFE_METHODS.has(method.toUpperCase()) ? {} : { "X-CSRF-Token": session.csrfToken }
	};
}
function createRequestAuthorizer({ getWorkspaceToken, getInstallId }) {
	return async function authorize(principal, input) {
		switch (principal.kind) {
			case "apiKey": return { headers: { "X-API-KEY": principal.apiKey } };
			case "firebase": return { headers: { Authorization: `Bearer ${await principal.getIdToken()}` } };
			case "session":
				if (input.target === "resource") return { headers: { Authorization: `Bearer ${await getWorkspaceToken(input.workspaceId)}` } };
				return {
					headers: sessionHeaders(principal.session, input, getInstallId?.()),
					credentials: "include"
				};
		}
	};
}
// packages/account-core/src/core/serverClock.ts
var CLOCK_SKEW_TOLERANCE_MS = 3e4;
var MAX_CLOCK_SKEW_MS = 864e5;
/** Local clock minus the response's `Date`; 0 when absent, within tolerance, or implausible. */
function clockSkewMs(response, headersAt) {
	const serverNow = Date.parse(response.headers.get("Date") ?? "");
	if (Number.isNaN(serverNow)) return 0;
	const skew = headersAt - serverNow;
	const magnitude = Math.abs(skew);
	return magnitude > CLOCK_SKEW_TOLERANCE_MS && magnitude <= MAX_CLOCK_SKEW_MS ? skew : 0;
}
/** The deadline `ms` after a wall/monotonic sample taken together. */
function deadlineAfter(ms, wallNow, monotonicNow = performance.now()) {
	return {
		wall: wallNow + ms,
		monotonic: monotonicNow + ms
	};
}
/** Time left by whichever clock says less, so neither a set wall clock nor a paused monotonic one extends it. */
function remainingMs(deadline, wallNow) {
	return Math.min(deadline.wall - wallNow, deadline.monotonic - performance.now());
}
/** The wall clock has moved against the monotonic clock since the deadline was set (a correction or a sleep), so elapsed time is uncertain. */
function clocksDivergedSince(deadline, wallNow) {
	const offsetThen = deadline.wall - deadline.monotonic;
	const offsetNow = wallNow - performance.now();
	return Math.abs(offsetNow - offsetThen) > CLOCK_SKEW_TOLERANCE_MS;
}
// packages/account-core/src/core/ssoRequired.ts
/**
* ingest's 403 `code` for an account or workspace an SSO organization holds,
* reached with a credential that is not an SSO sign-in. Every route answers
* it, anonymous ones included.
*/
var SSO_REQUIRED_SERVER_CODE = "sso_required";
function isSsoRequiredRefusal(status, body) {
	return status === 403 && zErrorResponse.safeParse(body).data?.code === "sso_required";
}
/**
* The organization whose SSO the refusal asks for, when ingest names one. A
* workspace accepts only its own organization's sign-in, so this outranks the
* organization the email's domain would discover.
*/
function ssoRequiredOrganizationId(body) {
	return zErrorResponse.safeParse(body).data?.organization_id || void 0;
}
/**
* ingest's 403 `code` for an account off the verified domains of the SSO
* organization that holds the workspace: no sign-in admits it there.
*/
var ACCOUNT_OUTSIDE_ORGANIZATION_SERVER_CODE = "account_outside_organization";
function isAccountOutsideOrganizationRefusal(status, body) {
	return status === 403 && zErrorResponse.safeParse(body).data?.code === ACCOUNT_OUTSIDE_ORGANIZATION_SERVER_CODE;
}
// packages/account-core/src/core/sessionTokenMint.ts
/**
* Workspace tokens for services that cannot read the session cookie. The
* session mints one at `POST /auth/token` on first use, and each token is
* reused per (session user, workspace) until it nears expiry. Failures come
* back as web-session codes; nothing here retries or signs out.
*/
var SessionTokenError = class extends Error {
	failure;
	constructor(failure) {
		super(`Workspace token mint failed: ${failure.code}`);
		this.failure = failure;
		this.name = "SessionTokenError";
	}
};
var DEFAULT_REFRESH_BUFFER_MS = 6e4;
var MAX_RETRY_AFTER_MS = 6e5;
var STATUS_RULES = {
	401: {
		byServerCode: {
			session_expired: "SESSION_EXPIRED",
			session_revoked: "SESSION_REVOKED",
			TOKEN_REVOKED: "SESSION_REVOKED"
		},
		fallback: "NO_SESSION"
	},
	403: {
		byServerCode: {
			csrf_invalid: "CSRF_STALE",
			workspace_access_denied: "WORKSPACE_ACCESS_DENIED",
			[SSO_REQUIRED_SERVER_CODE]: "SSO_REQUIRED"
		},
		fallback: "SESSION_REQUEST_REFUSED"
	},
	/** The workspace is unknown, deleted, or not the user's: one remedy. */
	404: {
		byServerCode: { NOT_FOUND: "WORKSPACE_ACCESS_DENIED" },
		fallback: "SESSION_REQUEST_REFUSED"
	}
};
var zServerCode = zErrorResponse.pick({ code: true });
function failure$1(code, httpStatus, serverCode) {
	return {
		status: "error",
		code,
		retryable: code === "SESSION_UNAVAILABLE",
		...httpStatus === void 0 ? {} : { httpStatus },
		...serverCode === void 0 ? {} : { serverCode }
	};
}
__name(failure$1, "failure");
async function readJson$1(response) {
	try {
		return await response.json();
	} catch {
		return;
	}
}
__name(readJson$1, "readJson");
/** Retry-After is delay-seconds or an HTTP-date; either is capped. */
function retryAfterMs(value, nowMs) {
	if (value === null) return void 0;
	const seconds = Number(value);
	const delayMs = Number.isFinite(seconds) ? seconds * 1e3 : Date.parse(value) - nowMs;
	return delayMs > 0 ? Math.min(delayMs, MAX_RETRY_AFTER_MS) : void 0;
}
function rateLimited(response, nowMs) {
	const limited = failure$1("SESSION_UNAVAILABLE", response.status);
	const waitMs = retryAfterMs(response.headers.get("Retry-After"), nowMs);
	return waitMs === void 0 ? limited : {
		...limited,
		retryAfterMs: waitMs
	};
}
function codeFor(status, serverCode) {
	const rule = STATUS_RULES[status];
	if (rule === void 0) return "SESSION_REQUEST_REFUSED";
	return rule.byServerCode[serverCode ?? ""] ?? rule.fallback;
}
function classifyFailure(response, body, nowMs) {
	const { status } = response;
	if (status === 429) return rateLimited(response, nowMs);
	if (status >= 500) return failure$1("SESSION_UNAVAILABLE", status);
	const parsed = zServerCode.safeParse(body);
	const serverCode = parsed.success ? parsed.data.code : void 0;
	return failure$1(codeFor(status, serverCode), status, serverCode);
}
function createSessionTokenMint({ apiBaseUrl, fetchImpl, getSession, now = Date.now, refreshBufferMs = DEFAULT_REFRESH_BUFFER_MS, timeoutMs }) {
	const tokenUrl = `${apiBaseUrl.replace(/\/+$/, "")}/auth/token`;
	/** Keyed by workspace; every entry belongs to `cacheOwner`. */
	const cache = /* @__PURE__ */ new Map();
	const expiries = /* @__PURE__ */ new WeakMap();
	const inFlight = /* @__PURE__ */ new Map();
	let cacheOwner;
	/** Bumped on every owner change, so an older owner's answer never lands. */
	let ownerGeneration = 0;
	let rateLimit;
	function adoptOwner(userId) {
		if (cacheOwner === userId) return;
		cacheOwner = userId;
		ownerGeneration += 1;
		cache.clear();
		inFlight.clear();
		rateLimit = void 0;
	}
	async function request(session, workspaceId) {
		const { signal, release } = timedSignal(void 0, timeoutMs);
		try {
			const response = await fetchImpl(tokenUrl, {
				method: "POST",
				credentials: "include",
				headers: {
					"Content-Type": "application/json",
					"X-Comfy-Client": COMFY_CLIENT,
					"X-CSRF-Token": session.csrfToken,
					...workspaceId === void 0 ? {} : { "X-Comfy-Workspace-ID": workspaceId }
				},
				body: JSON.stringify(workspaceId === void 0 ? {} : { workspace_id: workspaceId }),
				signal
			});
			const headersAt = now();
			const headersAtMonotonic = performance.now();
			const skewMs = clockSkewMs(response, headersAt);
			const body = await readJson$1(response);
			if (signal?.aborted) return failure$1("SESSION_UNAVAILABLE");
			return response.ok ? credentialFrom(session, response.status, body, (serverExpiry) => deadlineAfter(serverExpiry + skewMs - headersAt, headersAt, headersAtMonotonic)) : classifyFailure(response, body, now() - skewMs);
		} catch {
			return failure$1("SESSION_UNAVAILABLE");
		} finally {
			release();
		}
	}
	function credentialFrom(session, status, body, expiryOf) {
		const parsed = zExchangeTokenResponse.safeParse(body);
		const expiry = expiryOf(parsed.success ? Date.parse(parsed.data.expires_at) : NaN);
		if (!parsed.success || parsed.data.token === "" || !(remainingMs(expiry, now()) > 0)) return failure$1("SESSION_UNAVAILABLE", status);
		const credential = {
			token: parsed.data.token,
			expiresAt: expiry.wall,
			uid: session.user.id,
			workspace: parsed.data.workspace,
			role: parsed.data.role,
			permissions: parsed.data.permissions
		};
		expiries.set(credential, expiry);
		return {
			status: "ok",
			credential
		};
	}
	function commit(workspaceId, generation, result) {
		if (generation !== ownerGeneration) return;
		if (result.status === "ok") {
			const expiry = expiries.get(result.credential);
			if (expiry) cache.set(workspaceId, {
				credential: result.credential,
				expiry
			});
			return;
		}
		if (result.httpStatus === 401) cache.clear();
		if (result.retryAfterMs !== void 0) rateLimit = {
			until: deadlineAfter(result.retryAfterMs, now()),
			failure: result
		};
	}
	async function mint(workspaceId) {
		const session = getSession();
		adoptOwner(session?.user.id);
		if (session === void 0) return failure$1("NO_SESSION");
		const userId = session.user.id;
		const cached = cache.get(workspaceId);
		if (cached && !clocksDivergedSince(cached.expiry, now()) && remainingMs(cached.expiry, now()) > refreshBufferMs) return {
			status: "ok",
			credential: cached.credential
		};
		if (rateLimit && remainingMs(rateLimit.until, now()) > 0) return rateLimit.failure;
		const joined = inFlight.get(workspaceId);
		if (joined) return joined;
		const generation = ownerGeneration;
		const running = request(session, workspaceId).then((result) => {
			if (inFlight.get(workspaceId) === running) inFlight.delete(workspaceId);
			const current = getSession();
			if (current === void 0) return failure$1("NO_SESSION");
			if (current.user.id !== userId) return failure$1("IDENTITY_CHANGED");
			commit(workspaceId, generation, result);
			return result;
		});
		inFlight.set(workspaceId, running);
		return running;
	}
	function remint(workspaceId) {
		if (!inFlight.has(workspaceId)) cache.delete(workspaceId);
		return mint(workspaceId);
	}
	return {
		mint,
		remint,
		async getWorkspaceToken(workspaceId) {
			const result = await mint(workspaceId);
			if (result.status === "ok") return result.credential.token;
			throw new SessionTokenError(result);
		}
	};
}
// packages/account-core/src/core/webSession.ts
/**
* Client for the shared web session on ingest (`/api/auth/session*`). It only
* sends and classifies: retries, boot rules, and sign-out belong to callers.
* Identity proof is an opaque string from the caller, so no provider leaks in.
*/
var UNAUTHORIZED_CODES = {
	no_session: "NO_SESSION",
	session_expired: "SESSION_EXPIRED",
	session_revoked: "SESSION_REVOKED",
	TOKEN_REVOKED: "SESSION_REVOKED"
};
var FORBIDDEN_CODES = {
	csrf_invalid: "CSRF_STALE",
	workspace_access_denied: "WORKSPACE_ACCESS_DENIED",
	[SSO_REQUIRED_SERVER_CODE]: "SSO_REQUIRED"
};
function failure(code, httpStatus, serverCode) {
	return {
		status: "error",
		code,
		retryable: code === "SESSION_UNAVAILABLE",
		...httpStatus === void 0 ? {} : { httpStatus },
		...serverCode === void 0 ? {} : { serverCode }
	};
}
/** Adds `has_personal_workspace` until ingest-types carries it. */
var zSessionResponse = zGetSessionResponse.extend({ user: zWebSessionUser.extend({ has_personal_workspace: boolean().optional() }) });
async function readJson(response) {
	try {
		return await response.json();
	} catch {
		return;
	}
}
/** Classifies an ingest refusal the way every session call does. */
function classifyWebSessionFailure(status, body) {
	if (status === 429 || status >= 500) return failure("SESSION_UNAVAILABLE", status);
	const parsed = zErrorResponse.safeParse(body);
	if (!parsed.success) return failure("SESSION_REQUEST_REFUSED", status);
	const serverCode = parsed.data.code;
	const byServerCode = status === 401 ? UNAUTHORIZED_CODES[serverCode] ?? "NO_SESSION" : status === 403 ? FORBIDDEN_CODES[serverCode] ?? "SESSION_REQUEST_REFUSED" : "SESSION_REQUEST_REFUSED";
	const refusal = failure(byServerCode, status, serverCode);
	const organizationId = byServerCode === "SSO_REQUIRED" ? ssoRequiredOrganizationId(body) : void 0;
	return organizationId === void 0 ? refusal : {
		...refusal,
		organizationId
	};
}
async function send(options, path, init) {
	const { signal, release } = timedSignal(options.signal, options.timeoutMs);
	try {
		const response = await options.fetchImpl(`${options.apiBaseUrl.replace(/\/+$/, "")}${path}`, {
			...init,
			credentials: "include",
			signal
		});
		const body = await readJson(response);
		if (signal?.aborted) return failure("SESSION_UNAVAILABLE");
		const { status } = response;
		return response.ok ? {
			status,
			body
		} : classifyWebSessionFailure(status, body);
	} catch {
		return failure("SESSION_UNAVAILABLE");
	} finally {
		release();
	}
}
async function readWebSession(options, { expectedUserId } = {}) {
	const sent = await send(options, "/auth/session", {
		method: "GET",
		cache: "no-store"
	});
	if ("code" in sent) return sent;
	const { status } = sent;
	const parsed = zSessionResponse.safeParse(sent.body);
	if (!parsed.success) return failure("SESSION_UNAVAILABLE", status);
	const { user, csrf_token, expires_at, absolute_expires_at } = parsed.data;
	if (expectedUserId !== void 0 && user.id !== expectedUserId) return failure("IDENTITY_CHANGED", status);
	return {
		status: "ok",
		session: {
			user: {
				id: user.id,
				email: user.email,
				name: user.name,
				emailVerified: user.email_verified,
				signInProvider: user.sign_in_provider,
				hasPersonalWorkspace: user.has_personal_workspace
			},
			csrfToken: csrf_token,
			expiresAt: Date.parse(expires_at),
			absoluteExpiresAt: Date.parse(absolute_expires_at)
		}
	};
}
/**
* Creates the session, then reads it back for the user and CSRF token. A
* failure to produce the proof is the provider's error and propagates.
*/
async function createWebSession(options, getIdentityProof, { expectedUserId } = {}) {
	const sent = await send(options, "/auth/session", {
		method: "POST",
		headers: { Authorization: `Bearer ${await getIdentityProof()}` }
	});
	if ("code" in sent) return sent;
	const parsed = zCreateSessionResponse.safeParse(sent.body);
	if (!parsed.success || !parsed.data.success) return failure("SESSION_UNAVAILABLE", sent.status);
	return readWebSession(options, { expectedUserId });
}
/** Sends no CSRF token: sign-out must work against a dead session. */
async function deleteWebSession(options) {
	const sent = await send(options, "/auth/session", { method: "DELETE" });
	if ("code" in sent) return sent;
	const parsed = zDeleteSessionResponse.safeParse(sent.body);
	if (!parsed.success || !parsed.data.success) return failure("SESSION_UNAVAILABLE", sent.status);
	return { status: "ok" };
}
/**
* Signs the user out of every device with the session cookie alone. Only a
* body the contract recognises is ok: the caller tells the user every device
* is signed out on that answer.
*/
async function revokeAllWebSessions(options, csrfToken) {
	const sent = await send(options, "/auth/sessions/revoke-all", {
		method: "POST",
		headers: {
			"X-Comfy-Client": COMFY_CLIENT,
			"X-CSRF-Token": csrfToken
		}
	});
	if ("code" in sent) return sent;
	if (!zRevokeAllSessionsResponse.safeParse(sent.body).success) return failure("SESSION_UNAVAILABLE", sent.status);
	return { status: "ok" };
}
// packages/api-client/src/webSessionFetch.ts
/** A workspace-token mint failure whose message is localized user-facing copy. */
var WebSessionTokenError = class extends SessionTokenError {
	cause;
	constructor(original, message) {
		super(original.failure);
		this.message = message;
		this.name = "WebSessionTokenError";
		this.cause = original;
	}
};
async function refusalCode(response) {
	if (response.status !== 403) return void 0;
	const body = await response.clone().json().catch(() => void 0);
	return classifyWebSessionFailure(response.status, body).code;
}
/**
* Sends one ingest request on the session cookie. `csrf_invalid`, and a 401
* when `retriesLapsedSession` is set, are retried once on a refreshed session
* for the same user and workspace; `workspace_access_denied` drops that
* workspace and is returned as is, never replayed elsewhere; `sso_required`
* is reported and returned.
*/
async function fetchOnWebSession(url, init, scope, ports) {
	const send = async (current) => {
		const { headers, credentials } = await ports.authorize({
			kind: "session",
			session: current.session
		}, {
			target: "ingest",
			method: init.method ?? "GET",
			workspaceId: current.workspaceId
		});
		const merged = new Headers(init.headers);
		for (const [name, value] of Object.entries(headers)) merged.set(name, value);
		return fetch(url, {
			...init,
			headers: merged,
			credentials: new URL(url, location.href).origin === location.origin ? "same-origin" : credentials
		});
	};
	const sendAndReport = async (current) => {
		const response = await send(current);
		const code = await refusalCode(response);
		if (code === "WORKSPACE_ACCESS_DENIED" && current.workspaceId !== void 0) ports.workspaceDenied(current.workspaceId);
		if (code === "SSO_REQUIRED") ports.ssoRequired(current);
		return {
			response,
			code
		};
	};
	const { response, code } = await sendAndReport(scope);
	const lapsed = response.status === 401 && ports.retriesLapsedSession === true;
	if (code !== "CSRF_STALE" && !lapsed || init.body instanceof ReadableStream) return response;
	const fresh = await ports.refresh(scope);
	if (!fresh) return response;
	return ports.retriesLapsedSession === true ? (await sendAndReport(fresh)).response : send(fresh);
}
var provided;
/** Set while the web session is on for this page load; returns its release. */
function provideWebSessionRequests(requests) {
	provided = requests;
	return () => {
		if (provided === requests) provided = void 0;
	};
}
function webSessionRequests() {
	return provided;
}
/** True when the session is on and this tab is signed in on it. */
async function signedInOnWebSession() {
	return await provided?.scope() !== void 0;
}
/** Sends on the signed-in session, or undefined when this tab is not on it. */
async function webSessionSend() {
	const requests = webSessionRequests();
	if (!requests) return void 0;
	const scope = await requests.scope();
	return scope && ((url, init) => requests.send(url, init, scope));
}
/** Undefined unless the session is on and this tab is signed in on it. */
async function webSessionResourceHeader() {
	const requests = provided;
	if (!requests) return void 0;
	const scope = await requests.scope();
	return scope && requests.authorizeResource(scope);
}
// packages/api-client/src/apiTimeouts.ts
/**
* The request bounds `api.fetchApi` enforces, in their own leaf module so that
* a caller which must OUTLAST a request can derive its bound from the same
* numbers instead of restating them.
*
* Deliberately not exported from `api.ts`: `src/scripts/__mocks__/api.ts` is
* the manual mock every `vi.mock('@/scripts/api')` resolves to, and it exports
* only `api` — so a constant read through that path arrives `undefined` and any
* arithmetic on it silently becomes `NaN`. A `setTimeout` armed with `NaN`
* fires immediately, which is exactly the failure a derived timeout must not
* have. Importing from here keeps the real values under a mocked `api`.
*/
/** Ceiling on `ComfyApi.waitForAuthInitialization`, spent before the response timer below is armed. */
var AUTH_INIT_TIMEOUT_MS = 1e4;
/**
* Response-HEADERS timeout for one `fetchApi` attempt — not the body. A 401
* remint clears this timer and arms a fresh one for the retry, so a single
* cloud request can spend it twice (`fetchWithUnifiedRemint`).
*/
var FETCH_RESPONSE_HEADERS_TIMEOUT_MS = 6e4;
// packages/api-client/src/fetchRouteTemplate.ts
var TELEMETRY_SAFE_ROUTE_GROUPS = /* @__PURE__ */ new Set([
	"assets",
	"billing",
	"customers",
	"default_workflow",
	"embeddings",
	"experiment",
	"extensions",
	"features",
	"files",
	"folder_paths",
	"free",
	"global_subgraphs",
	"history",
	"hub",
	"internal",
	"interrupt",
	"jobs",
	"logs",
	"models",
	"node_replacements",
	"object_info",
	"prompt",
	"providers",
	"queue",
	"secrets",
	"settings",
	"system_stats",
	"upload",
	"user",
	"userdata",
	"users",
	"video_metadata",
	"view",
	"view_metadata",
	"workflow_templates",
	"workflows",
	"workspace",
	"workspaces"
]);
/** A route reduced to its allowlisted group, safe to send to telemetry. */
function getFetchRouteTemplate(route) {
	const segments = (route.split(/[?#]/)[0] ?? "").split("/").filter(Boolean);
	const [routeGroup, ...resources] = segments[0] === "api" ? segments.slice(1) : segments;
	if (!routeGroup || !TELEMETRY_SAFE_ROUTE_GROUPS.has(routeGroup)) return "/other";
	return `/${routeGroup}${resources.length ? "/:resource" : ""}`;
}
// packages/api-client/src/retryPolicy.ts
var DEFAULT_RETRY_POLICY = {
	maxAttempts: 3,
	baseDelayMs: 500,
	maxDelayMs: 1e4,
	retryNonIdempotent: false,
	retrySignInRefusal: false
};
/** Sends once: for callers that already retry on their own backoff. */
var NO_RETRY_POLICY = {
	...DEFAULT_RETRY_POLICY,
	maxAttempts: 1
};
var RETRYABLE_STATUSES = /* @__PURE__ */ new Set([
	429,
	502,
	503,
	504
]);
var IDEMPOTENT_METHODS = /* @__PURE__ */ new Set([
	"GET",
	"HEAD",
	"OPTIONS"
]);
function isRetryableStatus(status) {
	return RETRYABLE_STATUSES.has(status);
}
function isIdempotentMethod(method) {
	return IDEMPOTENT_METHODS.has(method.toUpperCase());
}
function canRetryMethod(method, policy = DEFAULT_RETRY_POLICY) {
	return policy.retryNonIdempotent || isIdempotentMethod(method);
}
/** `policy`, also sending a write once more after a sign-in check refusal. */
function withSignInRefusalRetry(policy = DEFAULT_RETRY_POLICY) {
	return {
		...policy,
		retrySignInRefusal: true
	};
}
/** Whether a sign-in check refusal is the only answer that can resend `method`. */
function canRetrySignInRefusal(method, policy = DEFAULT_RETRY_POLICY) {
	return policy.retrySignInRefusal && !canRetryMethod(method, policy);
}
/** Milliseconds a `Retry-After` header asks for (delta-seconds or HTTP-date). */
function parseRetryAfterMs(value, now = Date.now()) {
	const trimmed = value?.trim();
	if (!trimmed) return void 0;
	if (/^\d+$/.test(trimmed)) return Number(trimmed) * 1e3;
	if (!/[a-z]/i.test(trimmed)) return void 0;
	const at = Date.parse(trimmed);
	return Number.isNaN(at) ? void 0 : Math.max(0, at - now);
}
var SIGN_IN_REFUSAL_MAX_SENDS = 2;
var SIGN_IN_REFUSAL_BODY_READ_MAX_MS = 1e3;
async function readBodyWithinCap(readBody) {
	const reading = new AbortController();
	try {
		return await Promise.race([readBody(reading.signal), sleep(SIGN_IN_REFUSAL_BODY_READ_MAX_MS, reading.signal)]);
	} finally {
		reading.abort();
	}
}
var SIGN_IN_CHECK_UNAVAILABLE_MESSAGE = "authentication service unavailable";
/**
* Whether a 503 is cloud's sign-in check refusing a request before any handler ran.
* The message match is temporary: BE-24676 replaces it with a marker from ingest.
*/
async function isSignInCheckRefusal({ status, readRetryAfter, readBody }) {
	if (status !== 503) return false;
	try {
		if (parseRetryAfterMs(readRetryAfter()) === void 0) return false;
		const body = await readBodyWithinCap(readBody);
		const parsed = typeof body === "string" ? JSON.parse(body) : body;
		return typeof parsed === "object" && parsed !== null && "message" in parsed && parsed.message === SIGN_IN_CHECK_UNAVAILABLE_MESSAGE;
	} catch {
		return false;
	}
}
/** Whether to send another attempt, and after how long. */
function nextRetry({ method, status, readRetryAfter, attempt, policy = DEFAULT_RETRY_POLICY, random = Math.random, now = Date.now, signInRefusal = false }) {
	const methodRetries = canRetryMethod(method, policy);
	const refusalRetries = signInRefusal && policy.retrySignInRefusal;
	if (!isRetryableStatus(status) || !(methodRetries || refusalRetries)) return {
		retry: false,
		reason: "not_retryable"
	};
	if (attempt >= (methodRetries ? policy.maxAttempts : Math.min(policy.maxAttempts, SIGN_IN_REFUSAL_MAX_SENDS))) return {
		retry: false,
		reason: "attempts_spent"
	};
	const retryAfterMs = parseRetryAfterMs(readRetryAfter(), now());
	if (retryAfterMs !== void 0 && retryAfterMs > policy.maxDelayMs) return {
		retry: false,
		reason: "retry_after_too_long"
	};
	const ceiling = Math.min(policy.maxDelayMs, policy.baseDelayMs * 2 ** (attempt - 1));
	const jittered = ceiling / 2 + random() * ceiling / 2;
	if (retryAfterMs === void 0) return {
		retry: true,
		delayMs: jittered
	};
	const spread = random() * ceiling / 2;
	return {
		retry: true,
		delayMs: Math.min(policy.maxDelayMs, Math.max(jittered, retryAfterMs + spread))
	};
}
/** The wait before resending a refused write, or `undefined` to send nothing more. */
async function signInRefusalDelayMs({ method, policy = DEFAULT_RETRY_POLICY, random, ...answer }) {
	if (!canRetrySignInRefusal(method, policy)) return void 0;
	const decision = nextRetry({
		method,
		status: answer.status,
		readRetryAfter: answer.readRetryAfter,
		attempt: 1,
		policy,
		random,
		signInRefusal: true
	});
	if (!decision.retry) return void 0;
	return await isSignInCheckRefusal(answer) ? decision.delayMs : void 0;
}
function sleep(ms, signal) {
	return new Promise((resolve, reject) => {
		if (signal?.aborted) {
			reject(signal.reason);
			return;
		}
		const onAbort = () => {
			clearTimeout(timer);
			reject(signal?.reason);
		};
		const timer = setTimeout(() => {
			signal?.removeEventListener("abort", onAbort);
			resolve();
		}, ms);
		signal?.addEventListener("abort", onAbort, { once: true });
	});
}
// packages/api-client/src/statusRetryTelemetry.ts
function isSuccessfulStatus(status) {
	return status !== void 0 && status >= 200 && status < 300;
}
/** The outcome to record for a settled request, or `undefined` for none. */
function classifyStatusRetry({ end, attempts, finalStatus, retryScheduled }) {
	switch (end) {
		case "cancelled": return;
		case "retry_after_too_long": return end;
		case "attempts_spent": return attempts > 1 ? "exhausted" : void 0;
		case "timeout": return retryScheduled ? "timeout_budget" : void 0;
		case "network": return retryScheduled ? "failed" : void 0;
		case "answered":
			if (!retryScheduled) return void 0;
			return isSuccessfulStatus(finalStatus) ? "recovered" : "failed";
	}
}
/** How the loop ended when it stopped on an answer. */
function endForStop(reason) {
	return reason === "not_retryable" ? "answered" : reason;
}
var MAX_EVENTS_PER_KEY_PER_WINDOW = 20;
var BUDGET_WINDOW_MS = 6e4;
var budgetPerKey = /* @__PURE__ */ new Map();
function spendBudget(key) {
	const now = Date.now();
	const budget = budgetPerKey.get(key);
	if (!budget || now - budget.windowStart >= BUDGET_WINDOW_MS) {
		budgetPerKey.set(key, {
			windowStart: now,
			sent: 1
		});
		return true;
	}
	if (budget.sent >= MAX_EVENTS_PER_KEY_PER_WINDOW) return false;
	budget.sent += 1;
	return true;
}
function telemetryHost(host) {
	return host === location.host || host === "comfy.org" || host.endsWith(".comfy.org") ? host : "other";
}
function describeUrl(url) {
	const parsed = new URL(url, location.href);
	return {
		host: telemetryHost(parsed.host),
		route: getFetchRouteTemplate(parsed.pathname)
	};
}
function recordStatusRetry(report) {
	const outcome = classifyStatusRetry(report);
	const telemetry = useTelemetry();
	if (!outcome || !telemetry) return;
	const { host, route } = describeUrl(report.url());
	if (!spendBudget(`${host} ${route} ${outcome}`)) return;
	telemetry.trackFetchStatusRetry({
		transport: report.transport,
		method: report.method.toUpperCase(),
		host,
		route,
		attempts: report.attempts,
		...report.finalStatus !== void 0 && { final_status: report.finalStatus },
		outcome
	});
}
/** Records one settled request that hit a retryable status; never throws. */
function trackStatusRetry(report) {
	try {
		recordStatusRetry(report);
	} catch (error) {
		console.warn("[telemetry] status retry event dropped", error);
	}
}
/** Whether a failed or aborted fetch was the request timeout, the caller, or the network. */
function abortEnd(signal) {
	if (!signal?.aborted) return "network";
	const reason = signal.reason;
	return reason instanceof DOMException && reason.name === "TimeoutError" ? "timeout" : "cancelled";
}
// packages/api-client/src/fetchWithRetry.ts
function requestMethod(input, init) {
	return init.method ?? (input instanceof Request ? input.method : "GET");
}
function requestSignal(input, init) {
	return init.signal ?? (input instanceof Request ? input.signal : void 0);
}
function isReplayable(input, init) {
	return !(init.body instanceof ReadableStream) && !(input instanceof Request && input.bodyUsed);
}
async function fetchWriteAfterRefusal(input, init, method, options) {
	const { policy, fetchImpl = fetch, sleep: sleep$1 = sleep, random } = options;
	const replay = input instanceof Request && input.body !== null ? input.clone() : input;
	const first = await fetchImpl(input, init);
	const delayMs = await signInRefusalDelayMs({
		method,
		status: first.status,
		readRetryAfter: () => first.headers.get("Retry-After"),
		readBody: (signal) => new Response(first.clone().body?.pipeThrough(new TransformStream(), { signal })).json(),
		policy,
		random
	});
	if (delayMs === void 0) return first;
	const signal = requestSignal(input, init);
	await first.body?.cancel().catch(() => void 0);
	const settle = (end, attempts, finalStatus = first.status) => trackStatusRetry({
		transport: "fetch",
		method,
		url: () => input instanceof Request ? input.url : String(input),
		end,
		attempts,
		finalStatus,
		retryScheduled: true
	});
	try {
		await sleep$1(delayMs, signal);
	} catch (error) {
		settle(abortEnd(signal), 1);
		throw error;
	}
	let second;
	try {
		second = await fetchImpl(replay, init);
	} catch (error) {
		settle(abortEnd(signal), 2);
		throw error;
	}
	settle("answered", 2, second.status);
	return second;
}
/**
* `fetch` that retries retryable statuses on idempotent methods, honoring
* `Retry-After`; a policy may opt in a write the sign-in check refused.
*/
async function fetchWithRetry(input, init = {}, options = {}) {
	const { policy, fetchImpl = fetch, sleep: sleep$2 = sleep, random } = options;
	const method = requestMethod(input, init);
	if (canRetrySignInRefusal(method, policy) && isReplayable(input, init)) return fetchWriteAfterRefusal(input, init, method, options);
	if (!canRetryMethod(method, policy) || !isReplayable(input, init)) return fetchImpl(input, init);
	const signal = requestSignal(input, init);
	const template = input instanceof Request && input.body !== null ? input.clone() : void 0;
	let lastRetryStatus;
	const settle = (end, attempts, status) => trackStatusRetry({
		transport: "fetch",
		method,
		url: () => input instanceof Request ? input.url : String(input),
		end,
		attempts,
		finalStatus: status ?? lastRetryStatus,
		retryScheduled: lastRetryStatus !== void 0
	});
	for (let attempt = 1;; attempt++) {
		let response;
		try {
			response = await fetchImpl(template?.clone() ?? input, init);
		} catch (error) {
			settle(abortEnd(signal), attempt);
			throw error;
		}
		const decision = nextRetry({
			method,
			status: response.status,
			readRetryAfter: () => response.headers.get("Retry-After"),
			attempt,
			policy,
			random
		});
		if (!decision.retry) {
			settle(endForStop(decision.reason), attempt, response.status);
			return response;
		}
		lastRetryStatus = response.status;
		await response.body?.cancel().catch(() => void 0);
		try {
			await sleep$2(decision.delayMs, signal);
		} catch (error) {
			settle(abortEnd(signal), attempt);
			throw error;
		}
	}
}
/** Wraps a url-based send so it retries like {@link fetchWithRetry}. */
function retryingSend(send, policy) {
	return (url, init) => fetchWithRetry(url, init, {
		policy,
		fetchImpl: (input, attemptInit) => send(String(input), attemptInit ?? {})
	});
}
// packages/api-client/src/resultItemTypeSchema.ts
var resultItemType = _enum([
	"input",
	"output",
	"temp"
]);
// packages/api-client/src/executionTypes.ts
var zResultItem = object({
	filename: string().optional(),
	subfolder: string().optional(),
	type: resultItemType.optional(),
	display_name: string().optional(),
	id: string().optional(),
	preview_id: string().optional()
});
var zOutputs = object({
	audio: array(zResultItem).optional(),
	images: array(zResultItem).optional(),
	video: array(zResultItem).optional(),
	animated: array(boolean()).optional(),
	text: union([string(), array(string())]).optional()
}).passthrough();
var zRelayedValidationError = zPromptOutputsSkippedNodeError.shape.errors.element;
var zRelayedValidationErrors = array(unknown()).catch([]).transform((errors) => errors.flatMap((error) => {
	const item = zRelayedValidationError.safeParse(error);
	return item.success ? [item.data] : [];
}));
var zRelayedNodeError = object({
	class_type: zPromptOutputsSkippedNodeError.shape.class_type.catch(""),
	dependent_outputs: zPromptOutputsSkippedNodeError.shape.dependent_outputs.catch([]),
	errors: zRelayedValidationErrors
}).catch({
	class_type: "",
	dependent_outputs: [],
	errors: []
});
/** Relayed `node_errors` with every node kept and each part outside the contract emptied. */
var zRelayedNodeErrors = record(string(), zRelayedNodeError);
var zTaskOutput = record(zNodeId, zOutputs);
// packages/api-client/src/jobs/jobTypes.ts
/**
* @fileoverview Jobs API types - Backend job API format
* @module platform/remote/comfyui/jobs/jobTypes
*
* These types represent the jobs API format returned by the backend.
* Jobs API provides a memory-optimized alternative to history API.
*/
var zJobStatus = _enum([
	"pending",
	"in_progress",
	"completed",
	"failed",
	"cancelled",
	"held_budget"
]);
var zPreviewOutput = object({
	filename: string().optional(),
	subfolder: string().optional(),
	type: resultItemType.optional(),
	nodeId: string(),
	mediaType: string(),
	content: string().optional(),
	display_name: string().optional()
}).passthrough();
/**
* Execution error from Jobs API.
* Similar to ExecutionErrorWsMessage but with optional prompt_id/timestamp/executed
* since these may not be present in stored errors or infrastructure-generated errors.
*/
var zExecutionError = object({
	prompt_id: string().optional(),
	timestamp: number().optional(),
	node_id: string(),
	node_type: string(),
	executed: array(string()).optional(),
	exception_message: string(),
	exception_type: string(),
	traceback: array(string()).nullish(),
	current_inputs: unknown().optional(),
	current_outputs: unknown().optional(),
	node_errors: zRelayedNodeErrors.optional().catch(void 0)
}).passthrough();
/**
* Raw job from API - uses passthrough to allow extra fields
*/
var zRawJobListItem = object({
	id: string(),
	status: zJobStatus,
	create_time: number(),
	execution_start_time: number().nullable().optional(),
	execution_end_time: number().nullable().optional(),
	preview_output: zPreviewOutput.nullable().optional(),
	outputs_count: zJobEntry.shape.outputs_count.nullable(),
	previewable_outputs_count: zJobEntry.shape.previewable_outputs_count.nullable(),
	execution_error: zExecutionError.nullable().optional(),
	workflow_id: string().nullable().optional(),
	priority: number().optional(),
	budget_hold: zJobBudgetHold.optional()
}).passthrough();
/**
* Job detail - returned by GET /api/jobs/{job_id} (detail endpoint)
* Includes full workflow and outputs for re-execution and downloads
*/
var zJobDetail = zRawJobListItem.extend({
	workflow: unknown().optional(),
	outputs: zTaskOutput.optional(),
	update_time: number().optional(),
	execution_status: unknown().optional(),
	execution_meta: unknown().optional()
}).passthrough();
var zPaginationInfo = object({
	offset: number(),
	limit: number(),
	total: number(),
	has_more: boolean()
});
var zJobsListResponse = object({
	jobs: array(zRawJobListItem),
	pagination: zPaginationInfo
});
/**
* A single output asset produced by a job, enriched with per-output node
* context (`node_id`, `output_key`, `output_index`) correlated from the job's
* execution outputs by content hash. Node-context fields are null when the
* asset cannot be matched to an output entry.
* Returned by GET /api/jobs/{job_id}/assets.
*/
var zJobOutputAsset = object({
	id: string(),
	name: string(),
	hash: string().nullable().optional(),
	preview_url: string().nullable().optional(),
	mime_type: string().nullable().optional(),
	size: number().nullable().optional(),
	node_id: string().nullable().optional(),
	output_key: string().nullable().optional(),
	output_index: number().nullable().optional(),
	created_at: string().nullable().optional()
}).passthrough();
/**
* Paginated list of a single job's output assets. The envelope is lenient
* where `zJobsListResponse` is strict: the cloud serialiser drops null fields
* (`exclude_none=True`) and this endpoint's pagination convention is
* unconfirmed, so a missing bookkeeping field must degrade to "no more pages"
* rather than reject the payload and silently disable enrichment.
*/
var zJobAssetsResponse = object({
	job_id: string().optional(),
	assets: array(zJobOutputAsset),
	pagination: object({
		offset: number().nullable().optional(),
		limit: number().nullable().optional(),
		total: number().nullable().optional(),
		has_more: boolean().nullable().optional()
	}).optional()
});
/** Schema for workflow container structure in job detail responses */
var zWorkflowContainer = object({
	prompt: unknown().optional(),
	extra_data: object({ extra_pnginfo: object({ workflow: unknown().optional() }).nullish() }).nullish()
});
// packages/api-client/src/jobs/fetchJobs.ts
var JobsApiError = class extends Error {};
/**
* Fetches raw jobs from /jobs endpoint
* @internal
*/
async function fetchJobsRaw(fetchApi, statuses, maxItems = 200, offset = 0, options) {
	const url = `/jobs?status=${statuses.join(",")}&limit=${maxItems}&offset=${offset}${options?.cappedTotal ? "&capped_total=true" : ""}`;
	try {
		const res = await fetchApi(url);
		if (!res.ok) throw new JobsApiError(`Failed to fetch jobs: ${res.status}`);
		const data = zJobsListResponse.parse(await res.json());
		return {
			jobs: data.jobs,
			total: data.pagination.total,
			offset: data.pagination.offset,
			limit: data.pagination.limit,
			hasMore: data.pagination.has_more
		};
	} catch (error) {
		if (options?.throwOnError) throw error;
		console.error("[Jobs API] Error fetching jobs:", error);
		return {
			jobs: [],
			total: 0,
			offset,
			limit: maxItems,
			hasMore: false
		};
	}
}
var QUEUE_PRIORITY_BASE = 1e6;
/**
* Assigns synthetic priority to jobs.
* Only assigns if job doesn't already have a server-provided priority.
*/
function assignPriority(jobs, basePriority) {
	return jobs.map((job, index) => ({
		...job,
		priority: job.priority ?? basePriority - index
	}));
}
/**
* Fetches history (terminal state jobs: completed, failed, cancelled)
* Assigns synthetic priority starting from total (lower than queue jobs).
*/
async function fetchHistory(fetchApi, maxItems = 200, offset = 0, options) {
	const { jobs } = await fetchHistoryPage(fetchApi, maxItems, offset, options);
	return jobs;
}
/**
* Fetches one page of history with server-provided pagination metadata.
*/
async function fetchHistoryPage(fetchApi, maxItems = 200, offset = 0, options) {
	const result = await fetchJobsRaw(fetchApi, [
		"completed",
		"failed",
		"cancelled"
	], maxItems, offset, options);
	return {
		jobs: assignPriority(result.jobs, result.total - result.offset),
		total: result.total,
		offset: result.offset,
		limit: result.limit,
		hasMore: result.hasMore
	};
}
/**
* Fetches queue (in_progress + pending jobs)
* Pending jobs get highest priority, then running jobs.
*/
async function fetchQueue(fetchApi, options) {
	const { jobs } = await fetchJobsRaw(fetchApi, ["in_progress", "pending"], 200, 0, options);
	const running = jobs.filter((j) => j.status === "in_progress");
	const pending = jobs.filter((j) => j.status === "pending");
	return {
		Running: assignPriority(running, QUEUE_PRIORITY_BASE + running.length),
		Pending: assignPriority(pending, QUEUE_PRIORITY_BASE + running.length + pending.length)
	};
}
/** Fetches jobs held by a hard budget cap; rejects when the read fails. */
async function fetchHeldJobs(fetchApi) {
	const { jobs } = await fetchJobsRaw(fetchApi, ["held_budget"], 200, 0, { throwOnError: true });
	return assignPriority(jobs, QUEUE_PRIORITY_BASE);
}
/**
* Fetches full job details from /jobs/{job_id}
*/
async function fetchJobDetail(fetchApi, jobId, signal) {
	try {
		const res = await fetchApi(`/jobs/${encodeURIComponent(jobId)}`, { signal });
		if (!res.ok) {
			console.warn(`Job not found for job ${jobId}`);
			return;
		}
		return zJobDetail.parse(await res.json());
	} catch (error) {
		if (signal?.aborted) return void 0;
		console.error(`Failed to fetch job detail for job ${jobId}:`, error);
		return;
	}
}
var JOB_ASSETS_PAGE_SIZE = 500;
var JOB_ASSETS_MAX_PAGES = 20;
/**
* Fetches all output assets for a job from GET /api/jobs/{job_id}/assets,
* paginating internally. Each asset carries a real asset id plus per-output
* node context (node_id, output_key, output_index) resolved server-side by
* content hash. Degrades to whatever was accumulated on any failure (e.g. the
* endpoint is unavailable on non-cloud distributions) so callers can still
* render; `complete` is false whenever pages are known to be missing, so a
* truncated list is distinguishable from a full one and callers can decline to
* cache it.
*/
async function fetchJobAssets(fetchApi, jobId) {
	const assets = [];
	let offset = 0;
	try {
		for (let page = 0; page < JOB_ASSETS_MAX_PAGES; page++) {
			const res = await fetchApi(`/jobs/${encodeURIComponent(jobId)}/assets?limit=${JOB_ASSETS_PAGE_SIZE}&offset=${offset}`);
			if (!res.ok) {
				console.warn(`[Jobs API] Failed to fetch assets for job ${jobId}: ${res.status}`);
				return {
					assets,
					complete: false
				};
			}
			const data = zJobAssetsResponse.parse(await res.json());
			assets.push(...data.assets);
			if (!(data.pagination?.has_more ?? false)) return {
				assets,
				complete: true
			};
			if (data.assets.length === 0) {
				console.warn(`[Jobs API] Job ${jobId} assets page reported has_more with an empty page; stopping pagination`);
				return {
					assets,
					complete: false
				};
			}
			offset += data.assets.length;
		}
	} catch (error) {
		console.error(`Failed to fetch assets for job ${jobId}:`, error);
		return {
			assets,
			complete: false
		};
	}
	console.warn(`[Jobs API] Job ${jobId} assets pagination hit the ${JOB_ASSETS_MAX_PAGES}-page cap; returning a truncated list`);
	return {
		assets,
		complete: false
	};
}
async function extractWorkflow(job) {
	const parsed = zWorkflowContainer.safeParse(job?.workflow);
	if (!parsed.success) return void 0;
	const rawWorkflow = parsed.data.extra_data?.extra_pnginfo?.workflow;
	if (!rawWorkflow) return void 0;
	return await validateComfyWorkflow(rawWorkflow, (error) => {
		console.warn("[extractWorkflow] Workflow validation failed:", error);
	}) ?? void 0;
}
function extractApiPrompt(job) {
	const parsed = zWorkflowContainer.safeParse(job?.workflow);
	if (!parsed.success) return void 0;
	const embeddedWorkflow = parsed.data.extra_data?.extra_pnginfo?.workflow;
	if (embeddedWorkflow !== void 0 && embeddedWorkflow !== null) return;
	return parsed.data.prompt;
}
// packages/api-client/src/resumeHeldJobs.ts
var RESUME_BATCH_LIMIT = 100;
async function postResume(fetchApi, body) {
	const res = await fetchApi("/billing/budgets/held-jobs/resume", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body)
	}).catch(() => void 0);
	if (!res) return {
		ok: false,
		reason: "unreachable",
		status: 0
	};
	if (!res.ok) return {
		ok: false,
		reason: "rejected",
		status: res.status
	};
	const parsed = zBudgetHeldJobsResumeResult.safeParse(await res.json().catch(() => void 0));
	return parsed.success ? {
		ok: true,
		...parsed.data
	} : {
		ok: false,
		reason: "malformed",
		status: res.status
	};
}
async function* pagesForIds(fetchApi, jobIds) {
	for (const ids of chunk(jobIds, RESUME_BATCH_LIMIT)) yield await postResume(fetchApi, { job_ids: ids });
}
async function* pagesForAllHeld(fetchApi) {
	let cursor;
	do {
		const page = await postResume(fetchApi, cursor ? { cursor } : {});
		yield page;
		cursor = page.ok && page.more_held ? page.next_cursor : void 0;
	} while (cursor);
}
async function collectPages(pages) {
	const resumedPages = [];
	const completed = () => ({
		resumed: resumedPages.flatMap((page) => page.resumed),
		not_resumed: resumedPages.flatMap((page) => page.not_resumed)
	});
	for await (const page of pages) {
		if (!page.ok) return {
			...page,
			...completed()
		};
		resumedPages.push(page);
	}
	return {
		ok: true,
		...completed()
	};
}
/**
* Resumes the given held jobs, or with no ids every held job the caller may
* resume, following `next_cursor` while `more_held`.
*/
function resumeHeldJobs(fetchApi, jobIds) {
	return collectPages(jobIds?.length ? pagesForIds(fetchApi, jobIds) : pagesForAllHeld(fetchApi));
}
// packages/api-client/src/ComfyApi.ts
var SERVER_FEATURE_FLAGS_TIMEOUT_MS = 5e3;
var POLICY_VIOLATION_CLOSE_CODE = 1008;
/** A 401: the server ended the session. */
var UnauthorizedError = class extends Error {
	status = 401;
};
/** A 409 on a create-only user data write: the file already exists. */
var UserDataExistsError = class extends Error {
	status = 409;
};
var CLIENT_ID_STORAGE_KEY = "clientId";
var reportedClientIdStorageFailure = false;
function withClientIdStorage(access) {
	try {
		return access(window.sessionStorage);
	} catch (cause) {
		if (!reportedClientIdStorageFailure) {
			reportedClientIdStorageFailure = true;
			reportError(cause, {
				errorType: "failure_accessing_client_id_storage",
				surface: "platform",
				level: "warning"
			});
		}
		return;
	}
}
var deprecationWarned = { getAuthStore: false };
function addHeaderEntry(headers, key, value) {
	if (Array.isArray(headers)) headers.push([key, value]);
	else if (headers instanceof Headers) headers.set(key, value);
	else headers[key] = value;
}
var PromptExecutionError = class extends Error {
	response;
	status;
	/** The `Retry-After` header the refusal was served with, as received. */
	retryAfter;
	constructor(response, status, retryAfter) {
		super("Prompt execution failed");
		this.response = response;
		this.status = status;
		this.retryAfter = retryAfter;
	}
	toString() {
		let message = "";
		const error = this.response.error;
		if (typeof error === "string") message += error;
		else if (typeof error === "object" && error !== null) {
			const errorMessage = "message" in error ? error.message : void 0;
			const errorDetails = "details" in error ? error.details : void 0;
			if (typeof errorMessage === "string") {
				message += errorMessage;
				if (typeof errorDetails === "string" && errorDetails) message += ": " + errorDetails;
			}
		}
		if (!message && typeof this.response.message === "string") message += this.response.message;
		for (const [_, nodeError] of Object.entries(this.response.node_errors ?? [])) {
			message += "\n" + nodeError.class_type + ":";
			for (const errorReason of nodeError.errors) {
				message += "\n    - " + errorReason.message;
				if (errorReason.details) message += ": " + errorReason.details;
			}
		}
		return message;
	}
};
function readLaunchContext(isCloud) {
	return {
		host: location.host,
		base: isCloud ? "" : location.pathname.split("/").slice(0, -1).join("/"),
		initialClientId: withClientIdStorage((storage) => storage.getItem(CLIENT_ID_STORAGE_KEY)) ?? null
	};
}
var ComfyApi$1 = class extends EventTarget {
	static {
		__name(this, "ComfyApi");
	}
	ports;
	_registered = /* @__PURE__ */ new Set();
	/**
	* Maps an original event listener to its error-guarded wrapper, so that
	* {@link removeEventListener} can match the wrapper installed by
	* {@link addEventListener}. Keyed weakly so wrappers are GC'd with listeners.
	*/
	_listenerWrappers = /* @__PURE__ */ new WeakMap();
	launchContext;
	/**
	* The current client id from websocket status updates.
	*/
	clientId;
	/**
	* The current user id.
	*/
	user;
	socket = null;
	/**
	* Monotonic id bumped by every createSocket() attempt. Because createSocket()
	* holds `this.socket === null` across its async token fetch, two attempts can
	* overlap (an identity reset racing the close-handler's reconnect, or two
	* resets in quick succession). Each attempt captures its generation and, once
	* its awaits settle, only proceeds if it is still the latest — so the newest
	* identity always wins and superseded attempts never open a leaked socket.
	*/
	socketGeneration = 0;
	socketRetryDelayMs = 1e3;
	consecutiveFailedConnects = 0;
	lastServerCloseReason;
	revokedSocketEnded = false;
	authProvider = anonymousApiAuthProvider;
	reportedUnknownMessageTypes = /* @__PURE__ */ new Set();
	/**
	* Get feature flags supported by this frontend client.
	* Returns a copy to prevent external modification.
	*/
	getClientFeatureFlags() {
		return { ...clientFeatureFlags_default };
	}
	/**
	* Feature flags received from the backend server.
	*/
	serverFeatureFlags = ref({});
	/**
	* Whether feature-flag negotiation for the current socket has settled: the
	* server delivered a map, or delivery was abandoned (5s timeout, or the
	* socket closed first). Not monotonic: each replacement socket resets it to
	* false, so it can flip repeatedly while a connection is reconnecting. True
	* does not imply the map is non-empty, and after {@link resetSocket}
	* {@link serverFeatureFlags} still holds the previous identity's map until
	* the next `feature_flags` message replaces it.
	*/
	serverFeatureFlagsSettled = ref(false);
	/**
	* The auth token for the comfy org account if the user is logged in.
	* This is only used for {@link queuePrompt} now. It is not directly
	* passed as parameter to the function because some custom nodes are hijacking
	* {@link queuePrompt} improperly, which causes extra parameters to be lost
	* in the function call chain.
	*
	* Ref: https://cs.comfy.org/search?q=context:global+%22api.queuePrompt+%3D%22&patternType=keyword&sm=0
	*
	* TODO: Move this field to parameter of {@link queuePrompt} once all
	* custom nodes are patched.
	*/
	authToken;
	/**
	* The API key for the comfy org account if the user logged in via API key.
	*/
	apiKey;
	loadedReleaseId;
	constructor(ports) {
		super();
		this.ports = ports;
		this.user = "";
	}
	/**
	* Snapshots the page host, base path, and stored client id. Runs on first
	* use; the bootstrap calls it before routing can change the location.
	*/
	captureLaunchContext() {
		this.launchContext ??= readLaunchContext(this.ports.isCloud);
	}
	get capturedLaunchContext() {
		this.launchContext ??= readLaunchContext(this.ports.isCloud);
		return this.launchContext;
	}
	get api_host() {
		return this.capturedLaunchContext.host;
	}
	set api_host(host) {
		this.launchContext = {
			...this.capturedLaunchContext,
			host
		};
	}
	get api_base() {
		return this.capturedLaunchContext.base;
	}
	set api_base(base) {
		this.launchContext = {
			...this.capturedLaunchContext,
			base
		};
	}
	/** The client id from the initial session storage. */
	get initialClientId() {
		return this.capturedLaunchContext.initialClientId;
	}
	set initialClientId(initialClientId) {
		this.launchContext = {
			...this.capturedLaunchContext,
			initialClientId
		};
	}
	internalURL(route) {
		return this.api_base + "/internal" + route;
	}
	apiURL(route) {
		const requests = webSessionRequests();
		return this.unscopedApiURL(requests ? scopeMediaRoute(route, requests.workspaceId()) : route);
	}
	/** For requests whose headers already name the workspace. */
	unscopedApiURL(route) {
		if (route.startsWith("/api")) return this.api_base + route;
		return this.api_base + "/api" + route;
	}
	fileURL(route) {
		return this.api_base + route;
	}
	/**
	* Installs the credentials source for every request and socket connection.
	* Called once by the composition root; requests made before that are
	* anonymous.
	*/
	setAuthProvider(provider) {
		this.authProvider = provider;
	}
	async webSessionScope() {
		const requests = webSessionRequests();
		const scope = await requests?.scope();
		return requests && scope ? {
			requests,
			scope
		} : void 0;
	}
	async getWebSessionSend() {
		const onSession = await this.webSessionScope();
		return onSession && this.sendOn(onSession);
	}
	sendOn({ requests, scope }, retryPolicy) {
		return retryingSend((url, init) => requests.send(url, init, scope), withSignInRefusalRetry(retryPolicy));
	}
	async resolveCloudAuth() {
		await this.authProvider.waitForInitialization();
		const onSession = await this.webSessionScope();
		return onSession ? { onSession } : { authHeader: await this.authProvider.getAuthHeader() };
	}
	/** The credential headers {@link fetchApi} attaches to a request with this method; empty off-cloud or signed out. */
	async getRequestAuthHeaders({ method = "GET" } = {}) {
		if (!this.ports.isCloud) return {};
		const auth = await this.resolveCloudAuth();
		if ("onSession" in auth) {
			const { requests, scope } = auth.onSession;
			return { ...await requests.ingestHeaders(scope, method) };
		}
		return { ...auth.authHeader };
	}
	/**
	* @deprecated Use {@link getRequestAuthHeaders}. Undefined off-cloud.
	*/
	async getAuthStore() {
		if (!deprecationWarned.getAuthStore) {
			deprecationWarned.getAuthStore = true;
			console.warn("api.getAuthStore() is deprecated. Use api.getRequestAuthHeaders({ method }) instead.");
		}
		if (!this.ports.isCloud) return void 0;
		return {
			getAuthHeader: async () => {
				const headers = await this.getRequestAuthHeaders({ method: "POST" });
				return Object.keys(headers).length > 0 ? headers : null;
			},
			getAuthToken: () => this.authProvider.getAuthToken()
		};
	}
	/** Sends a same-origin request on the web session; undefined when this tab is not on it. */
	async fetchOnWebSession(url, init) {
		return (await this.getWebSessionSend())?.(url, init);
	}
	/**
	* Adds today's token header, reporting the scheme that was actually used and
	* whether a 401 may be re-minted.
	*
	* The scheme is returned rather than assumed by the caller because this helper
	* is the only place that knows whether a header was obtained: it reports
	* `authHeader !== null` through `onAuthHeader` and attaches nothing when auth
	* is unavailable. A caller that announced `cloud-auth-header` on entry to this
	* path would misreport exactly the unauthenticated case PM-1802 is about.
	*/
	async addCloudAuthHeader(headers, authHeader, onAuthHeader) {
		onAuthHeader?.(authHeader !== null);
		if (!authHeader) return {
			scheme: "none",
			credential: "none",
			unifiedRetryOn401: false
		};
		for (const [key, value] of Object.entries(authHeader)) addHeaderEntry(headers, key, value);
		return {
			scheme: "cloud-auth-header",
			credential: authCredentialOf(authHeader),
			unifiedRetryOn401: await this.authProvider.shouldRetryOn401()
		};
	}
	async fetchApi(route, options) {
		const { timeoutMs = FETCH_RESPONSE_HEADERS_TIMEOUT_MS, onAuthHeader, onAuthScheme, onAuthCredential, skipStatusRetry, ...requestOptions } = options ?? {};
		const retryPolicy = skipStatusRetry ? NO_RETRY_POLICY : void 0;
		const headers = requestOptions.headers ?? {};
		let unifiedRetryOn401 = false;
		let sendOnWebSession;
		if (this.ports.isCloud) {
			const auth = await this.resolveCloudAuth();
			if ("onSession" in auth) {
				sendOnWebSession = this.sendOn(auth.onSession, retryPolicy);
				onAuthHeader?.(true);
				onAuthScheme?.("web-session");
				notifyAuthCredential(onAuthCredential, "session-cookie");
			} else {
				const cloudAuth = await this.addCloudAuthHeader(headers, auth.authHeader, onAuthHeader);
				unifiedRetryOn401 = cloudAuth.unifiedRetryOn401;
				onAuthScheme?.(cloudAuth.scheme);
				notifyAuthCredential(onAuthCredential, cloudAuth.credential);
			}
		} else {
			onAuthHeader?.(false);
			onAuthScheme?.("none");
			notifyAuthCredential(onAuthCredential, "none");
		}
		addHeaderEntry(headers, "Comfy-User", this.user);
		const timeout = timeoutMs === null ? null : {
			controller: new AbortController(),
			duration: timeoutMs
		};
		const timeoutId = timeout ? setTimeout(() => {
			const method = (requestOptions.method ?? "GET").toUpperCase();
			const routeTemplate = getFetchRouteTemplate(route);
			addBreadcrumb({
				category: "fetch",
				message: `Timeout on ${method} ${routeTemplate}`,
				level: "warning",
				data: { timeout_ms: timeout.duration }
			});
			useTelemetry()?.trackFetchTimeout({
				route: routeTemplate,
				method,
				timeout_ms: timeout.duration
			});
			timeout.controller.abort(new DOMException("Fetch timeout", "TimeoutError"));
		}, timeout.duration) : void 0;
		const signal = requestOptions.signal && timeout ? combineAbortSignals([requestOptions.signal, timeout.controller.signal]) : requestOptions.signal ?? timeout?.controller.signal;
		let retryTimeoutId;
		const retrySignalLifecycle = timeout ? {
			clearInitialTimeout: () => {
				if (timeoutId !== void 0) clearTimeout(timeoutId);
			},
			createSignal: () => {
				const retryController = new AbortController();
				retryTimeoutId = setTimeout(() => {
					const method = (requestOptions.method ?? "GET").toUpperCase();
					const routeTemplate = getFetchRouteTemplate(route);
					addBreadcrumb({
						category: "fetch",
						message: `Timeout on ${method} ${routeTemplate}`,
						level: "warning",
						data: { timeout_ms: timeout.duration }
					});
					useTelemetry()?.trackFetchTimeout({
						route: routeTemplate,
						method,
						timeout_ms: timeout.duration
					});
					retryController.abort(new DOMException("Fetch timeout", "TimeoutError"));
				}, timeout.duration);
				return requestOptions.signal ? combineAbortSignals([requestOptions.signal, retryController.signal]) : retryController.signal;
			}
		} : void 0;
		const init = {
			cache: "no-cache",
			...requestOptions,
			headers,
			signal
		};
		return (sendOnWebSession ? sendOnWebSession(this.unscopedApiURL(route), init) : this.authProvider.fetch(this.apiURL(route), init, unifiedRetryOn401, retrySignalLifecycle, retryPolicy)).finally(() => {
			if (timeoutId !== void 0) clearTimeout(timeoutId);
			if (retryTimeoutId !== void 0) clearTimeout(retryTimeoutId);
		});
	}
	/**
	* Wraps an event listener so an exception thrown by it — most often from a
	* third-party custom node — is caught and logged instead of surfacing as an
	* unhandled error in global telemetry (which RUM captures as a high-volume,
	* non-actionable error). Native EventTarget already isolates listeners from
	* one another; this only changes where the error goes.
	*
	* The same original listener always maps to the same wrapper, so
	* {@link removeEventListener} still matches. Logged at `warn` level on
	* purpose: RUM collects `console.error` by default, which would re-introduce
	* the noise this guard removes.
	*/
	wrapListener(callback) {
		if (!callback) return callback;
		let wrapped = this._listenerWrappers.get(callback);
		if (!wrapped) {
			const logError = (event, error) => console.warn(`[ComfyApi] Uncaught error in "${event.type}" event listener:`, error);
			wrapped = function(event) {
				try {
					const result = typeof callback === "function" ? callback.call(this, event) : callback.handleEvent(event);
					if (result != null && typeof result.then === "function") Promise.resolve(result).catch((error) => logError(event, error));
				} catch (error) {
					logError(event, error);
				}
			};
			this._listenerWrappers.set(callback, wrapped);
		}
		return wrapped;
	}
	/**
	* Looks up the guarded wrapper for a listener without creating one — used on
	* the remove path so a never-registered callback does not leave a stray
	* WeakMap entry. Falls back to the original callback (a harmless no-op).
	*/
	getWrappedListener(callback) {
		if (!callback) return callback;
		return this._listenerWrappers.get(callback) ?? callback;
	}
	addEventListener(type, callback, options) {
		super.addEventListener(type, this.wrapListener(callback), options);
		this._registered.add(type);
	}
	removeEventListener(type, callback, options) {
		super.removeEventListener(type, this.getWrappedListener(callback), options);
	}
	addCustomEventListener(type, callback, options) {
		super.addEventListener(type, this.wrapListener(callback), options);
		this._registered.add(type);
	}
	removeCustomEventListener(type, callback, options) {
		super.removeEventListener(type, this.getWrappedListener(callback), options);
	}
	dispatchCustomEvent(type, detail) {
		const event = detail === void 0 ? new CustomEvent(type) : new CustomEvent(type, { detail });
		return super.dispatchEvent(event);
	}
	/** @deprecated Use {@link dispatchCustomEvent}. */
	dispatchEvent(event) {
		return super.dispatchEvent(event);
	}
	/**
	* Poll status  for colab and other things that don't support websockets.
	*/
	_pollQueue() {
		setInterval(async () => {
			try {
				const status = await (await this.fetchApi("/prompt")).json();
				this.dispatchCustomEvent("status", status);
			} catch {
				this.dispatchCustomEvent("status", null);
			}
		}, 1e3);
	}
	/** False when the web session is on and no one is signed in to open it. */
	async addSocketAuth(params, request) {
		const requests = webSessionRequests();
		const sessionScope = requests && await requests.scope();
		if (sessionScope?.workspaceId) params.set("workspace_id", sessionScope.workspaceId);
		if (sessionScope) return true;
		const authToken = await this.authProvider.getAuthToken(request);
		if (authToken) params.set("token", authToken);
		return !requests || params.has("token");
	}
	/** The cloud socket's auth params; null when no one is signed in to open it. */
	async socketAuthParams() {
		const params = new URLSearchParams();
		return await this.addSocketAuth(params) ? params : null;
	}
	async createSocket(isReconnect) {
		if (this.socket) return;
		if (!isReconnect) this.socketRetryDelayMs = 1e3;
		const generation = ++this.socketGeneration;
		let opened = false;
		const existingSession = window.name;
		const params = new URLSearchParams();
		if (existingSession) params.set("clientId", existingSession);
		const forceRefresh = this.ports.isCloud && this.lastServerCloseReason === "auth_revoked";
		const authenticated = !this.ports.isCloud || await this.addSocketAuth(params, { forceRefresh });
		const sessionRequests = this.ports.isCloud && authenticated && !params.has("token") ? webSessionRequests() : void 0;
		const revokedRetry = forceRefresh && !sessionRequests;
		if (revokedRetry && !params.has("token")) {
			if (generation === this.socketGeneration) {
				const delayMs = socketReconnectDelayMs({
					isCloud: true,
					opened: false,
					failedConnects: this.consecutiveFailedConnects++
				});
				setTimeout(async () => {
					if (generation !== this.socketGeneration || this.socket) return;
					await this.createSocket(true);
				}, delayMs);
			}
			return;
		}
		if (!authenticated) return;
		const baseUrl = `${window.location.protocol === "https:" ? "wss" : "ws"}://${this.api_host}${this.api_base}/ws`;
		const query = params.toString();
		const wsUrl = query ? `${baseUrl}?${query}` : baseUrl;
		if (generation !== this.socketGeneration) return;
		const socket = new WebSocket(wsUrl);
		this.socket = socket;
		this.serverFeatureFlagsSettled.value = false;
		socket.binaryType = "arraybuffer";
		const settleTimer = setTimeout(() => {
			if (this.socket === socket && !this.serverFeatureFlagsSettled.value) this.serverFeatureFlagsSettled.value = true;
		}, SERVER_FEATURE_FLAGS_TIMEOUT_MS);
		socket.addEventListener("open", () => {
			if (this.socket !== socket) return;
			opened = true;
			this.socketRetryDelayMs = 1e3;
			this.consecutiveFailedConnects = 0;
			this.lastServerCloseReason = void 0;
			socket.send(JSON.stringify({
				type: "feature_flags",
				data: this.getClientFeatureFlags()
			}));
			if (isReconnect || this.revokedSocketEnded) {
				this.revokedSocketEnded = false;
				this.dispatchCustomEvent("reconnected");
			}
		});
		socket.addEventListener("error", () => {
			if (this.socket !== socket) return;
			socket.close();
			if (!sessionRequests && !isReconnect && !opened) this._pollQueue();
		});
		socket.addEventListener("close", (event) => {
			if (this.socket !== socket) return;
			this.serverFeatureFlagsSettled.value = true;
			clearTimeout(settleTimer);
			const closeReason = event.code === POLICY_VIOLATION_CLOSE_CODE ? event.reason : void 0;
			if (revokedRetry && opened && closeReason === "auth_revoked") {
				this.dispatchCustomEvent("status", null);
				this.dispatchCustomEvent("reconnecting");
				this.endRevokedSocket();
				return;
			}
			this.lastServerCloseReason = revokedRetry && !opened ? "auth_revoked" : closeReason;
			const recoverSession = sessionRequests && !opened;
			const delayMs = recoverSession ? this.socketRetryDelayMs : socketReconnectDelayMs({
				isCloud: this.ports.isCloud,
				opened,
				failedConnects: this.consecutiveFailedConnects
			});
			if (!opened) this.consecutiveFailedConnects++;
			if (recoverSession) this.socketRetryDelayMs = Math.min(delayMs * 2, 6e4);
			setTimeout(async () => {
				if (this.socket !== socket) return;
				if (recoverSession) {
					await sessionRequests.refreshSession();
					if (this.socket !== socket) return;
				}
				this.socket = null;
				await this.createSocket(true);
			}, delayMs);
			if (opened) {
				this.dispatchCustomEvent("status", null);
				this.dispatchCustomEvent("reconnecting");
			}
		});
		socket.addEventListener("message", (event) => {
			if (this.socket !== socket) return;
			try {
				if (event.data instanceof ArrayBuffer) {
					const view = new DataView(event.data);
					const eventType = view.getUint32(0);
					switch (eventType) {
						case 3:
							try {
								const decoder3 = new TextDecoder();
								const rawData = event.data.slice(4);
								const rawView = new DataView(rawData);
								let offset = 0;
								let promptId;
								if (this.serverSupportsFeature("supports_progress_text_metadata")) {
									const promptIdLength = rawView.getUint32(offset);
									offset += 4;
									promptId = decoder3.decode(rawData.slice(offset, offset + promptIdLength));
									offset += promptIdLength;
								}
								const nodeIdLength = rawView.getUint32(offset);
								offset += 4;
								const nodeId = decoder3.decode(rawData.slice(offset, offset + nodeIdLength));
								offset += nodeIdLength;
								const text = decoder3.decode(rawData.slice(offset));
								this.dispatchCustomEvent("progress_text", {
									nodeId,
									text,
									...promptId !== void 0 && { prompt_id: promptId }
								});
							} catch (e) {
								console.warn("Failed to parse progress_text binary message", e);
							}
							break;
						case 1: {
							const imageType = view.getUint32(4);
							const imageData = event.data.slice(8);
							const imageBlob = new Blob([imageData], { type: imageType === 2 ? "image/png" : "image/jpeg" });
							this.dispatchCustomEvent("b_preview", imageBlob);
							break;
						}
						case 4: {
							const decoder4 = new TextDecoder();
							const metadataLength = view.getUint32(4);
							const metadataBytes = event.data.slice(8, 8 + metadataLength);
							const metadata = JSON.parse(decoder4.decode(metadataBytes));
							const imageData4 = event.data.slice(8 + metadataLength);
							const imageMime4 = metadata.image_type;
							const imageBlob4 = new Blob([imageData4], { type: imageMime4 });
							this.dispatchCustomEvent("b_preview_with_metadata", {
								blob: imageBlob4,
								nodeId: metadata.node_id,
								displayNodeId: metadata.display_node_id,
								parentNodeId: metadata.parent_node_id,
								realNodeId: metadata.real_node_id,
								jobId: metadata.prompt_id,
								workflowId: metadata.workflow_id
							});
							this.dispatchCustomEvent("b_preview", imageBlob4);
							break;
						}
						default: console.error(`Unknown binary websocket message of type ${eventType}`);
					}
				} else {
					const msg = JSON.parse(event.data);
					switch (msg.type) {
						case "status":
							if (msg.data.sid) {
								const clientId = msg.data.sid;
								this.clientId = clientId;
								window.name = clientId;
								withClientIdStorage((storage) => storage.setItem(CLIENT_ID_STORAGE_KEY, clientId));
							}
							this.dispatchCustomEvent("status", msg.data.status ?? null);
							break;
						case "executing":
							this.dispatchCustomEvent("executing", msg.data.display_node || msg.data.node);
							break;
						case "execution_start":
						case "execution_error":
						case "execution_interrupted":
						case "execution_cached":
						case "execution_success":
						case "prompt_outputs_skipped":
						case "progress":
						case "progress_state":
						case "executed":
						case "promptQueued":
						case "logs":
						case "b_preview":
						case "notification":
						case "billing_status":
							this.dispatchCustomEvent(msg.type, msg.data);
							break;
						case "graphChanged":
							this.dispatchCustomEvent("graphChanged", msg.data);
							this.dispatchCustomEvent("autoQueueGraphChanged");
							break;
						case "autoQueueGraphChanged":
							this.dispatchCustomEvent("autoQueueGraphChanged");
							break;
						case "feature_flags":
							this.serverFeatureFlags.value = msg.data;
							this.serverFeatureFlagsSettled.value = true;
							this.dispatchCustomEvent("feature_flags", msg.data);
							break;
						case "agent_status":
							this.serverFeatureFlags.value = {
								...this.serverFeatureFlags.value,
								agent: msg.data
							};
							this.dispatchCustomEvent("agent_status", msg.data);
							break;
						default: if (this._registered.has(msg.type)) super.dispatchEvent(new CustomEvent(msg.type, { detail: msg.data }));
						else if (!this.reportedUnknownMessageTypes.has(msg.type)) {
							this.reportedUnknownMessageTypes.add(msg.type);
							console.error(`Unknown message type ${msg.type}`);
						}
					}
				}
			} catch (error) {
				console.warn("Unhandled message:", event.data, error);
			}
		});
	}
	/**
	* Initialises sockets and realtime updates
	*/
	async init() {
		await this.createSocket();
	}
	/**
	* Tears down the active realtime socket and reconnects, re-authenticating
	* with the currently active account's token. Invoked on a direct identity
	* change so a tab cannot keep receiving the previous account's realtime
	* events over a handshake that was authenticated as that account.
	*/
	async resetSocket() {
		this.clientId = void 0;
		window.name = "";
		withClientIdStorage((storage) => storage.removeItem(CLIENT_ID_STORAGE_KEY));
		const { agent: _previousAgent, ...features } = this.serverFeatureFlags.value;
		this.serverFeatureFlags.value = features;
		await this.replaceSocket();
	}
	/**
	* Re-handshakes the socket for the same account, keeping its client id, so
	* a new web session workspace takes effect. Does nothing before init().
	*/
	async reconnectSocket() {
		if (this.socketGeneration === 0) return;
		await this.replaceSocket();
	}
	endRevokedSocket() {
		this.socket = null;
		this.lastServerCloseReason = void 0;
		this.revokedSocketEnded = true;
		this.dispatchCustomEvent("revokedSocketEnded");
	}
	async replaceSocket() {
		const previous = this.socket;
		this.serverFeatureFlagsSettled.value = false;
		this.consecutiveFailedConnects = 0;
		this.lastServerCloseReason = void 0;
		this.socket = null;
		if (previous && previous.readyState !== WebSocket.CLOSED) try {
			previous.close();
		} catch {}
		await this.createSocket();
	}
	/**
	* Gets a list of extension urls
	*/
	async getExtensions() {
		const resp = await this.fetchApi("/extensions", { cache: "no-store" });
		return zGetExtensionsResponse.parse(await resp.json());
	}
	/**
	* Gets the available workflow templates from custom nodes.
	* @returns A map of custom_node names and associated template workflow names.
	*/
	async getWorkflowTemplates() {
		return await (await this.fetchApi("/workflow_templates")).json();
	}
	/**
	* Gets the index of core workflow templates.
	* @param locale Optional locale code (e.g., 'en', 'fr', 'zh') to load localized templates
	*/
	async getCoreWorkflowTemplates(locale) {
		const fileName = locale && locale !== "en" ? `index.${locale}.json` : "index.json";
		try {
			const res = await axios.get(this.fileURL(`/templates/${fileName}`));
			return String(res.headers["content-type"] ?? "").includes("application/json") ? res.data : [];
		} catch (error) {
			if (locale && locale !== "en") {
				console.warn(`Localized templates for '${locale}' not found, falling back to English`);
				return this.getCoreWorkflowTemplates();
			}
			console.error("Error loading core workflow templates:", error);
			return [];
		}
	}
	/**
	* Gets a list of embedding names
	* @throws When the request fails or the response does not match the schema
	*/
	async getEmbeddings() {
		const resp = await this.fetchApi("/embeddings", { cache: "no-store" });
		if (!resp.ok) throw new Error(`Failed to fetch /embeddings: ${resp.status}`);
		return zGetEmbeddingsResponse.parse(await resp.json());
	}
	/**
	* Loads node object definitions for the graph
	* @returns The node definitions
	*/
	nodeDefsPrefetch;
	/** Start fetching `/object_info` so the next `getNodeDefs()` can reuse it. */
	prefetchNodeDefs() {
		this.nodeDefsPrefetch ??= this.fetchApi("/object_info", { cache: "no-store" });
		this.nodeDefsPrefetch.catch(() => void 0);
	}
	/** The `/object_info` response, the prefetched one when there is one, whatever its HTTP status. */
	async fetchNodeDefs() {
		const prefetched = this.nodeDefsPrefetch;
		this.nodeDefsPrefetch = void 0;
		const fetchFresh = () => this.fetchApi("/object_info", { cache: "no-store" });
		return await (prefetched?.catch(fetchFresh) ?? fetchFresh());
	}
	async getNodeDefs() {
		return await (await this.fetchNodeDefs()).json();
	}
	/**
	* Queues a prompt to be executed
	* @param {number} number The index at which to queue the prompt, passing -1 will insert the prompt at the front of the queue
	* @param {object} data The prompt data to queue
	* @param {QueuePromptOptions} options Optional execution options
	* @throws {PromptExecutionError} If the prompt fails to execute
	*/
	async queuePrompt(number, data, options) {
		const { output: prompt, workflow } = data;
		const body = {
			client_id: this.clientId ?? "",
			prompt,
			...options?.partialExecutionTargets && { partial_execution_targets: options.partialExecutionTargets },
			...workflow.id && workflow.id !== "00000000-0000-0000-0000-000000000000" && { workflow_metadata: { workflow_id: workflow.id } },
			extra_data: {
				auth_token_comfy_org: this.authToken,
				api_key_comfy_org: this.apiKey,
				comfy_usage_source: "comfyui-frontend",
				extra_pnginfo: { workflow },
				...options?.previewMethod && options.previewMethod !== "default" && { preview_method: options.previewMethod }
			}
		};
		if (number === -1) body.front = true;
		else if (number != 0) body.number = number;
		const res = await this.fetchApi("/prompt", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				...this.loadedReleaseId && { "Comfy-Loaded-Release": this.loadedReleaseId }
			},
			body: JSON.stringify(body)
		});
		if (res.status !== 200) {
			const text = await res.text();
			let errorResponse;
			try {
				errorResponse = JSON.parse(text);
			} catch {
				errorResponse = { error: {
					type: "server_error",
					message: `${res.status} ${res.statusText}`,
					details: text
				} };
			}
			throw new PromptExecutionError(errorResponse, res.status, res.headers.get("Retry-After") ?? void 0);
		}
		return await res.json();
	}
	/**
	* Gets the list of assets and models referenced by a prompt that would
	* need user consent before sharing.
	*/
	async getShareableAssets(prompt, options) {
		const body = { workflow_api_json: prompt };
		if (options?.owned !== void 0) body.owned = options.owned;
		const res = await this.fetchApi("/assets/from-workflow", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body)
		});
		if (res.status !== 200) throw new Error(`Failed to fetch shareable assets: ${res.status}`);
		const data = await res.json();
		return zPostAssetsFromWorkflowResponse.parse(data);
	}
	/**
	* Gets a list of model folder keys (eg ['checkpoints', 'loras', ...])
	* @returns The list of model folder keys
	*/
	async getModelFolders() {
		const res = await this.fetchApi(`/experiment/models`);
		if (res.status === 404) return [];
		const folderBlacklist = ["configs", "custom_nodes"];
		return (await res.json()).filter((folder) => !folderBlacklist.includes(folder.name));
	}
	/**
	* Gets a list of models in the specified folder
	* @param {string} folder The folder to list models from, such as 'checkpoints'
	* @returns The list of model filenames within the specified folder
	*/
	async getModels(folder) {
		const res = await this.fetchApi(`/experiment/models/${folder}`);
		if (res.status === 404) return [];
		return await res.json();
	}
	/**
	* Gets the metadata for a model
	* @param {string} folder The folder containing the model
	* @param {string} model The model to get metadata for
	* @returns The metadata for the model
	*/
	async viewMetadata(folder, model) {
		const res = await this.fetchApi(`/view_metadata/${folder}?filename=${encodeURIComponent(model)}`);
		const rawResponse = await res.text();
		if (!rawResponse) return null;
		try {
			return JSON.parse(rawResponse);
		} catch (error) {
			console.error("Error viewing metadata", res.status, res.statusText, rawResponse, error);
			return null;
		}
	}
	/**
	* Loads a list of items (queue or history)
	* @param {string} type The type of items to load, queue or history
	* @returns The items of the specified type grouped by their status
	*/
	async getItems(type) {
		if (type === "queue") return this.getQueue();
		return this.getHistory();
	}
	/**
	* Gets the current state of the queue
	* @returns The currently running and queued items
	*/
	async getQueue(options) {
		try {
			return await fetchQueue(this.fetchApi.bind(this), {
				...options,
				cappedTotal: this.ports.isCloud
			});
		} catch (error) {
			if (options?.throwOnError) throw error;
			console.error("Failed to fetch queue:", error);
			return {
				Running: [],
				Pending: []
			};
		}
	}
	/** Gets the jobs a hard budget cap holds; rejects when the read fails. */
	async getHeldJobs() {
		return fetchHeldJobs(this.fetchApi.bind(this));
	}
	/**
	* Gets the prompt execution history
	* @returns Prompt history including node outputs
	*/
	async getHistory(max_items = 200, options) {
		try {
			return await fetchHistory(this.fetchApi.bind(this), max_items, options?.offset, {
				...options,
				cappedTotal: this.ports.isCloud
			});
		} catch (error) {
			if (options?.throwOnError) throw error;
			console.error(error);
			return [];
		}
	}
	/**
	* Gets detailed job info including outputs and workflow
	* @param jobId The job ID
	* @returns Full job details or undefined if not found
	*/
	async getJobDetail(jobId, signal) {
		return fetchJobDetail(this.fetchApi.bind(this), jobId, signal);
	}
	/**
	* Gets a job's output assets, each resolved to a real asset entity with
	* per-output node context. Returns an empty list when the endpoint is
	* unavailable (e.g. non-cloud distributions).
	* @param jobId The job ID
	* @returns The job's output assets and whether the list is exhaustive
	*/
	async getJobAssets(jobId) {
		return fetchJobAssets(this.fetchApi.bind(this), jobId);
	}
	/**
	* Gets system & device stats
	* @returns System stats such as python version, OS, per device info
	*/
	async getSystemStats() {
		return await (await this.fetchApi("/system_stats")).json();
	}
	async _postItem(type, body) {
		try {
			return (await this.fetchApi("/" + type, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: body ? JSON.stringify(body) : void 0
			})).ok;
		} catch (error) {
			console.error(error);
			return false;
		}
	}
	async deleteItem(type, id) {
		return this._postItem(type, { delete: [id] });
	}
	/**
	* Clears the specified list
	* @param {string} type The type of list to clear, queue or history
	*/
	async clearItems(type) {
		return this._postItem(type, { clear: true });
	}
	/**
	* Interrupts the execution of the running job. If runningJobId is provided,
	* it is included in the payload as a helpful hint to the backend.
	* @param {string | null} [runningJobId] Optional Running Job ID to interrupt
	*/
	async interrupt(runningJobId) {
		await this._postItem("interrupt", runningJobId ? { prompt_id: runningJobId } : void 0);
	}
	/**
	* Cancels a single job by id via `POST /api/jobs/{job_id}/cancel` (idempotent:
	* already-terminal jobs are a no-op). Requires runtime parity — not every
	* runtime exposes this endpoint yet; do not merge callers before parity lands.
	*
	* @param {string} jobId The id of the job to cancel
	* @returns The validated response, or `undefined` when the body is not one
	*/
	async cancelJob(jobId) {
		const res = await this.fetchApi(`/jobs/${encodeURIComponent(jobId)}/cancel`, { method: "POST" });
		if (!res.ok) {
			const body = await res.text().catch(() => "");
			throw new Error(`Failed to cancel job ${jobId}: ${res.status}${body ? ` — ${body}` : ""}`);
		}
		const parsed = zJobCancelResponse.safeParse(await res.json().catch(() => void 0));
		return parsed.success ? parsed.data : void 0;
	}
	/**
	* Cancels multiple jobs in a single request via `POST /api/jobs/cancel` with
	* body `{ job_ids: [...] }`. Already-terminal jobs are no-ops. Same runtime
	* parity requirement as {@link cancelJob}.
	*
	* @param {string[]} jobIds The ids of the jobs to cancel
	* @returns The validated response, or `undefined` when the body is not one
	*/
	async cancelJobs(jobIds) {
		if (!jobIds.length) return { cancelled: [] };
		const res = await this.fetchApi("/jobs/cancel", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ job_ids: jobIds })
		});
		if (!res.ok) {
			const body = await res.text().catch(() => "");
			throw new Error(`Failed to cancel jobs: ${res.status}${body ? ` — ${body}` : ""}`);
		}
		const parsed = zJobsCancelResponse.safeParse(await res.json().catch(() => void 0));
		return parsed.success ? parsed.data : void 0;
	}
	/**
	* Resumes budget-held jobs via `POST /api/billing/budgets/held-jobs/resume`.
	* With no ids the server picks every held job the caller may resume.
	*/
	async resumeHeldJobs(jobIds) {
		return resumeHeldJobs(this.fetchApi.bind(this), jobIds);
	}
	/**
	* Gets user configuration data and where data should be stored
	*/
	async getUserConfig() {
		return (await this.fetchApi("/users")).json();
	}
	/**
	* Creates a new user
	* @param { string } username
	* @returns The fetch response
	*/
	createUser(username) {
		return this.fetchApi("/users", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ username })
		});
	}
	/**
	* Gets all setting values for the current user
	* @returns { Promise<string, unknown> } A dictionary of id -> value
	*/
	async getSettings(options) {
		const resp = await this.fetchApi("/settings", options);
		if (resp.status == 401) throw new UnauthorizedError(`Failed to load settings: 401 ${resp.statusText || "Unauthorized"}`);
		return await resp.json();
	}
	/**
	* Gets a setting for the current user
	* @param { string } id The id of the setting to fetch
	* @returns { Promise<unknown> } The setting value
	*/
	async getSetting(id) {
		return (await this.fetchApi(`/settings/${encodeURIComponent(id)}`)).json();
	}
	/**
	* Stores a dictionary of settings for the current user
	*/
	async storeSettings(settings) {
		return this.fetchApi(`/settings`, {
			method: "POST",
			body: JSON.stringify(settings)
		});
	}
	/**
	* Stores a setting for the current user
	*/
	async storeSetting(id, value, options) {
		return this.fetchApi(`/settings/${encodeURIComponent(id)}`, {
			method: "POST",
			body: JSON.stringify(value),
			...options
		});
	}
	/**
	* Gets a user data file for the current user
	*/
	async getUserData(file, options) {
		return this.fetchApi(`/userdata/${encodeURIComponent(file)}`, options);
	}
	/**
	* Stores a user data file for the current user
	* @param { string } file The name of the userdata file to save
	* @param { unknown } data The data to save to the file
	* @param { RequestInit & { stringify?: boolean, throwOnError?: boolean } } [options]
	* @returns { Promise<Response> }
	*/
	async storeUserData(file, data, options = {
		overwrite: true,
		stringify: true,
		throwOnError: true,
		full_info: false
	}) {
		const overwrite = options.overwrite ?? true;
		const fullInfo = options.full_info ?? false;
		const route = `/userdata/${encodeURIComponent(file)}?overwrite=${overwrite}&full_info=${fullInfo}`;
		const resp = await this.fetchApi(route, {
			method: "POST",
			body: options.stringify ? JSON.stringify(data) : data,
			...options
		});
		if (resp.status !== 200) {
			const message = `Error storing user data file '${file}': ${resp.status} ${resp.statusText}`;
			const exists = resp.status === 409 && !overwrite;
			if (!exists || options.reportConflict !== false) reportError(/* @__PURE__ */ new Error(`Error storing user data file: ${resp.status} ${resp.statusText}`), {
				errorType: "userdata_store_failure",
				surface: "platform",
				tags: {
					status: resp.status,
					overwrite,
					full_info: fullInfo
				},
				context: {
					file,
					route: `/userdata/{file}?overwrite=${overwrite}&full_info=${fullInfo}`
				}
			});
			if (options.throwOnError !== false) {
				if (exists) throw new UserDataExistsError(message);
				throw new Error(message);
			}
		}
		return resp;
	}
	/**
	* Deletes a user data file for the current user
	* @param { string } file The name of the userdata file to delete
	*/
	async deleteUserData(file) {
		return await this.fetchApi(`/userdata/${encodeURIComponent(file)}`, { method: "DELETE" });
	}
	/**
	* Move a user data file for the current user
	* @param { string } source The userdata file to move
	* @param { string } dest The destination for the file
	*/
	async moveUserData(source, dest, options = { overwrite: false }) {
		return await this.fetchApi(`/userdata/${encodeURIComponent(source)}/move/${encodeURIComponent(dest)}?overwrite=${options.overwrite}`, { method: "POST" });
	}
	async listUserDataFullInfo(dir) {
		const trimmedDir = trimEnd(dir, "/");
		const resp = await this.fetchApi(`/userdata?dir=${encodeURIComponent(trimmedDir)}&recurse=true&split=false&full_info=true`);
		if (resp.status === 404) return [];
		if (resp.status !== 200) {
			const message = `Error getting user data list '${trimmedDir}': ${resp.status} ${resp.statusText}`;
			throw resp.status === 401 ? new UnauthorizedError(message) : new Error(message);
		}
		return resp.json();
	}
	async getGlobalSubgraphData(id) {
		const resp = await this.fetchApi("/global_subgraphs/" + id);
		if (resp.status !== 200) throw new Error(`Failed to fetch global subgraph '${id}': ${resp.status} ${resp.statusText}`);
		const subgraph = await resp.json();
		if (typeof subgraph !== "object" || subgraph === null || !("data" in subgraph) || typeof subgraph.data !== "string" || !subgraph.data) throw new Error(`Global subgraph '${id}' returned empty data`);
		return subgraph.data;
	}
	async getGlobalSubgraphs() {
		const resp = await this.fetchApi("/global_subgraphs");
		if (resp.status !== 200) return {};
		const subgraphs = await resp.json();
		for (const [k, v] of Object.entries(subgraphs)) if (!v.data) v.data = this.getGlobalSubgraphData(k);
		return subgraphs;
	}
	async getLogs() {
		const url = this.ports.isCloud ? this.apiURL("/logs") : this.internalURL("/logs");
		const { data } = await axios.get(url);
		if (typeof data === "string") return data;
		return data === void 0 ? "" : JSON.stringify(data, null, 2);
	}
	async getRawLogs() {
		const url = this.ports.isCloud ? this.apiURL("/logs/raw") : this.internalURL("/logs/raw");
		return (await axios.get(url)).data;
	}
	async subscribeLogs(enabled) {
		const url = this.ports.isCloud ? this.apiURL("/logs/subscribe") : this.internalURL("/logs/subscribe");
		return await axios.patch(url, {
			enabled,
			clientId: this.clientId
		});
	}
	async getFolderPaths({ signal } = {}) {
		const response = await axios.get(this.internalURL("/folder_paths"), {
			signal,
			timeout: FETCH_RESPONSE_HEADERS_TIMEOUT_MS
		}).catch((error) => {
			if (signal?.aborted) throw error;
			return null;
		});
		if (!response) return {};
		return response.data;
	}
	async freeMemory(options) {
		try {
			let mode = "";
			if (options.freeExecutionCache) mode = "{\"unload_models\": true, \"free_memory\": true}";
			else mode = "{\"unload_models\": true}";
			const res = await this.fetchApi(`/free`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: mode
			});
			this.ports.onFreeMemory(res.status === 200 ? {
				ok: true,
				freedExecutionCache: options.freeExecutionCache
			} : {
				ok: false,
				reason: "rejected"
			});
		} catch {
			this.ports.onFreeMemory({
				ok: false,
				reason: "unreachable"
			});
		}
	}
	/**
	* Gets the custom nodes i18n data from the server.
	*
	* @returns The custom nodes i18n data
	*/
	async getCustomNodesI18n() {
		return (await axios.get(this.apiURL("/i18n"))).data;
	}
	/**
	* Checks if the server supports a specific feature.
	* @param featureName The name of the feature to check (supports dot notation for nested values)
	* @returns true if the feature is supported, false otherwise
	*/
	serverSupportsFeature(featureName) {
		const override = this.ports.featureFlagOverride(featureName);
		if (override !== void 0) return override === true;
		return get(this.serverFeatureFlags.value, featureName) === true;
	}
	/**
	* Gets a server feature flag value.
	* @param featureName The name of the feature to get (supports dot notation for nested values)
	* @param defaultValue The default value if the feature is not found
	* @returns The feature value or default
	*/
	getServerFeature(featureName, defaultValue) {
		const override = this.ports.featureFlagOverride(featureName);
		if (override !== void 0) return override;
		return get(this.serverFeatureFlags.value, featureName, defaultValue);
	}
	/**
	* Gets all server feature flags.
	* @returns Copy of all server feature flags
	*/
	getServerFeatures() {
		return { ...this.serverFeatureFlags.value };
	}
};
// packages/account-core/src/core/identity.ts
/**
* The brand is a compile-time gate only: `createSessionClient` rejects an
* unbranded port in the type system, and no runtime check remains. The
* package's own identity entries mint it, and `./testing` deliberately
* re-exports the minter as `createTestIdentity` so a suite can brand a fake.
*/
var identityBrand = Symbol("@comfyorg/account-core identity");
function brandIdentity(port) {
	return {
		...port,
		[identityBrand]: true
	};
}
// packages/account-core/src/firebaseAuthError.ts
/**
* The user or their browser dismissed/blocked the popup — an outcome to warn
* about and retry on a fresh gesture, never an app fault.
*/
var POPUP_DISMISSED_CODES = [
	"auth/popup-closed-by-user",
	"auth/cancelled-popup-request",
	"auth/popup-blocked"
];
/**
* The origin is not on the Firebase authorized-domains list (or a continue
* URI is unauthorized): auth cannot work here at all until configuration
* changes, so the host should say so rather than offer a retry.
*/
var UNAUTHORIZED_DOMAIN_CODES = [
	"auth/unauthorized-domain",
	"auth/invalid-dynamic-link-domain",
	"auth/unauthorized-continue-uri"
];
function isFirebaseAuthErrorLike(error) {
	return typeof error === "object" && error !== null && "code" in error && typeof error.code === "string" && error.code.startsWith("auth/") && "message" in error && typeof error.message === "string";
}
function classifyAuthError(error) {
	if (!isFirebaseAuthErrorLike(error)) return { kind: "unknown" };
	if (UNAUTHORIZED_DOMAIN_CODES.includes(error.code)) return {
		kind: "unauthorized-domain",
		code: error.code
	};
	if (error.message.toLowerCase().includes("signup_blocked")) return {
		kind: "signup-blocked",
		code: error.code
	};
	if (POPUP_DISMISSED_CODES.includes(error.code)) return {
		kind: "popup-dismissed",
		code: error.code
	};
	return {
		kind: "auth",
		code: error.code
	};
}
/**
* The cloud app's toast-severity policy for classified auth failures: a
* dismissed popup is the user changing their mind, not an application
* error; everything else alarms.
*/
function severityForAuthError(classification) {
	return classification.kind === "popup-dismissed" ? "warning" : "error";
}
/** Resolved to the invalid-credential line whatever table is in play. */
var ENUMERATION_NEUTRAL_CODES = /* @__PURE__ */ new Set(["auth/user-not-found", "auth/wrong-password"]);
/**
* The detail copy for a classified failure, resolved against the host copy:
* a code the table knows gets its own line, anything else the generic line, a
* blocked sign-up its named copy. The user-not-found / wrong-password pair
* collapses to the invalid-credential line so a sign-in attempt can never
* reveal whether an email has an account. Unauthorized domains need the
* host's domain and support address, which the host interpolates itself.
*/
function authErrorMessage(classification, copy) {
	switch (classification.kind) {
		case "signup-blocked": return copy.signupBlocked;
		case "popup-dismissed":
		case "auth":
			if (ENUMERATION_NEUTRAL_CODES.has(classification.code)) return copy["auth/invalid-credential"] ?? copy.generic;
			return copy[classification.code] ?? copy.generic;
		case "unauthorized-domain":
		case "unknown": return copy.generic;
	}
}
// packages/account-core/src/firebase/popupWatch.ts
/** Frequent enough to feel immediate; one `closed` read per tick. */
var CLOSED_POLL_MS = 100;
var attemptsByProvider = /* @__PURE__ */ new WeakMap();
var attemptsByEventId = /* @__PURE__ */ new Map();
var wrappedManagers = /* @__PURE__ */ new WeakSet();
var observedAuths = /* @__PURE__ */ new WeakSet();
function isObject(value) {
	return typeof value === "object" && value !== null;
}
function isResolverClass(value) {
	if (typeof value !== "function") return false;
	const prototype = value.prototype;
	return typeof prototype === "object" && prototype !== null && "_initialize" in prototype && "_openPopup" in prototype;
}
function isEventManager(value) {
	return typeof value === "object" && value !== null && "onEvent" in value && typeof value.onEvent === "function";
}
function popupWindowOf(popup) {
	if (typeof popup !== "object" || popup === null || !("window" in popup)) return void 0;
	const { window } = popup;
	return typeof window === "object" && window !== null && "closed" in window ? window : void 0;
}
function stopPolling(attempt) {
	clearInterval(attempt.poll);
	attempt.poll = void 0;
}
function deliver(original, event) {
	const attempt = event.type === "signInViaPopup" && typeof event.eventId === "string" ? attemptsByEventId.get(event.eventId) : void 0;
	if (!attempt) return original(event);
	stopPolling(attempt);
	if (!attempt.abandoned || event.error) return original(event);
	if (shouldDiscard(attempt)) return true;
	attempt.abandoned = false;
	try {
		attempt.callbacks.onResumed?.();
	} catch {}
	return original(event);
}
function shouldDiscard(attempt) {
	try {
		return attempt.callbacks.discardLateResult?.() ?? false;
	} catch {
		return true;
	}
}
/** Ties the attempt to its latest popup, dropping any earlier one's watch. */
function watchWindow(attempt, eventId, popup) {
	stopPolling(attempt);
	if (attempt.eventId) attemptsByEventId.delete(attempt.eventId);
	attempt.eventId = eventId;
	attemptsByEventId.set(eventId, attempt);
	attempt.poll = setInterval(() => {
		if (popup.closed !== true) return;
		stopPolling(attempt);
		attempt.abandoned = true;
		attempt.callbacks.onAbandoned?.();
	}, CLOSED_POLL_MS);
}
function watchingResolver(Base) {
	return class WatchingPopupRedirectResolver extends Base {
		async _initialize(auth) {
			const manager = await super._initialize(auth);
			if (!isEventManager(manager)) return manager;
			if (!wrappedManagers.has(manager)) {
				const original = manager.onEvent.bind(manager);
				manager.onEvent = (event) => deliver(original, event);
				wrappedManagers.add(manager);
			}
			if (isObject(auth)) observedAuths.add(auth);
			return manager;
		}
		async _openPopup(auth, provider, authType, eventId) {
			const popup = await super._openPopup(auth, provider, authType, eventId);
			const attempt = isObject(provider) ? attemptsByProvider.get(provider) : void 0;
			const popupWindow = popupWindowOf(popup);
			const observed = isObject(auth) && observedAuths.has(auth);
			if (attempt && observed && eventId && popupWindow) watchWindow(attempt, eventId, popupWindow);
			return popup;
		}
	};
}
/**
* The resolver a watched identity's Auth is created with. One for the whole
* page, so Auth created again for the same app is handed the same resolver.
* Firebase's own when its resolver cannot be extended.
*/
var watchedPopupRedirectResolver = isResolverClass(browserPopupRedirectResolver) ? watchingResolver(browserPopupRedirectResolver) : browserPopupRedirectResolver;
/**
* Runs one popup sign-in for `provider`, the object passed to
* `signInWithPopup`, reporting through `callbacks` while it is pending.
*/
async function runWatchedPopup(provider, signIn, callbacks) {
	const attempt = {
		callbacks,
		abandoned: false
	};
	attemptsByProvider.set(provider, attempt);
	try {
		return await signIn();
	} finally {
		stopPolling(attempt);
		attemptsByProvider.delete(provider);
		if (attempt.eventId) attemptsByEventId.delete(attempt.eventId);
	}
}
// packages/account-core/src/firebase/index.ts
function googleProvider() {
	const provider = new GoogleAuthProvider();
	provider.addScope("email");
	provider.setCustomParameters({ prompt: "select_account" });
	return provider;
}
function githubProvider() {
	const provider = new GithubAuthProvider();
	provider.addScope("user:email");
	provider.setCustomParameters({ prompt: "select_account" });
	return provider;
}
/**
* An unknown email must look exactly like a sent reset, which is how Firebase
* itself answers with email enumeration protection on; a distinct failure
* here would be an account enumeration oracle.
*/
function resolveUnknownEmailAsSent(error) {
	if (isFirebaseAuthErrorLike(error) && error.code === "auth/user-not-found") return;
	throw error;
}
/** What `getAuth` hands `initializeAuth` in a browser; read only when needed. */
function getAuthPersistence() {
	return [
		indexedDBLocalPersistence,
		browserLocalPersistence,
		browserSessionPersistence
	];
}
/**
* A pre-existing app under this name must be the same Firebase project, or
* `Auth` binds to another project's session. Deliberately a "same project"
* check on the fields that pick a session, not the SDK's byte-identical
* compare: `appId` is Installations/Analytics, so omitting it from a partial
* same-project config still binds rather than failing boot.
*/
function assertSameProject(existing, requested, appName) {
	const mismatch = [
		"projectId",
		"apiKey",
		"authDomain"
	].filter((key) => existing[key] !== requested[key]).join(", ");
	if (mismatch) throw new Error(`Firebase app "${appName}" already exists for a different project (${mismatch})`);
}
/** What `initializeAuth` needs beyond `getAuth`'s defaults; none means `getAuth`. */
function authDependencies(persistence, watchPopupSignIn) {
	if (!persistence && !watchPopupSignIn) return void 0;
	return {
		persistence: persistence ?? getAuthPersistence(),
		popupRedirectResolver: watchPopupSignIn ? watchedPopupRedirectResolver : browserPopupRedirectResolver
	};
}
/**
* When only the popup watch asked for `initializeAuth`, an Auth that already
* exists for the app is reused as `getAuth` would, unwatched, rather than
* failing sign-in.
*/
function initializeOrReuse(app, dependencies, mayReuse) {
	try {
		return initializeAuth(app, dependencies);
	} catch (error) {
		if (mayReuse && isFirebaseAuthErrorLike(error) && error.code === "auth/already-initialized") return getAuth(app);
		throw error;
	}
}
/**
* Host persistence goes through `initializeAuth`, whether this entry creates
* the named app or another script already did: Firebase allows one Auth per
* app, so an Auth another module initialized with different dependencies
* fails with `auth/already-initialized` instead of silently winning. Unlike
* `getAuth`, `initializeAuth` wires no popup resolver of its own, and popup
* sign-in throws `auth/argument-error` without one.
*/
function authResolver(config) {
	if (config.auth) {
		const { auth } = config;
		return {
			resolve: () => auth,
			peek: () => auth
		};
	}
	const appName = config.appName ?? "comfy-account";
	let resolved;
	const resolve = () => {
		if (resolved) return resolved;
		const options = typeof config.options === "function" ? config.options() : config.options;
		const existing = getApps().find((app) => app.name === appName);
		if (existing) assertSameProject(existing.options, options, appName);
		const app = existing ?? initializeApp(options, appName);
		const dependencies = authDependencies(config.persistence, config.watchPopupSignIn);
		resolved = dependencies ? initializeOrReuse(app, dependencies, !config.persistence) : getAuth(app);
		return resolved;
	};
	return {
		resolve,
		peek: () => resolved
	};
}
function createFirebaseIdentity(config) {
	const { resolve: auth, peek } = authResolver(config);
	let signInsStarted = 0;
	function popupSignIn(createProvider, options) {
		const started = ++signInsStarted;
		const provider = createProvider();
		const signIn = () => signInWithPopup(auth(), provider);
		if (!config.watchPopupSignIn) return signIn();
		let userAtStart = null;
		Promise.resolve().then(() => auth().authStateReady()).then(() => {
			userAtStart = auth().currentUser?.uid;
		}).catch(() => {});
		return new Promise((resolve, reject) => {
			const firebaseCall = runWatchedPopup(provider, signIn, {
				onAbandoned: () => reject(new FirebaseError("auth/popup-closed-by-user", "The popup has been closed by the user before finalizing the operation.")),
				discardLateResult: () => !options?.onResumed || signInsStarted !== started || auth().currentUser?.uid !== userAtStart || options.keepLateResult?.() === false,
				onResumed: () => options?.onResumed?.(firebaseCall)
			});
			firebaseCall.then(resolve, reject);
		});
	}
	return {
		...brandIdentity({ onUserChanged: (callback) => onAuthStateChanged(auth(), callback) }),
		onTokenChanged: (callback) => onIdTokenChanged(auth(), callback),
		initialize: () => {
			auth();
		},
		currentUser: () => peek()?.currentUser ?? null,
		signInWithGoogle: (options) => popupSignIn(googleProvider, options),
		signInWithGitHub: (options) => popupSignIn(githubProvider, options),
		signInWithEmail: (email, password) => {
			signInsStarted += 1;
			return signInWithEmailAndPassword(auth(), email, password);
		},
		createUserWithEmail: (email, password) => {
			signInsStarted += 1;
			return createUserWithEmailAndPassword(auth(), email, password);
		},
		sendPasswordReset: (email) => sendPasswordResetEmail(auth(), email).catch(resolveUnknownEmailAsSent),
		updatePassword: (newPassword) => {
			const user = auth().currentUser;
			return user ? updatePassword(user, newPassword) : Promise.reject(/* @__PURE__ */ new Error("No signed-in user to update the password for"));
		},
		signOut: () => signOut(auth())
	};
}
// src/platform/auth/firebaseIdentity.ts
var FirebaseBeforeRemoteConfigError = class extends Error {
	constructor() {
		super("Firebase resolved before remote config loaded: initialize() belongs after the startup/remote-config phase");
		this.name = "FirebaseBeforeRemoteConfigError";
	}
};
function loadedFirebaseConfig() {
	if (useRemoteConfigStore().loadState === "unloaded") throw new FirebaseBeforeRemoteConfigError();
	return getFirebaseConfig();
}
/**
* `[DEFAULT]` keeps the session key persisted sign-ins and the e2e seed are
* stored under. Firebase reads an existing user from every listed persistence
* in order and migrates it into the first available one, so a session that
* vuefire's IndexedDB default persisted (the e2e seed too) is restored and
* settles in localStorage, where `setPersistence(auth, browserLocalPersistence)`
* used to move it.
*/
var firebaseIdentity = createFirebaseIdentity({
	options: loadedFirebaseConfig,
	appName: "[DEFAULT]",
	persistence: [
		browserLocalPersistence,
		indexedDBLocalPersistence,
		browserSessionPersistence
	],
	watchPopupSignIn: true
});
// src/platform/auth/session/webSessionUser.ts
var webSessionUser = shallowRef();
/**
* Gets a session override for any feature flag, requested via `?ff=name` to
* turn it on or `?ff=name:value` for a specific value, repeatable to override
* several flags at once. A nameless `?ff=` clears the session.
*
* The request is captured into `sessionStorage` on the first read, so it
* survives reloads and in-app navigation but dies when the tab closes. Capture
* happens before authentication resolves; the employee check is re-evaluated
* on every read instead, against the SDK's current user. That read carries no
* reactive dependency of its own, so a flag flips on the next read after the
* user is known, not the moment it is.
*
* Returns undefined (not null) as the "no override" sentinel, matching
* `getDevOverride`.
*/
function getSessionOverride(flagKey) {}
// src/scripts/api.ts
function featureFlagOverride(featureName) {
	return /* @__PURE__ */ getDevOverride(featureName);
}
function notifyFreeMemory(result) {
	const toast = useToast();
	if (result.ok) {
		toast.success(t(result.freedExecutionCache ? "toastMessages.modelsAndCacheCleared" : "toastMessages.modelsUnloaded"), { duration: 3e3 });
		return;
	}
	toast.error(t(result.reason === "rejected" ? "toastMessages.unloadModelsFailed" : "toastMessages.unloadModelsError"));
}
var ComfyApi = ComfyApi$1;
var api = new ComfyApi({
	get isCloud() {
		return false;
	},
	featureFlagOverride,
	onFreeMemory: notifyFreeMemory
});
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.api = window.comfyAPI.api || {};
window.comfyAPI.api.ComfyApi = ComfyApi;
window.comfyAPI.api.api = api;
export { createTimeoutSignal as $, fetchOnWebSession as A, revokeAllWebSessions as B, nextRetry as C, AUTH_INIT_TIMEOUT_MS as D, withSignInRefusalRetry as E, webSessionSend as F, ssoRequiredOrganizationId as G, createSessionTokenMint as H, classifyWebSessionFailure as I, isMediaRoute as J, clockSkewMs as K, createWebSession as L, signedInOnWebSession as M, webSessionRequests as N, FETCH_RESPONSE_HEADERS_TIMEOUT_MS as O, webSessionResourceHeader as P, combineAbortSignals as Q, deleteWebSession as R, canRetrySignInRefusal as S, sleep as T, isAccountOutsideOrganizationRefusal as U, SessionTokenError as V, isSsoRequiredRefusal as W, authCredentialOf as X, scopeMediaRoute as Y, awaitWithAbort as Z, fetchWithRetry as _, firebaseIdentity as a, endForStop as b, severityForAuthError as c, UserDataExistsError as d, throwIfAborted as et, extractApiPrompt as f, resultItemType as g, zResultItem as h, webSessionUser as i, provideWebSessionRequests as j, WebSessionTokenError as k, PromptExecutionError as l, zRelayedNodeErrors as m, api as n, chunk as nt, authErrorMessage as o, extractWorkflow as p, createRequestAuthorizer as q, getSessionOverride as r, classifyAuthError as s, ComfyApi as t, trimEnd as tt, UnauthorizedError as u, retryingSend as v, signInRefusalDelayMs as w, trackStatusRetry as x, abortEnd as y, readWebSession as z };
