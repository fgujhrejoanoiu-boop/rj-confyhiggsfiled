import "./rolldown-runtime-BRpiWFbD.js";
import { n as api } from "./api-DTnuz4nY.js";
import { Xr as uniqBy, _t as ExecutableNodeDTO } from "./litegraph-CwPlehmj.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { b as workspaceApi, t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { t as isEqual } from "./isEqual-7EiYd8jm.js";
import { Bt as shallowRef, P as computed, St as watch, m as storeToRefs } from "./vendor-vue-core-xxWoVcO6.js";
import { $r as useThrottleFn, Hr as createSharedComposable, Yr as tryOnScopeDispose } from "./vendor-reka-ui-CdjMsLQH.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { r as pendingServerFact } from "./currentUserAccess-C16fB32U.js";
import { Ct as LGraphEventMode } from "./graphTraversalUtil-DQ0GPUCP.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { t as useDeploymentPickStore } from "./deploymentPickStore-B7S3usnZ.js";
import { n as sanitizeNodeName } from "./app-CuNc7xvR.js";
// src/platform/workspace/workflowDeploymentOffer.ts
function nodesCloudLacks(markFor) {
	const cloud = markFor(null);
	if (cloud === null || cloud.kind === "unknown") return null;
	return cloud.kind === "missing" ? cloud.nodeTypes : [];
}
/** Whether the check's answer is about this workflow: every node it finds Comfy Cloud lacking is one the workflow runs, and it finds Cloud lacking every missing node the workflow runs. */
function answersForWorkflow(markFor, workflow) {
	const cloudLacks = nodesCloudLacks(markFor);
	if (cloudLacks === null) return false;
	const runsNode = (nodeType) => workflow.nodeTypes.includes(nodeType);
	return cloudLacks.every(runsNode) && workflow.missingNodeTypes.filter(runsNode).every((nodeType) => cloudLacks.includes(nodeType));
}
function runs(choice) {
	return choice.mark?.kind === "runs";
}
function switchableNow(deployment) {
	return pendingServerFact("BE-27617", deployment.status === "ready");
}
/** Whether Switch may pick this deployment: it runs the workflow and is ready. */
function canSwitchTo(choice) {
	return runs(choice) && switchableNow(choice.deployment);
}
/** What the dialog for a workflow Comfy Cloud lacks nodes for offers, from the compatibility check's answer; a switch lists the deployments it can pick first. */
function workflowDeploymentOffer(deployments, markFor, workflow) {
	if (!answersForWorkflow(markFor, workflow) || markFor(null)?.kind !== "missing") return { kind: "unchecked" };
	const choices = deployments.map((deployment) => ({
		deployment,
		mark: markFor(deployment.deployment_id)
	}));
	if (choices.some(canSwitchTo)) return {
		kind: "switch",
		choices: [
			...choices.filter(canSwitchTo),
			...choices.filter((choice) => runs(choice) && !canSwitchTo(choice)),
			...choices.filter((choice) => !runs(choice))
		]
	};
	if (choices.some(runs)) return { kind: "unchecked" };
	return choices.length > 0 && choices.every(({ mark }) => mark?.kind === "missing") ? { kind: "noneRunIt" } : { kind: "unchecked" };
}
// src/platform/workspace/composables/useDeploymentCompatibility.ts
function isSkippedByExecution(mode) {
	return mode === LGraphEventMode.NEVER || mode === LGraphEventMode.BYPASS;
}
/** The distinct, sorted node types graphToPrompt would send for a graph. */
function workflowNodeTypes(graph) {
	const types = /* @__PURE__ */ new Set();
	const executableNodes = /* @__PURE__ */ new Map();
	for (const node of graph.nodes) {
		if (isSkippedByExecution(node.mode)) continue;
		const dto = new ExecutableNodeDTO(node, [], executableNodes);
		for (const inner of dto.getInnerNodes()) {
			if (inner.isVirtualNode || isSkippedByExecution(inner.mode)) continue;
			const source = inner instanceof ExecutableNodeDTO ? inner.node : null;
			types.add(source?.last_serialization?.type ?? inner.comfyClass ?? inner.type);
		}
	}
	return [...types].sort();
}
var UNKNOWN_RECHECK_DELAYS_MS = [
	5e3,
	1e4,
	2e4
];
function hasUnknownDeployment(compatibility) {
	return compatibility.deployments.some((d) => d.unknown);
}
function missingMark(missing) {
	return missing.length === 0 ? { kind: "runs" } : {
		kind: "missing",
		nodeTypes: missing
	};
}
/**
* Which of the workspace's deployments, and Comfy Cloud, can run the open
* workflow. Off, it loads nothing, asks nothing and marks nothing.
*/
var useDeploymentCompatibility = createSharedComposable(() => {
	const { flags } = useFeatureFlags();
	const pickStore = useDeploymentPickStore();
	const { deployments, isVisible } = storeToRefs(pickStore);
	const workspaceStore = useTeamWorkspaceStore();
	const workflowStore = useWorkflowStore();
	const nodeTypes = shallowRef([]);
	const canAsk = computed(() => flags.deploymentCompatibilityMarksEnabled && !!workspaceStore.workspaceId && isVisible.value && deployments.value.length > 0);
	function readNodeTypes() {
		const next = canAsk.value && useApp().isGraphReady ? workflowNodeTypes(useApp().rootGraph) : [];
		if (isEqual(next, nodeTypes.value)) return;
		nodeTypes.value = next;
	}
	const throttledRead = useThrottleFn(readNodeTypes, 200, true, true);
	const onGraphChanged = () => {
		throttledRead();
	};
	api.addEventListener("graphChanged", onGraphChanged);
	tryOnScopeDispose(() => {
		api.removeEventListener("graphChanged", onGraphChanged);
	});
	watch([() => workflowStore.activeWorkflow, canAsk], readNodeTypes, { immediate: true });
	watch([() => workspaceStore.workspaceId, () => flags.deploymentCompatibilityMarksEnabled], ([workspaceId, enabled]) => {
		if (enabled && workspaceId && pickStore.state.phase === "idle") pickStore.loadOnce();
	}, { immediate: true });
	const request = computed(() => {
		const workspaceId = workspaceStore.workspaceId;
		if (!workspaceId || !canAsk.value || nodeTypes.value.length === 0) return null;
		return {
			workspaceId,
			nodeTypes: nodeTypes.value,
			key: JSON.stringify([
				workspaceId,
				deployments.value.map((d) => [
					d.deployment_id,
					d.release_id,
					d.status
				]),
				nodeTypes.value
			])
		};
	});
	const requestKey = computed(() => request.value?.key ?? null);
	const answer = shallowRef(null);
	let checkFailureReported = false;
	let latestCheck = 0;
	watch(requestKey, (key, _previousKey, onCleanup) => {
		const check = ++latestCheck;
		answer.value = null;
		const current = request.value;
		if (key === null || current === null) return;
		let recheck;
		onCleanup(() => {
			latestCheck++;
			clearTimeout(recheck);
		});
		const ask = async (attempt) => {
			try {
				const compatibility = await workspaceApi.checkDeploymentCompatibility(current.workspaceId, current.nodeTypes);
				if (check !== latestCheck) return;
				answer.value = {
					key,
					compatibility
				};
				if (hasUnknownDeployment(compatibility) && attempt < UNKNOWN_RECHECK_DELAYS_MS.length) recheck = setTimeout(() => void ask(attempt + 1), UNKNOWN_RECHECK_DELAYS_MS[attempt]);
			} catch (error) {
				if (checkFailureReported) return;
				checkFailureReported = true;
				reportError(error, {
					surface: "workspace",
					errorType: "deployment_compatibility_check_failure",
					level: "warning"
				});
			}
		};
		ask(0);
	}, { immediate: true });
	const compatibility = computed(() => answer.value !== null && answer.value.key === requestKey.value ? answer.value.compatibility : null);
	function markFor(deploymentId) {
		const current = compatibility.value;
		if (current === null) return null;
		if (deploymentId === null) return missingMark(current.cloud.missing_node_types);
		const entry = current.deployments.find((d) => d.deployment_id === deploymentId);
		if (!entry) return null;
		if (entry.unknown) return { kind: "unknown" };
		return missingMark(entry.missing_node_types);
	}
	return {
		compatibility,
		markFor,
		deploymentsThatRunIt: computed(() => {
			if (compatibility.value === null) return null;
			return [null, ...deployments.value.map((d) => d.deployment_id)].filter((id) => markFor(id)?.kind === "runs");
		})
	};
});
// src/platform/workspace/missingForDeployment.ts
var CORE_PACK_ID = "comfy-core";
/** The class name of a missing node type. */
function missingNodeTypeName(nodeType) {
	return typeof nodeType === "string" ? nodeType : nodeType.type;
}
/** Missing custom node types the editor found no replacement for, which only their pack can run. */
function nodesNeedingDeployment(nodeTypes) {
	return nodeTypes.filter((nodeType) => typeof nodeType !== "string" && nodeType.isReplaceable === false && nodeType.cnrId !== CORE_PACK_ID);
}
/** Missing node types by registry pack, with unknown-pack types last. */
function missingPacksOf(nodeTypes) {
	const byPack = /* @__PURE__ */ new Map();
	for (const nodeType of nodeTypes) {
		const packId = typeof nodeType === "string" ? null : nodeType.cnrId || null;
		const names = byPack.get(packId) ?? [];
		const name = missingNodeTypeName(nodeType);
		if (!names.includes(name)) byPack.set(packId, [...names, name]);
	}
	return [...byPack].map(([packId, names]) => ({
		packId,
		nodeTypes: names
	})).sort((a, b) => Number(a.packId === null) - Number(b.packId === null));
}
/** Missing models as a deployment needs them: each file once per models folder. */
function missingModelsOf(candidates) {
	return uniqBy(candidates, (candidate) => `${candidate.directory ?? ""}/${candidate.name}`).map((candidate) => ({
		name: candidate.name,
		directory: candidate.directory ?? null,
		url: candidate.url
	}));
}
// src/platform/workspace/openWorkflowForCheck.ts
function graphNodeTypes() {
	if (!useFeatureFlags().flags.deploymentCompatibilityMarksEnabled) return [];
	if (!useApp().isGraphReady) return [];
	try {
		return workflowNodeTypes(useApp().rootGraph);
	} catch (error) {
		reportError(error, {
			errorType: "error_reading_workflow_node_types",
			surface: "workspace",
			level: "warning"
		});
		return [];
	}
}
/** The open workflow as the compatibility check names its nodes: the types it sends, none while the check is off or the graph cannot be read, and these missing ones as the graph spells them. */
function openWorkflowForCheck(missingNodes) {
	return {
		nodeTypes: graphNodeTypes(),
		missingNodeTypes: missingNodes.map((node) => sanitizeNodeName(missingNodeTypeName(node)))
	};
}
export { useDeploymentCompatibility as a, workflowDeploymentOffer as c, nodesNeedingDeployment as i, missingModelsOf as n, answersForWorkflow as o, missingPacksOf as r, canSwitchTo as s, openWorkflowForCheck as t };
