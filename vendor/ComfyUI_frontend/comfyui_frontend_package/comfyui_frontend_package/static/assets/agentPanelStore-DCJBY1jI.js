import "./rolldown-runtime-BRpiWFbD.js";
import { N as webSessionRequests, X as authCredentialOf, n as api } from "./api-DTnuz4nY.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { t as clamp } from "./clamp-D6K3QEp8.js";
import { Bt as shallowRef, Lt as ref, P as computed, Pt as onScopeDispose, St as watch, Vt as toRaw, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { ur as useEventListener, zr as useWindowSize } from "./vendor-reka-ui-CdjMsLQH.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { t as useSafeLocalStorage } from "./useSafeStorage-CuwDwrON.js";
import { n as ServerFeatureFlag } from "./useFeatureFlags-C-Rah0yy.js";
import { u as isDesktopHostSignedIn } from "./desktopHostSession-CnllDGOS.js";
import { i as useAuthStore, p as useApiKeyAuthStore } from "./authStore-DmAXxuET.js";
import { t as useAuthDialogs } from "./useAuthDialogs-CyehrMv1.js";
// src/workbench/extensions/agent/services/agent/agentAuth.ts
function credentialValue(header) {
	return "X-API-KEY" in header ? header["X-API-KEY"] : header.Authorization.slice(7);
}
var lastAgentCredential = null;
/**
* The most recent credential a local (non-cloud) agent request actually
* attached, kept so an account switch can snapshot the outgoing account's
* value before anything else overwrites it. See `agentOwnerHandoff.ts`.
*/
function peekLastAgentCredential() {
	return lastAgentCredential;
}
function isApiKeySession() {
	const authStore = useAuthStore();
	return !isDesktopHostSignedIn() && !authStore.currentUser && !authStore.sessionOnlyUser && useApiKeyAuthStore().isAuthenticated;
}
async function agentAuthHeader() {
	if (isApiKeySession()) return useApiKeyAuthStore().getAuthHeader();
	const authStore = useAuthStore();
	if (!authStore.isAuthenticated) return null;
	return { Authorization: `Bearer ${await authStore.getWorkspaceAuthTokenOrThrow()}` };
}
/** Returns the credential for Agent-owned Global Settings rows. */
async function agentSettingsAuthHeader() {
	try {
		return await agentAuthHeader();
	} catch {
		return null;
	}
}
/**
* Names the source `agentSettingsAuthHeader` asks, so a missing credential can
* be reported with the rail that produced nothing.
*/
function agentSettingsCredentialRail() {
	if (isDesktopHostSignedIn()) return "desktop_host";
	if (isApiKeySession()) return "api_key";
	if (!useAuthStore().isAuthenticated) return "signed_out";
	return webSessionRequests() ? "web_session" : "workspace_token";
}
async function withAgentAuth(init) {
	const header = await agentAuthHeader();
	if (!header) return init;
	const headers = new Headers(init.headers);
	for (const [name, value] of Object.entries(header)) headers.set(name, value);
	const attached = authCredentialOf(header);
	lastAgentCredential = credentialValue(header);
	return {
		...init,
		headers,
		redirect: "error",
		onAuthScheme: () => init.onAuthScheme?.("cloud-auth-header"),
		onAuthCredential: () => init.onAuthCredential?.(attached)
	};
}
async function agentSocketAuthParams() {
	const params = new URLSearchParams();
	const header = await agentAuthHeader();
	if (header) params.set("token", credentialValue(header));
	return params;
}
function hasAgentCredential() {
	return useAuthStore().isAuthenticated || useApiKeyAuthStore().getAuthHeader() !== null;
}
function devProxySuppliesCredential() {
	return false;
}
async function ensureSignedIn() {
	const authStore = useAuthStore();
	if (await authStore.getUserAuthHeader()) return true;
	if (devProxySuppliesCredential()) return true;
	try {
		if (!await useAuthDialogs().showSignInDialog()) return false;
	} catch (error) {
		reportError(error, {
			surface: "agent",
			errorType: "failure_opening_agent_sign_in_dialog",
			level: "warning"
		});
		return false;
	}
	return hasAgentCredential() || await authStore.getUserAuthHeader() !== null;
}
// src/platform/remoteConfig/comfyAgentFeature.ts
function isKnownState(state) {
	return state === "starting" || state === "ready" || state === "failed";
}
/**
* ComfyUI's `agent` server feature, or undefined while its state is unknown.
* The standalone harness runs its own agent, so it ignores ComfyUI's.
*/
function readComfyAgentFeature() {
	const agent = api.getServerFeature(ServerFeatureFlag.AGENT);
	if (!agent || !isKnownState(agent.state)) return void 0;
	const { state, reason } = agent;
	if (reason === void 0 || typeof reason === "string") return agent;
	return { state };
}
/** Whether ComfyUI hosts an agent that is ready to serve requests. */
function isComfyAgentReady() {
	return readComfyAgentFeature()?.state === "ready";
}
// src/workbench/extensions/agent/stores/agent/creditTransitionNoticeState.ts
function reduceScopedRead(state, identity, scopedHasFunds) {
	if (state === null || state.identity !== identity || scopedHasFunds) return {
		identity,
		scopedHasFunds,
		phase: "idle"
	};
	if (state.phase === "dismissed") return state.scopedHasFunds === scopedHasFunds ? state : {
		...state,
		scopedHasFunds
	};
	const phase = state.scopedHasFunds ? "armed" : state.phase;
	if (state.scopedHasFunds === scopedHasFunds && state.phase === phase) return state;
	return {
		...state,
		scopedHasFunds,
		phase
	};
}
function reduceCreditTransitionNotice(state, event) {
	if (event.type === "scopedRead") return reduceScopedRead(state, event.identity, event.scopedHasFunds);
	if (state === null || state.identity !== event.identity) return state;
	switch (event.type) {
		case "shown": return state.phase === "armed" ? {
			...state,
			phase: "shown"
		} : state;
		case "dismissed": return state.phase === "armed" || state.phase === "shown" ? {
			...state,
			phase: "dismissed"
		} : state;
		default: return state;
	}
}
function isCreditTransitionNoticeShown(state, identity) {
	if (state === null || state.identity !== identity) return false;
	return state.phase === "armed" || state.phase === "shown";
}
/**
* True when `identity`'s first observed scoped-funds read was `false`: a
* grant never held, not one that transitioned from held to exhausted.
*/
function isInitialNoGrant(state, identity) {
	return state !== null && state.identity === identity && state.phase === "idle" && !state.scopedHasFunds;
}
// src/workbench/extensions/agent/stores/agent/agentPanelStore.ts
var PANEL_MIN_WIDTH = 420;
var PANEL_MAX_WIDTH = 960;
var FUNDS_RECHECK_TIMEOUT_MS = 1e4;
var ACCEPTANCE_BILLING_REFRESH_WINDOW_MS = 5e3;
var OPEN_STORAGE_KEY = "Comfy.AgentPanel.open";
var DISCOVERED_STORAGE_KEY = "Comfy.AgentPanel.discovered";
var useAgentPanelStore = defineStore("agentPanel", () => {
	const enabled = ref(false);
	const consentAccepted = ref(false);
	const isOpen = useSafeLocalStorage(OPEN_STORAGE_KEY, false, { writeDefaults: false });
	/** Whether the panel has ever been shown to this user, on any visit. */
	const hasEverOpened = useSafeLocalStorage(DISCOVERED_STORAGE_KEY, false, { writeDefaults: false });
	const gateSettled = ref(false);
	const heldSendGate = ref(null);
	const view = shallowRef({ screen: "chat" });
	const flagsSettled = computed(() => api.serverFeatureFlagsSettled.value);
	/** The server's `agent` feature; undefined unless its state is known. */
	const comfyAgent = computed(readComfyAgentFeature);
	const maximized = ref(false);
	const draggedWidth = ref(PANEL_MIN_WIDTH);
	const reservedWorkspaceWidth = ref(368);
	const reportedExhaustionIdentity = ref(null);
	const billingRefreshedAcceptances = ref(0);
	const reportedFreeUseImpression = ref(false);
	const reportedCreditUsageExposure = ref(false);
	const fundsRechecks = ref(/* @__PURE__ */ new Map());
	const fundsRecheckTimeouts = /* @__PURE__ */ new Map();
	const fundsRecheckFinished = /* @__PURE__ */ new Map();
	let nextFundsRecheckId = 0;
	const creditTransitionNotice = shallowRef(null);
	const creditTransitionRefresh = shallowRef(null);
	const billingRefreshes = /* @__PURE__ */ new Map();
	const acceptanceBillingRefresh = shallowRef(null);
	const panelOpenEpoch = ref(0);
	let latestBillingRefresh;
	let creditTransitionRefreshEpoch = 0;
	watch(isOpen, (open, wasOpen) => {
		if (open && !wasOpen) panelOpenEpoch.value += 1;
	});
	const pendingCloudHandoff = ref(null);
	const pendingErrorContext = shallowRef(null);
	const pendingNodeAsk = shallowRef(null);
	const dismissedSelectionSignature = ref(null);
	const workflowStore = useWorkflowStore();
	const targetTracking = ref({ mode: "uninitialized" });
	const followsVisibleWorkflow = computed(() => targetTracking.value.mode === "following");
	const selectedWorkflow = computed(() => {
		const target = targetTracking.value;
		if (target.mode === "following") return workflowStore.activeWorkflow;
		return target.mode === "retained" ? target.workflow : null;
	});
	const targetUnavailable = computed(() => targetTracking.value.mode === "retained" && targetTracking.value.workflow === null && targetTracking.value.unavailable === true);
	const canRestoreWorkflow = computed(() => targetTracking.value.mode === "restoring");
	function beginWorkflowRestoration() {
		targetTracking.value = { mode: "restoring" };
	}
	function interruptHistorySelection() {
		if (view.value.screen === "history" && view.value.selection.status === "loading") view.value = {
			...view.value,
			selection: {
				status: "failed",
				id: view.value.selection.id
			}
		};
	}
	function initializeTargetTracking(hasThread) {
		if (targetTracking.value.mode !== "uninitialized") return;
		targetTracking.value = { mode: hasThread ? "restoring" : "following" };
	}
	function retainWorkflowTarget() {
		if (targetTracking.value.mode === "retained") return;
		setWorkflowTarget(selectedWorkflow.value);
	}
	function startFollowingVisibleWorkflow() {
		targetTracking.value = { mode: "following" };
	}
	function setWorkflowTarget(workflow) {
		targetTracking.value = workflow === null ? {
			mode: "retained",
			workflow: null
		} : {
			mode: "retained",
			workflow
		};
	}
	function markWorkflowTargetUnavailable(report) {
		useTelemetry()?.trackAgentTargetUnavailable(report);
		targetTracking.value = {
			mode: "retained",
			workflow: null,
			unavailable: true
		};
	}
	function detachClosedTarget(workflow) {
		targetTracking.value = workflow.isTemporary ? {
			mode: "retained",
			workflow: null
		} : {
			mode: "retained",
			workflow: null,
			closedPath: workflow.path
		};
	}
	watch(() => [targetTracking.value, ...workflowStore.openWorkflows], () => {
		const target = targetTracking.value;
		if (target.mode !== "retained") return;
		if (target.workflow !== null) {
			if (!workflowStore.openWorkflows.includes(target.workflow)) detachClosedTarget(target.workflow);
		} else if (workflowStore.openWorkflows.some(({ path }) => path === target.closedPath)) setWorkflowTarget(null);
	});
	function isRetainedTarget(workflow) {
		const target = targetTracking.value;
		if (target.mode !== "retained") return false;
		return target.workflow === null ? target.closedPath === workflow.path : toRaw(target.workflow) === toRaw(workflow);
	}
	function followClosedTargetRename(oldPath, newPath) {
		const target = targetTracking.value;
		if (target.mode === "retained" && target.workflow === null && target.closedPath === oldPath) targetTracking.value = {
			mode: "retained",
			workflow: null,
			closedPath: newPath
		};
	}
	workflowStore.$onAction(({ name, args, after }) => {
		if (name === "deleteWorkflow") {
			const [workflow] = args;
			if (!workflow.isTemporary) after(() => {
				if (isRetainedTarget(workflow)) markWorkflowTargetUnavailable({
					cause: "workflow_deleted",
					workflow_id: null,
					startup_tab_restore_settled: null
				});
			});
		} else if (name === "renameWorkflow") {
			const [workflow] = args;
			const oldPath = workflow.path;
			after(() => followClosedTargetRename(oldPath, workflow.path));
		}
	});
	let openedAt = null;
	let teardownReported = false;
	function startOpenEpoch() {
		openedAt = Date.now();
		teardownReported = false;
		reportedFreeUseImpression.value = false;
		reportedCreditUsageExposure.value = false;
	}
	const restoredOpenHeld = ref(false);
	const isVisible = computed(() => enabled.value && isOpen.value && !restoredOpenHeld.value);
	watch(isVisible, (visible) => {
		if (!visible) {
			openedAt = null;
			return;
		}
		hasEverOpened.value = true;
		if (openedAt !== null) return;
		startOpenEpoch();
		useTelemetry()?.trackAgentPanelOpened({ source: "restored" });
	});
	const { width: windowWidth } = useWindowSize();
	const maxWidth = computed(() => clamp(windowWidth.value - reservedWorkspaceWidth.value, 0, PANEL_MAX_WIDTH));
	/**
	* The rendered width. Narrowing the window clamps it; widening restores the
	* width the user asked for, so a maximized panel never leaves the viewport.
	*/
	const width = computed(() => Math.min(maxWidth.value, maximized.value ? PANEL_MAX_WIDTH : draggedWidth.value));
	const requestedWidth = computed(() => maximized.value ? PANEL_MAX_WIDTH : draggedWidth.value);
	const isOverlay = computed(() => windowWidth.value <= requestedWidth.value + reservedWorkspaceWidth.value);
	const isMaximized = computed(() => maximized.value);
	function open(source = "topbar_button") {
		const wasHeld = restoredOpenHeld.value;
		restoredOpenHeld.value = false;
		if (isOpen.value && !wasHeld) return;
		isOpen.value = true;
		startOpenEpoch();
		useTelemetry()?.trackAgentPanelOpened({ source });
	}
	function close(source) {
		if (!isOpen.value) return;
		isOpen.value = false;
		const openDurationMs = openedAt === null ? null : Date.now() - openedAt;
		openedAt = null;
		useTelemetry()?.trackAgentPanelClosed({
			source,
			open_duration_ms: openDurationMs
		});
	}
	function suppressRestoredOpen() {
		if (!isOpen.value || isVisible.value) return;
		isOpen.value = false;
		restoredOpenHeld.value = false;
		openedAt = null;
	}
	function holdRestoredOpen() {
		if (isOpen.value) restoredOpenHeld.value = true;
	}
	function releaseRestoredOpen() {
		restoredOpenHeld.value = false;
	}
	useEventListener(window, "pagehide", () => {
		if (!isVisible.value || openedAt === null || teardownReported) return;
		teardownReported = true;
		useTelemetry()?.trackAgentPanelClosed({
			source: "pagehide",
			open_duration_ms: Date.now() - openedAt
		});
	});
	useEventListener(window, "pageshow", (event) => {
		if (!event.persisted || !isVisible.value) return;
		openedAt = Date.now();
		teardownReported = false;
	});
	function toggle() {
		if (isOpen.value && !restoredOpenHeld.value) close("topbar_button");
		else open();
	}
	function setReservedWorkspaceWidth(px) {
		reservedWorkspaceWidth.value = Math.max(0, px);
	}
	function setWidth(px) {
		maximized.value = false;
		draggedWidth.value = clamp(px, PANEL_MIN_WIDTH, PANEL_MAX_WIDTH);
	}
	function toggleMaximize() {
		maximized.value = !maximized.value;
		if (!maximized.value) draggedWidth.value = PANEL_MIN_WIDTH;
	}
	function dispatchCreditTransitionNotice(event) {
		const before = creditTransitionNotice.value;
		creditTransitionNotice.value = reduceCreditTransitionNotice(before, event);
		return creditTransitionNotice.value !== before;
	}
	function observeAgentScopedFunds(identity, scopedHasFunds) {
		dispatchCreditTransitionNotice({
			type: "scopedRead",
			identity,
			scopedHasFunds
		});
	}
	function claimCreditTransitionNoticeImpression(identity) {
		return dispatchCreditTransitionNotice({
			type: "shown",
			identity
		});
	}
	function dismissCreditTransitionNotice(identity) {
		return dispatchCreditTransitionNotice({
			type: "dismissed",
			identity
		});
	}
	function beginCreditTransitionRefresh(identity) {
		const current = creditTransitionRefresh.value;
		if (current?.identity === identity && !current.ready) return current.epoch;
		const epoch = ++creditTransitionRefreshEpoch;
		creditTransitionRefresh.value = {
			identity,
			epoch,
			ready: false
		};
		return epoch;
	}
	function completeCreditTransitionRefresh(identity, epoch) {
		const current = creditTransitionRefresh.value;
		if (current?.identity !== identity || current.epoch !== epoch) return false;
		creditTransitionRefresh.value = {
			...current,
			ready: true
		};
		return true;
	}
	function claimCompletedCreditTransitionRefresh(identity) {
		const current = creditTransitionRefresh.value;
		if (current?.identity !== identity || !current.ready) return false;
		creditTransitionRefresh.value = null;
		return true;
	}
	function recordAcceptanceBillingRefresh(billingType, identity, read, settle) {
		if (isOpen.value) return;
		acceptanceBillingRefresh.value = {
			billingType,
			identity,
			openEpoch: panelOpenEpoch.value + 1,
			recordedAt: Date.now(),
			read,
			settle
		};
	}
	function acceptanceBillingRefreshForOpen(billingType, identity) {
		const current = acceptanceBillingRefresh.value;
		if (current === null) return null;
		if (current.openEpoch < panelOpenEpoch.value) {
			acceptanceBillingRefresh.value = null;
			return null;
		}
		if (current.billingType !== billingType || current.identity !== identity || current.openEpoch !== panelOpenEpoch.value || Date.now() - current.recordedAt > ACCEPTANCE_BILLING_REFRESH_WINDOW_MS) return null;
		return {
			read: current.read,
			settle: current.settle
		};
	}
	function refreshBillingStatus(key, fetchStatus, afterCurrent = false, onLateError, onLateSuccess) {
		const existing = billingRefreshes.get(key);
		if (existing) {
			if (onLateError) existing.lateErrors.add(onLateError);
			if (onLateSuccess) existing.lateSuccesses.add(onLateSuccess);
			return existing.result;
		}
		const previous = afterCurrent ? latestBillingRefresh : void 0;
		const lateErrors = /* @__PURE__ */ new Set();
		const lateSuccesses = /* @__PURE__ */ new Set();
		if (onLateError) lateErrors.add(onLateError);
		if (onLateSuccess) lateSuccesses.add(onLateSuccess);
		const notifyLateErrors = (error) => {
			for (const report of lateErrors) try {
				report(error);
			} catch {
				continue;
			}
		};
		const fetchPromise = (previous ?? Promise.resolve()).then(fetchStatus);
		let timedOut = false;
		let timeoutId;
		const result = new Promise((resolve, reject) => {
			timeoutId = setTimeout(() => {
				timedOut = true;
				resolve(false);
			}, 15e3);
			fetchPromise.then((adopted) => {
				if (!timedOut) resolve(adopted);
				else if (adopted) for (const callback of lateSuccesses) try {
					callback();
				} catch (error) {
					notifyLateErrors(error);
				}
			}, (error) => {
				if (!timedOut) reject(error);
				else notifyLateErrors(error);
			});
		});
		const entry = {
			result,
			lateErrors,
			lateSuccesses
		};
		const settled = fetchPromise.then(() => void 0, () => void 0).finally(() => {
			if (timeoutId !== void 0) clearTimeout(timeoutId);
			if (billingRefreshes.get(key) === entry) billingRefreshes.delete(key);
			if (latestBillingRefresh === settled) latestBillingRefresh = void 0;
		});
		billingRefreshes.set(key, entry);
		latestBillingRefresh = settled;
		return result;
	}
	function beginFundsRecheck(identity, onFinished, timeoutMs = FUNDS_RECHECK_TIMEOUT_MS) {
		const id = ++nextFundsRecheckId;
		fundsRechecks.value.set(id, identity);
		if (onFinished) fundsRecheckFinished.set(id, onFinished);
		fundsRecheckTimeouts.set(id, setTimeout(() => finishFundsRecheck(id), timeoutMs));
		return id;
	}
	function finishFundsRecheck(id) {
		clearTimeout(fundsRecheckTimeouts.get(id));
		fundsRecheckTimeouts.delete(id);
		fundsRechecks.value.delete(id);
		fundsRecheckFinished.get(id)?.();
		fundsRecheckFinished.delete(id);
	}
	function cancelFundsRechecks() {
		for (const id of fundsRechecks.value.keys()) finishFundsRecheck(id);
	}
	function hasPendingFundsRecheck(identity) {
		return [...fundsRechecks.value.values()].includes(identity);
	}
	onScopeDispose(cancelFundsRechecks);
	return {
		enabled,
		consentAccepted,
		isOpen,
		isVisible,
		hasEverOpened,
		gateSettled,
		heldSendGate,
		view,
		interruptHistorySelection,
		flagsSettled,
		comfyAgent,
		reportedExhaustionIdentity,
		billingRefreshedAcceptances,
		reportedFreeUseImpression,
		reportedCreditUsageExposure,
		creditTransitionNotice: computed(() => creditTransitionNotice.value),
		creditTransitionRefresh: computed(() => creditTransitionRefresh.value),
		panelOpenEpoch: computed(() => panelOpenEpoch.value),
		observeAgentScopedFunds,
		claimCreditTransitionNoticeImpression,
		dismissCreditTransitionNotice,
		beginCreditTransitionRefresh,
		completeCreditTransitionRefresh,
		claimCompletedCreditTransitionRefresh,
		refreshBillingStatus,
		recordAcceptanceBillingRefresh,
		acceptanceBillingRefreshForOpen,
		beginFundsRecheck,
		finishFundsRecheck,
		cancelFundsRechecks,
		hasPendingFundsRecheck,
		width,
		requestedWidth,
		isOverlay,
		isMaximized,
		dismissedSelectionSignature,
		open,
		targetTracking,
		followsVisibleWorkflow,
		pendingErrorContext,
		pendingNodeAsk,
		pendingCloudHandoff,
		initializeTargetTracking,
		retainWorkflowTarget,
		startFollowingVisibleWorkflow,
		selectedWorkflow,
		targetUnavailable,
		isRetainedTarget,
		markWorkflowTargetUnavailable,
		canRestoreWorkflow,
		beginWorkflowRestoration,
		setWorkflowTarget,
		toggle,
		close,
		suppressRestoredOpen,
		holdRestoredOpen,
		releaseRestoredOpen,
		setWidth,
		setReservedWorkspaceWidth,
		toggleMaximize
	};
});
export { agentSettingsAuthHeader as a, ensureSignedIn as c, withAgentAuth as d, isComfyAgentReady as i, hasAgentCredential as l, isCreditTransitionNoticeShown as n, agentSettingsCredentialRail as o, isInitialNoGrant as r, agentSocketAuthParams as s, useAgentPanelStore as t, peekLastAgentCredential as u };
