import "./rolldown-runtime-BRpiWFbD.js";
import { Bt as shallowRef, Lt as ref, P as computed, Wt as toValue, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { t as isEqual } from "./isEqual-7EiYd8jm.js";
import { t as TaskItemImpl } from "./taskItem-Yy7EL3K0.js";
import { n as api } from "./api-DTnuz4nY.js";
import { n as useExecutionStore } from "./executionStore-D0-Pdm1A.js";
import { t as useJobModelDownloadStore } from "./jobModelDownloadStore-D8upxPV2.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
// src/platform/queue/stores/queueStore.ts
var useQueueStore = defineStore("queue", () => {
	const runningTasks = shallowRef([]);
	const pendingTasks = shallowRef([]);
	const heldTasks = shallowRef([]);
	const historyTasks = shallowRef([]);
	const hasFetchedHistorySnapshot = ref(false);
	const maxHistoryItems = ref(64);
	const isLoading = ref(false);
	const { flags } = useFeatureFlags();
	const updateState = {
		inFlight: false,
		dirty: false
	};
	const hasDirtyUpdate = () => updateState.dirty;
	const tasks = computed(() => [
		...pendingTasks.value,
		...runningTasks.value,
		...historyTasks.value
	]);
	const flatTasks = computed(() => tasks.value.flatMap((task) => task.flatten()));
	const lastJobHistoryPriority = computed(() => historyTasks.value.length ? historyTasks.value[0].job.priority : -1);
	const hasPendingTasks = computed(() => pendingTasks.value.length > 0);
	const activeJobsCount = computed(() => pendingTasks.value.length + runningTasks.value.length);
	let currentUpdate = Promise.resolve();
	const update = async () => {
		if (updateState.inFlight) {
			updateState.dirty = true;
			return;
		}
		currentUpdate = fetchQueueAndHistory();
		await currentUpdate;
	};
	async function updateFresh() {
		if (!updateState.inFlight) return update();
		updateState.dirty = true;
		await currentUpdate;
		await currentUpdate;
	}
	let heldSnapshot = [];
	const heldRefresh = {
		inFlight: false,
		dirty: false
	};
	const hasSkippedHeldRefresh = () => heldRefresh.dirty;
	function applyHeldSnapshot() {
		const listedElsewhere = new Set([
			...runningTasks.value,
			...pendingTasks.value,
			...historyTasks.value
		].map((task) => task.jobId));
		heldTasks.value = heldSnapshot.filter((task) => !listedElsewhere.has(task.jobId));
	}
	async function refreshHeldTasks() {
		if (heldRefresh.inFlight) {
			heldRefresh.dirty = true;
			return;
		}
		heldRefresh.inFlight = true;
		heldRefresh.dirty = false;
		try {
			heldSnapshot = (await api.getHeldJobs()).map((job) => new TaskItemImpl(job));
			applyHeldSnapshot();
		} catch (error) {
			console.error("Failed to fetch held jobs:", error);
		} finally {
			heldRefresh.inFlight = false;
			if (hasSkippedHeldRefresh()) refreshHeldTasks();
		}
	}
	async function fetchQueueAndHistory() {
		updateState.inFlight = true;
		updateState.dirty = false;
		isLoading.value = true;
		try {
			const includeHeld = flags.workspaceBudgetsHardCapsEnabled;
			if (includeHeld) refreshHeldTasks();
			const [queueResult, historyResult] = await Promise.allSettled([api.getQueue({ throwOnError: true }), api.getHistory(maxHistoryItems.value, { throwOnError: true })]);
			if (queueResult.status === "fulfilled") {
				const queue = queueResult.value;
				runningTasks.value = queue.Running.map((job) => new TaskItemImpl(job));
				pendingTasks.value = queue.Pending.map((job) => new TaskItemImpl(job));
				const appearedTasks = [...pendingTasks.value, ...runningTasks.value];
				const executionStore = useExecutionStore();
				appearedTasks.forEach((task) => {
					const jobIdString = task.jobId;
					const workflowId = task.workflowId;
					if (workflowId && jobIdString) executionStore.registerJobWorkflowIdMapping(jobIdString, workflowId);
				});
				const activeJobIds = /* @__PURE__ */ new Set([...queue.Running.map((j) => j.id), ...queue.Pending.map((j) => j.id)]);
				executionStore.recordJobIdsAtLoad(activeJobIds);
				executionStore.reconcileInitializingJobs(activeJobIds);
				useJobModelDownloadStore().reconcileActiveJobs(activeJobIds);
			} else console.error("Failed to fetch queue:", queueResult.reason);
			if (historyResult.status === "fulfilled") {
				const history = historyResult.value;
				const currentHistory = toValue(historyTasks);
				const sortedHistory = [...history].sort((a, b) => b.create_time - a.create_time).slice(0, toValue(maxHistoryItems));
				const existingByJobId = new Map(currentHistory.map((impl) => [impl.jobId, impl]));
				const nextHistoryTasks = sortedHistory.map((job) => {
					const existing = existingByJobId.get(job.id);
					if (!existing) return new TaskItemImpl(job);
					if (existing.outputsCount !== (job.outputs_count ?? void 0) || existing.previewableOutputsCount !== (job.previewable_outputs_count ?? void 0) || !isEqual(existing.job.deployment, job.deployment)) return new TaskItemImpl(job);
					return existing;
				});
				if (!(nextHistoryTasks.length === currentHistory.length && nextHistoryTasks.every((task, index) => task === currentHistory[index]))) historyTasks.value = nextHistoryTasks;
				hasFetchedHistorySnapshot.value = true;
			} else console.error("Failed to fetch history:", historyResult.reason);
			if (includeHeld) applyHeldSnapshot();
			else {
				heldSnapshot = [];
				heldTasks.value = [];
			}
		} finally {
			isLoading.value = false;
			updateState.inFlight = false;
			if (hasDirtyUpdate()) update();
		}
	}
	const clear = async (targets = ["queue", "history"]) => {
		const pendingJobIds = pendingTasks.value.map((task) => task.jobId);
		const results = await Promise.all(targets.map(async (type) => ({
			type,
			cleared: await api.clearItems(type)
		})));
		if (results.some(({ type, cleared }) => type === "queue" && cleared)) useExecutionStore().clearInitializationByJobIds(pendingJobIds);
		const failed = results.filter(({ cleared }) => !cleared);
		if (failed.length) reportError("Failed to clear job lists", {
			errorType: "error_clearing_job_lists",
			surface: "platform",
			context: { targets: failed.map(({ type }) => type) }
		});
		if (results.some(({ cleared }) => cleared)) await update();
		return failed.length === 0;
	};
	const deleteTask = async (task) => {
		await api.deleteItem(task.apiTaskType, task.jobId);
		await update();
	};
	return {
		runningTasks,
		pendingTasks,
		heldTasks,
		historyTasks,
		hasFetchedHistorySnapshot,
		maxHistoryItems,
		isLoading,
		tasks,
		flatTasks,
		lastJobHistoryPriority,
		hasPendingTasks,
		activeJobsCount,
		update,
		updateFresh,
		clear,
		delete: deleteTask
	};
});
var useQueuePendingTaskCountStore = defineStore("queuePendingTaskCount", {
	state: () => ({ count: 0 }),
	actions: { update(e) {
		const queueRemaining = e.detail?.exec_info?.queue_remaining;
		if (queueRemaining != null) this.count = queueRemaining;
	} }
});
var useQueueUIStore = defineStore("queueUIStore", () => {
	const settingStore = useSettingStore();
	const isOverlayExpanded = computed({
		get: () => settingStore.get("Comfy.Queue.History.Expanded"),
		set: (value) => settingStore.set("Comfy.Queue.History.Expanded", value)
	});
	function toggleOverlay() {
		isOverlayExpanded.value = !isOverlayExpanded.value;
	}
	return {
		isOverlayExpanded,
		toggleOverlay
	};
});
export { useQueueStore as n, useQueueUIStore as r, useQueuePendingTaskCountStore as t };
