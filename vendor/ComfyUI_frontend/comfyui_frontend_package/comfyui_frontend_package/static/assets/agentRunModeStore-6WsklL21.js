import "./rolldown-runtime-BRpiWFbD.js";
import { Vr as createEventHook, Xr as until } from "./vendor-reka-ui-CdjMsLQH.js";
import { Lt as ref, P as computed, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { t as safeLocalStorage } from "./safeStorage-BBAnGJwN.js";
import { t as useSafeLocalStorage } from "./useSafeStorage-CuwDwrON.js";
import { O as unknown, j as ZodError, s as _void, x as number } from "./vendor-zod-D92eNrQO.js";
import { a as zAgentAnswerReceipt, c as zAgentMessages, d as zAgentTurnAccepted, f as zAttachmentRejection, g as zLoopbackOnlyRefusal, l as zAgentRunMode, m as zCredentialNotOwnerError, o as zAgentError, p as zCloudWorkflowIndex, s as zAgentIdentity, t as RENDERED_ASK_KINDS, u as zAgentThreads } from "./agentApiSchema-D4Sl1d4K.js";
import { En as zWorkflowSidebarFileResponse, H as zAuthTypeNotAllowedError, L as zAgentUsageStatusResponse, Pt as zGetWorkflowContentResponse, Sn as zUploadImageResponse, Tn as zWorkflowResponse, b as zAgentModelSelectionSaved, h as zAgentGetDraftResponse, m as zAgentFeatures, u as zAgentCancelAccepted, v as zAgentModelSelection, wt as zErrorResponse, x as zAgentModelUnavailable, y as zAgentModelSelectionDisabled } from "./requestTimeout-GIQqyddr.js";
import { i as reportError, r as markErrorReported } from "./reportError-CUQVjaiG.js";
import { D as AUTH_INIT_TIMEOUT_MS, O as FETCH_RESPONSE_HEADERS_TIMEOUT_MS, n as api } from "./api-DTnuz4nY.js";
import { n as i18n } from "./i18n-OvyeX6hR.js";
import { d as withAgentAuth, u as peekLastAgentCredential } from "./agentPanelStore-DCJBY1jI.js";
// src/platform/auth/authRejection.ts
var AUTH_REJECTION_STATUSES = [401, 403];
function isAuthRejectionStatus(status) {
	return AUTH_REJECTION_STATUSES.some((rejection) => rejection === status);
}
var OTHER = "other";
/**
* Backend values are reported only when they are on these lists, and anything
* else is `other`: the backend text is uncontrolled and can carry user,
* workspace or key identifiers, and an open value space would make the tags
* unbounded in cardinality. The generated ingest types describe these codes in
* prose only, so this is the one place they are listed.
*/
var KNOWN_AUTH_REFUSAL_CODES = [
	"UNAUTHORIZED",
	"FORBIDDEN",
	"csrf_invalid",
	"workspace_access_denied",
	"workspace_id_invalid",
	"origin_not_allowed",
	"cross_site_request"
];
var KNOWN_ACCEPTED_AUTH_METHODS = ["bearer_jwt", "x_api_key"];
/** Message phrases for the plain `{ error: string }` shape, which has no code. */
var REASON_PHRASES = [{
	phrase: "authentication method not allowed",
	reason: "auth_method_not_allowed"
}];
function isOneOf(known, value) {
	return known.some((entry) => entry === value);
}
function reasonOf(text) {
	const bounded = text.slice(0, 500).toLowerCase();
	if (bounded.trim().length === 0) return void 0;
	return REASON_PHRASES.find(({ phrase }) => bounded.includes(phrase))?.reason ?? OTHER;
}
function codeOf(code) {
	return isOneOf(KNOWN_AUTH_REFUSAL_CODES, code) ? code : OTHER;
}
function acceptedMethodsOf(accepted) {
	const methods = accepted.slice(0, 8).map((method) => isOneOf(KNOWN_ACCEPTED_AUTH_METHODS, method) ? method : OTHER);
	return methods.length > 0 ? [...new Set(methods)].join(",") : void 0;
}
/**
* The tags that tell an auth refusal's causes apart, taken from the ingest
* error shapes (`AuthTypeNotAllowedError`, `ErrorResponse`) or, for a body in
* neither, from the already-extracted message. Pure and total: any input
* yields a (possibly empty) tag set, and no value is copied from the response.
*/
function authRejectionTags(body, message) {
	const notAllowed = zAuthTypeNotAllowedError.safeParse(body).data;
	const refusal = zErrorResponse.safeParse(body).data;
	const reason = reasonOf(refusal?.message ?? message);
	const acceptedMethods = notAllowed && acceptedMethodsOf(notAllowed.accepted);
	return {
		...reason && { backendReason: reason },
		...notAllowed && { backendErrorType: notAllowed.error.type },
		...refusal && { backendErrorCode: codeOf(refusal.code) },
		...acceptedMethods && { acceptedMethods }
	};
}
// src/workbench/extensions/agent/utils/attachmentMessages.ts
var MAX_NAMED_REJECTIONS = 3;
function refusedAttachmentsMessage(names, rejectedCount = names.length) {
	const named = names.slice(0, MAX_NAMED_REJECTIONS);
	const remaining = rejectedCount - named.length;
	const name = named.length === 0 ? String(rejectedCount) : remaining > 0 ? i18n.global.t("agent.attachmentNamesOverflow", {
		names: named.join(", "),
		count: remaining
	}) : named.join(", ");
	return i18n.global.t("agent.attachmentTypeNotAccepted", { name }, rejectedCount);
}
// src/workbench/extensions/agent/services/agent/agentOwnerHandoff.ts
/**
* Mailbox for the credential an account switch is leaving behind.
*
* `services/agent/local/internal/server/authority.go`'s `HandOff` moves the
* local agent's owner from one Comfy account to another only when the
* request carries both the new account's credential (the normal auth header)
* and, in the body, the previous owner's credential. By the time a request
* refused with `credential_not_owner` runs, the switch that caused it has
* already overwritten every other place the previous credential lived, so it
* has to be captured at switch time and held here until the first refusal
* claims it - see `captureOutgoingCredentialForHandoff` for the write side
* (wired to `AgentPanelRoot.vue`'s identity-change signal) and
* `agentRestClient.ts`'s `requestResult` for the read side.
*
* `take...` deliberately clears the mailbox so two refusals racing the same
* switch cannot both attempt a handoff with the same already-spent
* credential; only the first gets the automatic retry, and the rest surface
* their original refusal.
*/
var pendingPreviousCredential = null;
function rememberPreviousCredentialForHandoff(credential) {
	pendingPreviousCredential = credential;
}
function takePendingPreviousCredential() {
	const credential = pendingPreviousCredential;
	pendingPreviousCredential = null;
	return credential;
}
/**
* Snapshots whatever credential the outgoing account last used, so a
* following `credential_not_owner` refusal can hand off to the new one. Call
* once an identity change is observed (`AgentPanelRoot.vue`'s
* `onIdentityChange`) - `peekLastAgentCredential` holds the outgoing
* account's value until the next successful request overwrites it.
*/
function captureOutgoingCredentialForHandoff() {
	rememberPreviousCredentialForHandoff(peekLastAgentCredential());
}
// src/workbench/extensions/agent/services/agent/agentRequestFailure.ts
/**
* Literal segment sequences, each paired with the template it reports.
*
* Matched positionally against the request's own segments, with `null` standing
* for "any single segment, not recorded". A route that matches nothing is
* `/other` — a new endpoint loses its label rather than leaking a raw path.
*/
var ROUTE_PATTERNS = [
	{
		segments: ["agent", "threads"],
		path: "/agent/threads"
	},
	{
		segments: [
			"agent",
			"threads",
			null,
			"messages"
		],
		path: "/agent/threads/{threadId}/messages"
	},
	{
		segments: [
			"agent",
			"threads",
			null,
			"messages",
			null,
			"cancel"
		],
		path: "/agent/threads/{threadId}/messages/{messageId}/cancel"
	},
	{
		segments: [
			"agent",
			"threads",
			null,
			"asks",
			null,
			"answer"
		],
		path: "/agent/threads/{threadId}/asks/{askId}/answer"
	},
	{
		segments: ["agent", "run-mode"],
		path: "/agent/run-mode"
	},
	{
		segments: ["workflows"],
		path: "/workflows"
	},
	{
		segments: ["upload", "image"],
		path: "/upload/image"
	}
];
/** The route template a request path reports as, or `/other`. */
function agentRequestPath(route) {
	const segments = (route.split(/[?#]/)[0] ?? "").split("/").filter(Boolean);
	return ROUTE_PATTERNS.find((pattern) => pattern.segments.length === segments.length && pattern.segments.every((expected, index) => expected === null || expected === segments[index]))?.path ?? "/other";
}
var KNOWN_ERROR_NAMES = /* @__PURE__ */ new Set([
	"AgentApiError",
	"AgentResponseUnreadableError",
	"ZodError",
	"TimeoutError",
	"AbortError",
	"TypeError",
	"other"
]);
/**
* The route each in-flight failure came from.
*
* A side channel rather than a field on the error, because the thrown value has
* to keep its exact identity: `#19740` landed specifically to stop transport
* failures being renamed, and `isRetryableRequestFailure` and
* `handleHistoryLoadError` both branch on `instanceof` and on `status`.
* Keyed weakly, so remembering a route never keeps an error alive.
*/
var failureRoutes = /* @__PURE__ */ new WeakMap();
/**
* Records which request a failure came from, and returns it unchanged.
*
* Called at the REST boundary, which is the only place that knows the answer. A
* call site cannot supply it: `hydrateFromServer` wraps `getMessages`,
* `conversationStore.hydrate` and `workflow.restored` in one `try`, so a path
* asserted there would label a `/workflows` or `/agent/run-mode` failure as a
* history load — production already shows `/agent/run-mode` reported under
* `agent_history_load_failed`, and a confidently wrong endpoint is worse than
* none.
*
* A thrown primitive is skipped: it cannot key a `WeakMap`, and it also cannot
* come from `request()`.
*/
function rememberAgentRequestFailure(error, route) {
	if (typeof error === "object" && error !== null) {
		const path = agentRequestPath(route);
		const remembered = failureRoutes.get(error);
		if (remembered === void 0) failureRoutes.set(error, path);
		else if (remembered !== path) failureRoutes.set(error, null);
	}
	return error;
}
/**
* Read off `name` rather than `instanceof`, so this module imports nothing
* from `agentRestClient` and `request()` can import it back without a cycle.
* Each class the boundary raises sets its own `name`, and `other` for anything
* not on the allowlist is what makes the read safe.
*/
function errorNameOf(error) {
	if (!(error instanceof Error)) return "other";
	return KNOWN_ERROR_NAMES.has(error.name) ? error.name : "other";
}
/**
* Only an `AgentApiError` carries a status, and only a numeric one is reported:
* nothing else in the boundary's vocabulary saw a response at all, so inferring
* a status for them would invent data.
*/
function statusOf(error, name) {
	if (name !== "AgentApiError") return void 0;
	const status = error.status;
	return typeof status === "number" ? status : void 0;
}
/**
* Describes a failed agent request for the error sinks.
*
* FE-3200: `app:agent_error` carried only `error_class`, `failure_stage`,
* `ui_treatment`, `retryable` and `turn_accepted`, so a thread-list or history
* load failure was a count and nothing more — 213 distinct users over 3.3 days
* with no recorded cause anywhere. These three fields separate "the agent panel
* failed to load" from "the panel got a 401 on `/agent/threads`", and
* `request_error` is what explains the near-even retryable split:
* `isRetryableRequestFailure` decides from the error's class and its status,
* both of which were discarded before anything was recorded.
*/
function describeAgentRequestFailure(error) {
	const path = typeof error === "object" && error !== null ? failureRoutes.get(error) : void 0;
	if (!path) return {};
	const name = errorNameOf(error);
	const status = statusOf(error, name);
	return {
		request_path: path,
		...status !== void 0 ? { request_status: status } : void 0,
		request_error: name
	};
}
/**
* Groups the report into its own Sentry issue.
*
* Without this these reports reach Sentry and are then invisible:
* `CLOUD-FRONTEND-PROD-1` is a merged issue carrying 49 distinct `error_type`
* values and ~18M events, and 168 of the 173 `agent_thread_list_load_failed`
* reports in a 14-day window landed in it. A report nobody can find is not a
* report, which is why FE-3200 was opened believing none was sent at all.
*
* Deliberately excludes `request_status`, so one issue covers one failure mode
* with the status as a tag facet inside it. Splitting per status would scatter
* one problem across a dozen issues and make it un-alertable again.
*/
function agentRequestFailureFingerprint(errorType, diagnostics) {
	if (!diagnostics.request_path || !diagnostics.request_error) return void 0;
	return [
		"agent-request-failure",
		errorType,
		diagnostics.request_path,
		diagnostics.request_error
	];
}
// src/workbench/extensions/agent/schemas/agentModelFeaturesSchema.ts
var zAgentModelFeatures = zAgentFeatures.extend({ max_age_s: number().optional() }).passthrough();
// src/workbench/extensions/agent/services/agent/agentRestClient.ts
var LIST_PAGE_SIZE = 100;
var POST_MESSAGE_TIMEOUT_MS = 6e4;
/**
* PM-1658: tightens `fetchApi`'s shared 60s header deadline for the one
* request an ask card's Submit waits on, since the card is held disabled
* from the click until this settles. A quarter of it, rather than merely lower, so that
* the caller's single re-drive still fits inside the 60s the card used to be
* able to wait. Goes through `timeoutMs` rather than a raw signal so a timeout
* still raises fetchApi's own telemetry.
*/
var ANSWER_ASK_TIMEOUT_MS = 15e3;
/**
* The reported message for an auth rejection, constant by construction.
*
* The backend's own text is what `AgentApiError` carries to the caller, but it
* is not the Sentry message: it is uncontrolled and varies enough to fragment
* issue grouping across what is one failure mode. Status, operation, auth
* scheme, credential kind and an allowlisted classification of the backend's
* refusal ride as tags.
*/
var AUTH_REJECTED_MESSAGE = "Agent API request rejected by authentication";
function reportAuthRejection({ status, operation, authScheme, credential, body, message, diagnostics }) {
	let backendTags;
	try {
		backendTags = authRejectionTags(body, message);
	} catch {
		backendTags = {};
	}
	try {
		reportError(/* @__PURE__ */ new Error(AUTH_REJECTED_MESSAGE), {
			surface: "agent",
			errorType: "agent_api_auth_rejected",
			tags: {
				operation,
				status,
				authScheme,
				credential,
				...backendTags,
				...diagnostics
			},
			fingerprint: agentRequestFailureFingerprint("agent_api_auth_rejected", diagnostics),
			level: "warning"
		});
		return true;
	} catch {
		return false;
	}
}
var AgentApiError = class extends Error {
	status;
	body;
	retryAfterSeconds;
	/** The {@link AgentApiOperation} that raised this error. */
	operation;
	constructor(message, status, body, retryAfterSeconds, operation) {
		super(message.trim().length > 0 ? message : `Agent request failed (HTTP ${status})`);
		this.name = "AgentApiError";
		this.status = status;
		this.body = body;
		this.retryAfterSeconds = retryAfterSeconds;
		this.operation = operation;
	}
};
function isLoopbackOnlyRefusal(error) {
	return error instanceof AgentApiError && error.status === 403 && zLoopbackOnlyRefusal.safeParse(error.body).success;
}
function isCredentialNotOwnerRefusal(error) {
	return error instanceof AgentApiError && error.status === 403 && zCredentialNotOwnerError.safeParse(error.body).success;
}
function isModelUnavailableRefusal(error) {
	return error instanceof AgentApiError && error.status === 422 && zAgentModelUnavailable.safeParse(error.body).success;
}
function isModelSelectionDisabledRefusal(error) {
	return error instanceof AgentApiError && error.status === 422 && zAgentModelSelectionDisabled.safeParse(error.body).success;
}
function isAbortError(error) {
	return error instanceof DOMException && error.name === "AbortError";
}
function isRetryableHttpFeaturesError(error) {
	return error instanceof AgentApiError && (error.status >= 500 || error.status === 429);
}
function isInvalidFeaturesResponseError(error) {
	return error instanceof AgentResponseUnreadableError || error instanceof ZodError;
}
function isNetworkFeaturesError(error) {
	if (isAbortError(error)) return false;
	if (error instanceof AgentApiError || isInvalidFeaturesResponseError(error)) return false;
	return true;
}
/**
* The handoff this request attempted (`POST /agent/owner`, triggered by a
* `credential_not_owner` refusal) was itself refused. The previous account's
* credential is no longer one Cloud accepts - e.g. a page reload lost it, or
* a Firebase token aged out - so no retry can recover the original request;
* `services/agent/ARCHITECTURE.md`'s owner-binding section names a ComfyUI
* restart as the only remaining route (BE-25360).
*/
var AgentOwnerHandoffFailedError = class extends Error {
	constructor(cause) {
		super("Agent ownership handoff was refused; restart ComfyUI to continue", { cause });
		this.name = "AgentOwnerHandoffFailedError";
	}
};
var AgentResponseUnreadableError = class extends Error {
	constructor(cause) {
		super("Unreadable agent response body", { cause });
		this.name = "AgentResponseUnreadableError";
	}
};
function paginationFailure(failure, items, retainItems) {
	return retainItems && items.length > 0 ? {
		ok: true,
		value: {
			items,
			stopReason: "request_failed"
		}
	} : failure;
}
var CLIENT_VERSION = `1.61.13+bbd4f88a9dd8e0f91d7b027d3f44b578b170e560`;
/**
* Drops keys whose value is `undefined` so an absent optional is omitted from the
* JSON body rather than sent as an explicit null-ish key. `false` and `0` are
* values and survive - `current_tab_unbound: false` is a meaningful signal, so
* this filters on `undefined` exactly, never on falsiness.
*/
function withoutUndefined(fields) {
	return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== void 0));
}
function isIngestErrorBody(body) {
	if (typeof body !== "object" || body === null) return false;
	const { error } = body;
	return typeof error === "object" && error !== null && typeof error.message === "string";
}
function parseErrorBody(text) {
	if (text.length === 0) return void 0;
	try {
		return JSON.parse(text);
	} catch {
		return;
	}
}
function getBackendErrorMessage(body) {
	const plain = zAgentError.safeParse(body);
	if (plain.success) return typeof plain.data.error === "string" ? plain.data.error : plain.data.error.message;
	return isIngestErrorBody(body) ? body.error.message : void 0;
}
function getErrorMessage(body, status, operation, statusText) {
	const refused = zAttachmentRejection.safeParse(body);
	if (refused.success) return refusedAttachmentsMessage(refused.data.rejected, refused.data.rejected_count);
	const backendMessage = getBackendErrorMessage(body);
	const normalizedStatusText = statusText.trim().slice(0, 80);
	const statusTextSuffix = !normalizedStatusText || normalizedStatusText.toLowerCase() === "no error message" ? "" : ` ${normalizedStatusText}`;
	return backendMessage?.trim() ? backendMessage : `Agent request failed (HTTP ${status}${statusTextSuffix}, ${operation})`;
}
var DAY_NAME = "Mon|Tue|Wed|Thu|Fri|Sat|Sun";
var DAY_NAME_LONG = "Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday";
var MONTHS = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec"
];
var MONTH = MONTHS.join("|");
var TIME_OF_DAY = "(\\d{2}):(\\d{2}):(\\d{2})";
var IMF_FIXDATE = new RegExp(`^(?:${DAY_NAME}), (\\d{2}) (${MONTH}) (\\d{4}) ${TIME_OF_DAY} GMT$`);
var RFC850_DATE = new RegExp(`^(?:${DAY_NAME_LONG}), (\\d{2})-(${MONTH})-(\\d{2}) ${TIME_OF_DAY} GMT$`);
var ASCTIME_DATE = new RegExp(`^(?:${DAY_NAME}) (${MONTH}) (\\d{2}| \\d) ${TIME_OF_DAY} (\\d{4})$`);
function monthNumber(name) {
	return MONTHS.indexOf(name) + 1;
}
function httpDateInstant(year, month, day, hour, minute, second) {
	return Date.UTC(year, month - 1, day, hour, minute, Math.min(second, 59)) + (second === 60 ? 1e3 : 0);
}
function hasValidHttpDateFields(fields) {
	const { year, hour, minute, second } = fields;
	return year >= 1900 && hour <= 23 && minute <= 59 && second <= 60;
}
function namesRealCalendarDate(fields, instant) {
	const { year, month, day, second } = fields;
	const utc = /* @__PURE__ */ new Date(instant - (second === 60 ? 1e3 : 0));
	return utc.getUTCFullYear() === year && utc.getUTCMonth() === month - 1 && utc.getUTCDate() === day;
}
/**
* The four-digit year an RFC 850 two-digit year stands for. RFC 9110 requires a
* timestamp that would read as more than 50 years in the future to be taken as
* the most recent past year with those last two digits, which is a rolling
* window rather than the fixed pivot `Date.parse` applies.
*/
function expandTwoDigitYear(twoDigit, month, day, hour, minute, second) {
	const now = new Date(Date.now());
	const candidateYear = Math.floor(now.getUTCFullYear() / 100) * 100 + twoDigit;
	const fiftyYearsFromNow = Date.UTC(now.getUTCFullYear() + 50, now.getUTCMonth(), now.getUTCDate(), now.getUTCHours(), now.getUTCMinutes(), now.getUTCSeconds(), now.getUTCMilliseconds());
	for (const year of [candidateYear + 100, candidateYear]) if (httpDateInstant(year, month, day, hour, minute, second) <= fiftyYearsFromNow) return year;
	return candidateYear - 100;
}
function httpDateFields(value) {
	const imf = IMF_FIXDATE.exec(value);
	if (imf) return {
		year: Number(imf[3]),
		month: monthNumber(imf[2]),
		day: Number(imf[1]),
		hour: Number(imf[4]),
		minute: Number(imf[5]),
		second: Number(imf[6])
	};
	const rfc850 = RFC850_DATE.exec(value);
	if (rfc850) {
		const month = monthNumber(rfc850[2]);
		const day = Number(rfc850[1]);
		const hour = Number(rfc850[4]);
		const minute = Number(rfc850[5]);
		const second = Number(rfc850[6]);
		return {
			year: expandTwoDigitYear(Number(rfc850[3]), month, day, hour, minute, second),
			month,
			day,
			hour,
			minute,
			second
		};
	}
	const asctime = ASCTIME_DATE.exec(value);
	if (asctime) return {
		year: Number(asctime[6]),
		month: monthNumber(asctime[1]),
		day: Number(asctime[2].trim()),
		hour: Number(asctime[3]),
		minute: Number(asctime[4]),
		second: Number(asctime[5])
	};
}
/**
* The instant an RFC 9110 `HTTP-date` names, or `undefined` when the value is
* not one of the three formats that grammar allows (IMF-fixdate, RFC 850,
* asctime) or names no real date.
*
* The components are read and checked here rather than handed to `Date.parse`,
* which accepts far more than the grammar - an ISO-8601 local timestamp such as
* `2099-12-31T00:00:00` among them - and whose handling of these pre-ISO
* formats is implementation-defined: V8 rolls `29 Feb 2023` forward to March 1,
* reads `24:00:00` as the next day, and applies a fixed two-digit-year pivot
* rather than the rolling one RFC 9110 mandates. Calendar and time fields are
* validated, and all three formats name a UTC instant (asctime carries no zone
* but is defined as UTC), so the result no longer varies with the engine or the
* host zone.
*
* Deliberately lenient about `day-name`: RFC 9110 asks recipients to be robust,
* so a weekday that disagrees with the date is ignored rather than rejected.
*/
function parseHttpDate(value) {
	const fields = httpDateFields(value);
	if (fields === void 0) return void 0;
	if (!hasValidHttpDateFields(fields)) return void 0;
	const { year, month, day, hour, minute, second } = fields;
	const instant = httpDateInstant(year, month, day, hour, minute, second);
	return namesRealCalendarDate(fields, instant) ? instant : void 0;
}
function parseRetryAfter(header) {
	if (header === null) return void 0;
	if (/^\d+$/.test(header)) return asDelaySeconds(Number(header));
	if (Number.isFinite(Number(header))) return void 0;
	const deadline = parseHttpDate(header);
	if (deadline === void 0) return void 0;
	return asDelaySeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1e3)));
}
function asDelaySeconds(seconds) {
	return Number.isSafeInteger(seconds) && seconds >= 0 ? seconds : void 0;
}
function uniqueById(threads) {
	const seen = /* @__PURE__ */ new Set();
	return threads.filter(({ id }) => {
		if (seen.has(id)) return false;
		seen.add(id);
		return true;
	});
}
function getNextPageCursor(cursor, seenCursors) {
	if (!cursor) return {
		ok: false,
		reason: "missing_cursor"
	};
	if (seenCursors.has(cursor)) return {
		ok: false,
		reason: "repeated_cursor"
	};
	return {
		ok: true,
		cursor
	};
}
function createAgentRestClient() {
	async function readOptionalErrorText(response) {
		try {
			return await response.text();
		} catch (error) {
			if (isAbortError(error)) throw error;
			return "";
		}
	}
	async function toApiError(response, operation, route, authScheme, credential) {
		const body = parseErrorBody(await readOptionalErrorText(response));
		const backendMessage = getBackendErrorMessage(body);
		const message = getErrorMessage(body, response.status, operation, response.statusText);
		const retryAfterSeconds = parseRetryAfter(response.headers.get("Retry-After"));
		const apiError = rememberAgentRequestFailure(new AgentApiError(message, response.status, body, retryAfterSeconds, operation), route);
		if (!isLoopbackOnlyRefusal(apiError) && !isCredentialNotOwnerRefusal(apiError) && isAuthRejectionStatus(response.status) && reportAuthRejection({
			status: response.status,
			operation,
			authScheme,
			credential,
			body,
			message: backendMessage ?? "",
			diagnostics: describeAgentRequestFailure(apiError)
		})) markErrorReported(apiError);
		return apiError;
	}
	/**
	* Retries `operation` once through a handoff to the new account, when the
	* refusal is `credential_not_owner` and a previous account's credential was
	* captured for this switch. Returns `undefined` when none of that applies,
	* so the caller falls through to `apiError` unchanged (BE-25360).
	*/
	async function tryOwnerHandoffRetry(apiError, operation, route, init) {
		if (operation === "hand_off_owner" || !isCredentialNotOwnerRefusal(apiError)) return void 0;
		const previousCredential = takePendingPreviousCredential();
		if (previousCredential === null) return void 0;
		const handoff = await requestResult("hand_off_owner", "/agent/owner", jsonInit("POST", { previous_credential: previousCredential }), _void(), { allowOwnerHandoff: false });
		return handoff.ok ? fetchAuthorized(operation, route, init, false) : {
			ok: false,
			cause: new AgentOwnerHandoffFailedError(handoff.cause)
		};
	}
	/** The 204 the handoff route answers with on success never carries a JSON body. */
	function parseResponseBody(response, schema, treatBodyFailureAsUnreadable = false) {
		return response.status === 204 ? Promise.resolve(parseAgainst(schema, void 0)) : response.json().then((payload) => parseAgainst(schema, payload)).catch((cause) => ({
			ok: false,
			cause: cause instanceof SyntaxError || treatBodyFailureAsUnreadable ? new AgentResponseUnreadableError(cause) : cause
		}));
	}
	function parseAgainst(schema, payload) {
		const parsed = schema.safeParse(payload);
		return parsed.success ? {
			ok: true,
			value: parsed.data
		} : {
			ok: false,
			cause: parsed.error
		};
	}
	async function fetchAuthorized(operation, route, init, allowOwnerHandoff = true) {
		let authScheme = "unreported";
		let credential = "unreported";
		let response;
		try {
			response = await api.fetchApi(route, await withAgentAuth({
				...init,
				onAuthScheme: (scheme) => {
					authScheme = scheme;
				},
				onAuthCredential: (kind) => {
					credential = kind;
				}
			}));
		} catch (cause) {
			return {
				ok: false,
				cause
			};
		}
		if (!response.ok) {
			let apiError;
			try {
				apiError = await toApiError(response, operation, route, authScheme, credential);
			} catch (cause) {
				return {
					ok: false,
					cause
				};
			}
			if (allowOwnerHandoff) {
				const retried = await tryOwnerHandoffRetry(apiError, operation, route, init);
				if (retried) return retried;
			}
			return {
				ok: false,
				cause: apiError
			};
		}
		return {
			ok: true,
			value: response
		};
	}
	async function requestResult(operation, route, init, schema, { allowOwnerHandoff = true, treatBodyFailureAsUnreadable = false } = {}) {
		const responseResult = await fetchAuthorized(operation, route, init, allowOwnerHandoff);
		if (!responseResult.ok) return responseResult;
		return parseResponseBody(responseResult.value, schema, treatBodyFailureAsUnreadable);
	}
	async function requestEmpty(operation, route, init) {
		const responseResult = await fetchAuthorized(operation, route, init);
		if (!responseResult.ok) throw rememberAgentRequestFailure(responseResult.cause, route);
	}
	async function requestOutcome(operation, route, init, schema) {
		const result = await requestResult(operation, route, init, schema);
		if (!result.ok) return {
			ok: false,
			cause: rememberAgentRequestFailure(result.cause, route)
		};
		return result;
	}
	async function request(operation, route, init, schema, treatBodyFailureAsUnreadable = false) {
		const result = await requestResult(operation, route, init, schema, { treatBodyFailureAsUnreadable });
		if (!result.ok) throw rememberAgentRequestFailure(result.cause, route);
		return result.value;
	}
	function jsonInit(method, body) {
		return {
			method,
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body)
		};
	}
	async function listAllPages(operation, path, schema, itemsOf, signal, retainItemsOnFailure = false) {
		const items = [];
		let cursor;
		let hasMore;
		const seenCursors = /* @__PURE__ */ new Set();
		do {
			const after = cursor ? `&after=${encodeURIComponent(cursor)}` : "";
			const route = `${path}${path.includes("?") ? "&" : "?"}limit=${LIST_PAGE_SIZE}${after}`;
			const result = await requestResult(operation, route, {
				method: "GET",
				signal
			}, schema);
			if (signal?.aborted) return {
				ok: false,
				cause: signal.reason
			};
			if (!result.ok) return paginationFailure({
				ok: false,
				cause: rememberAgentRequestFailure(result.cause, route)
			}, items, retainItemsOnFailure);
			const page = result.value;
			items.push(...itemsOf(page));
			hasMore = page.pagination.has_more;
			if (hasMore) {
				const next = getNextPageCursor(page.pagination.next_cursor, seenCursors);
				if (!next.ok) return {
					ok: true,
					value: {
						items,
						stopReason: next.reason
					}
				};
				seenCursors.add(next.cursor);
				cursor = next.cursor;
			}
		} while (hasMore);
		return {
			ok: true,
			value: { items }
		};
	}
	async function postMessage(threadId, req) {
		const body = withoutUndefined({
			content: req.content,
			ask_kinds: [...RENDERED_ASK_KINDS],
			workflow_id: req.workflowId,
			open_tabs: req.tabs?.open_tabs,
			current_tab: req.tabs?.current_tab,
			workflow_references: req.workflowReferences,
			selection: req.selection,
			canvas_selection: req.canvasSelection,
			attachments: req.attachments,
			draft: req.draft && { content: req.draft.content },
			current_tab_unbound: req.currentTabUnbound,
			client_message_id: req.clientMessageId,
			model_selection: req.modelSelection,
			client_id: api.clientId,
			client_version: CLIENT_VERSION
		});
		const controller = new AbortController();
		const timeoutId = setTimeout(() => controller.abort(new DOMException("Agent post message timeout", "TimeoutError")), POST_MESSAGE_TIMEOUT_MS);
		try {
			return await request("post_thread_message", `/agent/threads/${encodeURIComponent(threadId)}/messages`, {
				...jsonInit("POST", body),
				signal: controller.signal
			}, zAgentTurnAccepted, true);
		} finally {
			clearTimeout(timeoutId);
		}
	}
	async function getUsageStatus(options = {}) {
		return request("get_usage_status", "/agent/usage-status", {
			method: "GET",
			signal: options.signal
		}, zAgentUsageStatusResponse);
	}
	async function getMessages(threadId, options = {}) {
		return request("get_thread_messages", `/agent/threads/${encodeURIComponent(threadId)}/messages`, {
			method: "GET",
			signal: options.signal
		}, zAgentMessages);
	}
	async function listThreads(options = {}) {
		if (options.signal?.aborted) return { status: "aborted" };
		const result = await listAllPages("list_threads", `/agent/threads${options.workflowId === void 0 ? "" : `?workflow_id=${encodeURIComponent(options.workflowId)}`}`, zAgentThreads, (page) => page.threads, options.signal, true);
		if (options.signal?.aborted) return { status: "aborted" };
		if (!result.ok) return {
			status: "failed",
			cause: result.cause
		};
		const { items, stopReason } = result.value;
		return stopReason ? {
			status: "incomplete",
			reason: stopReason,
			threads: uniqueById(items)
		} : {
			status: "complete",
			threads: items
		};
	}
	async function getIdentity() {
		return { userId: (await request("get_agent_identity", "/agent/identity", { method: "GET" }, zAgentIdentity)).user_id };
	}
	async function getRunMode() {
		return request("get_run_mode", "/agent/run-mode", { method: "GET" }, zAgentRunMode);
	}
	async function putRunMode(preference) {
		return request("put_run_mode", "/agent/run-mode", jsonInit("PUT", preference), zAgentRunMode);
	}
	async function getModelFeatures(options = {}) {
		return requestOutcome("get_model_features", `/agent/features${options.threadId === void 0 ? "" : `?thread_id=${encodeURIComponent(options.threadId)}`}`, {
			method: "GET",
			signal: options.signal
		}, zAgentModelFeatures);
	}
	async function putModelPreference(selection) {
		const parsed = zAgentModelSelection.safeParse(selection);
		if (!parsed.success) return {
			ok: false,
			cause: parsed.error
		};
		return requestOutcome("put_model_preference", "/agent/model-preference", jsonInit("PUT", parsed.data), zAgentModelSelectionSaved);
	}
	async function putThreadModelSelection(threadId, selection) {
		const parsed = zAgentModelSelection.safeParse(selection);
		if (!parsed.success) return {
			ok: false,
			cause: parsed.error
		};
		return requestOutcome("put_thread_model_selection", `/agent/threads/${encodeURIComponent(threadId)}/model-selection`, jsonInit("PUT", parsed.data), zAgentModelSelectionSaved);
	}
	async function listCloudWorkflows() {
		const result = await listAllPages("list_cloud_workflows", "/workflows", zCloudWorkflowIndex, (page) => page.data);
		if (!result.ok) throw result.cause;
		const { items, stopReason } = result.value;
		return {
			entries: items,
			complete: stopReason === void 0
		};
	}
	async function getCloudWorkflow(workflowId) {
		return request("get_cloud_workflow", `/workflows/${encodeURIComponent(workflowId)}`, { method: "GET" }, zWorkflowResponse);
	}
	async function getWorkflowDraft(workflowId) {
		const { content } = await request("get_workflow_draft", `/agent/draft?workflow_id=${encodeURIComponent(workflowId)}`, { method: "GET" }, zAgentGetDraftResponse);
		return content;
	}
	async function getWorkflowContent(workflowId) {
		const { workflow_json } = await request("get_workflow_content", `/workflows/${encodeURIComponent(workflowId)}/content`, { method: "GET" }, zGetWorkflowContentResponse);
		return workflow_json;
	}
	async function getWorkflowSidebarFile(workflowId) {
		return { path: (await request("get_workflow_sidebar_file", `/workflows/${encodeURIComponent(workflowId)}/sidebar-file`, { method: "GET" }, zWorkflowSidebarFileResponse)).path };
	}
	async function cancelMessage(threadId, messageId) {
		return request("cancel_thread_message", `/agent/threads/${encodeURIComponent(threadId)}/messages/${encodeURIComponent(messageId)}/cancel`, jsonInit("POST", {}), zAgentCancelAccepted);
	}
	async function answerAsk(threadId, askId, answer) {
		return request("answer_thread_ask", `/agent/threads/${encodeURIComponent(threadId)}/asks/${encodeURIComponent(askId)}/answer`, {
			...jsonInit("POST", answer),
			timeoutMs: ANSWER_ASK_TIMEOUT_MS
		}, zAgentAnswerReceipt);
	}
	async function deleteThread(threadId) {
		await requestEmpty("delete_thread", `/agent/threads/${encodeURIComponent(threadId)}`, { method: "DELETE" });
	}
	async function refreshCredential() {
		await request("refresh_credential", "/agent/threads?limit=1", { method: "GET" }, unknown());
	}
	async function uploadImage(image, filename, signal) {
		const form = new FormData();
		form.append("image", image, filename);
		return request("upload_image", "/upload/image", {
			method: "POST",
			body: form,
			signal,
			timeoutMs: signal ? null : void 0
		}, zUploadImageResponse);
	}
	return {
		postMessage,
		getUsageStatus,
		getMessages,
		listThreads,
		getIdentity,
		getRunMode,
		putRunMode,
		getModelFeatures,
		putModelPreference,
		putThreadModelSelection,
		listCloudWorkflows,
		getCloudWorkflow,
		getWorkflowDraft,
		getWorkflowContent,
		getWorkflowSidebarFile,
		cancelMessage,
		answerAsk,
		deleteThread,
		refreshCredential,
		uploadImage
	};
}
/**
* Deliberately longer than every path that can still deliver the POST, so the
* backstop cannot release the gate while the message is still on its way and
* let a run-mode write overtake it.
*
* DERIVED rather than transcribed, because a hand-summed 150s here sat BELOW
* its own window: 3s of prepare + 10s of auth init + 60s + a 15s remint + a
* second 60s is 148s, and a slower remint makes it 163s, so a retried POST
* could land after the backstop had already let a parked PUT through — the
* PM-1660 ordering again.
*
* Past this the only unbounded case left is a stalled response BODY, and
* headers having arrived means the server already ran `resolveRunMode`: cloud
* `services/agent/server/agent_handler.go` pins the turn's mode inside
* `postMessage` before it writes `202 Accepted`. The ordering this gate
* protects is settled by then, so releasing is safe.
*/
var MAX_HOLD_MS = AUTH_INIT_TIMEOUT_MS + 2 * FETCH_RESPONSE_HEADERS_TIMEOUT_MS + 3e4 + 3e4;
/**
* Counts the messages currently on their way to the server: held from entry to
* useAgentSession.sendMessage until the POST that carries the message has
* settled.
*
* NOT from the send click, and the gap is not nothing.
* useAgentDraftSubmission.submit clears the draft before it calls `send`, so
* anything AgentPanelRoot awaits in between runs with the composer already
* looking sent and no hold taken — on main that is the first-message consent
* check and the coach tour it waits on. A mode picked inside that window still
* precedes the POST. It is one consent round trip on an account's first
* message; closing it means taking the hold at startSubmission and passing the
* release through.
*
* It exists because that window is not visible anywhere else. The composer's
* submission looks like it, but New Chat and switching threads both clear it
* (agentComposerStore.invalidateSubmission) while the POST is still in flight —
* and neither cancels the turn. The POST keeps running server-side and keeps
* spending; what is discarded is the client's view of it, since
* stashActiveTurn() has no slot to stash before the ack and performSend's
* generation check drops the late one. Anything that must not overtake a sent
* message has to track the request, not the draft it came from (PM-1660).
*
* It orders writes from THIS page only. The server resolves run mode per
* user, so a second tab's write is ordered against its own sends and can
* still overtake this one's — closing that needs the ordering point to move
* to the server, which is where the mode is pinned.
*
* And a hold ends on ANY settle, including a client-side abort: a headers
* timeout or a network error releases it, which does not prove the server
* discarded a request it may already have queued. Unresolved deliberately —
* it turns on whether cloud cancels on client disconnect, which needs an
* experiment against the service rather than a reading of this file, and
* holding on every ambiguous failure would change behaviour for every failed
* send.
*/
var useAgentSendGateStore = defineStore("agentSendGate", () => {
	const inFlight = ref(0);
	/**
	* Marks one message as on its way and returns ITS release. The release is
	* single-use, so a caller cannot decrement a hold it does not own, and it
	* fires on its own after MAX_HOLD_MS, so a send that never settles cannot
	* strand the gate. Both matter: `isSending` reading false during a live send
	* silently reopens the ordering hole this store exists to close.
	*/
	function begin() {
		inFlight.value += 1;
		let released = false;
		const release = () => {
			if (released) return;
			released = true;
			clearTimeout(backstop);
			inFlight.value = Math.max(0, inFlight.value - 1);
		};
		const backstop = setTimeout(release, MAX_HOLD_MS);
		return release;
	}
	return {
		isSending: computed(() => inFlight.value > 0),
		begin
	};
});
// src/workbench/extensions/agent/stores/agent/agentRunModeStore.ts
var DEFAULT_PREFERENCE = {
	mode: "ask_approval",
	credit_limit: null
};
var DEFAULT_CREDIT_LIMIT = 300;
var PREFERENCE_STORAGE_KEY = "Comfy.Agent.RunModePreference";
var LEGACY_MODE_STORAGE_KEY = "Comfy.Agent.RunMode";
var LEGACY_CREDIT_LIMIT_STORAGE_KEY = "Comfy.Agent.RunCreditLimit";
function migrateLegacyPreference() {
	const storedPreference = safeLocalStorage.getItem(PREFERENCE_STORAGE_KEY);
	const legacyMode = safeLocalStorage.getItem(LEGACY_MODE_STORAGE_KEY);
	const legacyCreditLimit = safeLocalStorage.getItem(LEGACY_CREDIT_LIMIT_STORAGE_KEY);
	let canRemoveLegacy = storedPreference !== null;
	if (storedPreference === null && legacyMode !== null) {
		const mode = {
			ask: "ask_approval",
			auto: "auto",
			"auto-limit": "auto_limited"
		}[legacyMode];
		const parsedCreditLimit = Number(legacyCreditLimit);
		const creditLimit = legacyCreditLimit !== null && legacyCreditLimit !== "" && Number.isInteger(parsedCreditLimit) && parsedCreditLimit > 0 ? parsedCreditLimit : DEFAULT_CREDIT_LIMIT;
		const migrated = zAgentRunMode.safeParse({
			mode,
			credit_limit: mode === "auto_limited" ? creditLimit : null
		});
		if (migrated.success) canRemoveLegacy = safeLocalStorage.setItem(PREFERENCE_STORAGE_KEY, JSON.stringify(migrated.data)) === "ok";
	}
	if (canRemoveLegacy && (legacyMode !== null || legacyCreditLimit !== null)) {
		safeLocalStorage.removeItem(LEGACY_MODE_STORAGE_KEY);
		safeLocalStorage.removeItem(LEGACY_CREDIT_LIMIT_STORAGE_KEY);
	}
}
var useAgentRunModeStore = defineStore("agentRunMode", () => {
	const api = createAgentRestClient();
	migrateLegacyPreference();
	const preference = useSafeLocalStorage(PREFERENCE_STORAGE_KEY, DEFAULT_PREFERENCE, { serializer: {
		read: (value) => {
			try {
				return zAgentRunMode.catch(DEFAULT_PREFERENCE).parse(JSON.parse(value));
			} catch {
				return DEFAULT_PREFERENCE;
			}
		},
		write: JSON.stringify
	} });
	const mode = computed(() => preference.value.mode);
	const creditLimit = computed(() => preference.value.credit_limit);
	let saveRevision = 0;
	let appliedSaveRevision = 0;
	const userSaved = createEventHook();
	function apply(nextPreference) {
		preference.value = nextPreference;
	}
	function localPreference() {
		const parsed = zAgentRunMode.safeParse(preference.value);
		if (parsed.success) return parsed.data;
		apply(DEFAULT_PREFERENCE);
		return DEFAULT_PREFERENCE;
	}
	async function load() {
		const revision = saveRevision;
		const appliedRevision = appliedSaveRevision;
		try {
			const serverPreference = await api.getRunMode();
			if (revision === saveRevision && appliedRevision === appliedSaveRevision) apply(serverPreference);
		} catch (error) {
			if (!(error instanceof AgentApiError && error.status === 404)) throw error;
			localPreference();
		}
	}
	async function save(nextMode, nextLimit) {
		const next = zAgentRunMode.parse({
			mode: nextMode,
			credit_limit: nextLimit
		});
		const revision = ++saveRevision;
		const applySaved = (savedPreference) => {
			if (revision <= appliedSaveRevision) return;
			appliedSaveRevision = revision;
			apply(savedPreference);
			userSaved.trigger(savedPreference);
		};
		try {
			const sendGate = useAgentSendGateStore();
			if (sendGate.isSending) await until(() => sendGate.isSending).toBe(false);
			if (revision !== saveRevision) return;
			applySaved(await api.putRunMode(next));
		} catch (error) {
			if (!(error instanceof AgentApiError && error.status === 404)) throw error;
			applySaved(next);
		}
	}
	localPreference();
	return {
		mode,
		creditLimit,
		load,
		save,
		onUserSaved: userSaved.on
	};
});
export { createAgentRestClient as a, isModelSelectionDisabledRefusal as c, isRetryableHttpFeaturesError as d, agentRequestFailureFingerprint as f, AgentResponseUnreadableError as i, isModelUnavailableRefusal as l, captureOutgoingCredentialForHandoff as m, useAgentSendGateStore as n, isInvalidFeaturesResponseError as o, describeAgentRequestFailure as p, AgentApiError as r, isLoopbackOnlyRefusal as s, useAgentRunModeStore as t, isNetworkFeaturesError as u };
