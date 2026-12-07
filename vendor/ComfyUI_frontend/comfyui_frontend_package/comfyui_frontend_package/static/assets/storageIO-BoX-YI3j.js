import "./rolldown-runtime-BRpiWFbD.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { S as object, T as string, a as _enum, l as array, o as _null, v as literal, x as number } from "./vendor-zod-D92eNrQO.js";
import { n as safeSessionStorage, t as safeLocalStorage } from "./safeStorage-BBAnGJwN.js";
import { r as pendingServerFact } from "./currentUserAccess-C16fB32U.js";
// src/platform/workflow/persistence/base/hashUtil.ts
/**
* FNV-1a hash function for creating short, deterministic keys from strings.
*
* Used to create 8-character hex keys from workflow paths for localStorage keys.
* FNV-1a is chosen for its simplicity, speed, and good distribution properties.
*
* @param str - The string to hash (typically a workflow path)
* @returns A 32-bit unsigned integer hash
*/
function fnv1a(str) {
	let hash = 2166136261;
	for (let i = 0; i < str.length; i++) {
		hash ^= str.charCodeAt(i);
		hash = Math.imul(hash, 16777619);
	}
	return hash >>> 0;
}
/**
* Creates an 8-character hex key from a workflow path using FNV-1a hash.
*
* @param path - The workflow path (e.g., "workflows/My Workflow.json")
* @returns An 8-character hex string (e.g., "a1b2c3d4")
*
* @example
* hashPath("workflows/Untitled.json") // "1a2b3c4d"
*/
function hashPath(path) {
	return fnv1a(path).toString(16).padStart(8, "0");
}
// src/platform/workspace/workspaceConstants.ts
var WORKSPACE_STORAGE_KEYS = {
	CURRENT_WORKSPACE: "Comfy.Workspace.Current",
	TOKEN: "Comfy.Workspace.Token",
	EXPIRES_AT: "Comfy.Workspace.ExpiresAt",
	OWNER_UID: "Comfy.Workspace.OwnerUid",
	SWITCH_TARGET_ID: "Comfy.Workspace.SwitchTargetId",
	DEPLOYMENT_LINK_SWITCH: "Comfy.Workspace.DeploymentLinkSwitch",
	LAST_WORKSPACE_ID: "Comfy.Workspace.LastWorkspaceId",
	DEPLOYMENT_HINT_PREFIX: "Comfy.Workspace.DeploymentHint.",
	UNCONFIRMED_CLOUD_HINT_PREFIX: "Comfy.Workspace.UnconfirmedCloudHint."
};
var TOKEN_REFRESH_BUFFER_MS = 3e5;
// src/platform/workflow/persistence/base/storageKeys.ts
/**
* Gets the current workspace ID from sessionStorage.
* Returns 'personal' for personal workspace or when no workspace is set.
*
* NOTE: This is called fresh each time rather than cached at module load,
* because the workspace auth store may not have set sessionStorage yet
* when this module is first imported.
*/
function getWorkspaceId() {
	return "personal";
}
/**
* Storage key generators for V2 workflow persistence.
*
* localStorage keys are scoped by workspaceId.
* sessionStorage keys are scoped by clientId.
*/
var StorageKeys = {
	/**
	* Draft index key for localStorage.
	* Contains LRU order and metadata for all drafts.
	*/
	draftIndex(workspaceId) {
		return `Comfy.Workflow.DraftIndex.v2:${workspaceId}`;
	},
	/**
	* Individual draft payload key for localStorage.
	* @param path - Workflow path (will be hashed to create key)
	*/
	draftPayload(path, workspaceId) {
		return `Comfy.Workflow.Draft.v2:${workspaceId}:${hashPath(path)}`;
	},
	/**
	* Creates a draft key (hash) from a workflow path.
	*/
	draftKey(path) {
		return hashPath(path);
	},
	/**
	* Active workflow pointer key for sessionStorage.
	* @param clientId - Browser tab identifier from api.clientId
	*/
	activePath(clientId) {
		return `Comfy.Workflow.ActivePath:${clientId}`;
	},
	/**
	* Open workflows pointer key for sessionStorage.
	* @param clientId - Browser tab identifier from api.clientId
	*/
	openPaths(clientId) {
		return `Comfy.Workflow.OpenPaths:${clientId}`;
	},
	agentThread(workspaceId) {
		return `Comfy.Agent.ThreadId:${workspaceId}`;
	},
	agentWorkflowTabBindings(workspaceId) {
		return `Comfy.Agent.WorkflowTabBindings:${workspaceId}`;
	},
	agentChatTitles(workspaceId) {
		return `Comfy.Agent.ChatTitles:${workspaceId}`;
	},
	agentDeletedThreads(workspaceId) {
		return `Comfy.Agent.DeletedThreads:${workspaceId}`;
	},
	agentComposerDraft(workspaceId) {
		return `Comfy.Agent.ComposerDraft:${workspaceId}`;
	},
	agentPendingSendDraft(workspaceId) {
		return `Comfy.Agent.PendingSendDraft:${workspaceId}`;
	},
	agentSkillDrafts(scope) {
		return `Comfy.Agent.SkillDrafts:${scope}`;
	},
	/**
	* localStorage copies of tab pointers for cross-session restore.
	* sessionStorage is per-tab (correct for in-session use) but lost
	* on browser restart; these keys preserve the last-written state.
	*/
	lastActivePath(workspaceId) {
		return `Comfy.Workflow.LastActivePath:${workspaceId}`;
	},
	lastOpenPaths(workspaceId) {
		return `Comfy.Workflow.LastOpenPaths:${workspaceId}`;
	},
	/**
	* Prefix patterns for cleanup operations.
	*/
	prefixes: {
		draftIndex: "Comfy.Workflow.DraftIndex.v2:",
		draftPayload: "Comfy.Workflow.Draft.v2:",
		activePath: "Comfy.Workflow.ActivePath:",
		openPaths: "Comfy.Workflow.OpenPaths:",
		lastActivePath: "Comfy.Workflow.LastActivePath:",
		lastOpenPaths: "Comfy.Workflow.LastOpenPaths:",
		agentThread: "Comfy.Agent.ThreadId:",
		agentWorkflowTabBindings: "Comfy.Agent.WorkflowTabBindings:",
		agentChatTitles: "Comfy.Agent.ChatTitles:",
		agentDeletedThreads: "Comfy.Agent.DeletedThreads:",
		agentComposerDraft: "Comfy.Agent.ComposerDraft:",
		agentPendingSendDraft: "Comfy.Agent.PendingSendDraft:",
		agentSkillDrafts: "Comfy.Agent.SkillDrafts:"
	}
};
// src/platform/workspace/platformFrame/platformFrameBuild.ts
var LISTED_BUILD_STAGES = {
	queued: "building",
	provisioning: "deploying",
	starting: "deploying"
};
var KEPT_BUILD_KEY = "Comfy.Deployment.FollowedBuild";
var KEPT_BUILD_MAX_AGE_MS = 72e5;
var KEPT_PARKED_KEY = "Comfy.Deployment.ParkedBuilds";
var KEPT_TOLD_KEY = "Comfy.Deployment.ToldReleases";
var KEPT_STARTED_KEY = "Comfy.Deployment.StartedHere";
function startFollowing(message, running, owner) {
	return {
		...owner,
		kind: message.kind,
		buildId: message.buildId,
		deploymentId: message.deploymentId,
		deploymentName: message.deploymentName,
		...message.buildName ? { buildName: message.buildName } : {},
		...message.models?.length ? { models: message.models } : {},
		releaseId: message.releaseId,
		version: message.version,
		previousReleaseId: running?.release_id ?? null,
		previousVersion: running?.release_version ?? null,
		stage: "building",
		progress: null,
		startedAt: Date.now()
	};
}
function listedBuildStage(deployment) {
	return pendingServerFact("BE-28271", LISTED_BUILD_STAGES[deployment.status] ?? null);
}
function listedCreatedAt(deployment) {
	const createdAt = Date.parse(deployment.created_at);
	return Number.isFinite(createdAt) ? createdAt : Number.NEGATIVE_INFINITY;
}
function followingListed(deployment, owner, now = Date.now()) {
	const { build_id: buildId, release_version: version } = deployment;
	if (!buildId || !version || !isListedNewBuild(deployment, now)) return null;
	return {
		...owner,
		kind: "new",
		buildId,
		deploymentId: deployment.deployment_id,
		deploymentName: deployment.deployment_name || deployment.build_name || deployment.deployment_id.slice(0, 12),
		...deployment.build_name ? { buildName: deployment.build_name } : {},
		releaseId: deployment.release_id,
		version,
		previousReleaseId: null,
		previousVersion: null,
		stage: "building",
		progress: null,
		startedAt: now,
		adopted: true
	};
}
function isListedNewBuild(deployment, now) {
	return pendingServerFact("BE-28271", deployment.status === "queued" && !isStale({ startedAt: listedCreatedAt(deployment) }, now));
}
function isListedInFlight(deployment) {
	return listedBuildStage(deployment) !== null;
}
function listedReleaseKey(deployment) {
	return `${deployment.deployment_id}:${deployment.release_id}`;
}
function buildingName(build) {
	return build.buildName || build.deploymentName;
}
function isAbout(build, message) {
	return "releaseId" in message && message.releaseId === build.releaseId;
}
function isOwnedBy(build, owner) {
	return build.accountId !== null && build.accountId === owner.accountId && build.workspaceId === owner.workspaceId;
}
function isInFlight(build) {
	return build?.stage === "building" || build?.stage === "deploying";
}
var MS_PER_MINUTE = 6e4;
function stepCount(build) {
	const progress = build.progress;
	if (!progress || !(progress.of >= 1)) return null;
	const of = Math.floor(progress.of);
	return {
		finished: Math.min(Math.max(Math.floor(progress.step) - 1, 0), of),
		of,
		at: progress.at ?? null
	};
}
function minutesLeft(build, now) {
	const steps = stepCount(build);
	if (build.stage !== "building" || !steps?.at || steps.finished < 1) return null;
	const perStep = Math.max(0, steps.at - build.startedAt) / steps.finished;
	const intoStep = Math.max(0, now - steps.at);
	const left = perStep * (steps.of - steps.finished) - intoStep;
	if (left <= 0) return null;
	return Math.max(1, Math.round(left / MS_PER_MINUTE));
}
function buildRowProgress(build, now) {
	if (build.stage !== "building") return {
		percent: 100,
		minutesLeft: null,
		deploying: true
	};
	const steps = stepCount(build);
	return {
		percent: steps ? Math.round(steps.finished / steps.of * 100) : 0,
		minutesLeft: minutesLeft(build, now),
		deploying: false
	};
}
function holdsFrame(build) {
	return isInFlight(build) || build?.stage === "finishing";
}
function isReadyNewsFor(build, message) {
	return message.type !== "deployment-ready" || build.kind === "new" || message.deploymentId === build.deploymentId;
}
function isFailure(message) {
	return message.type === "build-failed" || message.type === "deploy-failed";
}
function withDeploymentId(build, deploymentId) {
	return deploymentId ? {
		...build,
		deploymentId
	} : build;
}
function stepProgress(build, message) {
	const kept = build.progress;
	const keptAt = kept?.step === message.step && kept.of === message.of ? kept.at : void 0;
	return {
		step: message.step,
		of: message.of,
		at: keptAt ?? Date.now()
	};
}
function advanceBuild(build, message) {
	if (!isAbout(build, message)) return build;
	if (build.stage === "finishing" && !isFailure(message)) return build;
	switch (message.type) {
		case "build-progress": return {
			...build,
			progress: stepProgress(build, message)
		};
		case "deploy-sent": return {
			...withDeploymentId(build, message.deploymentId),
			stage: "deploying"
		};
		case "deployment-ready": return withDeploymentId(build, message.deploymentId);
		case "build-failed":
		case "deploy-failed": return {
			...build,
			stage: "failed"
		};
		default: return build;
	}
}
var zKeptBuild = object({
	kind: _enum(["new", "update"]),
	buildId: string(),
	accountId: string().nullable(),
	workspaceId: string().nullable(),
	deploymentId: string(),
	deploymentName: string(),
	buildName: string().optional(),
	models: array(string()).optional(),
	releaseId: string(),
	version: number(),
	previousReleaseId: string().nullable(),
	previousVersion: number().nullable(),
	stage: _enum(["building", "deploying"]),
	progress: _null(),
	startedAt: number(),
	adopted: literal(true).optional()
});
function keepBuild(build) {
	try {
		safeSessionStorage.setItem(KEPT_BUILD_KEY, JSON.stringify({
			...build,
			progress: null
		}));
	} catch {
		return;
	}
}
function forgetBuild() {
	safeSessionStorage.removeItem(KEPT_BUILD_KEY);
}
function readKeptBuild() {
	const outcome = safeSessionStorage.read(KEPT_BUILD_KEY);
	if (!outcome.ok) return null;
	let kept;
	try {
		const raw = outcome.value;
		kept = raw === null ? null : JSON.parse(raw);
	} catch {
		return null;
	}
	const parsed = zKeptBuild.safeParse(kept);
	if (!parsed.success || isStale(parsed.data)) {
		forgetBuild();
		return null;
	}
	return parsed.data;
}
function isStale(build, now = Date.now()) {
	return now - build.startedAt > KEPT_BUILD_MAX_AGE_MS;
}
function keepParked(builds) {
	if (builds.length === 0) {
		safeSessionStorage.removeItem(KEPT_PARKED_KEY);
		return;
	}
	try {
		safeSessionStorage.setItem(KEPT_PARKED_KEY, JSON.stringify(builds.map((build) => ({
			...build,
			progress: null
		}))));
	} catch {
		return;
	}
}
function readParked() {
	const outcome = safeSessionStorage.read(KEPT_PARKED_KEY);
	if (!outcome.ok || outcome.value === null) return [];
	let kept;
	try {
		kept = JSON.parse(outcome.value);
	} catch {
		return [];
	}
	const parsed = array(zKeptBuild).safeParse(kept);
	if (!parsed.success) return [];
	return parsed.data.filter((build) => !isStale(build));
}
function keepIds(key, ids) {
	try {
		safeSessionStorage.setItem(key, JSON.stringify([...ids].slice(-50)));
	} catch {
		return;
	}
}
function readIds(key) {
	const outcome = safeSessionStorage.read(key);
	if (!outcome.ok || outcome.value === null) return [];
	let kept;
	try {
		kept = JSON.parse(outcome.value);
	} catch {
		return [];
	}
	const parsed = array(string()).safeParse(kept);
	return parsed.success ? parsed.data : [];
}
function keepTold(releaseIds) {
	keepIds(KEPT_TOLD_KEY, releaseIds);
}
function readTold() {
	return readIds(KEPT_TOLD_KEY);
}
function keepStartedHere(deploymentIds) {
	keepIds(KEPT_STARTED_KEY, deploymentIds);
}
function readStartedHere() {
	return readIds(KEPT_STARTED_KEY);
}
// src/platform/workflow/persistence/base/storageIO.ts
var workflowStorageAuthFenceToken = Symbol("workflow-storage-auth-fence");
var workflowStorageState = {
	status: "ready",
	availability: "available"
};
var authStateFence;
var pendingWorkflowPersistence = /* @__PURE__ */ new Set();
function registerWorkflowPersistence(pending) {
	pendingWorkflowPersistence.add(pending);
	return () => pendingWorkflowPersistence.delete(pending);
}
var workflowPersistenceErrorTypes = {
	flush: "failure_flushing_workflow_persistence",
	cancel: "failure_cancelling_workflow_persistence",
	resumeAfterAbort: "failure_resuming_workflow_persistence"
};
function runPendingWorkflowPersistence(operation) {
	for (const pending of pendingWorkflowPersistence) try {
		pending[operation]();
	} catch (error) {
		reportError(error, {
			surface: "workspace",
			errorType: workflowPersistenceErrorTypes[operation],
			level: "error"
		});
	}
}
function isStorageAvailable() {
	return safeLocalStorage.isPersistent && workflowStorageState.status === "ready" && workflowStorageState.availability === "available";
}
function isWorkflowStorageTransitioning() {
	return workflowStorageState.status === "transitioning";
}
function isStorageReadable() {
	if (workflowStorageState.status === "ready") return workflowStorageState.availability === "available";
	return [...workflowStorageState.transitions.values()].every((policy) => policy === "workspace") && workflowStorageState.resumeAvailability === "available";
}
function isDraftWritten(outcome) {
	if (outcome.result === "failed") throw outcome.error;
	return outcome.result === "ok";
}
function isValidIndex(value) {
	if (typeof value !== "object" || value === null) return false;
	const obj = value;
	return obj.v === 2 && typeof obj.updatedAt === "number" && Array.isArray(obj.order) && typeof obj.entries === "object" && obj.entries !== null;
}
/**
* Reads and parses the draft index from localStorage.
*/
function readIndex(workspaceId) {
	if (!isStorageReadable()) return null;
	try {
		const key = StorageKeys.draftIndex(workspaceId);
		const json = safeLocalStorage.getItem(key);
		if (!json) return null;
		const parsed = JSON.parse(json);
		if (!isValidIndex(parsed)) return null;
		return parsed;
	} catch {
		return null;
	}
}
/**
* Writes the draft index to localStorage.
*/
function writeIndex(workspaceId, index) {
	if (!isStorageAvailable()) return false;
	const key = StorageKeys.draftIndex(workspaceId);
	return isDraftWritten(safeLocalStorage.write(key, JSON.stringify(index)));
}
/**
* Reads a draft payload from localStorage.
*/
function readPayload(workspaceId, draftKey) {
	if (!isStorageReadable()) return null;
	try {
		const key = `${StorageKeys.prefixes.draftPayload}${workspaceId}:${draftKey}`;
		const json = safeLocalStorage.getItem(key);
		if (!json) return null;
		return JSON.parse(json);
	} catch {
		return null;
	}
}
/**
* Writes a draft payload to localStorage.
*/
function writePayload(workspaceId, draftKey, payload) {
	if (!isStorageAvailable()) return false;
	const key = `${StorageKeys.prefixes.draftPayload}${workspaceId}:${draftKey}`;
	return isDraftWritten(safeLocalStorage.write(key, JSON.stringify(payload)));
}
/**
* Deletes a draft payload from localStorage.
*/
function deletePayload(workspaceId, draftKey) {
	const key = `${StorageKeys.prefixes.draftPayload}${workspaceId}:${draftKey}`;
	safeLocalStorage.removeItem(key);
}
/**
* Gets all draft payload keys for a workspace from localStorage.
*/
function getPayloadKeys(workspaceId) {
	if (!isStorageReadable()) return [];
	const prefix = `${StorageKeys.prefixes.draftPayload}${workspaceId}:`;
	return safeLocalStorage.keys().filter((key) => key.startsWith(prefix)).map((key) => key.slice(prefix.length));
}
/** Returns aggregate usage with draft bytes, or null when storage is unreadable. */
function measureLocalStorage() {
	const draftPrefixes = [StorageKeys.prefixes.draftIndex, StorageKeys.prefixes.draftPayload];
	const usage = {
		storageTotalBytes: 0,
		storageDraftBytes: 0,
		storageKeyCount: 0,
		largestOtherStorageKey: null,
		largestOtherStorageKeyBytes: 0
	};
	try {
		const store = safeLocalStorage.asStorage();
		for (let i = 0; i < store.length; i++) {
			const key = store.key(i);
			if (key === null) return null;
			const bytes = (key.length + (store.getItem(key)?.length ?? 0)) * 2;
			usage.storageTotalBytes += bytes;
			usage.storageKeyCount++;
			if (draftPrefixes.some((prefix) => key.startsWith(prefix))) usage.storageDraftBytes += bytes;
			else if (bytes > usage.largestOtherStorageKeyBytes) {
				usage.largestOtherStorageKeyBytes = bytes;
				usage.largestOtherStorageKey = key.split(":")[0].slice(0, 64);
			}
		}
	} catch {
		return null;
	}
	return usage;
}
/**
* Deletes orphan payloads that are not in the index.
*/
function deleteOrphanPayloads(workspaceId, indexKeys) {
	const payloadKeys = getPayloadKeys(workspaceId);
	let deleted = 0;
	for (const key of payloadKeys) if (!indexKeys.has(key)) {
		deletePayload(workspaceId, key);
		deleted++;
	}
	return deleted;
}
function findAndMigratePointer(newKey, prefix, targetWorkspaceId, isValid, previousKey) {
	const candidateKeys = previousKey ? [previousKey] : [];
	for (const storageKey of safeSessionStorage.keys()) if (storageKey.startsWith(prefix) && storageKey !== previousKey) candidateKeys.push(storageKey);
	for (const storageKey of candidateKeys) {
		if (storageKey === newKey) continue;
		const pointer = readSessionValue(storageKey, isValid);
		if (pointer?.workspaceId !== targetWorkspaceId) continue;
		if (safeSessionStorage.setItem(newKey, JSON.stringify(pointer)) !== "ok") return null;
		safeSessionStorage.removeItem(storageKey);
		return pointer;
	}
	return null;
}
function readSessionPointer(key, prefix, targetWorkspaceId, isValid, previousKey) {
	try {
		const json = safeSessionStorage.getItem(key);
		if (json) {
			const pointer = JSON.parse(json);
			if (!isValid(pointer)) safeSessionStorage.removeItem(key);
			else if (targetWorkspaceId && pointer.workspaceId !== targetWorkspaceId) safeSessionStorage.removeItem(key);
			else return pointer;
		}
		if (targetWorkspaceId) return findAndMigratePointer(key, prefix, targetWorkspaceId, isValid, previousKey);
		return null;
	} catch {
		return null;
	}
}
function writeSessionPointer(key, prefix, pointer, isValid) {
	if (!isStorageAvailable()) return;
	const saved = safeSessionStorage.setItem(key, JSON.stringify(pointer)) === "ok";
	removeSessionPointers(prefix, pointer.workspaceId, isValid, saved ? key : null);
}
function removeSessionPointers(prefix, workspaceId, isValid, keepKey) {
	const staleKeys = [];
	for (const storageKey of safeSessionStorage.keys()) {
		if (!storageKey.startsWith(prefix) || storageKey === keepKey) continue;
		if (readSessionValue(storageKey, isValid)?.workspaceId === workspaceId) staleKeys.push(storageKey);
	}
	for (const storageKey of staleKeys) safeSessionStorage.removeItem(storageKey);
}
function readSessionValue(key, isValid) {
	const json = safeSessionStorage.getItem(key);
	if (!json) return null;
	try {
		const value = JSON.parse(json);
		return isValid(value) ? value : null;
	} catch {
		return null;
	}
}
/**
* Reads the active path pointer from sessionStorage.
* Falls back to workspace-based search when clientId changes after reload,
* then to localStorage when sessionStorage is empty (browser restart).
*/
function readActivePath(clientId, targetWorkspaceId, previousClientId = null) {
	return (clientId ? readSessionPointer(StorageKeys.activePath(clientId), StorageKeys.prefixes.activePath, targetWorkspaceId, isValidActivePathPointer, previousClientId ? StorageKeys.activePath(previousClientId) : null) : null) ?? (targetWorkspaceId ? readLocalPointer(StorageKeys.lastActivePath(targetWorkspaceId), isValidActivePathPointer) : null);
}
/**
* Writes the active path pointer to both sessionStorage (tab-scoped)
* and localStorage (survives browser restart).
*/
function writeActivePath(clientId, pointer) {
	const json = JSON.stringify(pointer);
	writeSessionPointer(StorageKeys.activePath(clientId), StorageKeys.prefixes.activePath, pointer, isValidActivePathPointer);
	writeStorage(safeLocalStorage, StorageKeys.lastActivePath(pointer.workspaceId), json);
}
/** Inverse of {@link writeActivePath}: drops both pointers it writes. */
function clearActivePath(clientId, workspaceId) {
	safeSessionStorage.removeItem(StorageKeys.activePath(clientId));
	safeLocalStorage.removeItem(StorageKeys.lastActivePath(workspaceId));
	removeSessionPointers(StorageKeys.prefixes.activePath, workspaceId, isValidActivePathPointer, null);
}
/**
* Reads the open paths pointer from sessionStorage.
* Falls back to workspace-based search when clientId changes after reload,
* then to localStorage when sessionStorage is empty (browser restart).
*/
function readOpenPaths(clientId, targetWorkspaceId, previousClientId = null) {
	return (clientId ? readSessionPointer(StorageKeys.openPaths(clientId), StorageKeys.prefixes.openPaths, targetWorkspaceId, isValidOpenPathsPointer, previousClientId ? StorageKeys.openPaths(previousClientId) : null) : null) ?? (targetWorkspaceId ? readLocalPointer(StorageKeys.lastOpenPaths(targetWorkspaceId), isValidOpenPathsPointer) : null);
}
/**
* Writes the open paths pointer to both sessionStorage (tab-scoped)
* and localStorage (survives browser restart).
*/
function writeOpenPaths(clientId, pointer) {
	const json = JSON.stringify(pointer);
	writeSessionPointer(StorageKeys.openPaths(clientId), StorageKeys.prefixes.openPaths, pointer, isValidOpenPathsPointer);
	writeStorage(safeLocalStorage, StorageKeys.lastOpenPaths(pointer.workspaceId), json);
}
function hasWorkspaceId(obj) {
	return typeof obj.workspaceId === "string";
}
function isValidActivePathPointer(value) {
	if (typeof value !== "object" || value === null) return false;
	const obj = value;
	return hasWorkspaceId(obj) && typeof obj.path === "string";
}
function isValidOpenPathsPointer(value) {
	if (typeof value !== "object" || value === null) return false;
	const obj = value;
	return hasWorkspaceId(obj) && Array.isArray(obj.paths) && typeof obj.activeIndex === "number";
}
function readLocalPointer(key, validate) {
	try {
		const json = safeLocalStorage.getItem(key);
		if (!json) return null;
		const parsed = JSON.parse(json);
		return validate(parsed) ? parsed : null;
	} catch {
		return null;
	}
}
function writeStorage(storage, key, value) {
	if (!isStorageAvailable()) return;
	storage.setItem(key, value);
}
var legacyLocalRestoreKeys = [
	"Comfy.Workflow.Drafts",
	"Comfy.Workflow.DraftOrder",
	"Comfy.OpenWorkflowsPaths",
	"Comfy.ActiveWorkflowIndex",
	"Comfy.PreviousWorkflow",
	"workflow"
];
var legacyAgentKeys = [
	"Comfy.Agent.ThreadId",
	"Comfy.Agent.WorkflowTabBindings",
	"Comfy.Agent.WorkflowTabBindings.v2",
	"Comfy.Agent.ChatTitles",
	"Comfy.Agent.DeletedThreads"
];
var sessionRestorePrefixes = [
	StorageKeys.prefixes.activePath,
	StorageKeys.prefixes.openPaths,
	"Comfy.PreviousWorkflow:",
	"Comfy.OpenWorkflowsPaths:",
	"Comfy.ActiveWorkflowIndex:",
	"workflow:"
];
var sessionRestoreKeys = [
	"Comfy.PreviousWorkflow",
	"Comfy.OpenWorkflowsPaths",
	"Comfy.ActiveWorkflowIndex"
];
function removeStorageKeys(storage, keys, prefixes = []) {
	for (const key of storage.keys()) if (keys.includes(key) || prefixes.some((prefix) => key.startsWith(prefix))) storage.removeItem(key);
}
function clearLegacyAgentStorage() {
	removeStorageKeys(safeLocalStorage, legacyAgentKeys);
}
function clearWorkflowRestoreState() {
	removeStorageKeys(safeLocalStorage, legacyLocalRestoreKeys);
	removeStorageKeys(safeSessionStorage, sessionRestoreKeys, sessionRestorePrefixes);
}
function prepareWorkflowWorkspaceTransition() {
	runPendingWorkflowPersistence("flush");
	const fence = acquireWorkflowStorageFence("workspace");
	clearWorkflowRestoreState();
	return fence;
}
function prepareWorkflowLogoutTransition() {
	const fence = acquireWorkflowStorageFence("identity");
	runPendingWorkflowPersistence("cancel");
	return fence;
}
function fenceWorkflowStorageForAuthState() {
	if (authStateFence) return authStateFence.owner;
	authStateFence = {
		fence: acquireWorkflowStorageFence("identity"),
		owner: { [workflowStorageAuthFenceToken]: true }
	};
	runPendingWorkflowPersistence("cancel");
	return authStateFence.owner;
}
function releaseWorkflowStorageAuthFence(owner) {
	if (!authStateFence) return;
	if (owner && owner !== authStateFence.owner) return;
	const fence = authStateFence;
	authStateFence = void 0;
	fence.fence.release();
}
function abortWorkflowStorageAuthFence(owner) {
	if (!authStateFence || owner !== authStateFence.owner) return false;
	const fence = authStateFence;
	authStateFence = void 0;
	return fence.fence.releaseAndResumePersistence();
}
function acquireWorkflowStorageFence(policy) {
	const transition = Symbol(policy);
	const resumeAvailability = workflowStorageState.status === "ready" ? workflowStorageState.availability : workflowStorageState.resumeAvailability;
	const transitions = workflowStorageState.status === "ready" ? /* @__PURE__ */ new Map() : new Map(workflowStorageState.transitions);
	transitions.set(transition, policy);
	workflowStorageState = {
		status: "transitioning",
		resumeAvailability,
		transitions
	};
	const settle = (resumeAfterAbort) => {
		const resumed = removeWorkflowStorageTransition(transition);
		if (resumed && resumeAfterAbort) runPendingWorkflowPersistence("resumeAfterAbort");
		return resumed;
	};
	return {
		release: () => {
			settle(false);
		},
		releaseAndResumePersistence: () => settle(true)
	};
}
function removeWorkflowStorageTransition(transition) {
	if (workflowStorageState.status !== "transitioning" || !workflowStorageState.transitions.has(transition)) return false;
	const transitions = new Map(workflowStorageState.transitions);
	transitions.delete(transition);
	if (transitions.size > 0) {
		workflowStorageState = {
			...workflowStorageState,
			transitions
		};
		return false;
	}
	workflowStorageState = {
		status: "ready",
		availability: workflowStorageState.resumeAvailability
	};
	return true;
}
function isIdentityTransition() {
	return workflowStorageState.status === "transitioning" && [...workflowStorageState.transitions.values()].includes("identity");
}
/** Removes V1 and pre-account-scope draft keys, which cloud never reads. */
function clearUnscopedDraftStorage() {
	const { draftIndex, draftPayload } = StorageKeys.prefixes;
	const scopedSegments = [[draftIndex, 2], [draftPayload, 3]];
	for (const key of safeLocalStorage.keys()) if (key === "Comfy.Workflow.Drafts" || key === "Comfy.Workflow.DraftOrder" || key.startsWith("Comfy.Workflow.Drafts:") || key.startsWith("Comfy.Workflow.DraftOrder:") || scopedSegments.some(([prefix, segments]) => key.startsWith(prefix) && key.slice(prefix.length).split(":").length < segments)) safeLocalStorage.removeItem(key);
}
function clearAllWorkflowStorage() {
	const localPrefixes = [
		StorageKeys.prefixes.draftIndex,
		StorageKeys.prefixes.draftPayload,
		StorageKeys.prefixes.lastActivePath,
		StorageKeys.prefixes.lastOpenPaths,
		"Comfy.Workflow.Drafts:",
		"Comfy.Workflow.DraftOrder:"
	];
	removeStorageKeys(safeLocalStorage, legacyLocalRestoreKeys, localPrefixes);
	removeStorageKeys(safeSessionStorage, sessionRestoreKeys, sessionRestorePrefixes);
}
function clearAllWorkspaceStorage() {
	clearAllWorkflowStorage();
	clearLegacyAgentStorage();
	removeStorageKeys(safeSessionStorage, [KEPT_BUILD_KEY]);
	removeStorageKeys(safeLocalStorage, [], [
		StorageKeys.prefixes.agentThread,
		StorageKeys.prefixes.agentWorkflowTabBindings,
		StorageKeys.prefixes.agentChatTitles,
		StorageKeys.prefixes.agentDeletedThreads,
		StorageKeys.prefixes.agentComposerDraft,
		StorageKeys.prefixes.agentPendingSendDraft,
		StorageKeys.prefixes.agentSkillDrafts
	]);
}
export { TOKEN_REFRESH_BUFFER_MS as $, followingListed as A, keepParked as B, writeActivePath as C, advanceBuild as D, writePayload as E, isListedInFlight as F, listedReleaseKey as G, keepTold as H, isOwnedBy as I, readStartedHere as J, readKeptBuild as K, isReadyNewsFor as L, holdsFrame as M, isAbout as N, buildRowProgress as O, isInFlight as P, getWorkspaceId as Q, isStale as R, releaseWorkflowStorageAuthFence as S, writeOpenPaths as T, listedBuildStage as U, keepStartedHere as V, listedCreatedAt as W, startFollowing as X, readTold as Y, StorageKeys as Z, readActivePath as _, clearUnscopedDraftStorage as a, readPayload as b, deletePayload as c, isIdentityTransition as d, WORKSPACE_STORAGE_KEYS as et, isStorageAvailable as f, prepareWorkflowWorkspaceTransition as g, prepareWorkflowLogoutTransition as h, clearLegacyAgentStorage as i, forgetBuild as j, buildingName as k, fenceWorkflowStorageForAuthState as l, measureLocalStorage as m, clearActivePath as n, clearWorkflowRestoreState as o, isWorkflowStorageTransitioning as p, readParked as q, clearAllWorkspaceStorage as r, deleteOrphanPayloads as s, abortWorkflowStorageAuthFence as t, hashPath as tt, getPayloadKeys as u, readIndex as v, writeIndex as w, registerWorkflowPersistence as x, readOpenPaths as y, keepBuild as z };
