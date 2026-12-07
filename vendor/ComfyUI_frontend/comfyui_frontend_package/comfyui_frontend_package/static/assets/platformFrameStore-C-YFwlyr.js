import "./rolldown-runtime-BRpiWFbD.js";
import { Bt as shallowRef, Lt as ref, P as computed, St as watch, d as defineStore, jt as getCurrentScope, m as storeToRefs } from "./vendor-vue-core-xxWoVcO6.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { n as createToastId, t as useToast } from "./toastStore-CzWiSO09.js";
import { t as useCurrentUser } from "./useCurrentUser-DZl2tIO8.js";
import { l as getComfyPlatformBaseUrl, t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { A as DEPLOYMENT_LISTING_BACKSTOP_MS, b as workspaceApi, k as WorkspaceApiError, t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { i as switchReloadNote, n as useReleaseNoticeStore, o as skipLeavePromptOnce, r as confirmUnsavedWorkBeforeSwitch } from "./releaseNoticeStore-NvsR7k-5.js";
import { n as deploymentStatusTone, s as useDeploymentLabels } from "./useDeploymentLabels-DVMNjSQu.js";
import { n as reloadForDeploymentSwitch, t as useDeploymentPickStore } from "./deploymentPickStore-B7S3usnZ.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { A as followingListed, B as keepParked, D as advanceBuild, F as isListedInFlight, G as listedReleaseKey, H as keepTold, I as isOwnedBy, J as readStartedHere, K as readKeptBuild, L as isReadyNewsFor, M as holdsFrame, N as isAbout, P as isInFlight, R as isStale, U as listedBuildStage, V as keepStartedHere, W as listedCreatedAt, X as startFollowing, Y as readTold, j as forgetBuild, k as buildingName, q as readParked, z as keepBuild } from "./storageIO-BoX-YI3j.js";
import { k as useAssetDownloadStore } from "./assetsStore-l_XrSCSE.js";
import { n as parseUrl } from "./urlSafety-BevGEmgi.js";
import { n as useQueueStore } from "./queueStore-DuhxeI3x.js";
import { n as handoffFileName } from "./agentHandoff-BQXtv6r9.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import "./platformLink-CmNnauj3.js";
import { i as useAuthStore } from "./authStore-DmAXxuET.js";
import { zt as createUuidv4 } from "./litegraph-CwPlehmj.js";
// src/platform/workspace/composables/useDeploymentSwitchGuard.ts
async function withoutLeavePrompt(start) {
	const keepLeavePrompt = skipLeavePromptOnce();
	const refusal = await start();
	if (!useDeploymentPickStore().isSwitching) keepLeavePrompt();
	return refusal;
}
function landWhenAlreadyPicked() {
	const store = useDeploymentPickStore();
	if (store.isSwitching || store.changeSinceBoot === null) return;
	const keepLeavePrompt = skipLeavePromptOnce();
	reloadForDeploymentSwitch(() => {
		keepLeavePrompt();
		store.load();
	});
}
async function switchToDeployment(deploymentId, label) {
	if (!await confirmUnsavedWorkBeforeSwitch(label)) return;
	const refusal = await withoutLeavePrompt(() => useDeploymentPickStore().pick(deploymentId));
	if (refusal === null) {
		if (deploymentId === useDeploymentPickStore().pickedDeploymentId) landWhenAlreadyPicked();
		return;
	}
	useToast().error(t("deploymentSwitcher.failedToSwitch"), {
		description: refusal,
		duration: 8e3
	});
}
/** What every deployment switch goes through before the page reloads. */
function useDeploymentSwitchGuard() {
	const store = useDeploymentPickStore();
	const { deployments, isSwitching } = storeToRefs(store);
	const { deploymentFullLabel, currentLabel } = useDeploymentLabels();
	function targetLabel(deploymentId) {
		return deploymentFullLabel(deployments.value.find((deployment) => deployment.deployment_id === deploymentId) ?? null);
	}
	async function reloadOntoCurrent(confirm = confirmUnsavedWorkBeforeSwitch) {
		if (!await confirm(currentLabel.value, { reload: true }) || isSwitching.value) return;
		skipLeavePromptOnce();
		reloadForDeploymentSwitch(() => void store.load());
	}
	return {
		targetLabel,
		withoutLeavePrompt,
		landWhenAlreadyPicked,
		reloadOntoCurrent
	};
}
// src/platform/workspace/platformFrame/customDeploymentTelemetry.ts
function send(event) {
	if (!useFeatureFlags().flags.customDeploymentsEditorEnabled) return;
	useTelemetry()?.trackCustomDeploymentEvent(event);
}
function trackDeploymentDialogOpened(entry, request, workspaceId) {
	if (request.step === "follow") return;
	send({
		name: "platform:editor_deploy_opened",
		properties: {
			entry,
			step: request.step,
			workspace_id: workspaceId,
			deployment_id: request.deploymentId ?? null
		}
	});
}
function trackDeploymentCreateClicked(build) {
	send({
		name: "platform:deployment_create_clicked",
		properties: {
			kind: build.kind,
			workspace_id: build.workspaceId,
			deployment_id: build.deploymentId,
			release_id: build.releaseId,
			build_id: build.buildId,
			version: build.version
		}
	});
}
function trackDeploymentLinkClicked(kind) {
	send({
		name: "platform:deployment_link_clicked",
		properties: {
			kind,
			workspace_id: useTeamWorkspaceStore().activeWorkspaceId ?? null
		}
	});
}
function trackDeploymentLinkOpened(event, kind) {
	setTimeout(() => {
		if (!event.defaultPrevented) trackDeploymentLinkClicked(kind);
	});
}
// src/platform/workspace/platformFrame/platformFrameMessages.ts
function isRecord(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
function strings(data, ...keys) {
	return keys.every((key) => typeof data[key] === "string");
}
function counts(data, ...keys) {
	return keys.every((key) => typeof data[key] === "number" && Number.isFinite(data[key]));
}
function readReady(data) {
	if (data.signedIn === false) return {
		type: "ready",
		signedIn: false
	};
	if (data.signedIn !== true) return null;
	const userId = data.userId;
	if (userId !== null && typeof userId !== "string") return null;
	return {
		type: "ready",
		signedIn: true,
		userId
	};
}
function namedBuild(buildName) {
	const trimmed = typeof buildName === "string" ? buildName.trim() : "";
	return trimmed ? { buildName: trimmed } : {};
}
function namedModels(models) {
	if (!Array.isArray(models)) return {};
	const names = [...new Set(models.filter((name) => typeof name === "string").map((name) => name.trim()).filter(Boolean))];
	return names.length > 0 ? { models: names } : {};
}
function readBuildStarted(data) {
	const kind = data.kind;
	if (kind !== "new" && kind !== "update") return null;
	if (!strings(data, "buildId", "releaseId", "deploymentId", "deploymentName") || !counts(data, "version")) return null;
	return {
		type: "build-started",
		kind,
		buildId: String(data.buildId),
		releaseId: String(data.releaseId),
		version: Number(data.version),
		deploymentId: String(data.deploymentId),
		deploymentName: String(data.deploymentName),
		...namedBuild(data.buildName),
		...namedModels(data.models)
	};
}
function readContentHeight(data) {
	const height = data.height;
	if (height === null) return {
		type: "content-height",
		height
	};
	if (!counts(data, "height") || Number(height) <= 0) return null;
	return {
		type: "content-height",
		height: Number(height)
	};
}
function readBuildProgress(data) {
	if (!strings(data, "releaseId", "label") || !counts(data, "step", "of")) return null;
	return {
		type: "build-progress",
		releaseId: String(data.releaseId),
		step: Number(data.step),
		of: Number(data.of),
		label: String(data.label)
	};
}
function readRelease(data) {
	const type = data.type;
	if (type === "build-failed") {
		if (!strings(data, "releaseId", "reason")) return null;
		return {
			type,
			releaseId: String(data.releaseId),
			reason: String(data.reason)
		};
	}
	if (!strings(data, "releaseId", "deploymentId")) return null;
	const releaseId = String(data.releaseId);
	const deploymentId = String(data.deploymentId);
	if (type === "deploy-failed") {
		if (!strings(data, "reason")) return null;
		return {
			type,
			releaseId,
			deploymentId,
			reason: String(data.reason)
		};
	}
	if (type === "deploy-sent" || type === "deployment-ready") return {
		type,
		releaseId,
		deploymentId
	};
	return null;
}
function readFrameMessage(data) {
	if (!isRecord(data)) return null;
	switch (data.type) {
		case "ready": return readReady(data);
		case "token-wanted": return strings(data, "userId") ? {
			type: "token-wanted",
			userId: String(data.userId)
		} : null;
		case "step-shown": return data.step === "models" ? {
			type: "step-shown",
			step: "models"
		} : null;
		case "content-height": return readContentHeight(data);
		case "limit-shown": return typeof data.shown === "boolean" ? {
			type: "limit-shown",
			shown: data.shown
		} : null;
		case "build-started": return readBuildStarted(data);
		case "build-progress": return readBuildProgress(data);
		default: return readRelease(data);
	}
}
// src/platform/workspace/platformFrame/platformFrameBridge.ts
function wantsToken(message, uid) {
	if (message.type === "token-wanted") return message.userId === uid;
	if (message.type !== "ready") return false;
	if (!message.signedIn) return true;
	return message.userId !== null && message.userId !== uid;
}
function connectPlatformFrame({ frame, platformOrigin, nonce, workflow, account, onMessage, onSignInHandoff }) {
	let connected = true;
	let workflowWithheld = false;
	let frameLoads = 0;
	function post(message) {
		if (connected) frame.postMessage(message, platformOrigin);
	}
	function report(handedOff) {
		if (connected) onSignInHandoff(handedOff);
	}
	async function sendTokenIfWanted(message) {
		const uid = account.uid();
		if (uid === null || !wantsToken(message, uid)) return "not-wanted";
		const load = frameLoads;
		const token = await account.idToken().catch(() => void 0);
		if (load !== frameLoads) return "superseded";
		if (!token || account.uid() !== uid) return "failed";
		post({
			type: "sign-in-token",
			token
		});
		report(true);
		return "sent";
	}
	function postWorkflow() {
		workflowWithheld = false;
		if (workflow) post({
			type: "workflow",
			nonce,
			...workflow
		});
	}
	async function answerReady(message) {
		const handoff = await sendTokenIfWanted(message);
		if (handoff === "superseded") return;
		if (handoff !== "failed") {
			postWorkflow();
			return;
		}
		workflowWithheld = true;
		report(false);
	}
	async function answerTokenWanted(message) {
		if (await sendTokenIfWanted(message) === "sent" && workflowWithheld) postWorkflow();
	}
	function onWindowMessage(event) {
		if (event.source !== frame || event.origin !== platformOrigin) return;
		const message = readFrameMessage(event.data);
		if (!message) return;
		if (message.type === "ready") {
			frameLoads++;
			answerReady(message);
		}
		if (message.type === "token-wanted") answerTokenWanted(message);
		onMessage(message);
	}
	window.addEventListener("message", onWindowMessage);
	return () => {
		connected = false;
		window.removeEventListener("message", onWindowMessage);
	};
}
// src/platform/workspace/platformFrame/platformFrameBuildModels.ts
function addsModels(build) {
	return (build.models?.length ?? 0) > 0;
}
function stepOf(build) {
	return build.stage === "deploying" ? { kind: "deploying" } : {
		kind: "building",
		...build.progress && {
			step: build.progress.step,
			of: build.progress.of
		}
	};
}
function rowUpdateFor(build, message) {
	if (message.type === "build-failed" || message.type === "deploy-failed") return {
		status: "failed",
		error: message.reason
	};
	if (message.type === "deployment-ready" || build.stage === "finishing") return { status: "completed" };
	if (build.stage === "failed") return null;
	return {
		status: "running",
		buildStep: stepOf(build)
	};
}
function showBuildModels(build) {
	if (!addsModels(build)) return false;
	useAssetDownloadStore().trackBuildModels(build.releaseId, build.models, stepOf(build));
	return true;
}
function reflectInBuildModels(build, message) {
	if (!addsModels(build)) return;
	const update = rowUpdateFor(build, message);
	if (update) useAssetDownloadStore().updateBuildModels(build.releaseId, update);
}
function finishBuildModels(build) {
	if (!addsModels(build)) return;
	useAssetDownloadStore().updateBuildModels(build.releaseId, { status: "completed" });
}
function dropBuildModels(build) {
	if (!build || !addsModels(build)) return;
	useAssetDownloadStore().dropBuildModels(build.releaseId);
}
function forgetBuildModels(releaseId) {
	useAssetDownloadStore().forgetBuildModels(releaseId);
}
// src/platform/workspace/platformFrame/buildFailureLine.ts
var QUOTED = String.raw`"((?:[^"\\]|\\.)*)"`;
var PINNED_NODE = new RegExp(`pin node ${QUOTED} ${QUOTED}: `, "g");
var RESOLVED_REPOSITORY = /resolve "(https?:\/\/[^"]+)"/;
var MISSING_REPOSITORY = "repository not found or not accessible";
var MISSING_VERSION = [
	"ref not found in remote advertisement",
	"commit not found in remote",
	"registry node version not found"
];
var STAGES = [
	["a custom node's GitHub repository is missing or private", "platformFrame.buildFailure.repositoryPrivate"],
	["a custom node is pinned to a commit its repository does not have", "platformFrame.buildFailure.commitMissing"],
	["the dependencies could not be installed", "platformFrame.buildFailure.dependencies"],
	["a source could not be downloaded", "platformFrame.buildFailure.download"],
	["ComfyUI did not start", "platformFrame.buildFailure.comfyuiStart"],
	["a custom node's test failed", "platformFrame.buildFailure.nodeTest"],
	["the package index was temporarily unavailable", "platformFrame.buildFailure.packageIndex"],
	["build exceeded its active deadline", "platformFrame.buildFailure.tooLong"]
];
function shownRepository(address) {
	const url = parseUrl(address);
	if (!url) return void 0;
	const { host, pathname } = url;
	return `${host}${pathname}`.replace(/\/$/, "").replace(/\.git$/, "");
}
function stageLine(reason) {
	const found = STAGES.map(([said, key]) => [reason.lastIndexOf(said), key]).filter(([at]) => at >= 0);
	if (found.length === 0) return void 0;
	const [, key] = found.reduce((latest, next) => next[0] > latest[0] ? next : latest);
	return t(key);
}
function unquoted(value) {
	return value.replace(/\\(.)/g, "$1");
}
function pinnedNodeLine(reason) {
	const pinned = [...reason.matchAll(PINNED_NODE)].at(-1);
	if (!pinned) return void 0;
	const pack = unquoted(pinned[1]);
	const version = unquoted(pinned[2]);
	if (!pack) return void 0;
	const cause = reason.slice(pinned.index + pinned[0].length);
	const address = RESOLVED_REPOSITORY.exec(cause)?.[1];
	const params = {
		pack,
		version,
		repository: address && shownRepository(address) || pack
	};
	if (cause.includes(MISSING_REPOSITORY)) return t("platformFrame.buildFailure.repositoryNotFound", params, { escapeParameter: false });
	if (version && MISSING_VERSION.some((missing) => cause.includes(missing))) return t("platformFrame.buildFailure.versionNotFound", params, { escapeParameter: false });
	return stageLine(reason) ?? t("platformFrame.buildFailure.packUnavailable", params, { escapeParameter: false });
}
function buildFailureLine(reason) {
	if (reason === "stopped") return t("platformFrame.buildFailure.stopped");
	return pinnedNodeLine(reason) ?? stageLine(reason);
}
// src/platform/workspace/platformFrame/platformFrameNotices.ts
var SHORT_NOTICE_MS = 8e3;
function runsRelease(job, releaseId) {
	const deployment = job.deployment;
	return typeof deployment === "object" && deployment !== null && "release_id" in deployment && deployment.release_id === releaseId;
}
function jobsOnRelease(releaseId) {
	const queue = useQueueStore();
	return [...queue.runningTasks, ...queue.pendingTasks].filter((task) => runsRelease(task.job, releaseId)).length;
}
function named(build) {
	return { deployment: build.deploymentName };
}
function noticeBuildStarted(build, id) {
	useToast().info(t("platformFrame.buildingBuild", { build: buildingName(build) || t("deploymentSwitcher.newDeploymentName") }, { escapeParameter: false }), {
		id,
		description: t("platformFrame.buildTakesMinutes"),
		duration: SHORT_NOTICE_MS
	});
}
function finishingLine(build) {
	if (build.previousReleaseId === null || build.previousVersion === null) return void 0;
	const count = jobsOnRelease(build.previousReleaseId);
	if (count === 0) return void 0;
	return t("platformFrame.finishingOnPrevious", {
		count,
		version: build.previousVersion
	}, count);
}
function noticeBuildReady(build, id, { switchTo, reload }) {
	const toast = useToast();
	if (build.kind === "new") {
		toast.success(t("platformFrame.readyNew", named(build), { escapeParameter: false }), {
			id,
			description: switchReloadNote(),
			action: {
				label: t("platformFrame.switch"),
				onClick: switchTo
			}
		});
		return;
	}
	if (!useReleaseNoticeStore().claim(build.releaseId)) {
		toast.dismiss(id);
		return;
	}
	const title = t(reload ? "platformFrame.readyUpdateReload" : "platformFrame.readyUpdate", {
		...named(build),
		version: build.version
	}, { escapeParameter: false });
	const description = finishingLine(build);
	if (!reload) {
		toast.success(title, {
			id,
			description,
			duration: SHORT_NOTICE_MS
		});
		return;
	}
	toast.success(title, {
		id,
		description,
		actions: [{
			label: t("platformFrame.reload"),
			onClick: reload
		}, {
			label: t("platformFrame.later"),
			onClick: () => toast.close(id)
		}]
	});
}
function failureTitle(build, failed) {
	if (build.kind === "update" && failed === "deploy-failed") return t("platformFrame.updateUnfinished", {
		...named(build),
		version: build.version
	}, { escapeParameter: false });
	if (build.kind === "update") return build.previousVersion === null ? t("platformFrame.nothingChangedNoVersion", named(build), { escapeParameter: false }) : t("platformFrame.nothingChanged", {
		...named(build),
		version: build.previousVersion
	}, { escapeParameter: false });
	return t(failed === "build-failed" ? "platformFrame.buildFailed" : "platformFrame.deployFailed", named(build), { escapeParameter: false });
}
function noticeBuildFailed(build, id, failure, viewDetails) {
	useToast().error(failureTitle(build, failure.failed), {
		id,
		description: failure.failed === "build-failed" ? buildFailureLine(failure.reason) : failure.reason || void 0,
		action: {
			label: t("platformFrame.viewDetails"),
			onClick: viewDetails
		}
	});
}
// src/platform/workspace/platformFrame/platformFrameUrl.ts
function platformFrameOrigin() {
	const url = parseUrl(getComfyPlatformBaseUrl());
	return url && (url.protocol === "https:" || url.protocol === "http:") ? url.origin : null;
}
function platformBase() {
	return getComfyPlatformBaseUrl().replace(/\/+$/, "");
}
function platformFrameUrl(request, workspaceId) {
	const url = new URL(`${platformBase()}/embed/custom-deployment`);
	url.searchParams.set("step", request.step);
	if (request.step === "new" && request.startAtNodes) url.searchParams.set("start", "nodes");
	if (workspaceId) url.searchParams.set("workspace", workspaceId);
	if (request.deploymentId) url.searchParams.set("deployment", request.deploymentId);
	if (request.step === "follow" && request.releaseId) {
		url.searchParams.set("release", request.releaseId);
		if (request.version) url.searchParams.set("version", String(request.version));
	}
	url.searchParams.set("parent", window.location.origin);
	return url.href;
}
function platformVersionPageUrl(version, section) {
	const build = encodeURIComponent(version.buildId);
	const release = encodeURIComponent(version.releaseId);
	const url = new URL(`${platformBase()}/profile/builds/${build}/releases/${release}`);
	if (version.workspaceId) url.searchParams.set("workspace", version.workspaceId);
	if (section) url.hash = section;
	return url.href;
}
// src/platform/workspace/platformWorkflowHandoff.ts
function captureOpenWorkflow() {
	const open = useWorkflowStore().activeWorkflow;
	try {
		open?.changeTracker.prepareForSave();
		if (!open?.activeState) return null;
		const workflow = JSON.parse(JSON.stringify(open.activeState));
		return {
			filename: handoffFileName(open.filename.replace(/\.json$/i, "")),
			workflow
		};
	} catch (error) {
		reportError(error, {
			errorType: "error_capturing_workflow_for_platform",
			surface: "platform"
		});
		return null;
	}
}
/** Opens Platform's build wizard with this tab as its opener and hands it the open workflow; false when it opened nothing, so the caller's plain link must do the opening. */
function openPlatformWithWorkflow(surface) {
	return false;
}
function asksForItsOwnTab(event) {
	return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}
/** For a click on a Platform link: opens the build wizard with the open workflow in the link's place, or leaves the click to the link. */
function handOverWorkflowOnClick(event, surface) {
	if (asksForItsOwnTab(event)) return;
	if (openPlatformWithWorkflow(surface)) event.preventDefault();
}
// src/platform/workspace/deploymentStartState.ts
function withoutStart(starts, deploymentId) {
	const next = new Map(starts);
	next.delete(deploymentId);
	return next;
}
function lastsThrough(start, deployment) {
	if (start.phase === "requested") return true;
	return deployment.can_start;
}
function listed(starts, deployments) {
	const next = /* @__PURE__ */ new Map();
	for (const [deploymentId, start] of starts) {
		const deployment = deployments.find((d) => d.deployment_id === deploymentId);
		if (deployment && lastsThrough(start, deployment)) next.set(deploymentId, start);
	}
	return next;
}
function reduceDeploymentStarts(starts, event) {
	switch (event.type) {
		case "requested":
			if (starts.get(event.deploymentId)?.phase === "requested") return starts;
			return new Map(starts).set(event.deploymentId, { phase: "requested" });
		case "taken":
			if (starts.get(event.deploymentId)?.phase !== "requested") return starts;
			return withoutStart(starts, event.deploymentId);
		case "refused":
			if (starts.get(event.deploymentId)?.phase !== "requested") return starts;
			return new Map(starts).set(event.deploymentId, {
				phase: "refused",
				reason: event.reason,
				message: event.message
			});
		case "listed": return listed(starts, event.deployments);
	}
}
/**
* Picks a ready row, starts one the listing says can start (or opens it on the
* Developer Platform while Start is not offered), and retries a refused Start.
*/
function deploymentRowAction(deployment, start, { startOffered }) {
	if (start?.phase === "requested") return "none";
	if (start?.phase === "refused") return start.reason === "unavailable" || !startOffered ? "open" : "retry";
	if (deployment.status === "ready") return "pick";
	if (!deployment.can_start) return "none";
	return startOffered ? "start" : "open";
}
function deploymentRowReason(deployment, action, start) {
	if (start?.phase === "refused" || action === "pick") return null;
	if (start || deploymentStatusTone(deployment.status) === "pending") return "starting";
	if (action === "start") return deployment.status === "failed" ? "failed" : "stopped";
	return action === "open" ? "startElsewhere" : "notReady";
}
// src/platform/workspace/stores/deploymentStartStore.ts
var REFUSALS_BY_CODE = /* @__PURE__ */ new Map([["PAYMENT_REQUIRED", "noCredits"], ["CONCURRENCY_LIMIT", "tooManyRunning"]]);
var UNAVAILABLE_STATUSES = /* @__PURE__ */ new Set([
	403,
	404,
	405,
	501
]);
function reasonFor(err) {
	const byCode = err.code === void 0 ? void 0 : REFUSALS_BY_CODE.get(err.code);
	if (byCode) return byCode;
	if (err.status !== void 0 && UNAVAILABLE_STATUSES.has(err.status)) return "unavailable";
	return "failed";
}
function refusalOf(err) {
	if (!(err instanceof WorkspaceApiError)) return {
		reason: "failed",
		message: null
	};
	return {
		reason: reasonFor(err),
		message: err.code === void 0 ? null : err.message || null
	};
}
function isUnanswered(err) {
	return !(err instanceof WorkspaceApiError) || err.status === void 0 || err.status >= 500;
}
/**
* The Starts this page asked for: each lasts until the listing after it lands,
* and a refusal lasts while the listing says the deployment can still start.
*/
var useDeploymentStartStore = defineStore("deploymentStart", () => {
	const pickStore = useDeploymentPickStore();
	const workspaceStore = useTeamWorkspaceStore();
	const starts = shallowRef(/* @__PURE__ */ new Map());
	function dispatch(event) {
		starts.value = reduceDeploymentStarts(starts.value, event);
	}
	watch(() => pickStore.deployments, (deployments) => dispatch({
		type: "listed",
		deployments
	}));
	async function start(deploymentId) {
		const workspaceId = workspaceStore.workspaceId;
		if (!workspaceId) return;
		if (starts.value.get(deploymentId)?.phase === "requested") return;
		dispatch({
			type: "requested",
			deploymentId
		});
		try {
			await workspaceApi.startDeployment(workspaceId, deploymentId);
		} catch (err) {
			if (isUnanswered(err)) reportError(err, {
				surface: "workspace",
				errorType: "error_starting_deployment"
			});
			dispatch({
				type: "refused",
				deploymentId,
				...refusalOf(err)
			});
			return;
		}
		pickStore.followStart(deploymentId);
		await pickStore.load();
		dispatch({
			type: "taken",
			deploymentId
		});
	}
	return {
		starts,
		start
	};
});
// src/platform/workspace/platformFrame/platformFrameStore.ts
var PLATFORM_FRAME_UNANSWERED_MS = 1e4;
var PLATFORM_FRAME_SIGN_IN_RETRY_MS = 2e3;
var PLATFORM_FRAME_RESUME_CHECK_MS = 3e4;
var PLATFORM_FRAME_FINISH_GRACE_MS = 18e5;
var PLATFORM_FRAME_SANDBOX = "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox";
var usePlatformFrameStore = defineStore("platformFrame", () => {
	const session = shallowRef(null);
	const isUnanswered = ref(false);
	const build = shallowRef(null);
	const contentHeight = ref(null);
	const isLimitShown = ref(false);
	const isSignedOut = ref(false);
	const isHidden = ref(false);
	const buildSessionId = ref(null);
	const followsBuild = computed(() => build.value !== null && session.value !== null && session.value.id === buildSessionId.value);
	let buildNotice;
	let parked = [];
	const toldReleases = new Set(readTold());
	const startedHere = new Set(readStartedHere());
	const settledReleases = /* @__PURE__ */ new Set();
	const parkedBuilds = shallowRef([]);
	const ownedNotices = /* @__PURE__ */ new Set();
	let sessions = 0;
	let stopBridge;
	let unansweredTimer;
	let retryTimer;
	let retriedSignIn = false;
	let resumeCheck;
	let finishGrace;
	const scope = getCurrentScope();
	let identity;
	const workspaceId = computed(() => useTeamWorkspaceStore().activeWorkspaceId ?? null);
	function watchIdentity() {
		const { resolvedUserInfo } = useCurrentUser();
		const signedIn = computed(() => resolvedUserInfo.value?.id ?? null);
		watch([signedIn, workspaceId], dropForAnotherOwner, { flush: "sync" });
		return signedIn;
	}
	function accountId() {
		identity ??= scope?.run(watchIdentity) ?? watchIdentity();
		return identity.value;
	}
	function currentOwner() {
		return {
			accountId: accountId(),
			workspaceId: workspaceId.value
		};
	}
	function isStillOwner(owner) {
		return owner.accountId === accountId() && owner.workspaceId === workspaceId.value;
	}
	function isAvailable() {
		return false;
	}
	function stopWaiting() {
		clearTimeout(unansweredTimer);
		unansweredTimer = void 0;
	}
	function waitForAnswer() {
		stopWaiting();
		unansweredTimer = setTimeout(() => {
			isUnanswered.value = true;
		}, PLATFORM_FRAME_UNANSWERED_MS);
	}
	function cancelRetry() {
		clearTimeout(retryTimer);
		retryTimer = void 0;
	}
	function cancelFinishGrace() {
		clearTimeout(finishGrace);
		finishGrace = void 0;
	}
	function close() {
		stopBridge?.();
		stopBridge = void 0;
		stopWaiting();
		cancelRetry();
		cancelFinishGrace();
		stopResumeCheck();
		isUnanswered.value = false;
		session.value = null;
		contentHeight.value = null;
		isLimitShown.value = false;
		isSignedOut.value = false;
		dropBuildModels(build.value);
		build.value = null;
		buildSessionId.value = null;
		parked = [];
		parkedBuilds.value = [];
		isHidden.value = false;
	}
	function setParked(next) {
		parked = next;
		parkedBuilds.value = next.map((entry) => entry.build);
		keepParked(next.map((entry) => entry.build));
	}
	function takeParked(entry = parked.at(-1)) {
		if (!entry) return null;
		setParked(parked.filter((other) => other !== entry));
		cancelFinishGrace();
		build.value = entry.build;
		buildSessionId.value = null;
		buildNotice = entry.notice;
		keepBuild(entry.build);
		return entry.build;
	}
	function runningEntry() {
		const current = build.value;
		if (!current || !isInFlight(current) || buildNotice === void 0) return null;
		return {
			build: current,
			notice: buildNotice
		};
	}
	function closeThenFollowParked() {
		const waiting = parked;
		close();
		setParked(waiting);
		const origin = platformFrameOrigin();
		const restored = takeParked();
		if (!restored || origin === null) return;
		mountFollow(restored, origin);
		isHidden.value = true;
		checkWhileQuiet();
	}
	function reveal() {
		if (session.value) isHidden.value = false;
	}
	function dismiss() {
		if (!holdsFrame(build.value)) closeThenFollowParked();
		else if (followsBuild.value) isHidden.value = true;
		else followBuildAgain();
	}
	function detach() {
		stopBridge?.();
		stopBridge = void 0;
		stopWaiting();
		cancelRetry();
	}
	function mountFollow(current, origin) {
		mount({
			step: "follow",
			releaseId: current.releaseId,
			version: current.version
		}, origin, {
			accountId: current.accountId,
			workspaceId: current.workspaceId
		});
		buildSessionId.value = session.value?.id ?? null;
	}
	function followBuildAgain() {
		const current = build.value;
		const origin = platformFrameOrigin();
		if (!current || !isInFlight(current) || origin === null) {
			closeThenFollowParked();
			return;
		}
		detach();
		mountFollow(current, origin);
		isHidden.value = true;
	}
	function showBuild(current, origin) {
		if (!followsBuild.value) {
			detach();
			mountFollow(current, origin);
		}
		reveal();
	}
	function showParked(asked, origin) {
		const running = runningEntry();
		const shown = takeParked(asked);
		if (!shown) return;
		if (running) setParked([...parked, running]);
		showBuild(shown, origin);
		checkWhileQuiet();
	}
	function isForBuild(request, current) {
		if (request.step === "follow") return true;
		const deploymentId = request.deploymentId;
		if (!deploymentId) return false;
		if (current.deploymentId) return deploymentId === current.deploymentId;
		return useDeploymentPickStore().deployments.some((deployment) => deployment.deployment_id === deploymentId && deployment.release_id === current.releaseId);
	}
	function openBesideBuild(request, origin, entry) {
		detach();
		const owner = currentOwner();
		mount(request, origin, owner);
		isHidden.value = false;
		if (isInFlight(build.value)) checkWhileQuiet();
		trackDeploymentDialogOpened(entry, request, owner.workspaceId);
	}
	function mount(request, origin, owner) {
		session.value = {
			id: ++sessions,
			request,
			url: platformFrameUrl(request, owner.workspaceId),
			platformOrigin: origin,
			nonce: createUuidv4(),
			workflow: request.handsOverWorkflow ? captureOpenWorkflow() : null,
			owner
		};
		contentHeight.value = null;
		isLimitShown.value = false;
		isUnanswered.value = false;
		isSignedOut.value = false;
		retriedSignIn = false;
		waitForAnswer();
	}
	function open(request, entry) {
		const origin = platformFrameOrigin();
		if (!isAvailable() || origin === null) return false;
		const asked = parked.find((waiting) => !isStale(waiting.build) && isForBuild(request, waiting.build) && isOwnedBy(waiting.build, currentOwner()));
		if (asked) {
			showParked(asked, origin);
			return true;
		}
		if (!isInFlight(build.value)) takeParked();
		const current = build.value;
		if (current && isInFlight(current) && isOwnedBy(current, currentOwner())) {
			if (isForBuild(request, current) && !isStale(current)) showBuild(current, origin);
			else openBesideBuild(request, origin, entry);
			return true;
		}
		close();
		const owner = currentOwner();
		mount(request, origin, owner);
		trackDeploymentDialogOpened(entry, request, owner.workspaceId);
		return true;
	}
	function ownNotice() {
		const id = createToastId();
		ownedNotices.add(id);
		return id;
	}
	function nextBuildNotice() {
		const kept = new Set(useToast().toasts.map((toast) => toast.id));
		for (const entry of parked) kept.add(entry.notice);
		for (const id of ownedNotices) if (!kept.has(id)) ownedNotices.delete(id);
		buildNotice = ownNotice();
		return buildNotice;
	}
	function dropForAnotherOwner() {
		const toast = useToast();
		for (const id of ownedNotices) toast.dismiss(id);
		ownedNotices.clear();
		buildNotice = void 0;
		parked = [];
		parkedBuilds.value = [];
		forgetBuildModels();
		if (!session.value) return;
		forgetBuild();
		keepParked([]);
		close();
	}
	function stopResumeCheck() {
		clearInterval(resumeCheck);
		resumeCheck = void 0;
	}
	function listedWithTone(current, tone) {
		return useDeploymentPickStore().deployments.find((deployment) => deployment.release_id === current.releaseId && deploymentStatusTone(deployment.status) === tone && (current.deploymentId ? deployment.deployment_id === current.deploymentId : current.kind === "new"));
	}
	function landedDeployment(current) {
		return listedWithTone(current, "ready");
	}
	function failedDeployment(current) {
		if (!current.deploymentId) return void 0;
		return listedWithTone(current, "failed");
	}
	function tellListedFailure(failed, id) {
		markTold(failed);
		const message = {
			type: "deploy-failed",
			deploymentId: failed.deploymentId,
			releaseId: failed.releaseId,
			reason: ""
		};
		reportFailure(failed, message);
		reflectInBuildModels(failed, message);
		noticeBuildFailed(failed, id, {
			failed: message.type,
			reason: message.reason
		}, viewDetails(failed, "deployments"));
	}
	function tellStale(stale, id) {
		markTold(stale);
		reflectInBuildModels(stale, {
			type: "build-failed",
			releaseId: stale.releaseId,
			reason: ""
		});
		noticeBuildFailed(stale, id, {
			failed: "build-failed",
			reason: ""
		}, viewDetails(stale));
	}
	function isAbandoned(followed) {
		if (!followed.adopted) return false;
		const pickStore = useDeploymentPickStore();
		const { state } = pickStore;
		if (!("buildsVisible" in state)) return false;
		const listed = pickStore.deployments.find((deployment) => deployment.deployment_id === followed.deploymentId && deployment.release_id === followed.releaseId);
		return !listed || listed.status === "stopped";
	}
	function isSettledByListing(waiting) {
		if (isAbandoned(waiting.build)) {
			markTold(waiting.build);
			return true;
		}
		const landed = landedDeployment(waiting.build);
		if (landed) {
			finishBuildModels(waiting.build);
			tellReady({
				...waiting.build,
				deploymentId: landed.deployment_id
			}, waiting.notice);
			return true;
		}
		if (failedDeployment(waiting.build)) {
			tellListedFailure(waiting.build, waiting.notice);
			return true;
		}
		if (!isStale(waiting.build)) return false;
		tellStale(waiting.build, waiting.notice);
		return true;
	}
	function checkParked() {
		const waiting = parked.filter((entry) => !isSettledByListing(entry));
		if (waiting.length !== parked.length) setParked(waiting);
	}
	function letGo() {
		forgetBuild();
		if (!followsBuild.value) build.value = null;
		else if (parked.length > 0) closeThenFollowParked();
		else close();
	}
	function checkUnsettled(current, id) {
		if (isAbandoned(current)) {
			markTold(current);
			useToast().dismiss(id);
			letGo();
		} else if (failedDeployment(current)) {
			settle({
				...current,
				stage: "failed"
			});
			tellListedFailure(current, id);
			if (followsBuild.value && isHidden.value && parked.length > 0) closeThenFollowParked();
		} else if (isStale(current)) {
			tellStale(current, id);
			letGo();
		}
	}
	async function checkLanded() {
		await useDeploymentPickStore().load();
		if (!resumeCheck) return;
		checkParked();
		checkCurrent();
		if (!isInFlight(build.value) && parked.length === 0) stopResumeCheck();
	}
	function checkCurrent() {
		const current = build.value;
		if (!current || !isInFlight(current) || buildNotice === void 0) return;
		const landed = landedDeployment(current);
		if (landed) finishFromListing({
			...current,
			deploymentId: landed.deployment_id
		}, buildNotice);
		else if (isListedDeploying(current)) settle({
			...current,
			stage: "deploying"
		});
		else checkUnsettled(current, buildNotice);
	}
	function isListedDeploying(current) {
		if (current.stage !== "building" || !current.deploymentId) return false;
		const listed = useDeploymentPickStore().deployments.find((deployment) => deployment.deployment_id === current.deploymentId && deployment.release_id === current.releaseId);
		return !!listed && listedBuildStage(listed) === "deploying";
	}
	function checkWhileQuiet() {
		if (resumeCheck) return;
		resumeCheck = setInterval(() => void checkLanded(), PLATFORM_FRAME_RESUME_CHECK_MS);
	}
	function isResumable() {
		if (!isAvailable()) return false;
		const owner = currentOwner();
		return owner.accountId !== null && owner.workspaceId !== null;
	}
	function resume() {
		const origin = platformFrameOrigin();
		if (!isResumable() || origin === null) return false;
		if (session.value || build.value) return false;
		const owner = currentOwner();
		const keptParked = readParked().filter((waiting) => isOwnedBy(waiting, owner));
		const kept = readKeptBuild() ?? keptParked.pop() ?? null;
		if (!kept) return false;
		if (!isOwnedBy(kept, owner)) {
			forgetBuild();
			return false;
		}
		setParked(keptParked.map((waiting) => ({
			build: waiting,
			notice: ownNotice()
		})));
		for (const waiting of keptParked) showBuildModels(waiting);
		build.value = kept;
		const notice = nextBuildNotice();
		keepBuild(kept);
		mountFollow(kept, origin);
		isHidden.value = true;
		if (!kept.adopted && !showBuildModels(kept)) noticeBuildStarted(kept, notice);
		checkWhileQuiet();
		return true;
	}
	function markTold(followed) {
		toldReleases.delete(followed.releaseId);
		toldReleases.add(followed.releaseId);
		keepTold(toldReleases);
	}
	function isSameBuild(known, listed) {
		return known.releaseId === listed.releaseId && (!known.deploymentId || known.deploymentId === listed.deploymentId);
	}
	function isTracked(listed) {
		const followed = [build.value, ...parked.map((entry) => entry.build)];
		return toldReleases.has(listed.releaseId) || followed.some((known) => known !== null && isSameBuild(known, listed));
	}
	function listedInFlight(owner) {
		const pickStore = useDeploymentPickStore();
		const { state } = pickStore;
		if (!("buildsVisible" in state) || !state.buildsVisible) return [];
		const now = Date.now();
		return [...pickStore.deployments].filter((deployment) => !startedHere.has(deployment.deployment_id)).filter((deployment) => !settledReleases.has(listedReleaseKey(deployment))).sort((a, b) => listedCreatedAt(a) - listedCreatedAt(b)).map((deployment) => followingListed(deployment, owner, now)).filter((listed) => listed !== null && !isTracked(listed));
	}
	function noteStartedHere(deployments) {
		const before = startedHere.size;
		for (const [deploymentId, start] of useDeploymentStartStore().starts) if (start.phase === "requested") startedHere.add(deploymentId);
		let changed = startedHere.size !== before;
		for (const deploymentId of startedHere) {
			const listed = deployments.find((deployment) => deployment.deployment_id === deploymentId);
			if (listed && !isListedInFlight(listed)) {
				startedHere.delete(deploymentId);
				changed = true;
			}
		}
		if (changed) keepStartedHere(startedHere);
	}
	function noteSettled(deployments) {
		for (const deployment of deployments) if (!isListedInFlight(deployment)) settledReleases.add(listedReleaseKey(deployment));
	}
	function isFrameFree() {
		if (!session.value) return build.value === null;
		return followsBuild.value && isHidden.value && !holdsFrame(build.value);
	}
	function adoptNewest(listed, origin) {
		const newest = listed.at(-1);
		if (!newest) return;
		const waiting = parked;
		if (session.value) close();
		setParked([...listed.slice(0, -1).map((older) => ({
			build: older,
			notice: ownNotice()
		})), ...waiting]);
		build.value = newest;
		nextBuildNotice();
		keepBuild(newest);
		mountFollow(newest, origin);
		isHidden.value = true;
	}
	function followListed() {
		const { deployments } = useDeploymentPickStore();
		noteStartedHere(deployments);
		noteSettled(deployments);
		if (resume()) return true;
		const origin = platformFrameOrigin();
		if (!isResumable() || origin === null) return false;
		const listed = listedInFlight(currentOwner());
		if (listed.length === 0) return false;
		if (isFrameFree()) adoptNewest(listed, origin);
		else setParked([...listed.map((waiting) => ({
			build: waiting,
			notice: ownNotice()
		})), ...parked]);
		checkWhileQuiet();
		return true;
	}
	function parkRunningBuild(releaseId) {
		const running = runningEntry();
		if (!running || running.build.releaseId === releaseId) return false;
		setParked([...parked, running]);
		checkWhileQuiet();
		return true;
	}
	function startBuild(message) {
		const pickStore = useDeploymentPickStore();
		const running = message.kind === "update" ? pickStore.deployments.find((deployment) => deployment.deployment_id === message.deploymentId) : void 0;
		const isNew = build.value?.buildId !== message.buildId;
		const keptRunning = parkRunningBuild(message.releaseId);
		cancelFinishGrace();
		contentHeight.value = null;
		isLimitShown.value = false;
		forgetBuildModels(message.releaseId);
		if (!keptRunning) dropBuildModels(build.value);
		build.value = startFollowing(message, running, currentOwner());
		buildSessionId.value = session.value?.id ?? null;
		if (isNew) trackDeploymentCreateClicked(build.value);
		keepBuild(build.value);
		const notice = nextBuildNotice();
		isHidden.value = true;
		if (!showBuildModels(build.value)) noticeBuildStarted(build.value, notice);
		pickStore.load();
	}
	async function reloadOntoVersion(deployment) {
		if (!await confirmUnsavedWorkBeforeSwitch(deployment, { reload: true })) return;
		const pickStore = useDeploymentPickStore();
		if (pickStore.isSwitching) return;
		skipLeavePromptOnce();
		reloadForDeploymentSwitch(() => void pickStore.load());
	}
	async function switchToBuilt(done) {
		const pickStore = useDeploymentPickStore();
		let backstop;
		const loaded = await Promise.race([pickStore.load().then(() => true), new Promise((resolve) => {
			backstop = setTimeout(() => resolve(false), DEPLOYMENT_LISTING_BACKSTOP_MS);
		})]).finally(() => clearTimeout(backstop));
		if (pickStore.isSwitching) return;
		if (!loaded || pickStore.state.phase !== "ready") {
			useToast().error(t("deploymentSwitcher.failedToSwitch"), {
				description: t("platformFrame.switchListingUnavailable"),
				duration: 8e3
			});
			return;
		}
		const target = pickStore.deployments.find((deployment) => deployment.deployment_id === done.deploymentId);
		if (target?.status !== "ready") {
			pickStore.requestSwitcherOpen();
			return;
		}
		await switchToDeployment(target.deployment_id, done.deploymentName);
	}
	function tellReady(done, id) {
		markTold(done);
		const pickStore = useDeploymentPickStore();
		noticeBuildReady(done, id, {
			switchTo: () => switchToBuilt(done),
			reload: done.kind === "update" && pickStore.bootDeployment?.deployment_id === done.deploymentId ? () => void reloadOntoVersion(done.deploymentName) : null
		});
	}
	function finishReady(done, id) {
		if (done.stage !== "finishing") {
			tellReady(done, id);
			useDeploymentPickStore().load();
		}
		forgetBuild();
		closeThenFollowParked();
	}
	function finishFromListing(done, id) {
		if (parked.length === 0) stopResumeCheck();
		forgetBuild();
		finishBuildModels(done);
		tellReady(done, id);
		if (!followsBuild.value) {
			build.value = null;
			buildSessionId.value = null;
			return;
		}
		if (parked.length > 0) {
			closeThenFollowParked();
			return;
		}
		build.value = {
			...done,
			stage: "finishing"
		};
		finishGrace = setTimeout(() => {
			if (followsBuild.value) closeThenFollowParked();
		}, PLATFORM_FRAME_FINISH_GRACE_MS);
	}
	function viewDetails(failed, section) {
		return () => {
			window.open(platformVersionPageUrl(failed, section), "_blank", "noopener,noreferrer");
		};
	}
	function settle(next) {
		build.value = next;
		if (isInFlight(next)) keepBuild(next);
		else {
			markTold(next);
			forgetBuild();
		}
	}
	function reportFailure(failed, message) {
		if (failed.adopted) return;
		reportError(new Error(message.reason || message.type), {
			surface: "workspace",
			errorType: message.type === "build-failed" ? "error_building_custom_deployment" : "error_deploying_custom_deployment",
			level: "warning",
			tags: { kind: failed.kind },
			context: {
				buildId: failed.buildId,
				releaseId: failed.releaseId,
				deploymentId: failed.deploymentId
			}
		});
	}
	function tellOutcome(current, next, id, message) {
		if (message.type === "deployment-ready") finishReady(next, id);
		if (message.type !== "build-failed" && message.type !== "deploy-failed") return;
		if (current.stage !== "failed") reportFailure(next, message);
		noticeBuildFailed(next, id, {
			failed: message.type,
			reason: message.reason
		}, viewDetails(next, message.type === "deploy-failed" ? "deployments" : void 0));
		if (isHidden.value && parked.length > 0) closeThenFollowParked();
	}
	function follow(message) {
		const current = build.value;
		const id = buildNotice;
		if (!current || id === void 0 || !isAbout(current, message)) return;
		if (!isReadyNewsFor(current, message)) return;
		const next = advanceBuild(current, message);
		settle(next);
		reflectInBuildModels(next, message);
		tellOutcome(current, next, id, message);
	}
	function signedInBySessionOnly() {
		const authStore = useAuthStore();
		return !authStore.currentUser && !!authStore.sessionUser;
	}
	function reloadForSignIn() {
		if (retriedSignIn || retryTimer || !signedInBySessionOnly()) return;
		retriedSignIn = true;
		retryTimer = setTimeout(() => {
			retryTimer = void 0;
			const current = session.value;
			if (!current) return;
			stopBridge?.();
			stopBridge = void 0;
			const wasBuildFrame = followsBuild.value;
			session.value = {
				...current,
				id: ++sessions,
				shownStep: void 0
			};
			if (wasBuildFrame) buildSessionId.value = session.value.id;
			contentHeight.value = null;
			isLimitShown.value = false;
			isSignedOut.value = false;
			waitForAnswer();
		}, PLATFORM_FRAME_SIGN_IN_RETRY_MS);
	}
	function takeSignInHandoff(handedOff) {
		stopWaiting();
		isUnanswered.value = !handedOff;
	}
	function take(message) {
		if (message.type === "ready") {
			contentHeight.value = null;
			isLimitShown.value = false;
			isSignedOut.value = !message.signedIn;
			if (session.value?.shownStep) session.value = {
				...session.value,
				shownStep: void 0
			};
			stopWaiting();
			isUnanswered.value = false;
			if (message.signedIn) cancelRetry();
			else reloadForSignIn();
		}
		if (message.type === "step-shown") showStep(message.step);
		else if (message.type === "content-height") contentHeight.value = message.height;
		else if (message.type === "limit-shown") isLimitShown.value = message.shown;
		else if (message.type === "build-started") startBuild(message);
		else follow(message);
	}
	function showStep(step) {
		const current = session.value;
		if (!current || current.request.step !== "preinstall" || current.shownStep === step) return;
		session.value = {
			...current,
			shownStep: step
		};
		contentHeight.value = null;
		isLimitShown.value = false;
	}
	function attach(frame) {
		const current = session.value;
		if (!current) return;
		stopBridge?.();
		const authStore = useAuthStore();
		stopBridge = connectPlatformFrame({
			frame,
			platformOrigin: current.platformOrigin,
			nonce: current.nonce,
			workflow: current.workflow,
			account: {
				uid: () => authStore.currentUser?.uid ?? null,
				idToken: () => authStore.getIdToken()
			},
			onMessage: (message) => {
				if (session.value?.nonce !== current.nonce) return;
				if (!isStillOwner(current.owner)) return;
				take(message);
			},
			onSignInHandoff: (handedOff) => {
				if (session.value?.nonce !== current.nonce) return;
				takeSignInHandoff(handedOff);
			}
		});
	}
	return {
		session,
		contentHeight,
		isLimitShown,
		isSignedOut,
		isUnanswered,
		build,
		parkedBuilds,
		followsBuild,
		isHidden,
		isAvailable,
		isResumable,
		open,
		resume,
		followListed,
		attach,
		reveal,
		dismiss,
		close
	};
});
export { deploymentRowReason as a, trackDeploymentLinkClicked as c, useDeploymentSwitchGuard as d, deploymentRowAction as i, trackDeploymentLinkOpened as l, usePlatformFrameStore as n, asksForItsOwnTab as o, useDeploymentStartStore as r, handOverWorkflowOnClick as s, PLATFORM_FRAME_SANDBOX as t, switchToDeployment as u };
