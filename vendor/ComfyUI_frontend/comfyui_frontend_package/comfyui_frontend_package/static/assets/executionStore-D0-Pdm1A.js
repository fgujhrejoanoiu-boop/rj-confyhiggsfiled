import "./rolldown-runtime-BRpiWFbD.js";
import { Vr as createEventHook } from "./vendor-reka-ui-CdjMsLQH.js";
import { Bt as shallowRef, It as readonly, Lt as ref, P as computed, St as watch, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { l as isAppModeValue, s as useAppMode } from "./canvasStore-DwYa2U-2.js";
import { I as normalizeRelayedNodeErrors, U as resolveAccountPrecondition } from "./dialogService-BYfPDCyq.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { n as api } from "./api-DTnuz4nY.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { i as retainSharedObjectUrl, o as mergeNodeOutput, r as releaseSharedObjectUrl, t as useNodeOutputStore } from "./nodeOutputStore-CAuJ228u.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { t as useExecutionErrorStore } from "./executionErrorStore-Cin7GTL1.js";
import { Wt as tryNormalizeNodeExecutionId, i as executionIdToNodeLocatorId } from "./graphTraversalUtil-DQ0GPUCP.js";
import { r as zComfyApiWorkflow } from "./workflowSchema-B6huQDkk.js";
import { in as zQueueInfo } from "./requestTimeout-GIQqyddr.js";
// src/platform/extensions/services/extensionServiceAccess.ts
/** `useExtensionService` for `queueStore`, which `extensionService` reaches through the widget stores. */
var useExtensionServiceAccess;
/** Called by `extensionService` when it loads. */
function provideExtensionService(useService) {
	useExtensionServiceAccess = useService;
}
// src/stores/jobPreviewStore.ts
var useJobPreviewStore = defineStore("jobPreview", () => {
	const settingStore = useSettingStore();
	const nodePreviewsByPromptId = ref({});
	const previewMethod = computed(() => settingStore.get("Comfy.Execution.PreviewMethod"));
	const isPreviewEnabled = computed(() => previewMethod.value !== "none");
	const previewsByPromptId = computed(() => {
		const result = {};
		for (const [k, v] of Object.entries(nodePreviewsByPromptId.value)) result[k] = v.url;
		return result;
	});
	function setPreviewUrl(promptId, url, nodeId) {
		if (!promptId || !isPreviewEnabled.value) return;
		const current = nodePreviewsByPromptId.value[promptId];
		if (promptId in nodePreviewsByPromptId.value) {
			if (current.url === url) return;
			releaseSharedObjectUrl(current.url);
		}
		retainSharedObjectUrl(url);
		nodePreviewsByPromptId.value = {
			...nodePreviewsByPromptId.value,
			[promptId]: {
				url,
				nodeId
			}
		};
	}
	function clearPreview(promptId) {
		if (!promptId) return;
		if (!(promptId in nodePreviewsByPromptId.value)) return;
		const current = nodePreviewsByPromptId.value[promptId];
		releaseSharedObjectUrl(current.url);
		const next = { ...nodePreviewsByPromptId.value };
		delete next[promptId];
		nodePreviewsByPromptId.value = next;
	}
	function clearAllPreviews() {
		for (const { url } of Object.values(nodePreviewsByPromptId.value)) releaseSharedObjectUrl(url);
		nodePreviewsByPromptId.value = {};
	}
	watch(isPreviewEnabled, (enabled) => {
		if (!enabled) clearAllPreviews();
	});
	return {
		nodePreviewsByPromptId: readonly(nodePreviewsByPromptId),
		previewsByPromptId,
		isPreviewEnabled,
		setPreviewUrl,
		clearPreview,
		clearAllPreviews
	};
});
// src/utils/rafBatch.ts
function createRafBatch(run) {
	let rafId = null;
	const schedule = () => {
		if (rafId != null) return;
		rafId = requestAnimationFrame(() => {
			rafId = null;
			run();
		});
	};
	const cancel = () => {
		if (rafId != null) {
			cancelAnimationFrame(rafId);
			rafId = null;
		}
	};
	const flush = () => {
		if (rafId == null) return;
		cancelAnimationFrame(rafId);
		rafId = null;
		run();
	};
	const isScheduled = () => rafId != null;
	return {
		schedule,
		cancel,
		flush,
		isScheduled
	};
}
/**
* Last-write-wins RAF coalescer. Buffers the latest value and applies it
* on the next animation frame, coalescing multiple pushes into a single
* reactive update.
*
* Pass a `label` to emit `performance.mark` events in dev mode so the
* batching benefit is visible in the browser profiler under that name.
*/
function createRafCoalescer(apply, label) {
	let hasPending = false;
	let pendingValue;
	let droppedCount = 0;
	const batch = createRafBatch(() => {
		if (!hasPending) return;
		const value = pendingValue;
		droppedCount = 0;
		hasPending = false;
		pendingValue = void 0;
		apply(value);
	});
	const push = (value) => {
		if (hasPending) droppedCount++;
		pendingValue = value;
		hasPending = true;
		batch.schedule();
	};
	const cancel = () => {
		droppedCount = 0;
		hasPending = false;
		pendingValue = void 0;
		batch.cancel();
	};
	return {
		push,
		cancel,
		isScheduled: batch.isScheduled
	};
}
// src/stores/executionStore.ts
var zRunningQueue = zQueueInfo.pick({ queue_running: true });
function findRunningPrompt(body, jobId) {
	const queue = zRunningQueue.safeParse(body);
	if (!queue.success) return;
	const item = queue.data.queue_running?.find((entry) => entry[1] === jobId);
	const prompt = zComfyApiWorkflow.safeParse(item?.[2]);
	return prompt.success ? prompt.data : void 0;
}
var defaultWorkflowExecutionIntent = { trigger_source: "unknown" };
function findRunningNode(nodes) {
	return Object.entries(nodes).find(([, node]) => node.state === "running");
}
function startedJobIdsByStart(jobs) {
	return Object.entries(jobs).filter(([, job]) => job.executionStartedAt !== void 0).sort(([, a], [, b]) => (a.executionStartedAt ?? 0) - (b.executionStartedAt ?? 0)).map(([jobId]) => jobId);
}
function buildExecutionNodeLookup(promptOutput) {
	return Object.fromEntries(Object.entries(promptOutput).map(([executionId, node]) => [executionId, {
		title: node._meta?.title ?? node.class_type,
		type: node.class_type
	}]));
}
/**
* Maximum number of job entries retained in {@link nodeProgressStatesByJob}.
* When exceeded, the oldest entries (by insertion order) are evicted to
* prevent unbounded memory growth in long-running sessions.
*/
var MAX_PROGRESS_JOBS = 1e3;
var WORKFLOW_STATUS_I18N_KEYS = {
	running: "g.running",
	completed: "g.completed",
	failed: "g.failed"
};
var useExecutionStore = defineStore("execution", () => {
	const workflowStore = useWorkflowStore();
	const executionErrorStore = useExecutionErrorStore();
	const { mode, isAppMode } = useAppMode();
	const clientId = ref(null);
	const activeJobId = ref(null);
	const queuedJobs = ref({});
	const jobReset = createEventHook();
	const nodeProgressStates = ref({});
	const nodeProgressStatesByJob = ref({});
	/**
	* Map of job ID to workflow ID for quick lookup across the app.
	*/
	const jobIdToWorkflowId = ref(/* @__PURE__ */ new Map());
	/**
	* Map of job ID to workflow file path in the current session.
	* Only populated for jobs that are queued in this browser tab.
	*/
	const jobIdToSessionWorkflowPath = shallowRef(/* @__PURE__ */ new Map());
	const jobIdToWorkflowInstanceId = /* @__PURE__ */ new Map();
	const jobIdToStampedWorkflowId = /* @__PURE__ */ new Map();
	const MAX_STAMPED_WORKFLOW_ID_ENTRIES = 4e3;
	let jobIdsAtLoad;
	const initializingJobIds = ref(/* @__PURE__ */ new Set());
	const workflowStatus = shallowRef(/* @__PURE__ */ new Map());
	const jobIdToWorkflow = /* @__PURE__ */ new Map();
	const pendingWorkflowStatusByJobId = /* @__PURE__ */ new Map();
	const pendingExecutionErrorsByJobId = /* @__PURE__ */ new Map();
	const pendingSkippedOutputsByJobId = /* @__PURE__ */ new Map();
	function bufferPendingWorkflowStatus(jobId, update) {
		const existing = pendingWorkflowStatusByJobId.get(jobId);
		const executionStartedAt = update.executionStartedAt ?? queuedJobs.value[jobId]?.executionStartedAt ?? existing?.executionStartedAt;
		pendingWorkflowStatusByJobId.delete(jobId);
		pendingWorkflowStatusByJobId.set(jobId, {
			...update,
			...executionStartedAt !== void 0 && { executionStartedAt }
		});
		while (pendingWorkflowStatusByJobId.size > MAX_PROGRESS_JOBS) {
			const oldest = pendingWorkflowStatusByJobId.keys().next().value;
			if (oldest === void 0) break;
			pendingWorkflowStatusByJobId.delete(oldest);
		}
	}
	function bufferByJobId(buffer, jobId, value) {
		buffer.delete(jobId);
		buffer.set(jobId, value);
		while (buffer.size > MAX_PROGRESS_JOBS) {
			const oldest = buffer.keys().next().value;
			if (oldest === void 0) break;
			buffer.delete(oldest);
		}
	}
	function bufferPendingExecutionError(error) {
		bufferByJobId(pendingExecutionErrorsByJobId, error.detail.prompt_id, error);
	}
	function mutateStatus(mutator) {
		const next = new Map(workflowStatus.value);
		mutator(next);
		workflowStatus.value = next;
	}
	function applyWorkflowStatus(workflow, status) {
		if (!workflowStore.isOpen(workflow)) return;
		mutateStatus((m) => m.set(workflow, status));
	}
	function trackExecutionOutcome(jobId, { status, endTime, failureReason }) {
		if (status === "running" || endTime === void 0) return;
		if (!(jobId in queuedJobs.value)) return;
		const queuedJob = queuedJobs.value[jobId];
		const startTime = queuedJob.startTime;
		const workflowExecutionIntent = queuedJob.workflowExecutionIntent;
		if (queuedJob.outcomeTracked || startTime === void 0 || workflowExecutionIntent === void 0) return;
		queuedJob.outcomeTracked = true;
		const metadata = {
			startTime,
			...workflowExecutionIntent,
			...queuedJob.submissionAcceptedAt !== void 0 && { submissionAcceptedAt: queuedJob.submissionAcceptedAt },
			...queuedJob.executionStartedAt !== void 0 && { executionStartedAt: queuedJob.executionStartedAt },
			endTime,
			...queuedJob.workflowContext && { workflowContext: queuedJob.workflowContext }
		};
		const telemetry = useTelemetry();
		if (status === "completed") {
			telemetry?.trackExecutionOutcome({
				...metadata,
				success: true,
				failureReason: ""
			});
			return;
		}
		telemetry?.trackExecutionOutcome({
			...metadata,
			success: false,
			failureReason: failureReason ?? "execution_failed"
		});
	}
	function setWorkflowStatus(jobId, update) {
		const workflow = jobIdToWorkflow.get(jobId);
		if (!workflow) {
			bufferPendingWorkflowStatus(jobId, update);
			return;
		}
		if (update.showStatus !== false) applyWorkflowStatus(workflow, update.status);
		trackExecutionOutcome(jobId, update);
	}
	function clearWorkflowStatus(workflow) {
		if (!workflowStatus.value.has(workflow)) return;
		mutateStatus((m) => m.delete(workflow));
	}
	function getWorkflowStatus(workflow) {
		if (!workflow) return void 0;
		return workflowStatus.value.get(workflow);
	}
	watch(() => workflowStore.openWorkflows, (openWorkflows) => {
		if (workflowStatus.value.size === 0) return;
		const openSet = new Set(openWorkflows);
		const filtered = new Map([...workflowStatus.value].filter(([w]) => openSet.has(w)));
		if (filtered.size !== workflowStatus.value.size) workflowStatus.value = filtered;
	});
	/**
	* Cache for executionIdToNodeLocatorId lookups.
	* Avoids redundant graph traversals during a single execution run.
	* Cleared at execution start and end to ensure fresh graph state.
	*/
	const executionIdToLocatorCache = /* @__PURE__ */ new Map();
	function cachedExecutionIdToLocator(executionId) {
		if (executionIdToLocatorCache.has(executionId)) return executionIdToLocatorCache.get(executionId);
		const locatorId = executionIdToNodeLocatorId(useApp().rootGraph, executionId);
		executionIdToLocatorCache.set(executionId, locatorId);
		return locatorId;
	}
	const mergeExecutionProgressStates = (currentState, newState) => {
		if (currentState === void 0) return newState;
		const mergedState = { ...currentState };
		if (mergedState.state === "error") return mergedState;
		else if (newState.state === "running") {
			const newPerc = newState.max > 0 ? newState.value / newState.max : 0;
			const oldPerc = mergedState.max > 0 ? mergedState.value / mergedState.max : 0;
			if (mergedState.state !== "running" || oldPerc === 0 || newPerc < oldPerc) {
				mergedState.value = newState.value;
				mergedState.max = newState.max;
			}
			mergedState.state = "running";
		}
		return mergedState;
	};
	const nodeLocationProgressStates = computed(() => {
		const result = {};
		const states = nodeProgressStates.value;
		for (const state of Object.values(states)) {
			const parts = String(state.display_node_id).split(":");
			for (let i = 0; i < parts.length; i++) {
				const locatorId = cachedExecutionIdToLocator(parts.slice(0, i + 1).join(":"));
				if (!locatorId) continue;
				result[locatorId] = mergeExecutionProgressStates(result[locatorId], state);
			}
		}
		return result;
	});
	const executingNodeIds = computed(() => {
		return Object.entries(nodeProgressStates.value).filter(([_, state]) => state.state === "running").map(([nodeId, _]) => nodeId);
	});
	const executingNodeId = computed(() => {
		return executingNodeIds.value[0] ?? null;
	});
	const uniqueExecutingNodeIdStrings = computed(() => new Set(executingNodeIds.value.map(String)));
	const executingNode = computed(() => {
		if (!executingNodeId.value) return null;
		return activeJob.value?.nodeLookup?.[executingNodeId.value] ?? null;
	});
	const progressByJob = ref({});
	const _executingNodeProgress = computed(() => activeJobId.value ? progressByJob.value[activeJobId.value] ?? null : null);
	const executingNodeProgress = computed(() => activeJobId.value ? executingNodeProgressForJob(activeJobId.value) : null);
	const activeJob = computed(() => queuedJobs.value[activeJobId.value ?? ""]);
	const isIdle = computed(() => !activeJobId.value);
	function executionProgressForJob(jobId) {
		const job = Object.hasOwn(queuedJobs.value, jobId) ? queuedJobs.value[jobId] : void 0;
		const done = job?.nodeLookup ? Object.values(job.nodes) : [];
		if (done.length > 0) return done.filter(Boolean).length / done.length;
		const states = Object.values(nodeProgressStatesByJob.value[jobId] ?? {});
		if (states.length === 0) return 0;
		return states.filter((n) => n.state === "finished").length / states.length;
	}
	function executingNodeForJob(jobId) {
		const nodeId = findRunningNode(nodeProgressStatesByJob.value[jobId] ?? {})?.[0];
		if (!nodeId || !Object.hasOwn(queuedJobs.value, jobId)) return null;
		return queuedJobs.value[jobId].nodeLookup?.[nodeId] ?? null;
	}
	function executingNodeProgressForJob(jobId) {
		if (!Object.hasOwn(progressByJob.value, jobId)) return null;
		const progress = progressByJob.value[jobId];
		return progress.value / progress.max;
	}
	const executionProgress = computed(() => activeJobId.value ? executionProgressForJob(activeJobId.value) : 0);
	function bindExecutionEvents() {
		api.addEventListener("notification", handleNotification);
		api.addEventListener("execution_start", handleExecutionStart);
		api.addEventListener("execution_cached", handleExecutionCached);
		api.addEventListener("execution_interrupted", handleExecutionInterrupted);
		api.addEventListener("execution_success", handleExecutionSuccess);
		api.addEventListener("executed", handleExecuted);
		api.addEventListener("progress", handleProgress);
		api.addEventListener("progress_state", handleProgressState);
		api.addEventListener("status", handleStatus);
		api.addEventListener("execution_error", handleExecutionError);
		api.addEventListener("prompt_outputs_skipped", handlePromptOutputsSkipped);
	}
	function unbindExecutionEvents() {
		api.removeEventListener("notification", handleNotification);
		api.removeEventListener("execution_start", handleExecutionStart);
		api.removeEventListener("execution_cached", handleExecutionCached);
		api.removeEventListener("execution_interrupted", handleExecutionInterrupted);
		api.removeEventListener("execution_success", handleExecutionSuccess);
		api.removeEventListener("executed", handleExecuted);
		api.removeEventListener("progress", handleProgress);
		api.removeEventListener("progress_state", handleProgressState);
		api.removeEventListener("status", handleStatus);
		api.removeEventListener("execution_error", handleExecutionError);
		api.removeEventListener("prompt_outputs_skipped", handlePromptOutputsSkipped);
		if (workflowStatus.value.size > 0) workflowStatus.value = /* @__PURE__ */ new Map();
		pendingWorkflowStatusByJobId.clear();
		pendingExecutionErrorsByJobId.clear();
		pendingSkippedOutputsByJobId.clear();
		jobIdToWorkflow.clear();
		jobIdToStampedWorkflowId.clear();
		cancelPendingProgressUpdates();
	}
	function routableWorkflowId(id) {
		return !id || id === "00000000-0000-0000-0000-000000000000" ? void 0 : id;
	}
	function rememberStampedWorkflowId(jobId, workflowId) {
		const stamped = routableWorkflowId(workflowId);
		if (!stamped || jobIdToStampedWorkflowId.has(jobId)) return;
		jobIdToStampedWorkflowId.set(jobId, stamped);
		while (jobIdToStampedWorkflowId.size > MAX_STAMPED_WORKFLOW_ID_ENTRIES) {
			const oldest = jobIdToStampedWorkflowId.keys().next().value;
			if (oldest === void 0) break;
			jobIdToStampedWorkflowId.delete(oldest);
		}
	}
	function ownershipByInstance(jobId, activeWorkflow) {
		const ownerInstanceId = jobIdToWorkflowInstanceId.get(jobId);
		if (!ownerInstanceId || !activeWorkflow.instanceId) return;
		return ownerInstanceId === activeWorkflow.instanceId;
	}
	function ownershipByPath(jobId, activeWorkflow) {
		const ownerPath = jobIdToSessionWorkflowPath.value.get(jobId);
		if (!ownerPath || !activeWorkflow.path) return;
		return ownerPath === activeWorkflow.path;
	}
	function recordJobIdsAtLoad(jobIds) {
		jobIdsAtLoad ??= new Set(jobIds);
	}
	function predatesLoad(jobId) {
		return !jobIdsAtLoad || jobIdsAtLoad.has(jobId);
	}
	function ownershipByWorkflowId(jobId, activeWorkflow, workflowId) {
		if (!predatesLoad(jobId)) return;
		const activeGraphId = routableWorkflowId(activeWorkflow.activeState?.id ?? activeWorkflow.initialState?.id);
		const frameWorkflowId = routableWorkflowId(workflowId) ?? jobIdToStampedWorkflowId.get(jobId);
		if (!frameWorkflowId || !activeGraphId) return;
		return frameWorkflowId === activeGraphId;
	}
	function rememberStampAndCheckActiveWorkflow(jobId, workflowId) {
		if (!jobId) return false;
		rememberStampedWorkflowId(jobId, workflowId);
		const activeWorkflow = workflowStore.activeWorkflow;
		if (!activeWorkflow) return false;
		return isJobOwnedBy(jobId, activeWorkflow, workflowId);
	}
	function isJobOwnedBy(jobId, workflow, workflowId) {
		return ownershipByInstance(jobId, workflow) ?? ownershipByPath(jobId, workflow) ?? ownershipByWorkflowId(jobId, workflow, workflowId) ?? false;
	}
	function focusedJobFor(workflow) {
		const activeId = activeJobId.value;
		if (activeId && isJobOwnedBy(activeId, workflow)) return activeId;
		return startedJobIdsByStart(queuedJobs.value).findLast((jobId) => isJobOwnedBy(jobId, workflow));
	}
	function rememberStampAndCheckOutputOwner(jobId, workflowId) {
		return rememberStampAndCheckActiveWorkflow(jobId, workflowId) && jobId === activeJobId.value;
	}
	function setActiveJob(jobId) {
		const changed = activeJobId.value !== jobId;
		if (changed) executionIdToLocatorCache.clear();
		activeJobId.value = jobId;
		showActiveJobProgress();
		if (changed) showJobOutputs(jobId);
	}
	function showActiveJobProgress() {
		const jobId = activeJobId.value;
		const shown = jobId && rememberStampAndCheckActiveWorkflow(jobId) ? nodeProgressStatesByJob.value[jobId] ?? {} : {};
		nodeProgressStates.value = shown;
	}
	function activateIfIdle(jobId) {
		queuedJobs.value[jobId] ??= { nodes: {} };
		queuedJobs.value[jobId].executionStartedAt ??= performance.now();
		if (!activeJobId.value) setActiveJob(jobId);
	}
	function activateOverForeignJob(jobId) {
		const activeId = activeJobId.value;
		if (!activeId || activeId === jobId) return;
		if (rememberStampAndCheckActiveWorkflow(activeId)) return;
		if (rememberStampAndCheckActiveWorkflow(jobId)) setActiveJob(jobId);
	}
	function handOffActiveJob() {
		const started = startedJobIdsByStart(queuedJobs.value);
		setActiveJob(started.findLast((jobId) => rememberStampAndCheckActiveWorkflow(jobId)) ?? started.at(-1) ?? null);
	}
	function handleExecutionStart(e) {
		const jobId = e.detail.prompt_id;
		queuedJobs.value[jobId] ??= { nodes: {} };
		clearInitializationByJobId(jobId);
		if (!jobIdToSessionWorkflowPath.value.has(jobId)) {
			const workflow = queuedJobs.value[jobId]?.workflow;
			if (workflow) ensureSessionWorkflowPath(jobId, workflow.path, workflow.instanceId);
		}
		queuedJobs.value[jobId].executionStartedAt ??= performance.now();
		setWorkflowStatus(jobId, {
			status: "running",
			executionStartedAt: queuedJobs.value[jobId].executionStartedAt
		});
		rememberStampedWorkflowId(jobId, e.detail.workflow_id);
		executionErrorStore.clearExecutionStartErrors(runErrorKeyForJob(jobId));
		activateIfIdle(jobId);
		activateOverForeignJob(jobId);
		if (!queuedJobs.value[jobId].nodeLookup) adoptRunningPrompt(jobId);
	}
	async function adoptRunningPrompt(jobId) {
		let prompt;
		try {
			const res = await api.fetchApi("/queue");
			if (!res.ok) {
				reportQueueReadFailure(/* @__PURE__ */ new Error(`GET /queue ${res.status}`), jobId);
				return;
			}
			prompt = findRunningPrompt(await res.json(), jobId);
		} catch (cause) {
			reportQueueReadFailure(cause, jobId);
			return;
		}
		if (!prompt || !Object.hasOwn(queuedJobs.value, jobId)) return;
		const job = queuedJobs.value[jobId];
		if (job.nodeLookup) return;
		job.nodes = {
			...Object.fromEntries(Object.keys(prompt).map((id) => [id, false])),
			...job.nodes
		};
		job.nodeLookup = buildExecutionNodeLookup(prompt);
	}
	function reportQueueReadFailure(cause, jobId) {
		reportError(cause, {
			surface: "graph",
			errorType: "warning_queue_read_failed_for_adopted_run",
			level: "warning",
			context: { jobId }
		});
	}
	function handleExecutionCached(e) {
		const jobId = e.detail.prompt_id;
		if (!(jobId in queuedJobs.value)) return;
		for (const n of e.detail.nodes) queuedJobs.value[jobId].nodes[n] = true;
	}
	function handleExecutionInterrupted(e) {
		const jobId = e.detail.prompt_id;
		pendingExecutionErrorsByJobId.delete(jobId);
		setWorkflowStatus(jobId, {
			status: "failed",
			endTime: performance.now(),
			failureReason: "execution_interrupted",
			showStatus: false
		});
		const workflow = jobIdToWorkflow.get(jobId);
		if (workflow) clearWorkflowStatus(workflow);
		clearInitializationByJobId(jobId);
		resetExecutionState(jobId);
	}
	function handleExecuted(e) {
		const jobId = e.detail.prompt_id;
		if (!(jobId in queuedJobs.value)) return;
		const queuedJob = queuedJobs.value[jobId];
		queuedJob.nodes[e.detail.node] = true;
		recordJobOutput(queuedJob, e.detail);
	}
	function recordJobOutput(queuedJob, detail) {
		const outputs = queuedJob.outputs ??= {};
		const executionId = detail.display_node || detail.node;
		const existing = outputs[executionId];
		outputs[executionId] = detail.merge && existing ? mergeNodeOutput(existing, detail.output) : detail.output;
	}
	function showJobOutputs(jobId) {
		const outputs = jobId ? queuedJobs.value[jobId]?.outputs : void 0;
		if (!outputs || !rememberStampAndCheckActiveWorkflow(jobId ?? void 0)) return;
		const nodeOutputStore = useNodeOutputStore();
		for (const [id, output] of Object.entries(outputs)) {
			const executionId = tryNormalizeNodeExecutionId(id);
			if (executionId) nodeOutputStore.setNodeOutputsByExecutionId(executionId, output);
		}
		useExtensionServiceAccess().invokeExtensions("onNodeOutputsUpdated", useApp().nodeOutputs);
	}
	function handleExecutionSuccess(e) {
		const jobId = e.detail.prompt_id;
		pendingExecutionErrorsByJobId.delete(jobId);
		setWorkflowStatus(jobId, {
			status: "completed",
			endTime: performance.now()
		});
		const queuedJob = queuedJobs.value[jobId];
		const telemetry = useTelemetry();
		if (jobId in queuedJobs.value) {
			telemetry?.trackExecutionSuccess({ jobId });
			if (queuedJob.shareId) telemetry?.trackSharedWorkflowRun({
				job_id: jobId,
				share_id: queuedJob.shareId,
				view_mode: queuedJob.viewMode ?? mode.value,
				is_app_mode: queuedJob.isAppMode ?? isAppMode.value
			});
		}
		resetExecutionState(jobId);
	}
	/**
	* Evicts the oldest entries from {@link nodeProgressStatesByJob} when the
	* map exceeds {@link MAX_PROGRESS_JOBS}, preventing unbounded memory
	* growth in long-running sessions.
	*
	* Relies on ES2015+ object key insertion order: the first keys returned
	* by `Object.keys` are the oldest entries.
	*
	* @example
	* ```ts
	* // Given 105 entries, evicts the 5 oldest:
	* evictOldProgressJobs()
	* Object.keys(nodeProgressStatesByJob.value).length // => 100
	* ```
	*/
	function evictOldProgressJobs() {
		const current = nodeProgressStatesByJob.value;
		const keys = Object.keys(current);
		if (keys.length <= 1e3) return;
		const pruned = {};
		const keysToKeep = keys.slice(keys.length - MAX_PROGRESS_JOBS);
		for (const key of keysToKeep) pruned[key] = current[key];
		nodeProgressStatesByJob.value = pruned;
	}
	const pendingProgressStatesByJob = /* @__PURE__ */ new Map();
	const progressStateCoalescer = createRafCoalescer(() => {
		const updates = [...pendingProgressStatesByJob.values()];
		pendingProgressStatesByJob.clear();
		for (const detail of updates) applyProgressState(detail);
	}, "raf:progress_state");
	function handleProgressState(e) {
		const jobId = e.detail.prompt_id;
		if (findRunningNode(e.detail.nodes)) {
			rememberStampedWorkflowId(jobId, e.detail.workflow_id);
			activateIfIdle(jobId);
			activateOverForeignJob(jobId);
		}
		pendingProgressStatesByJob.delete(jobId);
		pendingProgressStatesByJob.set(jobId, e.detail);
		progressStateCoalescer.push(null);
	}
	function revokeStartedNodePreviews(nodes, previousForJob) {
		const { revokePreviewsByExecutionId } = useNodeOutputStore();
		for (const nodeId in nodes) {
			if (nodes[nodeId].state !== "running" || nodeId in previousForJob) continue;
			const executionId = tryNormalizeNodeExecutionId(nodeId);
			if (executionId) revokePreviewsByExecutionId(executionId);
		}
	}
	function applyProgressState(detail) {
		const { nodes, prompt_id: jobId, workflow_id: workflowId } = detail;
		const isShown = rememberStampAndCheckOutputOwner(jobId, workflowId);
		if (isShown) revokeStartedNodePreviews(nodes, nodeProgressStatesByJob.value[jobId] ?? {});
		nodeProgressStatesByJob.value = {
			...nodeProgressStatesByJob.value,
			[jobId]: nodes
		};
		evictOldProgressJobs();
		if (isShown) nodeProgressStates.value = nodes;
		const running = findRunningNode(nodes)?.[1];
		if (!running) return;
		progressByJob.value = {
			...progressByJob.value,
			[jobId]: {
				value: running.value,
				max: running.max,
				prompt_id: running.prompt_id,
				node: running.display_node_id || running.node_id
			}
		};
	}
	const pendingProgressByJob = /* @__PURE__ */ new Map();
	const progressCoalescer = createRafCoalescer(() => {
		const updates = [...pendingProgressByJob.values()];
		pendingProgressByJob.clear();
		for (const detail of updates) progressByJob.value = {
			...progressByJob.value,
			[detail.prompt_id]: detail
		};
	}, "raf:progress");
	function handleProgress(e) {
		const jobId = e.detail.prompt_id;
		activateIfIdle(jobId);
		pendingProgressByJob.delete(jobId);
		pendingProgressByJob.set(jobId, e.detail);
		progressCoalescer.push(null);
	}
	function cancelPendingProgressUpdates(jobId) {
		if (!jobId) {
			pendingProgressByJob.clear();
			pendingProgressStatesByJob.clear();
			progressCoalescer.cancel();
			progressStateCoalescer.cancel();
			return;
		}
		pendingProgressByJob.delete(jobId);
		pendingProgressStatesByJob.delete(jobId);
		if (pendingProgressByJob.size === 0) progressCoalescer.cancel();
		if (pendingProgressStatesByJob.size === 0) progressStateCoalescer.cancel();
	}
	function handleStatus() {
		if (api.clientId) {
			clientId.value = api.clientId;
			api.removeEventListener("status", handleStatus);
		}
	}
	/**
	* Queue and history polling supply a workflow id but no path, so the open
	* workflow carrying that root graph provides it. Two open workflows can share
	* a root graph id — an imported copy of one already on screen — and those runs
	* belong to different error buckets, so an ambiguous match resolves to
	* nothing rather than the wrong workflow.
	*/
	function openWorkflowPathForGraph(graphId) {
		const matches = workflowStore.openWorkflows.filter((w) => (w.activeState?.id ?? w.initialState?.id) === graphId);
		return matches.length === 1 ? matches[0].path : void 0;
	}
	/**
	* Run-error key of the workflow that produced `jobId`, for filing its errors
	* against that workflow rather than whichever one is currently on screen.
	*
	* `jobIdToWorkflow` only covers jobs queued by this browser session and is
	* purged the moment a run ends, so `jobIdToWorkflowId` — also populated from
	* queue and history polling — backs it up for jobs from a previous page load.
	*
	* `null` means the job cannot be attributed to one known workflow, so
	* recording is suppressed rather than assigning it to whichever workflow is
	* currently visible.
	*/
	function runErrorKeyForJob(jobId) {
		const workflow = jobIdToWorkflow.get(jobId);
		const graphId = workflow?.activeState?.id ?? workflow?.initialState?.id ?? jobIdToWorkflowId.value.get(jobId);
		if (graphId === void 0) return null;
		const path = workflow?.path ?? jobIdToSessionWorkflowPath.value.get(jobId) ?? openWorkflowPathForGraph(graphId);
		if (path === void 0) return null;
		return executionErrorStore.runErrorKey(graphId, path);
	}
	function handleExecutionError(e) {
		const endTime = performance.now();
		const runErrorKey = runErrorKeyForJob(e.detail.prompt_id);
		if (runErrorKey === null) {
			bufferPendingExecutionError({
				detail: e.detail,
				endTime
			});
			resetExecutionState(e.detail.prompt_id);
			return;
		}
		processExecutionError(e.detail, runErrorKey, endTime);
	}
	function handlePromptOutputsSkipped(e) {
		const nodeErrors = normalizeRelayedNodeErrors(e.detail.node_errors);
		if (Object.keys(nodeErrors).length === 0) return;
		recordSkippedOutputs(e.detail.prompt_id, nodeErrors);
	}
	function recordSkippedOutputs(jobId, nodeErrors) {
		const runErrorKey = runErrorKeyForJob(jobId);
		if (runErrorKey === null) {
			bufferByJobId(pendingSkippedOutputsByJobId, jobId, nodeErrors);
			return;
		}
		executionErrorStore.surfaceNodeErrors(nodeErrors, runErrorKey, jobId);
	}
	function flushPendingSkippedOutputs(jobId) {
		const pending = pendingSkippedOutputsByJobId.get(jobId);
		if (!pending) return;
		pendingSkippedOutputsByJobId.delete(jobId);
		recordSkippedOutputs(jobId, pending);
	}
	function processExecutionError(detail, runErrorKey, endTime) {
		setWorkflowStatus(detail.prompt_id, {
			status: "failed",
			endTime,
			failureReason: "execution_failed",
			showStatus: false
		});
		useTelemetry()?.trackExecutionError({
			jobId: detail.prompt_id,
			nodeId: String(detail.node_id),
			nodeType: detail.node_type,
			error: detail.exception_message
		});
		if (handleAccountPreconditionError(detail)) return;
		if (handleServiceLevelError(detail, runErrorKey)) {
			executionErrorStore.showExecutionError(detail, runErrorKey);
			return;
		}
		setWorkflowStatus(detail.prompt_id, {
			status: "failed",
			endTime,
			failureReason: "execution_failed"
		});
		executionErrorStore.recordExecutionError(detail, runErrorKey);
		executionErrorStore.showExecutionError(detail, runErrorKey);
		clearInitializationByJobId(detail.prompt_id);
		resetExecutionState(detail.prompt_id);
	}
	function handleAccountPreconditionError(detail) {
		if (!resolveAccountPrecondition({
			exceptionType: detail.exception_type,
			exceptionMessage: detail.exception_message
		})) return false;
		const workflow = jobIdToWorkflow.get(detail.prompt_id);
		if (workflow) clearWorkflowStatus(workflow);
		clearInitializationByJobId(detail.prompt_id);
		resetExecutionState(detail.prompt_id);
		return true;
	}
	function handleServiceLevelError(detail, runErrorKey) {
		const { node_id: nodeId } = detail;
		if (nodeId !== null && nodeId !== void 0 && String(nodeId) !== "") return false;
		clearInitializationByJobId(detail.prompt_id);
		resetExecutionState(detail.prompt_id);
		executionErrorStore.recordPromptError({
			type: detail.exception_type || "error",
			message: detail.exception_type ? `${detail.exception_type}: ${detail.exception_message}` : detail.exception_message || "",
			details: detail.traceback?.join("\n") ?? ""
		}, runErrorKey);
		return true;
	}
	/**
	* Notification handler used for frontend/cloud initialization tracking.
	* Marks a job as initializing when cloud notifies it is waiting for a machine.
	*/
	function handleNotification(e) {
		const payload = e.detail;
		const text = payload.value || "";
		const id = payload.id ? payload.id : "";
		if (!id) return;
		if (text.includes("Waiting for a machine")) {
			const next = new Set(initializingJobIds.value);
			next.add(id);
			initializingJobIds.value = next;
		}
	}
	function clearInitializationByJobId(jobId) {
		if (!jobId) return;
		if (!initializingJobIds.value.has(jobId)) return;
		const next = new Set(initializingJobIds.value);
		next.delete(jobId);
		initializingJobIds.value = next;
	}
	function clearInitializationByJobIds(jobIds) {
		if (!jobIds.length) return;
		const current = initializingJobIds.value;
		const toRemove = jobIds.filter((id) => current.has(id));
		if (!toRemove.length) return;
		const next = new Set(current);
		for (const id of toRemove) next.delete(id);
		initializingJobIds.value = next;
	}
	function reconcileInitializingJobs(activeJobIds) {
		clearInitializationByJobIds([...initializingJobIds.value].filter((id) => !activeJobIds.has(id)));
	}
	/**
	* Clears the active job if the server's queue snapshot doesn't list it.
	* Used after WS reconnect to recover from stale state when a job finished
	* during the disconnect window.
	*/
	function clearActiveJobIfStale(activeJobIds) {
		const id = activeJobId.value;
		if (id && !activeJobIds.has(id)) resetExecutionState(id);
	}
	function forgetFinishedJobs(jobIds) {
		for (const jobId of jobIds) {
			if (!(jobId in queuedJobs.value)) continue;
			const workflow = jobIdToWorkflow.get(jobId);
			forgetJob(jobId);
			if (jobId === activeJobId.value) handOffActiveJob();
			if (workflow && getWorkflowStatus(workflow) === "running" && !hasStartedJobForWorkflow(workflow)) clearWorkflowStatus(workflow);
		}
	}
	function hasStartedJobForWorkflow(workflow) {
		return Object.entries(queuedJobs.value).some(([jobId, job]) => job.executionStartedAt !== void 0 && jobIdToWorkflow.get(jobId) === workflow);
	}
	function forgetJob(jobId) {
		const progress = { ...nodeProgressStatesByJob.value };
		delete progress[jobId];
		nodeProgressStatesByJob.value = progress;
		if (jobId in progressByJob.value) {
			const { [jobId]: _, ...rest } = progressByJob.value;
			progressByJob.value = rest;
		}
		useJobPreviewStore().clearPreview(jobId);
		jobIdToWorkflow.delete(jobId);
		jobIdToStampedWorkflowId.delete(jobId);
		if (jobId in queuedJobs.value) jobReset.trigger(queuedJobs.value[jobId]);
		delete queuedJobs.value[jobId];
		cancelPendingProgressUpdates(jobId);
	}
	function isJobInitializing(jobId) {
		if (!jobId) return false;
		return initializingJobIds.value.has(String(jobId));
	}
	/**
	* Reset execution-related state after a run completes or is stopped.
	*/
	function resetExecutionState(jobIdParam) {
		const jobId = jobIdParam ?? activeJobId.value ?? null;
		const runErrorKey = jobId ? runErrorKeyForJob(jobId) : void 0;
		if (jobId) forgetJob(jobId);
		else cancelPendingProgressUpdates();
		if (!activeJobId.value || jobId === activeJobId.value) handOffActiveJob();
		executionErrorStore.clearPromptError(runErrorKey);
	}
	function storeJob({ nodes, id, promptOutput, startTime, submissionAcceptedAt, workflow, mode, workflowContext, workflowExecutionIntent = defaultWorkflowExecutionIntent }) {
		queuedJobs.value[id] ??= { nodes: {} };
		const queuedJob = queuedJobs.value[id];
		queuedJob.nodes = {
			...nodes.reduce((p, n) => {
				p[n] = false;
				return p;
			}, {}),
			...queuedJob.nodes
		};
		queuedJob.nodeLookup = buildExecutionNodeLookup(promptOutput);
		queuedJob.startTime = startTime;
		queuedJob.submissionAcceptedAt = submissionAcceptedAt;
		queuedJob.workflowContext = workflowContext;
		queuedJob.workflowExecutionIntent = workflowExecutionIntent;
		queuedJob.shareId = workflow.shareId;
		queuedJob.viewMode = mode;
		queuedJob.isAppMode = isAppModeValue(mode);
		registerJobOwner(id, workflow);
	}
	/** Routes a job's frames and outputs to `workflow`, including jobs queued elsewhere. */
	function registerJobOwner(id, workflow) {
		queuedJobs.value[id] ??= { nodes: {} };
		const queuedJob = queuedJobs.value[id];
		queuedJob.workflow = workflow;
		jobIdToWorkflow.set(id, workflow);
		const wid = workflow.activeState?.id ?? workflow.initialState?.id;
		if (wid) jobIdToWorkflowId.value.set(id, wid);
		if (workflow.path) ensureSessionWorkflowPath(id, workflow.path, workflow.instanceId);
		flushPendingWorkflowStatus(id, workflow);
		flushPendingExecutionError(id);
		flushPendingSkippedOutputs(id);
		if (id === activeJobId.value) showActiveJobProgress();
		else if (id in queuedJobs.value && queuedJob.executionStartedAt !== void 0) activateOverForeignJob(id);
	}
	function flushPendingExecutionError(jobId) {
		const pending = pendingExecutionErrorsByJobId.get(jobId);
		if (!pending) return;
		const runErrorKey = runErrorKeyForJob(jobId);
		if (runErrorKey === null) return;
		pendingExecutionErrorsByJobId.delete(jobId);
		processExecutionError(pending.detail, runErrorKey, pending.endTime);
	}
	function flushPendingWorkflowStatus(jobId, workflow) {
		const pending = pendingWorkflowStatusByJobId.get(jobId);
		if (pending === void 0 || !workflow) return;
		pendingWorkflowStatusByJobId.delete(jobId);
		queuedJobs.value[jobId].executionStartedAt = pending.executionStartedAt;
		if (pending.status === "running" && workflowStatus.value.has(workflow)) return;
		if (pending.showStatus !== false) applyWorkflowStatus(workflow, pending.status);
		trackExecutionOutcome(jobId, pending);
		if (pending.status === "running" || activeJobId.value === jobId) return;
		delete queuedJobs.value[jobId];
		jobIdToWorkflow.delete(jobId);
	}
	const MAX_SESSION_PATH_ENTRIES = 4e3;
	function ensureSessionWorkflowPath(jobId, path, workflowInstanceId) {
		if (workflowInstanceId) jobIdToWorkflowInstanceId.set(jobId, workflowInstanceId);
		if (jobIdToSessionWorkflowPath.value.get(jobId) === path) return;
		const next = new Map(jobIdToSessionWorkflowPath.value);
		next.set(jobId, path);
		while (next.size > MAX_SESSION_PATH_ENTRIES) {
			const oldest = next.keys().next().value;
			if (oldest !== void 0) {
				next.delete(oldest);
				jobIdToWorkflowInstanceId.delete(oldest);
			} else break;
		}
		jobIdToSessionWorkflowPath.value = next;
	}
	function rewriteSessionWorkflowPaths(workflowInstanceId, newPath) {
		let next;
		for (const [jobId, path] of jobIdToSessionWorkflowPath.value) {
			if (path === newPath) continue;
			if (jobIdToWorkflowInstanceId.get(jobId) !== workflowInstanceId) continue;
			next ??= new Map(jobIdToSessionWorkflowPath.value);
			next.set(jobId, newPath);
		}
		if (next) jobIdToSessionWorkflowPath.value = next;
	}
	workflowStore.onWorkflowRenamed((workflow) => rewriteSessionWorkflowPaths(workflow.instanceId, workflow.path));
	/**
	* Register or update a mapping from job ID to workflow ID.
	*/
	function registerJobWorkflowIdMapping(jobId, workflowId) {
		if (!jobId || !workflowId) return;
		jobIdToWorkflowId.value.set(jobId, workflowId);
		rememberStampedWorkflowId(jobId, workflowId);
		flushPendingExecutionError(jobId);
		flushPendingSkippedOutputs(jobId);
	}
	/**
	* Convert a NodeLocatorId to an execution context ID
	* @param locatorId The NodeLocatorId
	* @returns The execution ID or null if conversion fails
	*/
	const nodeLocatorIdToExecutionId = (locatorId) => {
		return workflowStore.nodeLocatorIdToNodeExecutionId(locatorId);
	};
	const runningJobIds = computed(() => {
		const result = [];
		for (const [pid, nodes] of Object.entries(nodeProgressStatesByJob.value)) if (findRunningNode(nodes)) result.push(pid);
		return result;
	});
	const runningWorkflowCount = computed(() => runningJobIds.value.length);
	function adoptActiveWorkflowJob() {
		executionIdToLocatorCache.clear();
		const workflow = workflowStore.activeWorkflow;
		setActiveJob((workflow && focusedJobFor(workflow)) ?? activeJobId.value);
	}
	function openWorkflowForJob(jobId) {
		const workflow = jobIdToWorkflow.get(jobId);
		if (workflow && workflowStore.isOpen(workflow)) return workflow;
		const instanceId = jobIdToWorkflowInstanceId.get(jobId);
		const byInstance = instanceId && workflowStore.openWorkflows.find((w) => w.instanceId === instanceId);
		if (byInstance) return byInstance;
		const path = jobIdToSessionWorkflowPath.value.get(jobId);
		const byPath = path && workflowStore.getWorkflowByPath(path);
		if (byPath && workflowStore.isOpen(byPath)) return byPath;
		if (!predatesLoad(jobId)) return;
		const graphId = jobIdToStampedWorkflowId.get(jobId) ?? jobIdToWorkflowId.value.get(jobId);
		if (!graphId) return;
		return workflowStore.openWorkflows.find((w) => (w.activeState?.id ?? w.initialState?.id) === graphId);
	}
	function focusJob(jobId) {
		if (queuedJobs.value[jobId]?.executionStartedAt === void 0) return false;
		if (!rememberStampAndCheckActiveWorkflow(jobId)) return false;
		setActiveJob(jobId);
		return true;
	}
	watch(() => workflowStore.activeWorkflow, adoptActiveWorkflowJob);
	return {
		isIdle,
		clientId,
		activeJobId,
		queuedJobs,
		executingNodeId,
		executingNodeIds,
		activeJob,
		executionProgress,
		executingNode,
		executingNodeProgress,
		nodeProgressStates,
		nodeLocationProgressStates,
		nodeProgressStatesByJob,
		runningJobIds,
		runningWorkflowCount,
		initializingJobIds,
		rememberStampAndCheckActiveWorkflow,
		rememberStampAndCheckOutputOwner,
		focusedJobFor,
		showJobOutputs,
		focusJob,
		openWorkflowForJob,
		executionProgressForJob,
		executingNodeForJob,
		executingNodeProgressForJob,
		isActiveWorkflowRunning: computed(() => {
			if (!activeJobId.value) return false;
			const path = workflowStore.activeWorkflow?.path;
			if (!path) return false;
			return jobIdToSessionWorkflowPath.value.get(activeJobId.value) === path;
		}),
		isJobInitializing,
		clearInitializationByJobId,
		clearInitializationByJobIds,
		reconcileInitializingJobs,
		recordJobIdsAtLoad,
		clearActiveJobIfStale,
		forgetFinishedJobs,
		bindExecutionEvents,
		unbindExecutionEvents,
		onJobReset: jobReset.on,
		storeJob,
		registerJobOwner,
		registerJobWorkflowIdMapping,
		uniqueExecutingNodeIdStrings,
		_executingNodeProgress,
		nodeLocatorIdToExecutionId,
		jobIdToWorkflowId,
		jobIdToSessionWorkflowPath,
		ensureSessionWorkflowPath,
		getWorkflowStatus,
		clearWorkflowStatus
	};
});
export { provideExtensionService as a, useJobPreviewStore as i, useExecutionStore as n, createRafBatch as r, WORKFLOW_STATUS_I18N_KEYS as t };
