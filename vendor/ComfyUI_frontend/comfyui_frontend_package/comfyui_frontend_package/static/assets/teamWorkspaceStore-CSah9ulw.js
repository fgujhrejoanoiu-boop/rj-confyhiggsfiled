const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./SsoRequiredDialogContent-C3W55am6.js","./rolldown-runtime-BRpiWFbD.js","./vendor-vue-core-xxWoVcO6.js","./AppDialogPanel-CAdgkyC8.js","./vendor-i18n-n2l7ieho.js","./src-BVoFnOlM.js","./Button-CoT2AfEN.js","./vendor-reka-ui-CdjMsLQH.js","./Card-CTxj8AOi.js","./DialogTitle-B0XWzFI2.js","./ssoRequiredDialogKey-DdXjbZmC.js","./useContinueWithSso-BYjSFDhU.js","./ssoEntryQuery-BTIBPvEc.js","./requestTimeout-GIQqyddr.js","./vendor-zod-D92eNrQO.js","./useErrorHandling-ZZUipK13.js","./i18n-OvyeX6hR.js","./preload-helper-DoZtAiAe.js","./formatUtil-CVVfOH6u.js","./commands-BXYA0RaQ.js","./main-CA5XIWnE.js","./nodeDefs-CYW1KujQ.js","./settings-C2cS1pKl.js","./toastStore-CzWiSO09.js","./authStoreAccess-rKrdW6_E.js","./src-lQcnQeYD.js","./assert-DvgcKY-c.js","./telemetry-9npY_Iva.js","./dialogStore-Ddforclw.js"])))=>i.map(i=>d[i]);
import { r as __name } from "./rolldown-runtime-BRpiWFbD.js";
import { Bt as shallowRef, It as readonly, Lt as ref, P as computed, St as watch, ct as onUnmounted, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { n as useCurrentUserAccess } from "./currentUserAccess-C16fB32U.js";
import { c as getComfyCloudBaseUrl, t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { m as requestDesktopHostWorkspaceSwitch, s as desktopHostUser, u as isDesktopHostSignedIn } from "./desktopHostSession-CnllDGOS.js";
import { $ as createTimeoutSignal, F as webSessionSend, G as ssoRequiredOrganizationId, I as classifyWebSessionFailure, K as clockSkewMs, N as webSessionRequests, Q as combineAbortSignals, W as isSsoRequiredRefusal, _ as fetchWithRetry, a as firebaseIdentity, et as throwIfAborted } from "./api-DTnuz4nY.js";
import { l as trackSsoWorkspaceLanded, n as useAuthStoreAccess, o as trackSsoRequiredShown, r as abandonSsoFlow } from "./authStoreAccess-rKrdW6_E.js";
import { t as assert } from "./assert-DvgcKY-c.js";
import { n as safeSessionStorage, t as safeLocalStorage } from "./safeStorage-BBAnGJwN.js";
import { $ as TOKEN_REFRESH_BUFFER_MS, et as WORKSPACE_STORAGE_KEYS, g as prepareWorkflowWorkspaceTransition } from "./storageIO-BoX-YI3j.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { Dn as zWorkspaceDeploymentCpuServer, On as zWorkspaceWithRole, Tt as zExchangeTokenResponse, _t as zDeploymentCompatibility, an as zReleaseUnsupportedPacks, dn as zStartWorkspaceDeploymentResult, mt as zCurrentWorkspaceResponse, vt as zDeploymentModel, yt as zDeploymentModelList } from "./requestTimeout-GIQqyddr.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { t as delay } from "./delay-B4tJnmgk.js";
import { S as object, T as string, l as array, t as fromZodError, x as number } from "./vendor-zod-D92eNrQO.js";
import { n as errorResponseFromBody, r as parseErrorResponse } from "./errors-DUzXSAQw.js";
import { n as SSO_REQUIRED_DIALOG_KEY } from "./ssoRequiredDialogKey-DdXjbZmC.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
import { t as __vitePreload } from "./preload-helper-DoZtAiAe.js";
import { n as AxiosHeaders, r as axios, t as AxiosError } from "./vendor-axios-P5YX29hy.js";
import { t as isPlainObject } from "./isPlainObject-CdSPyrbw.js";
// node_modules/.pnpm/es-toolkit@1.49.0/node_modules/es-toolkit/dist/object/omitBy.mjs
/**
* Creates a new object composed of the properties that do not satisfy the predicate function.
*
* This function takes an object and a predicate function, and returns a new object that
* includes only the properties for which the predicate function returns false.
*
* @template T - The type of object.
* @param obj - The object to omit properties from.
* @param shouldOmit - A predicate function that determines
* whether a property should be omitted. It takes the property's key and value as arguments and returns `true`
* if the property should be omitted, and `false` otherwise.
* @returns A new object with the properties that do not satisfy the predicate function.
*
* @example
* const obj = { a: 1, b: 'omit', c: 3 };
* const shouldOmit = (value) => typeof value === 'string';
* const result = omitBy(obj, shouldOmit);
* // result will be { a: 1, c: 3 }
*/
function omitBy(obj, shouldOmit) {
	const result = {};
	const keys = Object.keys(obj);
	for (let i = 0; i < keys.length; i++) {
		const key = keys[i];
		const value = obj[key];
		if (!shouldOmit(value, key)) result[key] = value;
	}
	return result;
}
// src/platform/workspace/api/deploymentListingTimeouts.ts
/**
* How long the deployment listing request may take once sent. Ingest
* answers it with several upstream calls in a row (deployments, builds,
* then each Build's Releases).
*/
var DEPLOYMENT_LISTING_TIMEOUT_MS = 3e4;
/**
* How long the editor's missing-model check waits for the boot listing
* before it checks the library as on Comfy Cloud. The request timeout only
* starts once the sign-in step before it has answered, and that step can
* hang (the token exchange is a plain fetch), so this ceiling sits above
* it: a listing that answers within the request timeout is still waited
* for, and a hung sign-in never holds the check forever.
*/
var DEPLOYMENT_LISTING_BACKSTOP_MS = 45e3;
/**
* The pauses before each retry of the page's boot listing when it fails
* without a definite answer (a 5xx, a 408 or 429, a network error, a
* request timeout): three attempts in all. The editor's boot waits no
* longer than `DEPLOYMENT_LISTING_BACKSTOP_MS` for them.
*/
var DEPLOYMENT_LISTING_RETRY_DELAYS_MS = [1e3, 2e3];
/** How long the boot waits for the listing when this browser has no deployment hint or link. */
var DEPLOYMENT_LISTING_NO_HINT_WAIT_MS = 5e3;
/** How long Comfy Cloud's Extensions button waits for the listing before it opens the custom-node survey. */
var DEPLOYMENT_LISTING_EXTENSIONS_WAIT_MS = 5e3;
/** How long opening a workflow with missing nodes waits for the listing before it stops offering the custom deployment dialog. */
var DEPLOYMENT_LISTING_MISSING_NODES_WAIT_MS = 5e3;
/** Minimum gap between focus-triggered listing retries. */
var DEPLOYMENT_LISTING_FOCUS_RETRY_MS = 6e4;
/** How long a Start request may take once sent. */
var DEPLOYMENT_START_TIMEOUT_MS = 3e4;
/** How often the open menu refreshes the listing while a deployment starts. */
var DEPLOYMENT_START_POLL_MS = 5e3;
var DEPLOYMENT_VERSION_WATCH_MS = 3e4;
var DEPLOYMENT_VERSION_FOCUS_GAP_MS = 1e4;
// src/platform/remote/ingest/ingestApiError.ts
var WorkspaceApiError = class extends Error {
	status;
	code;
	failureCategory;
	operation;
	retryAfterSeconds;
	details;
	constructor(message, status, code, failureCategory, operation, retryAfterSeconds, details) {
		super(message);
		this.status = status;
		this.code = code;
		this.failureCategory = failureCategory;
		this.operation = operation;
		this.retryAfterSeconds = retryAfterSeconds;
		this.details = details;
		this.name = "WorkspaceApiError";
	}
};
var NO_WORKSPACE_ACCESS = "no_workspace_access";
var MEMBERSHIP_MANAGED_BY_DIRECTORY = "membership_managed_by_directory";
var NoWorkspaceAccessError = class extends WorkspaceApiError {
	constructor(message, status, operation) {
		super(message, status, NO_WORKSPACE_ACCESS, void 0, operation);
		this.name = "NoWorkspaceAccessError";
	}
};
// src/platform/remote/ingest/webSessionAdapter.ts
function requestHeaders({ headers }) {
	const result = new Headers();
	for (const [name, value] of Object.entries(headers.toJSON(true))) if (typeof value === "string") result.set(name, value);
	return result;
}
function requestSignal({ signal, timeout }) {
	const signals = [];
	if (signal instanceof AbortSignal) signals.push(signal);
	if (timeout) signals.push(createTimeoutSignal(timeout));
	return combineAbortSignals(signals);
}
function statusError(config, response) {
	return new AxiosError(`Request failed with status code ${response.status}`, response.status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST, config, void 0, response);
}
function createWebSessionAdapter(send) {
	return async (config) => {
		const signal = requestSignal(config);
		let response;
		try {
			response = await send(axios.getUri(config), {
				method: config.method?.toUpperCase(),
				headers: requestHeaders(config),
				body: config.data,
				signal
			});
		} catch (error) {
			throw AxiosError.from(error, signal.aborted ? signal.reason instanceof DOMException && signal.reason.name === "TimeoutError" ? AxiosError.ETIMEDOUT : AxiosError.ERR_CANCELED : AxiosError.ERR_NETWORK, config);
		}
		const result = {
			data: await response.text(),
			status: response.status,
			statusText: response.statusText,
			headers: Object.fromEntries(response.headers),
			config
		};
		if (config.validateStatus?.(result.status) === false) throw statusError(config, result);
		return result;
	};
}
// src/platform/remote/ingest/capabilityRevision.ts
var CAPABILITY_REVISION_HEADER = "X-Capability-Revision";
var MUTATION_METHODS = /* @__PURE__ */ new Set([
	"post",
	"put",
	"patch",
	"delete"
]);
var listeners = /* @__PURE__ */ new Set();
function onCapabilityRevision(listener) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}
function isMutationResponse(response) {
	const method = response?.config.method;
	return typeof method === "string" && MUTATION_METHODS.has(method.toLowerCase());
}
function readCapabilityRevision(response) {
	const headers = response?.headers;
	if (!headers) return null;
	const raw = AxiosHeaders.from(headers).get(CAPABILITY_REVISION_HEADER);
	const value = Array.isArray(raw) ? raw[0] : raw;
	if (typeof value !== "string" && typeof value !== "number") return null;
	const revision = Number(value);
	return Number.isSafeInteger(revision) && revision > 0 ? revision : null;
}
function attachCapabilityRevisionInterceptor(client) {
	const publish = (response) => {
		if (!isMutationResponse(response)) return;
		const revision = readCapabilityRevision(response);
		if (revision !== null) for (const listener of Array.from(listeners)) listener(revision);
	};
	client.interceptors.response.use((response) => {
		publish(response);
		return response;
	}, (error) => {
		publish(axios.isAxiosError(error) ? error.response : void 0);
		throw error;
	});
}
// src/platform/remote/ingest/ingestApi.ts
var ingestApiClient = axios.create({ headers: { "Content-Type": "application/json" } });
attachCapabilityRevisionInterceptor(ingestApiClient);
var ingestApiAuth;
function setIngestApiAuth(auth) {
	ingestApiAuth = auth;
	auth.attachRetryInterceptor(ingestApiClient);
}
function requireIngestApiAuth() {
	if (!ingestApiAuth) throw new WorkspaceApiError("Workspace API auth is not installed", 401);
	return ingestApiAuth;
}
async function requestAuth() {
	if (webSessionRequests()) {
		const send = await webSessionSend();
		if (send) return { adapter: createWebSessionAdapter(send) };
	}
	return { headers: await requireIngestApiAuth().getWorkspaceAuthHeader() };
}
function retryAfterSeconds(header) {
	return typeof header === "string" && /^\d+$/.test(header.trim()) ? Number(header) : void 0;
}
function handleAxiosError(err, operation) {
	if (axios.isAxiosError(err)) {
		const status = err.response?.status;
		const { code, message, details } = errorResponseFromBody(err.response?.data, err.message);
		if (status === 403 && code === "no_workspace_access") throw new NoWorkspaceAccessError(message, status, operation);
		throw new WorkspaceApiError(message, status, code === "UNKNOWN_ERROR" ? void 0 : code, void 0, operation, retryAfterSeconds(err.response?.headers["retry-after"]), details);
	}
	throw err;
}
// src/platform/remote/ingest/ingestApiUrl.ts
function ingestApiUrl(route) {
	return `${getComfyCloudBaseUrl()}/api${route}`;
}
// src/platform/workspace/api/workspaceApi.ts
var CPU_SERVER_READ_TIMEOUT_MS = 15e3;
function deploymentPath(workspaceId, deploymentId, path) {
	return ingestApiUrl(`/workspaces/${workspaceId}/deployments/${encodeURIComponent(deploymentId)}${path}`);
}
async function postToDeployment(workspaceId, deploymentId, path, body, signal) {
	const auth = await requestAuth();
	throwIfAborted(signal);
	return (await ingestApiClient.post(deploymentPath(workspaceId, deploymentId, path), body, {
		...auth,
		signal
	})).data;
}
function isModelsSwitchOff(err) {
	if (!axios.isAxiosError(err) || err.response?.status !== 404) return false;
	const body = err.response.data;
	return !isPlainObject(body) || !("code" in body) && body.error !== "UPLOAD_NOT_FOUND";
}
function withReadOptions(auth, { skipStatusRetry }) {
	return skipStatusRetry ? {
		...auth,
		__skipStatusRetry: true
	} : auth;
}
var workspaceApi = {
	async list(options = {}) {
		const auth = await requestAuth();
		try {
			return (await ingestApiClient.get(ingestApiUrl("/workspaces"), withReadOptions(auth, options))).data;
		} catch (err) {
			handleAxiosError(err, "list");
		}
	},
	async getCurrentWorkspace(options = {}) {
		const auth = await requestAuth();
		try {
			return (await ingestApiClient.get(ingestApiUrl("/workspaces/current"), withReadOptions(auth, options))).data;
		} catch (err) {
			handleAxiosError(err, "getCurrentWorkspace");
		}
	},
	async create(payload) {
		const auth = await requestAuth();
		try {
			return (await ingestApiClient.post(ingestApiUrl("/workspaces"), payload, auth)).data;
		} catch (err) {
			handleAxiosError(err, "create");
		}
	},
	async update(workspaceId, payload) {
		const auth = await requestAuth();
		try {
			return (await ingestApiClient.patch(ingestApiUrl(`/workspaces/${workspaceId}`), payload, auth)).data;
		} catch (err) {
			handleAxiosError(err, "update");
		}
	},
	async listDeployments(workspaceId, startedDeploymentIds) {
		const auth = await requestAuth();
		try {
			return (await ingestApiClient.get(ingestApiUrl(`/workspaces/${workspaceId}/deployments`), {
				...auth,
				params: { started_deployment_id: startedDeploymentIds },
				paramsSerializer: { indexes: null },
				timeout: DEPLOYMENT_LISTING_TIMEOUT_MS,
				__skipStatusRetry: true
			})).data;
		} catch (err) {
			handleAxiosError(err, "listDeployments");
		}
	},
	async pickDeployment(workspaceId, payload, signal) {
		const auth = await requestAuth();
		throwIfAborted(signal);
		try {
			await ingestApiClient.put(ingestApiUrl(`/workspaces/${workspaceId}/deployment`), payload, {
				...auth,
				...signal ? { signal } : {}
			});
		} catch (err) {
			handleAxiosError(err, "pickDeployment");
		}
	},
	async startDeployment(workspaceId, deploymentId) {
		const auth = await requestAuth();
		try {
			const response = await ingestApiClient.post(ingestApiUrl(`/workspaces/${workspaceId}/deployments/${encodeURIComponent(deploymentId)}/start`), void 0, {
				...auth,
				timeout: DEPLOYMENT_START_TIMEOUT_MS
			});
			return zStartWorkspaceDeploymentResult.parse(response.data);
		} catch (err) {
			handleAxiosError(err, "startDeployment");
		}
	},
	async createDeploymentModelUpload(workspaceId, deploymentId, payload, signal) {
		try {
			return await postToDeployment(workspaceId, deploymentId, "/model-uploads", payload, signal);
		} catch (err) {
			handleAxiosError(err, "createDeploymentModelUpload");
		}
	},
	async refreshDeploymentModelUploadParts(workspaceId, deploymentId, blobId, signal) {
		try {
			const { parts } = await postToDeployment(workspaceId, deploymentId, `/model-uploads/${encodeURIComponent(blobId)}/parts`, void 0, signal);
			return parts;
		} catch (err) {
			handleAxiosError(err, "refreshDeploymentModelUploadParts");
		}
	},
	async completeDeploymentModelUpload(workspaceId, deploymentId, blobId, signal) {
		try {
			await postToDeployment(workspaceId, deploymentId, `/model-uploads/${encodeURIComponent(blobId)}/complete`, void 0, signal);
		} catch (err) {
			handleAxiosError(err, "completeDeploymentModelUpload");
		}
	},
	async addDeploymentModel(workspaceId, deploymentId, payload, signal) {
		try {
			const data = await postToDeployment(workspaceId, deploymentId, "/models", payload, signal);
			return zDeploymentModel.parse(data);
		} catch (err) {
			if (isModelsSwitchOff(err)) return "notOn";
			handleAxiosError(err, "addDeploymentModel");
		}
	},
	async listDeploymentModels(workspaceId, deploymentId, signal) {
		const auth = await requestAuth();
		throwIfAborted(signal);
		try {
			const response = await ingestApiClient.get(deploymentPath(workspaceId, deploymentId, "/models"), {
				...auth,
				signal
			});
			return zDeploymentModelList.parse(response.data).models;
		} catch (err) {
			handleAxiosError(err, "listDeploymentModels");
		}
	},
	async removeDeploymentModel(workspaceId, deploymentId, modelId) {
		const auth = await requestAuth();
		try {
			await ingestApiClient.delete(deploymentPath(workspaceId, deploymentId, `/models/${encodeURIComponent(modelId)}`), auth);
		} catch (err) {
			handleAxiosError(err, "removeDeploymentModel");
		}
	},
	async clearDeployment(workspaceId, options = {}) {
		const auth = await requestAuth();
		throwIfAborted(options.signal);
		try {
			await ingestApiClient.delete(ingestApiUrl(`/workspaces/${workspaceId}/deployment`), {
				...auth,
				params: options.follow ? { follow: options.follow } : void 0,
				...options.signal ? { signal: options.signal } : {}
			});
		} catch (err) {
			handleAxiosError(err, "clearDeployment");
		}
	},
	async setDefaultDeployment(workspaceId, payload) {
		const auth = await requestAuth();
		try {
			await ingestApiClient.put(ingestApiUrl(`/workspaces/${workspaceId}/default-deployment`), payload, auth);
		} catch (err) {
			handleAxiosError(err, "setDefaultDeployment");
		}
	},
	async clearDefaultDeployment(workspaceId) {
		const auth = await requestAuth();
		try {
			await ingestApiClient.delete(ingestApiUrl(`/workspaces/${workspaceId}/default-deployment`), auth);
		} catch (err) {
			handleAxiosError(err, "clearDefaultDeployment");
		}
	},
	async getDeploymentCpuServer(workspaceId) {
		const auth = await requestAuth();
		try {
			const response = await ingestApiClient.get(ingestApiUrl(`/workspaces/${workspaceId}/deployment/cpu-server`), {
				...auth,
				timeout: CPU_SERVER_READ_TIMEOUT_MS
			});
			return zWorkspaceDeploymentCpuServer.parse(response.data);
		} catch (err) {
			handleAxiosError(err, "getDeploymentCpuServer");
		}
	},
	async getReleaseUnsupportedPacks() {
		const auth = await requestAuth();
		try {
			const response = await ingestApiClient.get(ingestApiUrl("/release/unsupported-packs"), auth);
			return zReleaseUnsupportedPacks.parse(response.data);
		} catch (err) {
			handleAxiosError(err, "getReleaseUnsupportedPacks");
		}
	},
	async checkDeploymentCompatibility(workspaceId, nodeTypes) {
		const auth = await requestAuth();
		try {
			const response = await ingestApiClient.post(ingestApiUrl(`/workspaces/${workspaceId}/deployments/compatibility`), { node_types: nodeTypes }, auth);
			return zDeploymentCompatibility.parse(response.data);
		} catch (err) {
			handleAxiosError(err, "checkDeploymentCompatibility");
		}
	},
	async delete(workspaceId) {
		const auth = await requestAuth();
		try {
			await ingestApiClient.delete(ingestApiUrl(`/workspaces/${workspaceId}`), auth);
		} catch (err) {
			handleAxiosError(err, "delete");
		}
	},
	async leave() {
		const auth = await requestAuth();
		try {
			await ingestApiClient.post(ingestApiUrl("/workspace/leave"), null, auth);
		} catch (err) {
			handleAxiosError(err, "leave");
		}
	},
	async listMembers(params) {
		const auth = await requestAuth();
		try {
			return (await ingestApiClient.get(ingestApiUrl("/workspace/members"), {
				...auth,
				params
			})).data;
		} catch (err) {
			handleAxiosError(err, "listMembers");
		}
	},
	async removeMember(userId) {
		const auth = await requestAuth();
		try {
			await ingestApiClient.delete(ingestApiUrl(`/workspace/members/${userId}`), auth);
		} catch (err) {
			handleAxiosError(err, "removeMember");
		}
	},
	async updateMemberRole(userId, role) {
		const auth = await requestAuth();
		try {
			return (await ingestApiClient.patch(ingestApiUrl(`/workspace/members/${userId}`), { role }, auth)).data;
		} catch (err) {
			handleAxiosError(err, "updateMemberRole");
		}
	},
	async listInvites() {
		const auth = await requestAuth();
		try {
			return (await ingestApiClient.get(ingestApiUrl("/workspace/invites"), auth)).data;
		} catch (err) {
			handleAxiosError(err, "listInvites");
		}
	},
	async createInvite(payload) {
		const auth = await requestAuth();
		try {
			return (await ingestApiClient.post(ingestApiUrl("/workspace/invites"), payload, auth)).data;
		} catch (err) {
			handleAxiosError(err, "createInvite");
		}
	},
	async revokeInvite(inviteId) {
		const auth = await requestAuth();
		try {
			await ingestApiClient.delete(ingestApiUrl(`/workspace/invites/${inviteId}`), auth);
		} catch (err) {
			handleAxiosError(err, "revokeInvite");
		}
	},
	async resendInvite(inviteId) {
		const auth = await requestAuth();
		try {
			return (await ingestApiClient.post(ingestApiUrl(`/workspace/invites/${encodeURIComponent(inviteId)}/resend`), null, auth)).data;
		} catch (err) {
			handleAxiosError(err, "resendInvite");
		}
	},
	async acceptInvite(token) {
		const headers = await requireIngestApiAuth().getFirebaseAuthHeader();
		try {
			return (await ingestApiClient.post(ingestApiUrl(`/invites/${token}/accept`), null, {
				headers,
				__skipUnifiedRemint: true
			})).data;
		} catch (err) {
			handleAxiosError(err, "acceptInvite");
		}
	}
};
// src/platform/navigation/preservedQueryManager.ts
var STORAGE_PREFIX = "Comfy.PreservedQuery.";
var preservedQueries = /* @__PURE__ */ new Map();
var readQueryParam = (value) => {
	if (typeof value === "string") return value;
	if (!Array.isArray(value)) return void 0;
	return value.find((entry) => typeof entry === "string" && entry !== "");
};
var getStorageKey = (namespace) => `${STORAGE_PREFIX}${namespace}`;
var isValidQueryRecord = (value) => {
	if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
	return Object.values(value).every((v) => typeof v === "string");
};
var readFromStorage = (namespace) => {
	try {
		const raw = safeSessionStorage.getItem(getStorageKey(namespace));
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (!isValidQueryRecord(parsed)) {
			console.warn("[preservedQuery] invalid storage format");
			safeSessionStorage.removeItem(getStorageKey(namespace));
			return null;
		}
		return parsed;
	} catch {
		console.warn("[preservedQuery] storage operation failed");
		removeFromStorage(namespace);
		return null;
	}
};
var removeFromStorage = (namespace) => {
	safeSessionStorage.removeItem(getStorageKey(namespace));
};
var writeToStorage = (namespace, payload) => {
	if (!payload || Object.keys(payload).length === 0) {
		safeSessionStorage.removeItem(getStorageKey(namespace));
		return;
	}
	const result = safeSessionStorage.setItem(getStorageKey(namespace), JSON.stringify(payload));
	if (result !== "ok") console.warn("[preservedQuery] failed to write storage", {
		namespace,
		result
	});
};
var hydratePreservedQuery = (namespace) => {
	if (preservedQueries.has(namespace)) return;
	const payload = readFromStorage(namespace);
	if (payload) preservedQueries.set(namespace, payload);
};
/**
* By default each capture replaces the namespace stash with the values present
* in the given query. With `merge`, values are merged into the existing stash
* and a key supplied with an empty value clears its stashed entry — for
* namespaces where the stash, not the URL, is the surviving carrier.
*/
var capturePreservedQuery = (namespace, query, keys, { merge = false } = {}) => {
	if (!merge) {
		const payload = {};
		keys.forEach((key) => {
			const value = readQueryParam(query[key]);
			if (value) payload[key] = value;
		});
		if (Object.keys(payload).length === 0) return;
		preservedQueries.set(namespace, payload);
		writeToStorage(namespace, payload);
		return;
	}
	hydratePreservedQuery(namespace);
	const payload = { ...preservedQueries.get(namespace) };
	const state = { changed: false };
	keys.forEach((key) => {
		if (!Object.hasOwn(query, key)) return;
		const value = readQueryParam(query[key]);
		if (value) {
			payload[key] = value;
			state.changed = true;
			return;
		}
		if (key in payload) {
			delete payload[key];
			state.changed = true;
		}
	});
	if (!state.changed) return;
	if (Object.keys(payload).length === 0) preservedQueries.delete(namespace);
	else preservedQueries.set(namespace, payload);
	writeToStorage(namespace, payload);
};
function getPreservedQueryParam(namespace, key) {
	hydratePreservedQuery(namespace);
	return preservedQueries.get(namespace)?.[key];
}
var mergePreservedQueryIntoQuery = (namespace, query) => {
	const payload = preservedQueries.get(namespace);
	if (!payload) return void 0;
	const nextQuery = { ...query };
	let changed = false;
	for (const [key, value] of Object.entries(payload)) {
		if (typeof nextQuery[key] === "string") continue;
		nextQuery[key] = value;
		changed = true;
	}
	return changed ? nextQuery : void 0;
};
var clearPreservedQuery = (namespace) => {
	if (!preservedQueries.has(namespace)) return;
	preservedQueries.delete(namespace);
	writeToStorage(namespace, null);
};
// src/platform/navigation/preservedQueryNamespaces.ts
var PRESERVED_QUERY_NAMESPACES = {
	TEMPLATE: "template",
	INVITE: "invite",
	SHARE: "share",
	SHARE_AUTH: "share_auth",
	CREATE_WORKSPACE: "create_workspace",
	OAUTH: "oauth",
	PRICING: "pricing",
	TOPUP: "topup",
	SETTINGS: "settings",
	ASSETS: "assets",
	DESKTOP_LOGIN: "desktop_login",
	WORKSPACE: "workspace",
	DEPLOYMENT: "deployment",
	WORKFLOWS: "workflows",
	LOCAL_HANDOFF: "local_handoff",
	WORKFLOW_ID: "workflowId",
	PAYMENT_WORKSPACE: "payment_workspace"
};
// src/platform/auth/session/sessionRevokedError.ts
/** Ingest refused the sign-in because it predates a revocation. */
var SessionRevokedError = class extends Error {
	code;
	constructor(message, code = "SESSION_REVOKED") {
		super(message);
		this.name = "SessionRevokedError";
		this.code = code;
	}
};
/** The revoked session in a refused ingest response, or undefined for every other refusal. */
function sessionRevokedRefusal(message, status, body) {
	const failure = classifyWebSessionFailure(status, body);
	if (failure.code !== "SESSION_REVOKED") return void 0;
	return new SessionRevokedError(message, failure.serverCode === "TOKEN_REVOKED" ? "TOKEN_REVOKED" : "SESSION_REVOKED");
}
// src/platform/auth/session/sessionCookieAccess.ts
var providedEnsureSessionCookie;
/** Called by `authStore` when it loads; `useSessionCookie` itself loads on demand. */
function provideEnsureSessionCookie(ensure) {
	providedEnsureSessionCookie = ensure;
}
/** `useSessionCookie().ensureSessionCookie` for the stores `useSessionCookie` depends on. */
function ensureSessionCookie() {
	assert(providedEnsureSessionCookie, "authStore has not provided ensureSessionCookie");
	return providedEnsureSessionCookie();
}
// src/platform/workspace/stores/teamWorkspaceStoreAccess.ts
var providedUseTeamWorkspaceStore;
/** Called by `teamWorkspaceStore` when it loads. */
function provideTeamWorkspaceStore(useStore) {
	providedUseTeamWorkspaceStore = useStore;
}
/** `useTeamWorkspaceStore` for `workspaceAuthStore`, which it imports. */
function useTeamWorkspaceStoreAccess() {
	assert(providedUseTeamWorkspaceStore, "teamWorkspaceStore has not provided itself");
	return providedUseTeamWorkspaceStore();
}
// packages/account-core/src/web/crossTabRefresh.ts
/**
* Web Locks + BroadcastChannel implementation of the cross-tab refresh port.
* The coordination key names both the lock and the channel. Resolves to
* undefined where either API is missing (older browsers, non-browser and
* unit-test environments), so hosts fall back to uncoordinated per-tab
* refresh.
*
* Trust boundary, decided rather than assumed: the workspace JWT travels on
* a same-origin BroadcastChannel whose name any script in the page can
* derive from the uid and workspace id, and an inbound message is accepted
* on shape, uid, workspace and a newer expiry, all of which a script in the
* realm can read and forge. Same-origin script already holds the token and
* the session client's storage adapter, so this widens what such a script
* can do to siblings (hand them a token), not what it can reach. Hosts that
* load third-party script into the realm accept that when they opt in.
*/
function createWebCrossTabRefreshPort() {
	if (typeof BroadcastChannel === "undefined") return void 0;
	if (typeof navigator === "undefined") return void 0;
	const locks = navigator.locks;
	if (!locks) return void 0;
	try {
		new BroadcastChannel("@comfyorg/account-core cross-tab probe").close();
	} catch {
		return;
	}
	const channels = /* @__PURE__ */ new Map();
	return {
		requestLeadership(key, onAcquired) {
			const controller = new AbortController();
			let disposed = false;
			let releaseHeld;
			locks.request(key, { signal: controller.signal }, () => {
				if (disposed) return;
				onAcquired();
				if (disposed) return;
				return new Promise((resolve) => {
					releaseHeld = resolve;
				});
			}).catch((error) => {
				if (error instanceof DOMException && error.name === "AbortError") return;
				console.warn("Cross-tab refresh leadership request failed:", error);
			});
			return () => {
				disposed = true;
				controller.abort();
				releaseHeld?.();
			};
		},
		publishCredential(key, credential) {
			const entry = channels.get(key);
			if (entry !== void 0) {
				entry.channel.postMessage(credential);
				return;
			}
			const channel = new BroadcastChannel(key);
			channel.postMessage(credential);
			channel.close();
		},
		onCredential(key, callback) {
			let entry = channels.get(key);
			if (entry === void 0) {
				entry = {
					channel: new BroadcastChannel(key),
					subscribers: 0
				};
				channels.set(key, entry);
			}
			entry.subscribers += 1;
			const subscribed = entry;
			const handler = (event) => {
				const message = event.data;
				callback(message);
			};
			subscribed.channel.addEventListener("message", handler);
			let active = true;
			return () => {
				if (!active) return;
				active = false;
				subscribed.channel.removeEventListener("message", handler);
				subscribed.subscribers -= 1;
				if (subscribed.subscribers === 0) {
					subscribed.channel.close();
					if (channels.get(key) === subscribed) channels.delete(key);
				}
			};
		}
	};
}
function createWebVisibilityPort() {
	if (typeof document === "undefined") return void 0;
	const isVisible = () => document.visibilityState === "visible";
	return {
		isVisible,
		onChange: (listener) => {
			const handler = () => listener(isVisible());
			document.addEventListener("visibilitychange", handler);
			return () => document.removeEventListener("visibilitychange", handler);
		}
	};
}
// packages/account-core/src/core/exchange.ts
/**
* The pure token exchange: POST the signed-in identity's Firebase token to
* the workspace JWT endpoint, parse the generated contract, and return a
* usable credential or a coded failure. No state, no storage, no identity
* ownership — the caller owns all of that and passes the request body (an
* empty body resolves the personal workspace; `{ workspace_id }` targets
* one). Cancelable by the caller's signal and bounded by a timeout, which
* the production store's timer-scheduled callers did not need.
*/
var CredentialResponseSchema = zExchangeTokenResponse;
/** 401/403/404 carry their own codes; everything else is one failure bucket. */
function codeForResponse(status) {
	if (status === 401) return "INVALID_FIREBASE_TOKEN";
	if (status === 403) return "ACCESS_DENIED";
	if (status === 404) return "WORKSPACE_NOT_FOUND";
	return "TOKEN_EXCHANGE_FAILED";
}
var MAX_REPORTED_ISSUE_PATHS = 5;
function unusableBody(httpStatus, reason, detail) {
	return {
		status: "error",
		code: "TOKEN_EXCHANGE_FAILED",
		httpStatus,
		reason,
		...detail === void 0 ? {} : { detail }
	};
}
function schemaIssuePaths(issues) {
	const paths = issues.map((issue) => issue.path.length === 0 ? "(root)" : issue.path.map(String).join("."));
	return [...new Set(paths)].slice(0, MAX_REPORTED_ISSUE_PATHS).join(",");
}
/** Only a 403's body is read: it tells an SSO refusal from any other. */
async function refusalFor(response, signal) {
	const code = codeForResponse(response.status);
	if (code !== "ACCESS_DENIED") return { code };
	let body;
	try {
		body = await abortable(response.json(), signal);
	} catch {
		return { code };
	}
	if (!isSsoRequiredRefusal(response.status, body)) return { code };
	const organizationId = ssoRequiredOrganizationId(body);
	return organizationId === void 0 ? { code: "SSO_REQUIRED" } : {
		code: "SSO_REQUIRED",
		organizationId
	};
}
function abortable(promise, signal) {
	if (signal.aborted) return Promise.reject(new DOMException("Aborted", "AbortError"));
	return new Promise((resolve, reject) => {
		const onAbort = () => reject(new DOMException("Aborted", "AbortError"));
		signal.addEventListener("abort", onAbort, { once: true });
		promise.then((value) => {
			signal.removeEventListener("abort", onAbort);
			resolve(value);
		}, (error) => {
			signal.removeEventListener("abort", onAbort);
			reject(error);
		});
	});
}
function credentialFromBody(user, response, rawBody, clock) {
	const parsed = CredentialResponseSchema.safeParse(rawBody);
	if (!parsed.success) return unusableBody(response.status, "schema_mismatch", schemaIssuePaths(parsed.error.issues));
	const serverExpiresAt = Date.parse(parsed.data.expires_at);
	if (Number.isNaN(serverExpiresAt)) return unusableBody(response.status, "invalid_expiry");
	if (parsed.data.token === "") return unusableBody(response.status, "empty_token");
	const { skewMs, localNow } = clock;
	const expiresAt = serverExpiresAt + skewMs;
	const expiresInMs = expiresAt - localNow;
	if (expiresInMs <= 0) return unusableBody(response.status, "expired_on_arrival", `expires_in_ms=${Math.round(expiresInMs)}` + (skewMs === 0 ? "" : `,clock_skew_ms=${Math.round(skewMs)}`));
	return {
		status: "ok",
		session: {
			token: parsed.data.token,
			expiresAt,
			uid: user.uid,
			workspace: parsed.data.workspace,
			role: parsed.data.role,
			permissions: parsed.data.permissions
		}
	};
}
async function exchangeToken(user, request) {
	const { exchangeUrl, body, fetchImpl, signal, timeoutMs, now } = request;
	if (signal?.aborted) return {
		status: "error",
		code: "TOKEN_EXCHANGE_FAILED"
	};
	const controller = new AbortController();
	const abort = () => controller.abort();
	signal?.addEventListener("abort", abort, { once: true });
	const timeout = setTimeout(() => controller.abort(), timeoutMs);
	try {
		let idToken;
		try {
			idToken = await abortable(user.getIdToken(), controller.signal);
		} catch (error) {
			return {
				status: "error",
				code: !controller.signal.aborted && typeof error === "object" && error !== null && "code" in error && error.code === "NOT_AUTHENTICATED" ? "NOT_AUTHENTICATED" : "TOKEN_EXCHANGE_FAILED"
			};
		}
		let response;
		try {
			response = await fetchImpl(exchangeUrl, {
				method: "POST",
				headers: {
					Authorization: `Bearer ${idToken}`,
					"Content-Type": "application/json"
				},
				body: JSON.stringify(body),
				signal: controller.signal
			});
		} catch {
			return {
				status: "error",
				code: "TOKEN_EXCHANGE_FAILED"
			};
		}
		if (!response.ok) return {
			status: "error",
			...await refusalFor(response, controller.signal),
			httpStatus: response.status
		};
		const skewMs = clockSkewMs(response, now());
		let rawBody;
		try {
			rawBody = await abortable(response.json(), controller.signal);
		} catch {
			return unusableBody(response.status, controller.signal.aborted ? "body_aborted" : "body_unreadable");
		}
		return credentialFromBody(user, response, rawBody, {
			skewMs,
			localNow: now()
		});
	} finally {
		clearTimeout(timeout);
		signal?.removeEventListener("abort", abort);
	}
}
// packages/account-core/src/core/credentialCache.ts
/** The generated contract for POST /api/auth/token, never a local copy of it. */
var CachedCredentialSchema = CredentialResponseSchema.omit({
	expires_at: true,
	user_id: true
}).extend({
	token: string().min(1),
	expiresAt: number().finite(),
	uid: string(),
	/** The workspace target the credential was minted for; absent = personal. */
	target: string().optional()
});
function toCredential(data) {
	return {
		token: data.token,
		expiresAt: data.expiresAt,
		uid: data.uid,
		workspace: data.workspace,
		role: data.role,
		permissions: data.permissions
	};
}
function encodeCached(session, target) {
	return JSON.stringify({
		...session,
		target
	});
}
function decodeCached(raw, uid) {
	let parsed;
	try {
		parsed = JSON.parse(raw);
	} catch {
		return;
	}
	const result = CachedCredentialSchema.safeParse(parsed);
	if (!result.success || result.data.uid !== uid) return void 0;
	return {
		credential: toCredential(result.data),
		target: result.data.target
	};
}
function decodeAdopted(message) {
	const parsed = CachedCredentialSchema.safeParse(message);
	return parsed.success ? toCredential(parsed.data) : void 0;
}
var DEFAULT_FRESH_MARGIN_MS = 3e5;
function isCredentialFresh(session, now, freshMarginMs = DEFAULT_FRESH_MARGIN_MS) {
	return session.expiresAt - now > freshMarginMs;
}
/**
* The live credential is authoritative; storage is recovery state, not a
* competing source. Candidates are consulted in the order given (memory
* first, then storage) for this exact uid and target, and the first fresh one
* wins — expiry must not override this (a rejected token can outlive its
* shorter-lived replacement), and a target-less read must never adopt a team
* session.
*/
function selectFreshCredential(candidates, uid, target, now, freshMarginMs) {
	for (const supply of candidates) {
		const candidate = supply();
		if (candidate?.credential?.uid === uid && candidate.target === target && isCredentialFresh(candidate.credential, now, freshMarginMs)) return candidate.credential;
	}
}
function createCredentialCache(storage) {
	return {
		read(uid) {
			let raw;
			try {
				raw = storage.read();
			} catch {
				return;
			}
			return raw === null ? void 0 : decodeCached(raw, uid);
		},
		write(session, target) {
			try {
				storage.write(encodeCached(session, target));
			} catch {}
		},
		clear() {
			try {
				storage.clear();
			} catch {}
		}
	};
}
// packages/account-core/src/core/mintCoordinator.ts
function canJoin(inFlight, uid, target, forced) {
	return inFlight !== void 0 && inFlight.uid === uid && inFlight.target === target && (!forced || inFlight.forced);
}
function createMintCoordinator() {
	let inFlight;
	return {
		dispatch(uid, target, forced, start) {
			if (canJoin(inFlight, uid, target, forced)) return {
				mintId: inFlight.mintId,
				response: inFlight.promise,
				joined: true
			};
			const { mintId, response } = start();
			const running = response.finally(() => {
				if (inFlight?.promise !== running) return;
				inFlight = void 0;
			});
			inFlight = {
				promise: running,
				uid,
				target,
				forced,
				mintId
			};
			return {
				mintId,
				response: running,
				joined: false
			};
		},
		abandon() {
			inFlight = void 0;
		}
	};
}
// packages/account-core/src/core/sessionContracts.ts
var PERMANENT_ERROR_CODES = /* @__PURE__ */ new Set([
	"ACCESS_DENIED",
	"SSO_REQUIRED",
	"WORKSPACE_NOT_FOUND",
	"INVALID_FIREBASE_TOKEN",
	"NOT_AUTHENTICATED"
]);
function isPermanentSessionError(code) {
	return PERMANENT_ERROR_CODES.has(code);
}
function disposeQuietly(dispose, label) {
	try {
		dispose?.();
	} catch (error) {
		console.warn(`Cross-tab refresh ${label} teardown failed:`, error);
	}
}
function createRefreshScheduler(options, host) {
	const bufferMs = options.bufferMs ?? 3e5;
	const retryBaseMs = options.retryBaseMs ?? 5e3;
	const maxRetries = options.maxRetries ?? 3;
	const reportOutcome = options.onScheduledOutcome;
	const crossTab = options.crossTab;
	const followerJitterMs = crossTab?.followerJitterMs ?? 15e3;
	let scheduledTimer;
	/**
	* The hard fail-close for a credential whose refresh chain died. Its own
	* timer on purpose: re-arming the refresh (a retry, a promotion) must not
	* cancel it; only a committed credential or a teardown does.
	*/
	let expiryTimer;
	let scheduledRetryCount = 0;
	/** Without coordination every tab is its own leader. */
	let isRefreshLeader = crossTab === void 0;
	let coordinationKey;
	/**
	* Bumped on every coordination teardown. A leadership grant landing on an
	* abandoned request carries the generation it was issued under — the key
	* string alone cannot distinguish an abandoned request from its same-key
	* successor after a sign-out/sign-in round trip.
	*/
	let coordinationGeneration = 0;
	let armingScheduledRefresh = false;
	let releaseLeadership;
	let stopCredentialFeed;
	function stopScheduledRefresh() {
		if (scheduledTimer !== void 0) {
			clearTimeout(scheduledTimer);
			scheduledTimer = void 0;
		}
	}
	function clearExpiry() {
		if (expiryTimer !== void 0) {
			clearTimeout(expiryTimer);
			expiryTimer = void 0;
		}
	}
	function teardownCoordination() {
		coordinationGeneration += 1;
		disposeQuietly(releaseLeadership, "leadership release");
		releaseLeadership = void 0;
		disposeQuietly(stopCredentialFeed, "credential feed");
		stopCredentialFeed = void 0;
		coordinationKey = void 0;
		isRefreshLeader = crossTab === void 0;
	}
	function ensureCoordination() {
		const credential = host.getCredential();
		if (crossTab === void 0 || credential === void 0) return;
		const key = `comfy-account-refresh:${credential.uid}:${credential.workspace.id}`;
		if (key === coordinationKey) return;
		teardownCoordination();
		coordinationKey = key;
		const generationAtRequest = coordinationGeneration;
		try {
			stopCredentialFeed = crossTab.port.onCredential(key, adoptPublishedCredential);
			releaseLeadership = crossTab.port.requestLeadership(key, () => {
				if (generationAtRequest !== coordinationGeneration) return;
				isRefreshLeader = true;
				const live = host.getCredential();
				if (live !== void 0 && !armingScheduledRefresh) armScheduledRefresh(live.expiresAt, host.now());
			});
		} catch (error) {
			console.warn("Cross-tab refresh coordination setup failed:", error);
			teardownCoordination();
			isRefreshLeader = true;
		}
	}
	/**
	* Every committed mint is published once a coordination key exists —
	* leadership gates adoption, never publication — so the reactive 401
	* re-mint and a leaderless follower's fallback reach siblings too: those
	* are exactly the rotations they must not miss. Adoption itself never
	* republishes, and the monotonic-expiry guard makes redelivery a no-op,
	* so the channel cannot loop.
	*/
	function publishToSiblings(session) {
		if (coordinationKey === void 0) return;
		try {
			crossTab?.port.publishCredential(coordinationKey, session);
		} catch (error) {
			console.warn("Cross-tab refresh credential publish failed:", error);
		}
	}
	function adoptPublishedCredential(message) {
		const next = host.parseAdopted(message);
		if (next === void 0) return;
		if (host.getCurrentUser()?.uid !== next.uid) return;
		const credential = host.getCredential();
		if (credential === void 0) return;
		if (next.workspace.id !== credential.workspace.id) return;
		if (next.expiresAt <= credential.expiresAt) return;
		clearExpiry();
		host.commitAdopted(next);
		armScheduledRefresh(next.expiresAt, host.now());
		crossTab?.onCredentialAdopted?.(next);
	}
	function armScheduledRefresh(expiresAt, now) {
		stopScheduledRefresh();
		scheduledRetryCount = 0;
		armingScheduledRefresh = true;
		try {
			ensureCoordination();
		} finally {
			armingScheduledRefresh = false;
		}
		const jitter = isRefreshLeader ? 0 : Math.random() * followerJitterMs;
		scheduledTimer = setTimeout(() => {
			scheduledTimer = void 0;
			runScheduledRefresh();
		}, Math.max(retryBaseMs, expiresAt - bufferMs - now) + jitter);
	}
	/**
	* Retries are spent and the credential still has time on it: keep serving
	* it until its expiry instant, then fail closed and tell the host, as the
	* cloud store's clear-at-expiry does. A dead scheduler must never leave an
	* expired token in circulation.
	*/
	function armClearAtExpiry(expiring) {
		const now = host.now();
		clearExpiry();
		expiryTimer = setTimeout(() => {
			expiryTimer = void 0;
			const committed = host.commitExpired(expiring);
			if (!committed) return;
			stopScheduledRefresh();
			reportOutcome?.({
				outcome: "expired",
				failure: committed
			});
		}, Math.max(0, expiring.expiresAt - now));
	}
	/**
	* The scheduled re-mint mirrors the cloud store's refresh semantics: a
	* transient failure keeps the still-valid credential and retries with
	* doubling backoff; a permanent failure commits the error; exhausted
	* retries keep the credential until it expires, then fail closed. Every
	* commit runs publish() before reporting its outcome — host outcome
	* handlers read state the publish just wrote.
	*/
	async function runScheduledRefresh() {
		const user = host.getCurrentUser();
		if (!user) return;
		const guards = host.captureGuards();
		const { mintId, response } = host.mint(user);
		let result;
		try {
			result = await response;
		} catch {
			result = {
				status: "error",
				code: "TOKEN_EXCHANGE_FAILED"
			};
		}
		if (!host.guardsHold(guards, user, mintId)) return;
		if (result.status === "ok") {
			const rejected = host.commitRefreshed(result.session, mintId);
			if (rejected) {
				reportOutcome?.({
					outcome: "permanent_failure",
					failure: rejected
				});
				return;
			}
			clearExpiry();
			armScheduledRefresh(result.session.expiresAt, host.now());
			publishToSiblings(result.session);
			reportOutcome?.({ outcome: "succeeded" });
			return;
		}
		if (isPermanentSessionError(result.code)) {
			host.commitPermanentFailure(result);
			reportOutcome?.({
				outcome: "permanent_failure",
				failure: result
			});
			return;
		}
		if (scheduledRetryCount >= maxRetries) {
			const live = host.getCredential();
			if (live !== void 0) armClearAtExpiry(live);
			teardownCoordination();
			ensureCoordination();
			reportOutcome?.({ outcome: "retries_exhausted" });
			return;
		}
		const delay = retryBaseMs * 2 ** scheduledRetryCount;
		scheduledRetryCount += 1;
		stopScheduledRefresh();
		scheduledTimer = setTimeout(() => {
			scheduledTimer = void 0;
			runScheduledRefresh();
		}, delay);
		reportOutcome?.({ outcome: "retry_scheduled" });
	}
	return {
		armAfterCommit(session, now) {
			clearExpiry();
			armScheduledRefresh(session.expiresAt, now);
			publishToSiblings(session);
		},
		stop() {
			stopScheduledRefresh();
			clearExpiry();
			teardownCoordination();
		}
	};
}
// packages/account-core/src/core/sessionState.ts
function initialSessionState() {
	return {
		user: null,
		identitySettled: false,
		credential: void 0,
		credentialTarget: void 0,
		failure: void 0,
		committedMint: void 0,
		identityEpoch: 0,
		invalidationEpoch: 0,
		mintSequence: 0
	};
}
var clearStorage = { type: "clearStorage" };
var stopScheduler = { type: "stopScheduler" };
var abandonInFlight = { type: "abandonInFlight" };
var publish = { type: "publish" };
function dropSession(state) {
	return {
		...state,
		credential: void 0,
		credentialTarget: void 0,
		failure: void 0
	};
}
function applyIdentityChanged(state, event) {
	return {
		state: {
			...dropSession(state),
			user: event.user,
			identitySettled: true,
			identityEpoch: state.identityEpoch + 1
		},
		effects: event.user === null ? [
			stopScheduler,
			abandonInFlight,
			clearStorage,
			publish
		] : [
			stopScheduler,
			abandonInFlight,
			publish
		]
	};
}
function applyIdentityDetached(state) {
	return {
		state: {
			...dropSession(state),
			user: null,
			identitySettled: false,
			identityEpoch: state.identityEpoch + 1
		},
		effects: [stopScheduler, publish]
	};
}
function applyInvalidated(state) {
	return {
		state: {
			...dropSession(state),
			invalidationEpoch: state.invalidationEpoch + 1
		},
		effects: [
			stopScheduler,
			abandonInFlight,
			clearStorage,
			publish
		]
	};
}
function applyMintStarted(state) {
	return {
		state: {
			...state,
			mintSequence: state.mintSequence + 1
		},
		effects: []
	};
}
function applyMintCommitted(state, event) {
	const target = event.origin === "caller" ? event.target : state.credentialTarget;
	const persist = {
		type: "persist",
		session: event.session,
		target
	};
	return {
		state: {
			...state,
			credential: event.session,
			credentialTarget: target,
			committedMint: {
				mintId: event.mintId,
				session: event.session
			},
			failure: void 0
		},
		effects: event.origin === "caller" ? [
			persist,
			{
				type: "armScheduler",
				session: event.session
			},
			publish
		] : [persist, publish]
	};
}
function applySchedulerRejection(state, failure) {
	return {
		state: {
			...dropSession(state),
			failure
		},
		effects: [clearStorage, publish]
	};
}
function applyCallerRejection(state, event) {
	const permanent = isPermanentSessionError(event.failure.code);
	if (!permanent && event.preserveCredentialOnTransientFailure && state.credential !== void 0) return {
		state,
		effects: []
	};
	if (!permanent) return {
		state: {
			...state,
			credential: void 0,
			failure: event.failure
		},
		effects: [publish]
	};
	return {
		state: {
			...dropSession(state),
			failure: event.failure
		},
		effects: [
			stopScheduler,
			clearStorage,
			publish
		]
	};
}
function applyMintRejected(state, event) {
	return event.origin === "scheduler" ? applySchedulerRejection(state, event.failure) : applyCallerRejection(state, event);
}
function applyCredentialAdopted(state, event) {
	return {
		state: {
			...state,
			mintSequence: state.mintSequence + 1,
			credential: event.session,
			failure: void 0
		},
		effects: [{
			type: "persist",
			session: event.session,
			target: state.credentialTarget
		}, publish]
	};
}
function applyCredentialExpired(state, event) {
	if (state.credential !== event.expiring) return {
		state,
		effects: []
	};
	return {
		state: {
			...dropSession(state),
			failure: {
				status: "error",
				code: "TOKEN_EXCHANGE_FAILED"
			}
		},
		effects: [clearStorage, publish]
	};
}
function transition(state, event) {
	switch (event.type) {
		case "identity-changed": return applyIdentityChanged(state, event);
		case "identity-detached": return applyIdentityDetached(state);
		case "invalidated": return applyInvalidated(state);
		case "mint-started": return applyMintStarted(state);
		case "mint-committed": return applyMintCommitted(state, event);
		case "mint-rejected": return applyMintRejected(state, event);
		case "credential-adopted": return applyCredentialAdopted(state, event);
		case "credential-expired": return applyCredentialExpired(state, event);
	}
}
var SUPERSEDED = { verdict: "superseded" };
function supersededByInvalidation(state, attempt) {
	return state.invalidationEpoch !== attempt.startInvalidation;
}
function lostRace(state, attempt) {
	if (attempt.mintId === state.mintSequence) return void 0;
	return state.credential !== void 0 && state.credential.uid === attempt.userUid && state.user?.uid === attempt.userUid && attempt.requestedTarget === state.credentialTarget ? {
		verdict: "reuse",
		session: state.credential
	} : SUPERSEDED;
}
function crossedIdentityEvent(state, attempt) {
	return state.identityEpoch !== attempt.startEpoch;
}
function popupSettled(state, attempt) {
	return attempt.explicitUser && attempt.startedSignedOut && state.identityEpoch === attempt.startEpoch + 1 && state.user?.uid === attempt.userUid;
}
function userMismatchBlocksCommit(state, attempt) {
	return state.user?.uid !== attempt.userUid && (!attempt.explicitUser || state.user !== null || state.identitySettled);
}
function joinerReuse(state, attempt) {
	return attempt.joined && state.committedMint !== void 0 && state.committedMint.mintId === attempt.mintId && state.credential === state.committedMint.session ? {
		verdict: "reuse",
		session: state.committedMint.session
	} : void 0;
}
function arbitrateMint(state, attempt) {
	if (supersededByInvalidation(state, attempt)) return SUPERSEDED;
	const raced = lostRace(state, attempt);
	if (raced) return raced;
	if (crossedIdentityEvent(state, attempt) ? !popupSettled(state, attempt) : userMismatchBlocksCommit(state, attempt)) return SUPERSEDED;
	return joinerReuse(state, attempt) ?? { verdict: "commit" };
}
function scheduledMintHolds(state, guards, userUid, mintId) {
	return mintId === state.mintSequence && state.user?.uid === userUid && state.identityEpoch === guards.epoch && state.invalidationEpoch === guards.invalidation;
}
// packages/account-core/src/core/session.ts
/**
* The session error codes, keys only. Hosts own the copy (the cloud app's
* workspaceAuth.errors.*); the package ships the vocabulary so a host can
* narrow an arbitrary error code to one it has a line for. Exhaustive by
* type: a new SessionErrorCode is a compile error until it is listed here.
*/
var SESSION_ERROR_CODES = {
	NOT_AUTHENTICATED: true,
	INVALID_FIREBASE_TOKEN: true,
	ACCESS_DENIED: true,
	WORKSPACE_NOT_FOUND: true,
	TOKEN_EXCHANGE_FAILED: true,
	SSO_REQUIRED: true
};
var DEFAULT_MINT_TIMEOUT_MS = 15e3;
/**
* The status→code mapping from `requestToken`: 401/403/404 are permanent
* failures with their own codes; everything else — 5xx, network failure,
* abort, unparseable body — collapses to TOKEN_EXCHANGE_FAILED, matching
* production's default branch.
*/
function createSessionClient(clientOptions, identity) {
	const { exchangeUrl, storage, freshMarginMs = DEFAULT_FRESH_MARGIN_MS, autoMint = true } = clientOptions;
	let state = initialSessionState();
	const listeners = /* @__PURE__ */ new Set();
	const cache = createCredentialCache(storage);
	const mints = createMintCoordinator();
	function getSnapshot() {
		const { user, identitySettled, credential, failure } = state;
		if (!user) return identitySettled ? {
			phase: "signed-out",
			user: null,
			session: void 0
		} : {
			phase: "pending",
			user: null,
			session: void 0
		};
		if (credential) return {
			phase: "authenticated",
			user,
			session: credential
		};
		if (failure) return {
			phase: "error",
			user,
			session: void 0,
			failure
		};
		return {
			phase: "minting",
			user,
			session: void 0
		};
	}
	function publish() {
		const snapshot = getSnapshot();
		listeners.forEach((listener) => listener(snapshot));
	}
	function targetMismatch(session, target) {
		return target !== void 0 && session.workspace.id !== target ? {
			status: "error",
			code: "ACCESS_DENIED"
		} : void 0;
	}
	/**
	* The package's thin wrapper over the pure exchange: resolves the host's
	* transport/timeout/clock defaults and sends the personal-workspace body.
	*/
	function mint(user, options) {
		const workspaceId = options.workspaceId ?? clientOptions.workspaceId;
		if (workspaceId === "") return Promise.resolve({
			status: "error",
			code: "WORKSPACE_NOT_FOUND"
		});
		return exchangeToken(user, {
			exchangeUrl,
			body: workspaceId ? { workspace_id: workspaceId } : {},
			fetchImpl: options.fetchImpl ?? clientOptions.fetchImpl ?? globalThis.fetch,
			signal: options.signal ?? clientOptions.signal,
			timeoutMs: options.timeoutMs ?? clientOptions.timeoutMs ?? DEFAULT_MINT_TIMEOUT_MS,
			now: () => options.now?.() ?? clientOptions.now?.() ?? Date.now()
		});
	}
	function hostNow() {
		return clientOptions.now?.() ?? Date.now();
	}
	function runEffect(effect, now) {
		switch (effect.type) {
			case "persist":
				cache.write(effect.session, effect.target);
				return;
			case "clearStorage":
				cache.clear();
				return;
			case "stopScheduler":
				scheduler?.stop();
				return;
			case "armScheduler":
				scheduler?.armAfterCommit(effect.session, now());
				return;
			case "abandonInFlight":
				mints.abandon();
				return;
			case "publish":
				publish();
				return;
		}
	}
	function commit(event, now = hostNow) {
		const next = transition(state, event);
		state = next.state;
		for (const effect of next.effects) runEffect(effect, now);
		return next;
	}
	function sharedMint(user, options, forced) {
		const target = options.workspaceId ?? clientOptions.workspaceId;
		return mints.dispatch(user.uid, target, forced, () => {
			const { mintSequence } = commit({ type: "mint-started" }).state;
			return {
				mintId: mintSequence,
				response: mint(user, options)
			};
		});
	}
	function ensureCore(user, options) {
		const now = options.now?.() ?? clientOptions.now?.() ?? Date.now();
		const target = options.workspaceId ?? clientOptions.workspaceId;
		const fresh = selectFreshCredential([() => ({
			credential: state.credential,
			target: state.credentialTarget
		}), () => cache.read(user.uid)], user.uid, target, now, freshMarginMs);
		if (fresh) return {
			mintId: state.mintSequence,
			response: Promise.resolve({
				status: "ok",
				session: fresh
			}),
			joined: false
		};
		return sharedMint(user, options, false);
	}
	function remintCore(user, options) {
		cache.clear();
		return sharedMint(user, options, true);
	}
	const scheduler = clientOptions.refreshScheduler ? createRefreshScheduler(clientOptions.refreshScheduler, {
		now: hostNow,
		getCurrentUser: () => state.user,
		getCredential: () => state.credential,
		captureGuards: () => ({
			epoch: state.identityEpoch,
			invalidation: state.invalidationEpoch
		}),
		guardsHold: (guards, user, mintId) => scheduledMintHolds(state, guards, user.uid, mintId),
		mint: (user) => sharedMint(user, { workspaceId: state.credentialTarget }, true),
		commitRefreshed: (session, mintId) => {
			const mismatch = targetMismatch(session, state.credentialTarget);
			if (mismatch) {
				commit({
					type: "mint-rejected",
					origin: "scheduler",
					failure: mismatch
				});
				return mismatch;
			}
			commit({
				type: "mint-committed",
				origin: "scheduler",
				session,
				mintId
			});
		},
		commitPermanentFailure: (failure) => {
			commit({
				type: "mint-rejected",
				origin: "scheduler",
				failure
			});
		},
		commitExpired: (expiring) => state.credential === expiring ? commit({
			type: "credential-expired",
			expiring
		}).state.failure : void 0,
		parseAdopted: decodeAdopted,
		commitAdopted: (session) => {
			commit({
				type: "credential-adopted",
				session
			});
		}
	}) : void 0;
	async function refreshWith(core, requestedUser, options = {}) {
		const user = requestedUser ?? state.user;
		if (!user) return void 0;
		const startEpoch = state.identityEpoch;
		const startInvalidation = state.invalidationEpoch;
		const startedSignedOut = state.user === null;
		const requestedTarget = options.workspaceId ?? clientOptions.workspaceId;
		const { mintId, response, joined } = core(user, options);
		let result;
		try {
			result = options.signal ? await abortable(response, options.signal) : await response;
		} catch {
			return {
				status: "error",
				code: "TOKEN_EXCHANGE_FAILED"
			};
		}
		const arbitration = arbitrateMint(state, {
			mintId,
			joined,
			explicitUser: requestedUser !== void 0,
			userUid: user.uid,
			requestedTarget,
			startEpoch,
			startInvalidation,
			startedSignedOut
		});
		if (arbitration.verdict === "superseded") return void 0;
		if (arbitration.verdict === "reuse") return {
			status: "ok",
			session: arbitration.session
		};
		return commitCallerMint(result, mintId, requestedTarget, options);
	}
	function commitCallerMint(result, mintId, requestedTarget, options) {
		const rejectMint = (failure) => {
			commit({
				type: "mint-rejected",
				origin: "caller",
				failure,
				preserveCredentialOnTransientFailure: options.preserveCredentialOnTransientFailure === true
			});
			return failure;
		};
		if (result.status !== "ok") return rejectMint(result);
		const mismatch = targetMismatch(result.session, requestedTarget);
		if (mismatch) return rejectMint(mismatch);
		commit({
			type: "mint-committed",
			origin: "caller",
			session: result.session,
			target: requestedTarget,
			mintId
		}, () => options.now?.() ?? hostNow());
		return result;
	}
	function subscribeIdentity(port) {
		let active = true;
		const unsubscribe = port.onUserChanged((next) => {
			if (!active) return;
			commit({
				type: "identity-changed",
				user: next
			});
			if (next && autoMint && state.user === next) refreshWith(ensureCore, next);
		});
		return () => {
			if (!active) return;
			active = false;
			unsubscribe();
			commit({ type: "identity-detached" });
		};
	}
	const detachIdentity = identity ? subscribeIdentity(identity) : void 0;
	return {
		dispose() {
			detachIdentity?.();
		},
		getSnapshot,
		subscribe(listener) {
			listeners.add(listener);
			try {
				listener(getSnapshot());
			} catch (error) {
				listeners.delete(listener);
				throw error;
			}
			return () => listeners.delete(listener);
		},
		getToken() {
			const { user, credential } = state;
			return credential !== void 0 && user?.uid === credential.uid && isCredentialFresh(credential, hostNow(), 0) ? credential.token : void 0;
		},
		ensureFresh: (requestedUser, options) => refreshWith(ensureCore, requestedUser, options),
		remint: (requestedUser, options) => refreshWith(remintCore, requestedUser, options),
		invalidate() {
			commit({ type: "invalidated" });
		},
		clearStoredCredential() {
			cache.clear();
		}
	};
}
// src/platform/workspace/stores/workspaceAuthError.ts
var WorkspaceAuthError = class extends Error {
	code;
	constructor(message, code) {
		super(message);
		this.code = code;
		this.name = "WorkspaceAuthError";
	}
};
// src/platform/workspace/stores/legacyWorkspaceTokenRail.ts
var WorkspaceIdentitySchema = zWorkspaceWithRole.pick({
	id: true,
	name: true,
	type: true,
	role: true
});
var WorkspaceTokenResponseSchema = object({
	token: string(),
	expires_at: string(),
	user_id: string().optional(),
	workspace: zWorkspaceWithRole.pick({
		id: true,
		name: true,
		type: true
	}),
	role: zWorkspaceWithRole.shape.role,
	permissions: array(string())
});
var RECOVERY_COOLDOWN_MS = 5e3;
var PERMANENT_AUTH_ERROR_CODES = /* @__PURE__ */ new Set([
	"ACCESS_DENIED",
	"SSO_REQUIRED",
	"WORKSPACE_NOT_FOUND",
	"INVALID_FIREBASE_TOKEN",
	"NOT_AUTHENTICATED"
]);
function isPermanentAuthError(err) {
	return err instanceof WorkspaceAuthError && PERMANENT_AUTH_ERROR_CODES.has(err.code ?? "");
}
function isTransientAuthError(err) {
	return err instanceof WorkspaceAuthError && err.code === "TOKEN_EXCHANGE_FAILED";
}
function notAuthenticatedError() {
	return new WorkspaceAuthError(t("workspaceAuth.errors.notAuthenticated"), "NOT_AUTHENTICATED");
}
function tokenExchangeFailedError(error) {
	return new WorkspaceAuthError(t("workspaceAuth.errors.tokenExchangeFailed", { error }), "TOKEN_EXCHANGE_FAILED");
}
function tokenExchangeErrorForStatus(status, body) {
	if (status === 401) return new WorkspaceAuthError(t("workspaceAuth.errors.invalidFirebaseToken"), "INVALID_FIREBASE_TOKEN");
	if (status === 403) return new WorkspaceAuthError(t("workspaceAuth.errors.accessDenied"), isSsoRequiredRefusal(status, body) ? "SSO_REQUIRED" : "ACCESS_DENIED");
	if (status === 404) return new WorkspaceAuthError(t("workspaceAuth.errors.workspaceNotFound"), "WORKSPACE_NOT_FOUND");
	return tokenExchangeFailedError(body.message);
}
function parseMintedToken(rawData, ownerUid) {
	const parseResult = WorkspaceTokenResponseSchema.safeParse(rawData);
	if (!parseResult.success) throw tokenExchangeFailedError(fromZodError(parseResult.error).message);
	const data = parseResult.data;
	const expiresAt = new Date(data.expires_at).getTime();
	if (isNaN(expiresAt)) throw tokenExchangeFailedError("Invalid expiry timestamp");
	return {
		token: data.token,
		expiresAt,
		workspace: {
			...data.workspace,
			role: data.role
		},
		ownerUid
	};
}
var REFRESH_ATTEMPT_MAX_RETRIES = 3;
var REFRESH_BASE_DELAY_MS = 1e3;
var REFRESH_RETRY_JITTER_MS = 1e3;
function refreshBackoffMs(attempt) {
	return REFRESH_BASE_DELAY_MS * Math.pow(2, attempt) + Math.floor(Math.random() * REFRESH_RETRY_JITTER_MS);
}
function createLegacyWorkspaceTokenRail({ currentWorkspace, isLoading, error, currentUserUid, isCurrentUser, getIdToken, hasSignedInUser, activeWorkspaceId, switchWorkspace, endWorkspaceSession, persistWorkspaceIdentity, clearSessionStorage, surfacePermanentAuthError, reportTransientRecoveryFailure, reportPermanentAuthFailure }) {
	const workspaceToken = ref(null);
	const workspaceTokenExpiresAt = ref(null);
	const workspaceTokenOwnerUid = ref(null);
	let refreshTimerId = null;
	let inFlightSwitchCount = 0;
	let inFlightSwitchPromise = null;
	let recoveryCooldownUntil = 0;
	let recoveryFailureStreakReported = false;
	let scheduledRefreshRetryCount = 0;
	let refreshRequestId = 0;
	function stopRefreshTimer() {
		if (refreshTimerId !== null) {
			clearTimeout(refreshTimerId);
			refreshTimerId = null;
		}
	}
	function scheduleTokenRefresh(expiresAt) {
		stopRefreshTimer();
		scheduledRefreshRetryCount = 0;
		const now = Date.now();
		const refreshAt = expiresAt - TOKEN_REFRESH_BUFFER_MS;
		const delay = Math.max(0, refreshAt - now);
		refreshTimerId = setTimeout(() => {
			refreshToken();
		}, delay);
	}
	function scheduleClearAtExpiry() {
		if (workspaceTokenExpiresAt.value === null) {
			endWorkspaceSession();
			return;
		}
		const timeUntilExpiry = workspaceTokenExpiresAt.value - Date.now();
		if (timeUntilExpiry <= 0) {
			endWorkspaceSession();
			return;
		}
		stopRefreshTimer();
		refreshTimerId = setTimeout(() => {
			endWorkspaceSession();
		}, timeUntilExpiry);
	}
	function scheduleTokenRefreshRetry(delayMs) {
		if (workspaceTokenExpiresAt.value === null) {
			endWorkspaceSession();
			return false;
		}
		const timeUntilExpiry = workspaceTokenExpiresAt.value - Date.now();
		if (timeUntilExpiry <= 0) {
			endWorkspaceSession();
			return false;
		}
		if (scheduledRefreshRetryCount >= 3) {
			scheduleClearAtExpiry();
			return false;
		}
		scheduledRefreshRetryCount += 1;
		stopRefreshTimer();
		const timeUntilRefreshBuffer = Math.max(0, timeUntilExpiry - TOKEN_REFRESH_BUFFER_MS);
		refreshTimerId = setTimeout(() => {
			refreshToken();
		}, Math.min(delayMs, timeUntilRefreshBuffer));
		return true;
	}
	function isStaleWorkspaceRequest(capturedRequestId, ownerUid) {
		return capturedRequestId !== refreshRequestId || ownerUid !== void 0 && ownerUid !== null && !isCurrentUser(ownerUid);
	}
	function persistToSession(workspace, token, expiresAt, ownerUid) {
		persistWorkspaceIdentity(workspace);
		if (!(safeSessionStorage.setItem(WORKSPACE_STORAGE_KEYS.TOKEN, token) === "ok" && safeSessionStorage.setItem(WORKSPACE_STORAGE_KEYS.EXPIRES_AT, expiresAt.toString()) === "ok" && safeSessionStorage.setItem(WORKSPACE_STORAGE_KEYS.OWNER_UID, ownerUid) === "ok")) console.warn("Failed to persist workspace token to sessionStorage");
	}
	function retireLegacyToken() {
		stopRefreshTimer();
		workspaceToken.value = null;
		workspaceTokenExpiresAt.value = null;
		workspaceTokenOwnerUid.value = null;
		safeSessionStorage.removeItem(WORKSPACE_STORAGE_KEYS.TOKEN);
		safeSessionStorage.removeItem(WORKSPACE_STORAGE_KEYS.EXPIRES_AT);
		safeSessionStorage.removeItem(WORKSPACE_STORAGE_KEYS.OWNER_UID);
	}
	function readStoredSession() {
		const workspaceJson = safeSessionStorage.getItem(WORKSPACE_STORAGE_KEYS.CURRENT_WORKSPACE);
		const token = safeSessionStorage.getItem(WORKSPACE_STORAGE_KEYS.TOKEN);
		const expiresAtStr = safeSessionStorage.getItem(WORKSPACE_STORAGE_KEYS.EXPIRES_AT);
		const ownerUid = safeSessionStorage.getItem(WORKSPACE_STORAGE_KEYS.OWNER_UID);
		if (!workspaceJson || !token || !expiresAtStr || !ownerUid) return null;
		if (!isCurrentUser(ownerUid)) return null;
		const parseResult = WorkspaceIdentitySchema.safeParse(JSON.parse(workspaceJson));
		if (!parseResult.success) return null;
		return {
			workspace: parseResult.data,
			token,
			expiresAt: parseInt(expiresAtStr, 10),
			ownerUid
		};
	}
	function isUnexpiredSession({ expiresAt }) {
		return !isNaN(expiresAt) && expiresAt > Date.now();
	}
	function initializeFromSession() {
		try {
			const session = readStoredSession();
			if (!session || !isUnexpiredSession(session)) {
				clearSessionStorage();
				return false;
			}
			currentWorkspace.value = session.workspace;
			workspaceToken.value = session.token;
			workspaceTokenExpiresAt.value = session.expiresAt;
			workspaceTokenOwnerUid.value = session.ownerUid;
			error.value = null;
			scheduleTokenRefresh(session.expiresAt);
			return true;
		} catch {
			clearSessionStorage();
			return false;
		}
	}
	/**
	* Exchanges the Firebase identity for a Cloud JWT via POST /auth/token.
	* An id-less body ({}) mints the caller's personal-workspace token; a
	* concrete workspace_id mints that workspace's token. Pure network + parse:
	* it writes no store state, schedules no timer, and reads no flag.
	*/
	async function requestToken(workspaceId) {
		const ownerUid = currentUserUid();
		if (!ownerUid) throw notAuthenticatedError();
		const firebaseToken = await getIdToken();
		if (!firebaseToken) throw notAuthenticatedError();
		const response = await fetch(ingestApiUrl("/auth/token"), {
			method: "POST",
			headers: {
				Authorization: `Bearer ${firebaseToken}`,
				"Content-Type": "application/json"
			},
			body: JSON.stringify(workspaceId ? { workspace_id: workspaceId } : {})
		});
		if (!response.ok) throw tokenExchangeErrorForStatus(response.status, await parseErrorResponse(response));
		return parseMintedToken(await response.json(), ownerUid);
	}
	async function performSwitchWorkspace(workspaceId) {
		const capturedRequestId = refreshRequestId;
		const capturedOwnerUid = currentUserUid();
		inFlightSwitchCount += 1;
		isLoading.value = true;
		error.value = null;
		try {
			await ensureSessionCookie();
			if (isStaleWorkspaceRequest(capturedRequestId, capturedOwnerUid)) return;
			const { token, expiresAt, workspace, ownerUid } = await requestToken(workspaceId);
			if (isStaleWorkspaceRequest(capturedRequestId, ownerUid)) {
				console.warn("Aborting stale workspace switch: workspace context changed before commit");
				return;
			}
			if (currentWorkspace.value?.id !== workspaceId) refreshRequestId++;
			currentWorkspace.value = workspace;
			workspaceToken.value = token;
			workspaceTokenExpiresAt.value = expiresAt;
			workspaceTokenOwnerUid.value = ownerUid;
			scheduledRefreshRetryCount = 0;
			recoveryCooldownUntil = 0;
			endRecoveryFailureStreak();
			persistToSession(workspace, token, expiresAt, ownerUid);
			scheduleTokenRefresh(expiresAt);
		} catch (err) {
			if (isStaleWorkspaceRequest(capturedRequestId, capturedOwnerUid)) {
				console.warn("Aborting stale workspace switch: workspace context changed before error commit", err);
				return;
			}
			error.value = err instanceof Error ? err : new Error(String(err));
			throw error.value;
		} finally {
			inFlightSwitchCount = Math.max(0, inFlightSwitchCount - 1);
			isLoading.value = inFlightSwitchCount > 0;
		}
	}
	function switchLegacyWorkspace(workspaceId) {
		const promise = performSwitchWorkspace(workspaceId);
		inFlightSwitchPromise = promise;
		promise.catch(() => {}).finally(() => {
			if (inFlightSwitchPromise === promise) inFlightSwitchPromise = null;
		});
		return promise;
	}
	function hasValidTokenForWorkspace(workspaceId) {
		return hasValidWorkspaceToken() && (workspaceId === void 0 || currentWorkspace.value?.id === workspaceId);
	}
	function isPermanentRecoveryFailure(err) {
		if (!isPermanentAuthError(err)) return false;
		if (err.code === "NOT_AUTHENTICATED" && hasSignedInUser()) return false;
		return true;
	}
	function isWorkspaceSelectionInvalid(err) {
		return err instanceof WorkspaceAuthError && (err.code === "ACCESS_DENIED" || err.code === "SSO_REQUIRED" || err.code === "WORKSPACE_NOT_FOUND");
	}
	function startRecoveryCooldown() {
		recoveryCooldownUntil = Date.now() + RECOVERY_COOLDOWN_MS;
	}
	function endRecoveryFailureStreak() {
		recoveryFailureStreakReported = false;
	}
	function reportTransientRecoveryFailureOncePerStreak(err) {
		if (recoveryFailureStreakReported) return;
		recoveryFailureStreakReported = true;
		reportTransientRecoveryFailure(err);
	}
	function handleRecoveryFailure(err, failedWorkspaceId) {
		let invalidSelectionHandled = false;
		if (isPermanentRecoveryFailure(err)) {
			const hadContext = currentWorkspace.value !== null;
			invalidSelectionHandled = endWorkspaceSession(failedWorkspaceId && isWorkspaceSelectionInvalid(err) ? failedWorkspaceId : void 0, err.code);
			if (hadContext) surfacePermanentAuthError(err, "legacy_recovery_refused");
		} else reportTransientRecoveryFailureOncePerStreak(err);
		if (!invalidSelectionHandled) startRecoveryCooldown();
		console.warn("Workspace auth recovery failed:", err);
	}
	async function canRecheckAfterInFlightSwitch(inFlight, ownerUid, targetWorkspaceId) {
		await inFlight.catch(() => {});
		if (!isCurrentUser(ownerUid)) return false;
		return currentWorkspace.value?.id === targetWorkspaceId;
	}
	function canStartRecoveryMint(targetWorkspaceId) {
		if (!targetWorkspaceId || Date.now() < recoveryCooldownUntil) return false;
		return activeWorkspaceId() === targetWorkspaceId;
	}
	async function recoverWorkspaceToken(ownerUid, targetWorkspaceId) {
		if (!canStartRecoveryMint(targetWorkspaceId)) return null;
		try {
			await switchWorkspace(targetWorkspaceId);
		} catch (err) {
			if (isCurrentUser(ownerUid)) handleRecoveryFailure(err, targetWorkspaceId);
			return null;
		}
		if (!isCurrentUser(ownerUid)) return null;
		if (hasValidTokenForWorkspace(targetWorkspaceId)) return workspaceToken.value;
		startRecoveryCooldown();
		return null;
	}
	/**
	* Resolve a valid workspace token, minting one if needed. Coalesces a burst of
	* callers onto a single in-flight mint, backs off after failure, and returns
	* null so callers fail closed rather than downgrade to the personal identity.
	*/
	async function ensureWorkspaceToken(preferredWorkspaceId) {
		const ownerUid = currentUserUid();
		if (!ownerUid) return null;
		const targetWorkspaceId = preferredWorkspaceId ?? currentWorkspace.value?.id;
		for (;;) {
			if (!isCurrentUser(ownerUid)) return null;
			if (hasValidTokenForWorkspace(targetWorkspaceId)) return workspaceToken.value;
			if (!inFlightSwitchPromise) break;
			if (!await canRecheckAfterInFlightSwitch(inFlightSwitchPromise, ownerUid, targetWorkspaceId)) return null;
		}
		return recoverWorkspaceToken(ownerUid, targetWorkspaceId);
	}
	async function ensureWorkspaceAuthHeader(preferredWorkspaceId) {
		const token = await ensureWorkspaceToken(preferredWorkspaceId);
		return token ? { Authorization: `Bearer ${token}` } : null;
	}
	function endRefreshOnPermanentError(err, workspaceId, capturedRequestId) {
		if (isStaleWorkspaceRequest(capturedRequestId)) return;
		reportPermanentAuthFailure(err, "legacy_refresh_permanent");
		console.error("Workspace access revoked or auth invalid:", err);
		endWorkspaceSession(isWorkspaceSelectionInvalid(err) ? workspaceId : void 0, err.code);
	}
	async function waitForRefreshBackoff(attempt, err) {
		const delayMs = refreshBackoffMs(attempt);
		console.warn(`Token refresh failed (attempt ${attempt + 1}/4), retrying in ${delayMs}ms:`, err);
		await delay(delayMs);
	}
	function preserveTokenAfterExhaustedRefresh(err) {
		error.value = null;
		const retryScheduled = scheduleTokenRefreshRetry(refreshBackoffMs(REFRESH_ATTEMPT_MAX_RETRIES));
		console.warn(retryScheduled ? "Failed to refresh workspace token after retries; preserving existing valid token and retrying later:" : "Failed to refresh workspace token after retries; preserving existing valid token until expiry:", err);
	}
	function settleExhaustedRefresh(err, capturedRequestId) {
		if (isStaleWorkspaceRequest(capturedRequestId)) return;
		if (isTransientAuthError(err) && hasValidWorkspaceToken()) {
			preserveTokenAfterExhaustedRefresh(err);
			return;
		}
		reportPermanentAuthFailure(err, "legacy_refresh_exhausted");
		console.error("Failed to refresh workspace token after retries:", err);
		endWorkspaceSession();
	}
	async function refreshToken() {
		if (!currentWorkspace.value) return;
		const workspaceId = currentWorkspace.value.id;
		const capturedRequestId = refreshRequestId;
		error.value = null;
		for (let attempt = 0; attempt <= REFRESH_ATTEMPT_MAX_RETRIES; attempt++) {
			if (isStaleWorkspaceRequest(capturedRequestId)) {
				console.warn("Aborting stale token refresh: workspace context changed during refresh");
				return;
			}
			try {
				await switchWorkspace(workspaceId);
				return;
			} catch (err) {
				if (isPermanentAuthError(err)) {
					endRefreshOnPermanentError(err, workspaceId, capturedRequestId);
					return;
				}
				if (isTransientAuthError(err) && attempt < REFRESH_ATTEMPT_MAX_RETRIES) {
					await waitForRefreshBackoff(attempt, err);
					continue;
				}
				settleExhaustedRefresh(err, capturedRequestId);
				return;
			}
		}
	}
	function getWorkspaceAuthHeader() {
		if (!hasValidWorkspaceToken()) return null;
		return { Authorization: `Bearer ${workspaceToken.value}` };
	}
	function getWorkspaceToken() {
		return hasValidWorkspaceToken() ? workspaceToken.value ?? void 0 : void 0;
	}
	function hasValidWorkspaceToken() {
		return workspaceToken.value !== null && workspaceTokenExpiresAt.value !== null && workspaceTokenExpiresAt.value > Date.now() && workspaceTokenOwnerUid.value !== null && isCurrentUser(workspaceTokenOwnerUid.value);
	}
	function clearLegacyContext() {
		refreshRequestId++;
		stopRefreshTimer();
		currentWorkspace.value = null;
		workspaceToken.value = null;
		workspaceTokenExpiresAt.value = null;
		workspaceTokenOwnerUid.value = null;
		scheduledRefreshRetryCount = 0;
		recoveryCooldownUntil = 0;
		endRecoveryFailureStreak();
		inFlightSwitchPromise = null;
	}
	function dispose() {
		refreshRequestId++;
		stopRefreshTimer();
	}
	return {
		workspaceToken,
		initializeFromSession,
		switchLegacyWorkspace,
		refreshToken,
		ensureWorkspaceToken,
		ensureWorkspaceAuthHeader,
		getWorkspaceAuthHeader,
		getWorkspaceToken,
		hasValidWorkspaceToken,
		retireLegacyToken,
		dispose,
		stopRefreshTimer,
		clearLegacyContext
	};
}
// src/platform/auth/sso/ssoRequiredInline.ts
var hostSurfaces = [];
var notice = shallowRef();
/**
* Shows the refusal on the auth page that hosts it, in that page's brand
* design system, instead of the app-styled shared dialog. False without one.
*/
function presentInline(context, trigger) {
	const surface = hostSurfaces.at(-1);
	if (!surface) return false;
	if (!notice.value) trackSsoRequiredShown(surface, trigger, "notice");
	notice.value = {
		...notice.value,
		...context
	};
	return true;
}
/** Makes the calling auth page the place an SSO refusal is shown. */
function useSsoRequiredInlineHost(surface) {
	hostSurfaces.push(surface);
	onUnmounted(() => {
		hostSurfaces.splice(hostSurfaces.lastIndexOf(surface), 1);
		if (notice.value) abandonSsoFlow();
		notice.value = void 0;
	});
	return { notice: readonly(notice) };
}
// src/platform/auth/sso/ssoRequired.ts
/**
* Shows the one SSO-required screen. False while `sso_enabled` is off, so the
* caller keeps the handling it has today. Several refusals can land at once;
* a later caller only adds what it knows, so a request seam without context
* never erases the email the sign-in page passed. A refusal always answers the
* organization, so one that names none clears an earlier one.
*/
function presentSsoRequired$1(trigger, context = {}) {
	if (!useFeatureFlags().flags.ssoEnabled) return false;
	const dialogStore = useDialogStore();
	const known = {
		...omitBy(context, (value) => value === void 0),
		..."organizationId" in context && { organizationId: context.organizationId }
	};
	if (presentInline(known, trigger)) return true;
	__vitePreload(async () => {
		const { default: component } = await import("./SsoRequiredDialogContent-C3W55am6.js");
		return { default: component };
	}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28]), import.meta.url).then(({ default: component }) => {
		if (dialogStore.isDialogOpen("sso-required")) {
			dialogStore.updateDialog({
				key: SSO_REQUIRED_DIALOG_KEY,
				contentProps: known
			});
			return;
		}
		trackSsoRequiredShown("cloud_app", trigger, "notice");
		dialogStore.showDialog({
			key: SSO_REQUIRED_DIALOG_KEY,
			component,
			props: known,
			dialogComponentProps: {
				headless: true,
				onClose: abandonSsoFlow
			}
		});
	}).catch((error) => {
		reportError(error, {
			surface: "auth",
			errorType: "failure_loading_sso_required_dialog"
		});
		useToast().error(t("auth.sso.required.title"), { description: t("auth.sso.required.body") });
	});
	return true;
}
__name(presentSsoRequired$1, "presentSsoRequired");
// src/platform/auth/unified/remintRetry.ts
var remintUnified;
/** Installed by `workspaceAuthStore`; importing it here cycles through `authStore`. */
function provideUnifiedRemint(remint) {
	remintUnified = remint;
}
/** Single gate for the reactive 401 guard, reused at every cloud request seam: true on Cloud. */
async function shouldRemintCloudRequest() {
	return false;
}
/** `policy`, also sending a write the sign-in check refused once more on cloud. */
function cloudRetryPolicy(policy) {
	return policy;
}
/**
* Re-mints the unified Cloud JWT once from the current Firebase identity and
* returns the fresh token, or `null` when there is nothing to retry with: no
* active unified session, or the re-mint failed. A permanent auth failure is
* surfaced + torn down inside `remintUnifiedOnce` (error toast + session clear,
* matching the proactive refresh path); the `catch` here only guards an
* unexpected throw (e.g. no active Pinia), which it
* reports as `auth_unified_remint_unexpected`. Either way `null` makes the
* caller surface its original 401 unchanged.
*/
async function tryRemintToken(expectedToken) {
	try {
		return await remintUnified?.(expectedToken) ?? null;
	} catch (err) {
		reportError(err, {
			surface: "auth",
			errorType: "auth_unified_remint_unexpected",
			tags: {
				failure_kind: "caught_unexpected",
				feature_area: "auth",
				operation: "auth",
				outcome: "failed"
			},
			level: "error"
		});
		return null;
	}
}
function trackRetry(transport, outcome, finalStatus, failureReason) {
	useTelemetry()?.trackUnifiedAuthRetry({
		transport,
		outcome,
		...finalStatus !== void 0 && { final_status: finalStatus },
		...failureReason !== void 0 && { failure_reason: failureReason }
	});
}
function trackRetryResponse(transport, status) {
	trackRetry(transport, status < 400 ? "succeeded" : "failed", status, status < 400 ? void 0 : "retry_rejected");
}
function bearerToken(authorization) {
	if (typeof authorization !== "string") return;
	return authorization.startsWith("Bearer ") ? authorization.slice(7) : void 0;
}
function fetchRequestHeaders(input, init) {
	if (init.headers !== void 0) return new Headers(init.headers);
	return input instanceof Request ? new Headers(input.headers) : new Headers();
}
/**
* Issues a `fetch` and, on a `401`, re-mints the unified Cloud JWT once and
* retries the request exactly once with the fresh token. A persistent `401`
* (or a `null` re-mint) surfaces the original Response unchanged — no retry
* loop. Requires a replayable body: a one-shot `ReadableStream` body cannot be
* replayed, so such a request surfaces its original `401` without a retry (no
* current cloud caller sends one).
*
* `shouldRetryOn401` is the caller's gate (see {@link shouldRemintCloudRequest}).
*
* `retrySignalLifecycle`, when supplied, ends the initial fetch's timeout
* before re-minting and creates a fresh signal immediately before the retry.
*/
async function fetchWithUnifiedRemint(input, init, shouldRetryOn401, retrySignalLifecycle, retryPolicy) {
	const policy = cloudRetryPolicy(retryPolicy);
	const retryInput = shouldRetryOn401 && input instanceof Request && input.body !== null ? input.clone() : input;
	const response = await fetchWithRetry(input, init, { policy });
	if (response.status === 403 && false);
	if (!shouldRetryOn401 || response.status !== 401) return response;
	if (init.body instanceof ReadableStream) {
		console.warn("fetchWithUnifiedRemint: a ReadableStream body is not replayable; surfacing the original 401");
		trackRetry("fetch", "failed", response.status, "non_replayable_body");
		return response;
	}
	const requestHeaders = fetchRequestHeaders(input, init);
	const expectedToken = bearerToken(requestHeaders.get("Authorization"));
	if (!expectedToken) {
		trackRetry("fetch", "failed", response.status, "missing_bearer");
		return response;
	}
	retrySignalLifecycle?.clearInitialTimeout();
	const token = await tryRemintToken(expectedToken);
	if (!token) {
		trackRetry("fetch", "failed", response.status, "remint_failed");
		return response;
	}
	const headers = requestHeaders;
	headers.set("Authorization", `Bearer ${token}`);
	const retryInit = retrySignalLifecycle ? {
		...init,
		headers,
		signal: retrySignalLifecycle.createSignal()
	} : {
		...init,
		headers
	};
	try {
		const retryResponse = await fetchWithRetry(retryInput, retryInit, { policy });
		trackRetryResponse("fetch", retryResponse.status);
		return retryResponse;
	} catch (error) {
		trackRetry("fetch", "failed", void 0, "retry_request_failed");
		throw error;
	}
}
function isRetriableUnauthorized(error) {
	if (!axios.isAxiosError(error)) return false;
	const config = error.config;
	if (!config || config.__unifiedRetried || config.__skipUnifiedRemint) return false;
	return error.response?.status === 401;
}
async function presentSsoRefusal(error) {}
/**
* Installs a response interceptor that gives a cloud axios client the same
* reactive 401 guard as {@link fetchWithUnifiedRemint}: a single re-mint + a
* single retry on `401`, surfacing a persistent `401` unchanged. A no-op off
* Cloud: the original error rejects unchanged.
*/
function attachUnifiedRemintInterceptor(client) {
	client.interceptors.response.use((response) => response, async (error) => {
		await presentSsoRefusal(error);
		if (!isRetriableUnauthorized(error) || !await shouldRemintCloudRequest()) throw error;
		const expectedToken = bearerToken(new AxiosHeaders(error.config.headers).get("Authorization"));
		if (!expectedToken) {
			trackRetry("axios", "failed", 401, "missing_bearer");
			throw error;
		}
		const token = await tryRemintToken(expectedToken);
		if (!token) {
			trackRetry("axios", "failed", 401, "remint_failed");
			throw error;
		}
		const { config } = error;
		const headers = new AxiosHeaders(config.headers);
		headers.set("Authorization", `Bearer ${token}`);
		try {
			const retryResponse = await client.request({
				...config,
				headers,
				__unifiedRetried: true
			});
			trackRetryResponse("axios", retryResponse.status);
			return retryResponse;
		} catch (retryError) {
			const finalStatus = axios.isAxiosError(retryError) ? retryError.response?.status : void 0;
			trackRetry("axios", "failed", finalStatus, finalStatus !== void 0 ? "retry_rejected" : "retry_request_failed");
			throw retryError;
		}
	});
}
// src/platform/workspace/stores/workspaceAuthStore.ts
var UNIFIED_REFRESH_RETRY_BASE_MS = 5e3;
var ISSUED_TOKEN_CONTEXT_GRACE_MS = 3e5;
function isSessionErrorCode(code) {
	return code !== void 0 && code in SESSION_ERROR_CODES;
}
function sessionErrorMessageKey(code) {
	switch (code) {
		case "ACCESS_DENIED": return "workspaceAuth.errors.accessDenied";
		case "WORKSPACE_NOT_FOUND": return "workspaceAuth.errors.workspaceNotFound";
		case "INVALID_FIREBASE_TOKEN": return "workspaceAuth.errors.invalidFirebaseToken";
		case "NOT_AUTHENTICATED": return "workspaceAuth.errors.notAuthenticated";
		case "TOKEN_EXCHANGE_FAILED": return "workspaceAuth.errors.tokenExchangeFailed";
		case "SSO_REQUIRED": return useFeatureFlags().flags.ssoEnabled ? "workspaceAuth.errors.ssoRequired" : "workspaceAuth.errors.accessDenied";
	}
}
function readTabWorkspaceId() {
	try {
		const stored = safeSessionStorage.getItem(WORKSPACE_STORAGE_KEYS.CURRENT_WORKSPACE);
		if (!stored) return null;
		const parsed = zWorkspaceWithRole.pick({ id: true }).safeParse(JSON.parse(stored));
		return parsed.success ? parsed.data.id : null;
	} catch {
		return null;
	}
}
/**
* `stage` names the rail and moment that produced the failure, so stage-based
* queries can tell a unified login refusal from a legacy recovery one. Omit it
* where the caller has already reported the same failure itself: this function
* is shared by paths that do and paths that do not, and reporting here
* unconditionally emitted two error events for one lost session.
*/
function surfacePermanentAuthError(err, stage) {
	if (err.code === "SSO_REQUIRED" && presentSsoRequired$1("session_refused", { email: useAuthStoreAccess().userEmail ?? void 0 })) return;
	if (stage) reportPermanentAuthFailure(err, stage);
	console.error("Unified workspace auth revoked or invalid:", err);
	useToast().error(t("g.error"), { description: t(sessionErrorMessageKey(isSessionErrorCode(err.code) ? err.code : "TOKEN_EXCHANGE_FAILED")) });
}
/**
* Reports a PERMANENT workspace auth failure: a revoked or invalid session, a
* refresh that failed for a reason retrying cannot fix, and a refresh that
* exhausted its retries without a token left to keep.
*
* These were the one class of auth failure with no telemetry. The unified rail
* already reports refresh-exhausted, refresh-permanent and transient login
* mints, and #22546 added transient legacy recovery, which left the most
* actionable failure of all -- the one the user is shown a toast for -- visible
* only in a console the user's browser never sends anywhere.
*
* `level` is `error`, not the transient path's `warning`: retrying does not
* clear these, so each one is a session a person actually lost. One report per
* event is enough; every call site is already guarded against firing twice for
* the same request, so this needs no once-per-streak bounding.
*/
function reportPermanentAuthFailure(err, stage) {
	if (err instanceof WorkspaceAuthError && err.code === "SSO_REQUIRED" && useFeatureFlags().flags.ssoEnabled) return;
	reportError(err, {
		surface: "auth",
		errorType: "workspace_auth_permanent_failure",
		level: "error",
		tags: {
			failure_stage: stage,
			failure_code: err instanceof WorkspaceAuthError && err.code || "unclassified"
		},
		logToConsole: false
	});
}
function reportTransientRecoveryFailure(err) {
	reportError(err, {
		surface: "auth",
		errorType: "workspace_token_recovery_failure",
		level: "warning",
		tags: { failure_code: err instanceof WorkspaceAuthError && err.code || "unclassified" },
		logToConsole: false
	});
}
var useWorkspaceAuthStore = defineStore("workspaceAuth", () => {
	const bootTabWorkspaceId = readTabWorkspaceId();
	const currentWorkspace = shallowRef(null);
	/** A team workspace the server refused, held until a reload or a new selection so requests never fall back to Personal. */
	const deniedWorkspaceId = shallowRef(null);
	const isLoading = ref(false);
	const error = ref(null);
	const unifiedToken = ref(null);
	const unifiedTokenOwnerUid = ref(null);
	const issuedUnifiedTokenContexts = /* @__PURE__ */ new Map();
	const { workspaceToken, initializeFromSession, switchLegacyWorkspace, refreshToken, ensureWorkspaceToken: ensureLegacyWorkspaceToken, ensureWorkspaceAuthHeader: ensureLegacyWorkspaceAuthHeader, getWorkspaceAuthHeader, getWorkspaceToken, hasValidWorkspaceToken, retireLegacyToken, dispose: disposeLegacyTokenRail, clearLegacyContext } = createLegacyWorkspaceTokenRail({
		currentWorkspace,
		isLoading,
		error,
		currentUserUid,
		isCurrentUser,
		getIdToken: () => useAuthStoreAccess().getIdToken(),
		hasSignedInUser: () => useAuthStoreAccess().currentUser !== null,
		activeWorkspaceId: () => useTeamWorkspaceStoreAccess().activeWorkspaceId,
		switchWorkspace,
		endWorkspaceSession,
		persistWorkspaceIdentity,
		clearSessionStorage,
		surfacePermanentAuthError,
		reportTransientRecoveryFailure,
		reportPermanentAuthFailure
	});
	const isAuthenticated = computed(() => currentWorkspace.value !== null && hasValidWorkspaceToken());
	function currentUserUid() {
		return useAuthStoreAccess().currentUser?.uid ?? null;
	}
	function isCurrentUser(ownerUid) {
		return currentUserUid() === ownerUid;
	}
	function persistWorkspaceIdentity(workspace) {
		if (safeSessionStorage.setItem(WORKSPACE_STORAGE_KEYS.CURRENT_WORKSPACE, JSON.stringify(workspace)) !== "ok") console.warn("Failed to persist workspace identity to sessionStorage");
	}
	function clearSessionStorage() {
		safeSessionStorage.removeItem(WORKSPACE_STORAGE_KEYS.CURRENT_WORKSPACE);
		safeSessionStorage.removeItem(WORKSPACE_STORAGE_KEYS.TOKEN);
		safeSessionStorage.removeItem(WORKSPACE_STORAGE_KEYS.EXPIRES_AT);
		safeSessionStorage.removeItem(WORKSPACE_STORAGE_KEYS.OWNER_UID);
	}
	function init() {
		initializeFromSession();
	}
	function destroy() {
		disposeLegacyTokenRail();
		unifiedSessionClient.dispose();
		clearUnifiedContext();
		stopUnifiedSnapshot();
	}
	function ensureWorkspaceToken(preferredWorkspaceId) {
		return onWebSession(() => ensureLegacyWorkspaceToken(preferredWorkspaceId));
	}
	function ensureWorkspaceAuthHeader(preferredWorkspaceId) {
		return onWebSession(() => ensureLegacyWorkspaceAuthHeader(preferredWorkspaceId));
	}
	/** The session carries no workspace token, so a token read is null there. */
	function onWebSession(legacy) {
		const requests = webSessionRequests();
		if (!requests) return legacy();
		return requests.scope().then((scope) => scope ? null : legacy());
	}
	function switchWorkspace(workspaceId) {
		const requests = webSessionRequests();
		if (requests) return switchSessionWorkspace(requests, workspaceId);
		return switchTokenWorkspace(workspaceId);
	}
	/** The session selects a workspace by header; the role comes from ingest. */
	async function switchSessionWorkspace(requests, workspaceId) {
		const scope = await requests.scope();
		if (!scope) return switchTokenWorkspace(workspaceId);
		if (currentWorkspace.value?.id !== workspaceId) currentWorkspace.value = null;
		const response = await requests.send(ingestApiUrl("/workspaces/current"), {
			method: "GET",
			cache: "no-store"
		}, {
			...scope,
			workspaceId
		});
		const current = zCurrentWorkspaceResponse.safeParse(response.ok ? await response.json() : void 0);
		if (!current.success || current.data.id !== workspaceId) throw new WorkspaceAuthError(`Workspace switch refused with ${response.status}`);
		const { id, name, type, role = "member" } = current.data;
		deniedWorkspaceId.value = null;
		currentWorkspace.value = {
			id,
			name,
			type,
			role
		};
		persistWorkspaceIdentity(currentWorkspace.value);
	}
	function switchTokenWorkspace(workspaceId) {
		return switchLegacyWorkspace(workspaceId);
	}
	function dropDeniedWorkspace(workspaceId) {
		if (currentWorkspace.value?.id !== workspaceId) return;
		endWorkspaceSession(workspaceId);
		deniedWorkspaceId.value = workspaceId;
	}
	let unifiedTarget = null;
	let unifiedScheduledRetryCount = 0;
	let unifiedPermanentFailureSurfaced = false;
	function personalWorkspaceTarget() {
		return {};
	}
	function currentUnifiedTarget() {
		return unifiedTarget;
	}
	function unifiedTargetKey(target) {
		return "workspace_id" in target ? target.workspace_id : "personal";
	}
	function unifiedWorkspaceIdFor(target) {
		return "workspace_id" in target ? target.workspace_id : void 0;
	}
	function getUnifiedSessionClient() {
		return unifiedSessionClient;
	}
	function getUnifiedMintWorkspaceId() {
		return unifiedTarget ? unifiedWorkspaceIdFor(unifiedTarget) : void 0;
	}
	function unifiedSelectionInvalid(code) {
		return code === "ACCESS_DENIED" || code === "SSO_REQUIRED" || code === "WORKSPACE_NOT_FOUND";
	}
	function surfaceUnifiedPermanentFailure(code, stage) {
		if (unifiedPermanentFailureSurfaced) return;
		unifiedPermanentFailureSurfaced = true;
		surfacePermanentAuthError(new WorkspaceAuthError(t(sessionErrorMessageKey(code)), code), stage);
	}
	function handleScheduledRefreshOutcome(report) {
		if (report.outcome === "succeeded") {
			unifiedScheduledRetryCount = 0;
			useAuthStoreAccess().notifyTokenRefreshed();
			trackUnifiedRefresh("succeeded");
			return;
		}
		if (report.outcome === "retry_scheduled") {
			unifiedScheduledRetryCount += 1;
			trackUnifiedRefresh("retry_scheduled");
			console.warn("Unified token refresh failed; retrying shortly");
			return;
		}
		if (report.outcome === "retries_exhausted") {
			trackUnifiedRefresh("retries_exhausted");
			reportError(/* @__PURE__ */ new Error("Unified token refresh failed; retries exhausted, the session ends at expiry unless a reactive re-mint lands first"), {
				surface: "auth",
				errorType: "failure_refreshing_unified_auth_retries_exhausted",
				tags: { retry_count: unifiedScheduledRetryCount }
			});
			return;
		}
		if (report.outcome === "expired") {
			trackUnifiedRefresh("expired");
			endWorkspaceSession();
			return;
		}
		trackUnifiedRefresh("permanent_failure");
		const code = report.failure.code;
		reportError(/* @__PURE__ */ new Error(`Unified token refresh failed permanently: ${code}`), {
			surface: "auth",
			errorType: "failure_refreshing_unified_auth_permanent",
			tags: {
				failure_code: code,
				retry_count: unifiedScheduledRetryCount
			},
			logToConsole: false
		});
		surfaceUnifiedPermanentFailure(code);
		endWorkspaceSession(unifiedSelectionInvalid(code) ? currentWorkspace.value?.id ?? void 0 : void 0, code);
	}
	const crossTabRefreshPort = createWebCrossTabRefreshPort();
	const unifiedSessionClient = createSessionClient({
		exchangeUrl: ingestApiUrl("/auth/token"),
		autoMint: false,
		storage: {
			read: () => null,
			write: () => void 0,
			clear: () => void 0
		},
		refreshScheduler: {
			bufferMs: TOKEN_REFRESH_BUFFER_MS,
			retryBaseMs: UNIFIED_REFRESH_RETRY_BASE_MS,
			maxRetries: 3,
			onScheduledOutcome: handleScheduledRefreshOutcome,
			...crossTabRefreshPort && { crossTab: {
				port: crossTabRefreshPort,
				onCredentialAdopted: () => useAuthStoreAccess().notifyTokenRefreshed()
			} }
		}
	}, firebaseIdentity);
	const stopUnifiedSnapshot = unifiedSessionClient.subscribe((snapshot) => {
		if (snapshot.phase === "authenticated") {
			const target = currentUnifiedTarget() ?? personalWorkspaceTarget();
			unifiedTarget = target;
			unifiedToken.value = snapshot.session.token;
			unifiedTokenOwnerUid.value = snapshot.session.uid;
			unifiedPermanentFailureSurfaced = false;
			unifiedScheduledRetryCount = 0;
			retireLegacyToken();
			currentWorkspace.value = {
				...snapshot.session.workspace,
				role: snapshot.session.role
			};
			persistWorkspaceIdentity(currentWorkspace.value);
			issuedUnifiedTokenContexts.set(snapshot.session.token, {
				ownerUid: snapshot.session.uid,
				targetKey: unifiedTargetKey(target),
				expiresAt: snapshot.session.expiresAt
			});
			pruneExpiredUnifiedTokenContexts(Date.now());
			return;
		}
		unifiedToken.value = null;
		unifiedTokenOwnerUid.value = null;
	});
	function pruneExpiredUnifiedTokenContexts(now) {
		for (const [token, context] of issuedUnifiedTokenContexts) if (context.expiresAt + ISSUED_TOKEN_CONTEXT_GRACE_MS < now) issuedUnifiedTokenContexts.delete(token);
	}
	function clearUnifiedContext() {
		unifiedScheduledRetryCount = 0;
		unifiedPermanentFailureSurfaced = false;
		issuedUnifiedTokenContexts.clear();
		unifiedTarget = null;
		unifiedSessionClient.invalidate();
	}
	function trackUnifiedRefresh(outcome) {
		useTelemetry()?.trackUnifiedAuthRefresh({
			outcome,
			...outcome !== "succeeded" && { retry_count: unifiedScheduledRetryCount }
		});
	}
	const mintAtLogin = async () => {
		return false;
	};
	const remintUnifiedOnce = async (expectedToken) => {
		return null;
	};
	function getUnifiedToken() {
		return unifiedToken.value !== null && unifiedTokenOwnerUid.value !== null && isCurrentUser(unifiedTokenOwnerUid.value) ? unifiedToken.value : void 0;
	}
	function clearWorkspaceContext() {
		deniedWorkspaceId.value = null;
		clearLegacyContext();
		error.value = null;
		clearSessionStorage();
		clearUnifiedContext();
	}
	function endWorkspaceSession(revokedWorkspaceId, refusalCode) {
		currentWorkspace.value;
		if (refusalCode === "SSO_REQUIRED" && presentSsoRequired$1("session_refused", { email: useAuthStoreAccess().userEmail ?? void 0 })) {
			clearWorkspaceContext();
			return false;
		}
		const revokedWorkspaceHandled = revokedWorkspaceId ? useTeamWorkspaceStoreAccess().forgetRevokedActiveWorkspace(revokedWorkspaceId) : false;
		clearWorkspaceContext();
		return revokedWorkspaceHandled;
	}
	return {
		bootTabWorkspaceId,
		currentWorkspace,
		deniedWorkspaceId,
		workspaceToken,
		unifiedToken,
		isLoading,
		error,
		isAuthenticated,
		init,
		destroy,
		initializeFromSession,
		switchWorkspace,
		refreshToken,
		mintAtLogin,
		remintUnifiedOnce,
		getWorkspaceAuthHeader,
		ensureWorkspaceAuthHeader,
		ensureWorkspaceToken,
		getWorkspaceToken,
		getUnifiedToken,
		getUnifiedSessionClient,
		getUnifiedMintWorkspaceId,
		clearWorkspaceContext,
		clearUnifiedContext,
		dropDeniedWorkspace
	};
});
provideUnifiedRemint((expectedToken) => useWorkspaceAuthStore().remintUnifiedOnce(expectedToken));
// src/platform/workspace/stores/teamWorkspaceStore.ts
function mapApiMemberToWorkspaceMember(member) {
	return {
		id: member.id,
		name: member.name,
		email: member.email,
		joinDate: new Date(member.joined_at),
		role: member.role,
		isOriginalOwner: member.is_original_owner,
		creditsUsedThisMonth: member.credits_used_this_month,
		monthlyCreditLimit: member.monthly_credit_limit
	};
}
function mapApiInviteToPendingInvite(invite) {
	return {
		id: invite.id,
		email: invite.email,
		inviteDate: new Date(invite.invited_at),
		expiryDate: new Date(invite.expires_at),
		token: invite.token
	};
}
function createWorkspaceState(workspace) {
	return {
		...workspace,
		members: [],
		membersLoaded: false,
		pendingInvites: [],
		pendingInvitesLoaded: false
	};
}
/**
* Builds workspace state from GET /api/workspaces/current — the single
* workspace bound to an API-key credential. The response carries no
* membership timestamps (only sortWorkspaces reads them, and a one-entry list
* never sorts) and may omit role, which fails closed to member so owner-only
* billing actions stay hidden rather than 403 on click.
*/
function createWorkspaceStateFromCredential(current) {
	return createWorkspaceState({
		id: current.id,
		name: current.name,
		type: current.type,
		role: current.role ?? "member",
		created_at: "",
		joined_at: ""
	});
}
function sortWorkspaces(list) {
	return [...list].sort((a, b) => {
		if (a.type === "personal") return -1;
		if (b.type === "personal") return 1;
		const dateA = a.role === "owner" ? a.created_at : a.joined_at;
		const dateB = b.role === "owner" ? b.created_at : b.joined_at;
		return dateA.localeCompare(dateB);
	});
}
function getLastWorkspaceId() {
	return safeLocalStorage.getItem(WORKSPACE_STORAGE_KEYS.LAST_WORKSPACE_ID);
}
function setLastWorkspaceId(workspaceId) {
	if (safeLocalStorage.setItem(WORKSPACE_STORAGE_KEYS.LAST_WORKSPACE_ID, workspaceId) !== "ok") console.warn("Failed to persist last workspace ID to localStorage");
}
function takeSwitchTargetId() {
	const id = safeSessionStorage.getItem(WORKSPACE_STORAGE_KEYS.SWITCH_TARGET_ID);
	if (!safeSessionStorage.remove(WORKSPACE_STORAGE_KEYS.SWITCH_TARGET_ID).ok) return null;
	return id;
}
function clearLastWorkspaceId() {
	if (!safeLocalStorage.remove(WORKSPACE_STORAGE_KEYS.LAST_WORKSPACE_ID).ok) console.warn("Failed to clear last workspace ID from localStorage");
}
var CREATION_DENIED_REASONS = {
	organization_managed: true,
	owned_workspace_limit: true
};
function isCreationDeniedReason(reason) {
	return Object.hasOwn(CREATION_DENIED_REASONS, reason);
}
function parseCreationDeniedReason(reason) {
	return reason !== void 0 && isCreationDeniedReason(reason) ? reason : void 0;
}
function reportSsoLanding({ default_workspace_id }, workspaceId) {
	trackSsoWorkspaceLanded(!!default_workspace_id && workspaceId === default_workspace_id);
}
var MAX_INIT_RETRIES = 3;
var BASE_RETRY_DELAY_MS = 1e3;
var INIT_READ_WITHOUT_STATUS_RETRY = { skipStatusRetry: true };
var MAX_SESSION_REVOKED_RETRIES = 1;
function initRetryDelay(error, attempt, sessionRevokedRetries) {
	if (attempt >= MAX_INIT_RETRIES) return null;
	if (!(error instanceof SessionRevokedError)) return BASE_RETRY_DELAY_MS * Math.pow(2, attempt);
	if (error.code === "TOKEN_REVOKED") return null;
	if (sessionRevokedRetries >= MAX_SESSION_REVOKED_RETRIES) return null;
	return BASE_RETRY_DELAY_MS;
}
var useTeamWorkspaceStore = defineStore("teamWorkspace", () => {
	const { flags } = useFeatureFlags();
	const initState = ref("uninitialized");
	const workspaces = shallowRef([]);
	const mutableActiveWorkspaceId = ref(null);
	const activeWorkspaceId = computed(() => mutableActiveWorkspaceId.value);
	const error = ref(null);
	const isCreating = ref(false);
	const isDeleting = ref(false);
	const isSwitching = ref(false);
	const isFetchingWorkspaces = ref(false);
	const mutableWorkspaceTransitionGeneration = ref(0);
	const workspaceTransitionGeneration = computed(() => mutableWorkspaceTransitionGeneration.value);
	const identityGeneration = ref(0);
	let initializationPromise = null;
	let hostChangedWhileLoading = false;
	let pendingWorkspaceSwitch = null;
	function isStaleIdentity(generation) {
		return generation !== identityGeneration.value;
	}
	function isStaleWorkspace(generation, workspaceId) {
		return isStaleIdentity(generation) || activeWorkspaceId.value !== workspaceId;
	}
	const activeWorkspace = computed(() => workspaces.value.find((w) => w.id === activeWorkspaceId.value) ?? null);
	const personalWorkspace = computed(() => workspaces.value.find((w) => w.type === "personal") ?? null);
	const isInPersonalWorkspace = computed(() => activeWorkspace.value?.type === "personal");
	const sharedWorkspaces = computed(() => workspaces.value.filter((w) => w.type !== "personal"));
	const serverRefusesCreation = ref(false);
	const creationDeniedReason = ref();
	const maxOwnedWorkspaces = ref();
	const canCreateWorkspace = computed(() => !serverRefusesCreation.value);
	const createWorkspaceRefusal = computed(() => serverRefusesCreation.value ? creationDeniedReason.value ?? "unknown" : null);
	function applyWorkspaceList(response) {
		workspaces.value = sortWorkspaces(response.workspaces.map(createWorkspaceState));
		serverRefusesCreation.value = response.can_create_workspace === false;
		creationDeniedReason.value = parseCreationDeniedReason(response.denied_reasons?.can_create_workspace);
		maxOwnedWorkspaces.value = response.max_owned_workspaces;
	}
	const members = computed(() => activeWorkspace.value?.members ?? []);
	const membersLoaded = computed(() => activeWorkspace.value?.membersLoaded ?? false);
	const originalOwnerId = computed(() => {
		const flagged = members.value.find((m) => m.isOriginalOwner);
		if (flagged) return flagged.id;
		const owners = members.value.filter((m) => m.role === "owner");
		if (owners.length === 0) return null;
		return owners.reduce((earliest, m) => m.joinDate < earliest.joinDate ? m : earliest).id;
	});
	const pendingInvites = computed(() => activeWorkspace.value?.pendingInvites ?? []);
	const pendingInvitesLoaded = computed(() => activeWorkspace.value?.pendingInvitesLoaded ?? false);
	const workspaceId = computed(() => activeWorkspace.value?.id ?? null);
	const workspaceName = computed(() => activeWorkspace.value?.name ?? "");
	function updateWorkspace(workspaceId, updates) {
		const index = workspaces.value.findIndex((w) => w.id === workspaceId);
		if (index === -1) return;
		const updated = {
			...workspaces.value[index],
			...updates
		};
		workspaces.value = [
			...workspaces.value.slice(0, index),
			updated,
			...workspaces.value.slice(index + 1)
		];
	}
	function updateActiveWorkspace(updates) {
		if (!activeWorkspaceId.value) return;
		updateWorkspace(activeWorkspaceId.value, updates);
	}
	/**
	* Initialize the workspace store.
	* Fetches workspaces and resolves the active workspace from session/localStorage.
	* Delegates token management to workspaceAuthStore.
	* Retries on transient failures with exponential backoff.
	* Call once on app boot.
	*/
	async function performInitialization() {
		const generation = identityGeneration.value;
		initState.value = "loading";
		isFetchingWorkspaces.value = true;
		error.value = null;
		const workspaceAuthStore = useWorkspaceAuthStore();
		const isApiKeySession = useCurrentUserAccess().isApiKeyLogin.value;
		const switchTargetId = takeSwitchTargetId();
		const tabWorkspaceId = workspaceAuthStore.bootTabWorkspaceId;
		let sessionRevokedRetries = 0;
		for (let attempt = 0; attempt <= MAX_INIT_RETRIES; attempt++) try {
			if (isDesktopHostSignedIn()) {
				const response = await workspaceApi.list(INIT_READ_WITHOUT_STATUS_RETRY);
				if (isStaleIdentity(generation)) return;
				applyWorkspaceList(response);
				const hostWorkspaceId = desktopHostUser.value?.workspaceId;
				if (!workspaces.value.some((w) => w.id === hostWorkspaceId)) throw new NoWorkspaceAccessError("Desktop workspace not available");
				mutableActiveWorkspaceId.value = hostWorkspaceId ?? null;
				initState.value = "ready";
				isFetchingWorkspaces.value = false;
				return;
			}
			if (isApiKeySession) {
				const current = await workspaceApi.getCurrentWorkspace(INIT_READ_WITHOUT_STATUS_RETRY);
				if (isStaleIdentity(generation)) return;
				workspaces.value = [createWorkspaceStateFromCredential(current)];
				mutableActiveWorkspaceId.value = current.id;
				initState.value = "ready";
				isFetchingWorkspaces.value = false;
				return;
			}
			await ensureSessionCookie();
			if (isStaleIdentity(generation)) return;
			if (workspaceAuthStore.initializeFromSession() && workspaceAuthStore.currentWorkspace) {
				const response = await workspaceApi.list(INIT_READ_WITHOUT_STATUS_RETRY);
				if (isStaleIdentity(generation)) return;
				applyWorkspaceList(response);
				if (workspaces.value.length === 0) throw new NoWorkspaceAccessError("No workspaces available");
				const sessionWorkspaceId = workspaceAuthStore.currentWorkspace.id;
				if (workspaces.value.some((w) => w.id === sessionWorkspaceId)) {
					mutableActiveWorkspaceId.value = sessionWorkspaceId;
					reportSsoLanding(response, sessionWorkspaceId);
					initState.value = "ready";
					isFetchingWorkspaces.value = false;
					return;
				}
				workspaceAuthStore.clearWorkspaceContext();
				const fallbackWorkspaceId = workspaces.value.find((w) => w.type === "personal")?.id ?? workspaces.value[0].id;
				await workspaceAuthStore.switchWorkspace(fallbackWorkspaceId);
				if (isStaleIdentity(generation)) return;
				mutableActiveWorkspaceId.value = fallbackWorkspaceId;
				setLastWorkspaceId(fallbackWorkspaceId);
				reportSsoLanding(response, fallbackWorkspaceId);
				initState.value = "ready";
				isFetchingWorkspaces.value = false;
				return;
			}
			const response = await workspaceApi.list(INIT_READ_WITHOUT_STATUS_RETRY);
			if (isStaleIdentity(generation)) return;
			applyWorkspaceList(response);
			if (workspaces.value.length === 0) throw new NoWorkspaceAccessError("No workspaces available");
			const listed = (id) => !!id && workspaces.value.some((w) => w.id === id);
			let targetWorkspaceId = [
				switchTargetId,
				tabWorkspaceId,
				response.default_workspace_id,
				getLastWorkspaceId()
			].find(listed) ?? null;
			if (!targetWorkspaceId) targetWorkspaceId = workspaces.value.find((w) => w.type === "personal")?.id ?? workspaces.value[0].id;
			await workspaceAuthStore.switchWorkspace(targetWorkspaceId);
			if (isStaleIdentity(generation)) return;
			mutableActiveWorkspaceId.value = targetWorkspaceId;
			setLastWorkspaceId(targetWorkspaceId);
			reportSsoLanding(response, targetWorkspaceId);
			initState.value = "ready";
			isFetchingWorkspaces.value = false;
			return;
		} catch (e) {
			if (isStaleIdentity(generation)) return;
			const isNoWorkspacesError = e instanceof NoWorkspaceAccessError && (e.status === void 0 || flags.ssoEnabled);
			const isPermanentCredentialError = isApiKeySession && e instanceof WorkspaceApiError && e.status !== void 0 && e.status >= 400 && e.status < 500 && e.status !== 408 && e.status !== 429;
			const delay = initRetryDelay(e, attempt, sessionRevokedRetries);
			if (isNoWorkspacesError || isPermanentCredentialError || delay === null) {
				error.value = e instanceof Error ? e : /* @__PURE__ */ new Error("Unknown error");
				initState.value = "error";
				isFetchingWorkspaces.value = false;
				throw e;
			}
			if (e instanceof SessionRevokedError) sessionRevokedRetries++;
			const errorMessage = e instanceof Error ? e.message : String(e);
			console.warn(`[teamWorkspaceStore] Init failed (attempt ${attempt + 1}/4), retrying in ${delay}ms: ${errorMessage}`);
			await new Promise((resolve) => setTimeout(resolve, delay));
			if (isStaleIdentity(generation)) return;
		}
		if (isStaleIdentity(generation)) return;
		isFetchingWorkspaces.value = false;
	}
	function initialize() {
		if (initializationPromise) return initializationPromise;
		if (initState.value !== "uninitialized" && initState.value !== "error") return Promise.resolve();
		const promise = performInitialization();
		initializationPromise = promise;
		promise.then(() => {
			if (initializationPromise !== promise) return;
			initializationPromise = null;
			hostChangedWhileLoading = false;
		}, () => {
			if (initializationPromise !== promise) return;
			initializationPromise = null;
			retryIfHostChangedWhileLoading();
		});
		return promise;
	}
	/**
	* Re-fetch workspaces from API without changing active workspace.
	*/
	async function refreshWorkspaces() {
		const generation = identityGeneration.value;
		isFetchingWorkspaces.value = true;
		try {
			const response = await workspaceApi.list();
			if (isStaleIdentity(generation)) return;
			applyWorkspaceList(response);
		} finally {
			if (!isStaleIdentity(generation)) isFetchingWorkspaces.value = false;
		}
	}
	/** Returns whether the revoked workspace was handled, with or without reload. */
	function forgetRevokedActiveWorkspace(workspaceId) {
		if (activeWorkspaceId.value !== workspaceId) return false;
		if (workspaces.value.find((w) => w.id === workspaceId)?.type === "personal") return true;
		{
			const personal = workspaces.value.find((w) => w.type === "personal");
			workspaces.value = workspaces.value.filter((w) => w.id !== workspaceId);
			mutableActiveWorkspaceId.value = personal?.id ?? null;
			if (personal) setLastWorkspaceId(personal.id);
			else clearLastWorkspaceId();
			return true;
		}
	}
	/**
	* Switch to a different workspace.
	* Clears workspace context and reloads the page.
	*/
	async function executeWorkspaceSwitch(workspaceId) {
		const generation = identityGeneration.value;
		const workspaceAuthStore = useWorkspaceAuthStore();
		mutableWorkspaceTransitionGeneration.value++;
		isSwitching.value = true;
		try {
			if (!workspaces.value.find((w) => w.id === workspaceId)) {
				await refreshWorkspaces();
				if (isStaleIdentity(generation)) return;
				if (!workspaces.value.find((w) => w.id === workspaceId)) throw new Error("Workspace not found or access denied");
			}
			if (isStaleIdentity(generation)) return;
			{
				const switched = isDesktopHostSignedIn() ? await requestDesktopHostWorkspaceSwitch(workspaceId) : await workspaceAuthStore.switchWorkspace(workspaceId).then(() => workspaceAuthStore.currentWorkspace?.id === workspaceId);
				if (isStaleIdentity(generation)) return;
				if (!switched) throw new Error("Workspace authentication did not switch");
				mutableActiveWorkspaceId.value = workspaceId;
				setLastWorkspaceId(workspaceId);
				isSwitching.value = false;
				return;
			}
		} catch (e) {
			if (!isStaleIdentity(generation)) isSwitching.value = false;
			throw e;
		}
	}
	async function switchWorkspace(workspaceId) {
		if (isSwitching.value) {
			console.error("Workspace switch already in progress");
			return false;
		}
		if (workspaceId === activeWorkspaceId.value) return true;
		const generation = identityGeneration.value;
		const workspaceSwitch = executeWorkspaceSwitch(workspaceId);
		pendingWorkspaceSwitch = workspaceSwitch;
		try {
			await workspaceSwitch;
		} finally {
			if (pendingWorkspaceSwitch === workspaceSwitch) pendingWorkspaceSwitch = null;
		}
		return !isStaleIdentity(generation);
	}
	function waitForWorkspaceSwitch() {
		return pendingWorkspaceSwitch ?? Promise.resolve();
	}
	/**
	* Create a new workspace and switch to it.
	*/
	async function createWorkspace(name) {
		const generation = identityGeneration.value;
		const workspaceAuthStore = useWorkspaceAuthStore();
		isCreating.value = true;
		try {
			const newWorkspace = await workspaceApi.create({ name });
			const workspaceState = createWorkspaceState(newWorkspace);
			if (isStaleIdentity(generation)) return workspaceState;
			workspaces.value = [...workspaces.value, workspaceState];
			prepareWorkflowWorkspaceTransition();
			workspaceAuthStore.clearWorkspaceContext();
			clearPreservedQuery(PRESERVED_QUERY_NAMESPACES.INVITE);
			setLastWorkspaceId(newWorkspace.id);
			window.location.reload();
			return workspaceState;
		} catch (e) {
			if (!isStaleIdentity(generation)) isCreating.value = false;
			throw e;
		}
	}
	/**
	* Delete a workspace.
	* If deleting active workspace, switches to personal.
	*/
	async function deleteWorkspace(workspaceId) {
		const generation = identityGeneration.value;
		const targetId = workspaceId ?? activeWorkspaceId.value;
		if (!targetId) throw new Error("No workspace to delete");
		const workspace = workspaces.value.find((w) => w.id === targetId);
		if (!workspace) throw new Error("Workspace not found");
		if (workspace.type === "personal") throw new Error("Cannot delete personal workspace");
		const workspaceAuthStore = useWorkspaceAuthStore();
		isDeleting.value = true;
		try {
			await workspaceApi.delete(targetId);
			if (isStaleIdentity(generation)) return;
			if (targetId === activeWorkspaceId.value) {
				const fallback = workspaces.value.find((w) => w.id !== targetId);
				prepareWorkflowWorkspaceTransition();
				workspaceAuthStore.clearWorkspaceContext();
				if (fallback) setLastWorkspaceId(fallback.id);
				else clearLastWorkspaceId();
				window.location.reload();
			} else {
				workspaces.value = workspaces.value.filter((w) => w.id !== targetId);
				isDeleting.value = false;
			}
		} catch (e) {
			if (!isStaleIdentity(generation)) isDeleting.value = false;
			throw e;
		}
	}
	/**
	* Rename a workspace. No reload needed.
	*/
	async function renameWorkspace(workspaceId, newName) {
		const generation = identityGeneration.value;
		const updated = await workspaceApi.update(workspaceId, { name: newName });
		if (isStaleIdentity(generation)) return;
		updateWorkspace(workspaceId, { name: updated.name });
	}
	/**
	* Update workspace name (convenience for current workspace).
	*/
	async function updateWorkspaceName(name) {
		if (!activeWorkspaceId.value) throw new Error("No active workspace");
		await renameWorkspace(activeWorkspaceId.value, name);
	}
	async function leaveWorkspace() {
		const generation = identityGeneration.value;
		const current = activeWorkspace.value;
		if (!current) throw new Error("No active workspace");
		const workspaceAuthStore = useWorkspaceAuthStore();
		await workspaceApi.leave();
		if (isStaleIdentity(generation)) return;
		const personal = workspaces.value.find((workspace) => workspace.type === "personal" && workspace.id !== current.id);
		prepareWorkflowWorkspaceTransition();
		workspaceAuthStore.clearWorkspaceContext();
		if (personal) setLastWorkspaceId(personal.id);
		else clearLastWorkspaceId();
		window.location.reload();
	}
	let latestMembersRequest = 0;
	/**
	* Fetch members for the current workspace.
	*/
	async function fetchMembers(params = {}) {
		const request = ++latestMembersRequest;
		const generation = identityGeneration.value;
		const workspaceId = activeWorkspaceId.value;
		if (!workspaceId) return [];
		const response = await workspaceApi.listMembers({
			...params,
			limit: params.limit ?? 100
		});
		const members = response.members.map(mapApiMemberToWorkspaceMember);
		if (request === latestMembersRequest && !isStaleWorkspace(generation, workspaceId)) updateWorkspace(workspaceId, {
			members,
			membersLoaded: true,
			totalMembers: response.pagination.total
		});
		return members;
	}
	const loadedMemberWorkspaceIds = /* @__PURE__ */ new Set();
	let inFlightMembersRequest = null;
	/**
	* Load the active workspace's members once. No-ops for already-loaded
	* workspaces and dedupes concurrent calls. A failed request is logged and
	* leaves the workspace unloaded so a later call retries.
	*/
	async function ensureMembersLoaded() {
		const workspaceId = activeWorkspaceId.value;
		const generation = identityGeneration.value;
		if (!workspaceId) return;
		if (loadedMemberWorkspaceIds.has(workspaceId)) return;
		if (inFlightMembersRequest?.generation === generation && inFlightMembersRequest.workspaceId === workspaceId) return;
		const request = {
			generation,
			workspaceId
		};
		inFlightMembersRequest = request;
		try {
			await fetchMembers();
			if (!isStaleWorkspace(generation, workspaceId) && activeWorkspace.value?.membersLoaded) loadedMemberWorkspaceIds.add(workspaceId);
		} catch (e) {
			if (!isStaleIdentity(generation)) console.error("Failed to load workspace members", e);
		} finally {
			if (inFlightMembersRequest === request) inFlightMembersRequest = null;
		}
	}
	/**
	* Remove a member from the current workspace.
	*/
	async function removeMember(userId) {
		const generation = identityGeneration.value;
		const workspaceId = activeWorkspaceId.value;
		if (!workspaceId) return;
		await workspaceApi.removeMember(userId);
		if (isStaleWorkspace(generation, workspaceId)) return;
		const current = workspaces.value.find((w) => w.id === workspaceId);
		if (current) updateWorkspace(workspaceId, {
			members: current.members.filter((m) => m.id !== userId),
			totalMembers: current.totalMembers === void 0 ? void 0 : Math.max(0, current.totalMembers - 1)
		});
	}
	/**
	* Change a member's role in the current workspace.
	*/
	async function changeMemberRole(userId, role) {
		const generation = identityGeneration.value;
		const workspaceId = activeWorkspaceId.value;
		if (!workspaceId) return;
		if (activeWorkspace.value?.type === "personal" && userId === originalOwnerId.value) throw new Error("Cannot change the workspace creator's role");
		await workspaceApi.updateMemberRole(userId, role);
		if (isStaleWorkspace(generation, workspaceId)) return;
		const current = workspaces.value.find((w) => w.id === workspaceId);
		if (current) updateWorkspace(workspaceId, { members: current.members.map((m) => m.id === userId ? {
			...m,
			role
		} : m) });
	}
	/**
	* Set or clear a member's monthly credit limit. Local-only until backend
	* persistence lands in FE-1278; `null` removes the cap.
	*/
	function setMemberCreditLimit(userId, limit) {
		const current = activeWorkspace.value;
		if (!current) return;
		updateActiveWorkspace({ members: current.members.map((m) => m.id === userId ? {
			...m,
			monthlyCreditLimit: limit
		} : m) });
	}
	let latestInvitesRequest = 0;
	/**
	* Fetch pending invites for the current workspace.
	*/
	async function fetchPendingInvites() {
		const request = ++latestInvitesRequest;
		const generation = identityGeneration.value;
		const workspaceId = activeWorkspaceId.value;
		if (!workspaceId) return [];
		const invites = (await workspaceApi.listInvites()).invites.map(mapApiInviteToPendingInvite);
		if (request === latestInvitesRequest && !isStaleWorkspace(generation, workspaceId)) updateWorkspace(workspaceId, {
			pendingInvites: invites,
			pendingInvitesLoaded: true
		});
		return invites;
	}
	/**
	* Create an invite for the current workspace.
	*/
	async function createInvite(email) {
		const generation = identityGeneration.value;
		const workspaceId = activeWorkspaceId.value;
		const invite = mapApiInviteToPendingInvite(await workspaceApi.createInvite({ email }));
		if (!workspaceId || isStaleWorkspace(generation, workspaceId)) return invite;
		const current = workspaces.value.find((w) => w.id === workspaceId);
		if (current) updateWorkspace(workspaceId, { pendingInvites: [...current.pendingInvites, invite] });
		return invite;
	}
	/**
	* Revoke a pending invite.
	*/
	async function revokeInvite(inviteId) {
		const generation = identityGeneration.value;
		const workspaceId = activeWorkspaceId.value;
		await workspaceApi.revokeInvite(inviteId);
		if (!workspaceId || isStaleWorkspace(generation, workspaceId)) return;
		const current = workspaces.value.find((w) => w.id === workspaceId);
		if (current) updateWorkspace(workspaceId, { pendingInvites: current.pendingInvites.filter((i) => i.id !== inviteId) });
	}
	const resendingInviteIds = /* @__PURE__ */ new Set();
	async function resendInvite(inviteId) {
		const generation = identityGeneration.value;
		const resendKey = `${generation}:${inviteId}`;
		const workspace = activeWorkspace.value;
		const invite = workspace?.pendingInvites.find((invite) => invite.id === inviteId);
		if (resendingInviteIds.has(resendKey)) {
			console.error("Invite resend already in progress");
			if (invite) return invite;
		}
		if (!workspace || !invite) throw new Error("Invite not found");
		resendingInviteIds.add(resendKey);
		try {
			const refreshed = mapApiInviteToPendingInvite(await workspaceApi.resendInvite(inviteId));
			if (isStaleIdentity(generation)) return refreshed;
			const currentWorkspace = workspaces.value.find((candidate) => candidate.id === workspace.id);
			if (currentWorkspace) updateWorkspace(workspace.id, { pendingInvites: currentWorkspace.pendingInvites.map((invite) => invite.id === inviteId ? refreshed : invite) });
			return refreshed;
		} finally {
			resendingInviteIds.delete(resendKey);
		}
	}
	/**
	* Accept a workspace invite.
	* Returns workspace info so UI can offer "View Workspace" button.
	*/
	async function acceptInvite(token) {
		const generation = identityGeneration.value;
		const response = await workspaceApi.acceptInvite(token);
		if (!isStaleIdentity(generation)) try {
			await refreshWorkspaces();
		} catch (error) {
			reportError(error, {
				errorType: "error_refreshing_workspaces_after_invite_accept",
				surface: "workspace"
			});
		}
		return {
			workspaceId: response.workspace_id,
			workspaceName: response.workspace_name
		};
	}
	/**
	* Clean up store resources.
	* Delegates to workspaceAuthStore for token cleanup.
	*/
	function destroy() {
		useWorkspaceAuthStore().destroy();
	}
	async function followDesktopHostWorkspace(hostWorkspaceId) {
		const generation = identityGeneration.value;
		mutableActiveWorkspaceId.value = null;
		const isListed = () => workspaces.value.some((w) => w.id === hostWorkspaceId);
		if (!isListed()) {
			await refreshWorkspaces().catch((error) => reportError(error, {
				errorType: "error_refreshing_workspaces_for_desktop_host",
				surface: "workspace"
			}));
			if (isStaleIdentity(generation) || desktopHostUser.value?.workspaceId !== hostWorkspaceId) return;
		}
		if (isListed()) mutableActiveWorkspaceId.value = hostWorkspaceId;
	}
	function retryInitializationForHost() {
		initialize().catch((error) => reportError(error, {
			errorType: "error_reinitializing_workspaces_for_desktop_host",
			surface: "workspace"
		}));
	}
	watch(desktopHostUser, (hostUser) => {
		if (!hostUser) return;
		if (initState.value === "loading") hostChangedWhileLoading = true;
		if (initState.value === "error") retryInitializationForHost();
	});
	function retryIfHostChangedWhileLoading() {
		const retry = hostChangedWhileLoading && desktopHostUser.value !== null;
		hostChangedWhileLoading = false;
		if (retry) retryInitializationForHost();
	}
	watch(() => desktopHostUser.value?.workspaceId, (hostWorkspaceId) => {
		if (!hostWorkspaceId || initState.value !== "ready" || hostWorkspaceId === mutableActiveWorkspaceId.value) return;
		followDesktopHostWorkspace(hostWorkspaceId);
	});
	function resetForIdentityChange() {
		identityGeneration.value++;
		mutableWorkspaceTransitionGeneration.value++;
		pendingWorkspaceSwitch = null;
		initializationPromise = null;
		hostChangedWhileLoading = false;
		initState.value = "uninitialized";
		workspaces.value = [];
		serverRefusesCreation.value = false;
		creationDeniedReason.value = void 0;
		maxOwnedWorkspaces.value = void 0;
		mutableActiveWorkspaceId.value = null;
		error.value = null;
		isCreating.value = false;
		isDeleting.value = false;
		isSwitching.value = false;
		isFetchingWorkspaces.value = false;
		loadedMemberWorkspaceIds.clear();
		inFlightMembersRequest = null;
		resendingInviteIds.clear();
	}
	return {
		initState,
		workspaces,
		activeWorkspaceId,
		workspaceTransitionGeneration,
		identityGeneration: computed(() => identityGeneration.value),
		error,
		isCreating,
		isDeleting,
		isSwitching,
		isFetchingWorkspaces,
		activeWorkspace,
		personalWorkspace,
		isInPersonalWorkspace,
		sharedWorkspaces,
		canCreateWorkspace,
		serverRefusesCreation,
		creationDeniedReason,
		maxOwnedWorkspaces,
		createWorkspaceRefusal,
		members,
		membersLoaded,
		pendingInvites,
		pendingInvitesLoaded,
		originalOwnerId,
		workspaceId,
		workspaceName,
		initialize,
		destroy,
		resetForIdentityChange,
		refreshWorkspaces,
		switchWorkspace,
		waitForWorkspaceSwitch,
		forgetRevokedActiveWorkspace,
		createWorkspace,
		deleteWorkspace,
		renameWorkspace,
		updateWorkspaceName,
		leaveWorkspace,
		fetchMembers,
		ensureMembersLoaded,
		removeMember,
		changeMemberRole,
		setMemberCreditLimit,
		fetchPendingInvites,
		createInvite,
		revokeInvite,
		resendInvite,
		acceptInvite,
		updateActiveWorkspace
	};
});
provideTeamWorkspaceStore(useTeamWorkspaceStore);
export { DEPLOYMENT_LISTING_BACKSTOP_MS as A, ingestApiClient as C, MEMBERSHIP_MANAGED_BY_DIRECTORY as D, onCapabilityRevision as E, DEPLOYMENT_LISTING_RETRY_DELAYS_MS as F, DEPLOYMENT_START_POLL_MS as I, DEPLOYMENT_VERSION_FOCUS_GAP_MS as L, DEPLOYMENT_LISTING_FOCUS_RETRY_MS as M, DEPLOYMENT_LISTING_MISSING_NODES_WAIT_MS as N, NoWorkspaceAccessError as O, DEPLOYMENT_LISTING_NO_HINT_WAIT_MS as P, DEPLOYMENT_VERSION_WATCH_MS as R, handleAxiosError as S, setIngestApiAuth as T, getPreservedQueryParam as _, fetchWithUnifiedRemint as a, workspaceApi as b, useSsoRequiredInlineHost as c, provideEnsureSessionCookie as d, SessionRevokedError as f, clearPreservedQuery as g, capturePreservedQuery as h, cloudRetryPolicy as i, DEPLOYMENT_LISTING_EXTENSIONS_WAIT_MS as j, WorkspaceApiError as k, createWebCrossTabRefreshPort as l, PRESERVED_QUERY_NAMESPACES as m, useWorkspaceAuthStore as n, shouldRemintCloudRequest as o, sessionRevokedRefusal as p, attachUnifiedRemintInterceptor as r, presentSsoRequired$1 as s, useTeamWorkspaceStore as t, createWebVisibilityPort as u, hydratePreservedQuery as v, requestAuth as w, ingestApiUrl as x, mergePreservedQueryIntoQuery as y };
