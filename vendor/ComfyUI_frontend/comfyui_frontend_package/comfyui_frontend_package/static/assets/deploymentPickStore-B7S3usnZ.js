import "./rolldown-runtime-BRpiWFbD.js";
import { Bt as shallowRef, P as computed, St as watch, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { r as pendingServerFact } from "./currentUserAccess-C16fB32U.js";
import { A as DEPLOYMENT_LISTING_BACKSTOP_MS, F as DEPLOYMENT_LISTING_RETRY_DELAYS_MS, _ as getPreservedQueryParam, b as workspaceApi, k as WorkspaceApiError, m as PRESERVED_QUERY_NAMESPACES, t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { n as safeSessionStorage, t as safeLocalStorage } from "./safeStorage-BBAnGJwN.js";
import { et as WORKSPACE_STORAGE_KEYS } from "./storageIO-BoX-YI3j.js";
// src/platform/workspace/deploymentHint.ts
var COMFY_CLOUD = "cloud";
function hintKey(workspaceId) {
	return `${WORKSPACE_STORAGE_KEYS.DEPLOYMENT_HINT_PREFIX}${workspaceId}`;
}
function unconfirmedCloudKey(workspaceId) {
	return `${WORKSPACE_STORAGE_KEYS.UNCONFIRMED_CLOUD_HINT_PREFIX}${workspaceId}`;
}
/** Reads this browser's deployment hint for the workspace; `unknown` when none is recorded or storage is unreadable. */
function readDeploymentHint(workspaceId) {
	if (workspaceId === null) return "unknown";
	const hint = safeLocalStorage.getItem(hintKey(workspaceId));
	if (hint !== null) return hint === COMFY_CLOUD ? "cloud" : "deployment";
	return safeLocalStorage.getItem(unconfirmedCloudKey(workspaceId)) === null ? "unknown" : "unconfirmed";
}
/** Records the workspace's next boot target (null for Comfy Cloud), clearing any unconfirmed hint. */
function setDeploymentHint(workspaceId, deploymentId) {
	if (safeLocalStorage.setItem(hintKey(workspaceId), deploymentId ?? COMFY_CLOUD) !== "ok") {
		console.warn("Failed to persist the deployment hint");
		return;
	}
	safeLocalStorage.removeItem(unconfirmedCloudKey(workspaceId));
}
/** Records Comfy Cloud as the workspace's next boot target until a listing says otherwise. */
function setUnconfirmedCloudHint(workspaceId) {
	if (safeLocalStorage.setItem(unconfirmedCloudKey(workspaceId), "1") !== "ok") console.warn("Failed to persist the deployment hint");
}
/** True when the page was opened from a deployment link, in its URL or stashed across sign-in. */
function hasDeploymentLink() {
	return new URLSearchParams(window.location.search).has("deployment") || getPreservedQueryParam(PRESERVED_QUERY_NAMESPACES.DEPLOYMENT, "deployment") !== void 0;
}
// src/platform/workspace/deploymentPickState.ts
/** The `loaded` event for a listing from GET /api/workspaces/{id}/deployments. */
function loadedEvent(listing) {
	return {
		type: "loaded",
		deployments: listing.items,
		pickedDeploymentId: listing.picked_deployment_id ?? null,
		pickSource: listing.pick_source ?? null,
		defaultDeploymentId: listing.default_deployment_id ?? null,
		gonePickedDeploymentId: listing.gone_picked_deployment_id ?? null,
		goneDefaultDeploymentId: listing.gone_default_deployment_id ?? null,
		buildsVisible: listing.builds_visible
	};
}
/** The listing fields of a state or a `loaded` event, without the rest. */
function listingOf(source) {
	return {
		deployments: source.deployments,
		pickedDeploymentId: source.pickedDeploymentId,
		pickSource: source.pickSource,
		defaultDeploymentId: source.defaultDeploymentId,
		gonePickedDeploymentId: source.gonePickedDeploymentId,
		goneDefaultDeploymentId: source.goneDefaultDeploymentId,
		buildsVisible: source.buildsVisible
	};
}
function reduceDeploymentPick(state, event) {
	switch (event.type) {
		case "loaded": return withListing(state, listingOf(event));
		case "loadRefused": return state.phase === "switching" ? {
			phase: "switching",
			target: state.target,
			previousPhase: "hidden"
		} : { phase: "hidden" };
		case "loadFailed": return state.phase === "switching" || "deployments" in state ? state : { phase: "hidden" };
		case "switchStarted": return startSwitch(state, event.target);
		case "switchFailed": return endSwitch(state, (listing) => listing);
		case "defaultChanged": return endSwitch(state, (listing) => ({
			...listing,
			defaultDeploymentId: event.defaultDeploymentId,
			goneDefaultDeploymentId: null
		}));
		case "followedInPlace": return endSwitch(state, (listing) => ({
			...listing,
			pickSource: "workspace_default"
		}));
		case "workspaceChanged": return { phase: "idle" };
	}
}
function withListing(state, listing) {
	if (state.phase !== "switching") return {
		phase: "ready",
		...listing
	};
	return {
		phase: "switching",
		target: state.target,
		...listing
	};
}
function startSwitch(state, target) {
	if (state.phase === "switching") return state;
	if (state.phase === "ready") return {
		phase: "switching",
		target,
		...listingOf(state)
	};
	return {
		phase: "switching",
		target,
		previousPhase: state.phase
	};
}
function endSwitch(state, shown) {
	if (state.phase !== "switching") return state;
	if (!("deployments" in state)) return { phase: state.previousPhase };
	return {
		phase: "ready",
		...shown(listingOf(state))
	};
}
/**
* What changed between the deployment a page booted on and the one it runs
* on now (null for Comfy Cloud in both): `release` when the same deployment
* runs another Release, `deployment` when it runs on another deployment or
* Comfy Cloud with other nodes, null when its nodes are the same.
*/
function changeBetween(boot, now) {
	if (releaseOf(boot) === releaseOf(now)) return null;
	return deploymentOf(boot) === deploymentOf(now) ? "release" : "deployment";
}
function releaseOf(deployment) {
	return deployment?.release_id ?? null;
}
function deploymentOf(deployment) {
	return deployment?.deployment_id ?? null;
}
// src/platform/workspace/deploymentSwitchReload.ts
var SWITCH_LANDING_KEY = "Comfy.DeploymentSwitch.Reloading";
function forgetSwitchLanding() {
	safeSessionStorage.removeItem(SWITCH_LANDING_KEY);
}
function markSwitchLanding() {
	safeSessionStorage.setItem(SWITCH_LANDING_KEY, "1");
}
var stayWatch = new AbortController();
function onNextInteraction(callback) {
	stayWatch.abort();
	const controller = new AbortController();
	stayWatch = controller;
	const run = () => {
		controller.abort();
		callback();
	};
	for (const type of ["pointerdown", "keydown"]) window.addEventListener(type, run, {
		capture: true,
		signal: controller.signal
	});
}
/** Reloads for a switch; `onStay` runs on the next interaction if it stays. */
function reloadForDeploymentSwitch(onStay) {
	markSwitchLanding();
	onNextInteraction(() => {
		forgetSwitchLanding();
		onStay();
	});
	window.location.reload();
}
/** True once, on the first boot after a deployment switch reloaded this tab. */
function takeDeploymentSwitchLanding() {
	const landed = safeSessionStorage.getItem(SWITCH_LANDING_KEY) !== null;
	return safeSessionStorage.remove(SWITCH_LANDING_KEY).ok && landed;
}
// src/platform/workspace/stores/deploymentPickStore.ts
/**
* The deployment this browser runs on and the deployments it may pick
* (FE-2434), plus the workspace's default deployment an owner sets for
* members with no pick of their own (BE-17480). A deployment keeps its URL
* while its owner updates it to new Releases, so a pick follows those updates.
*
* A pick changes what the editor is served at boot (the node
* catalog of the Release the deployment runs and its packs' JavaScript), so a successful pick or clear reloads
* the page rather than patching the running editor.
*/
var useDeploymentPickStore = defineStore("deploymentPick", () => {
	const workspaceStore = useTeamWorkspaceStore();
	const state = shallowRef({ phase: "idle" });
	function dispatch(event) {
		state.value = reduceDeploymentPick(state.value, event);
	}
	const deployments = computed(() => "deployments" in state.value ? state.value.deployments : []);
	const pickedDeploymentId = computed(() => "pickedDeploymentId" in state.value ? state.value.pickedDeploymentId : null);
	const pickedDeployment = computed(() => deployments.value.find((d) => d.deployment_id === pickedDeploymentId.value) ?? null);
	const pickSource = computed(() => "pickSource" in state.value ? state.value.pickSource : null);
	/**
	* The workspace's default deployment when it is gone: still recorded, so
	* an owner can clear it, but members on it run on Comfy Cloud.
	*/
	const goneDefaultDeploymentId = computed(() => "goneDefaultDeploymentId" in state.value ? state.value.goneDefaultDeploymentId : null);
	const sawPickGone = shallowRef(false);
	const goneDeployment = computed(() => {
		if (sawPickGone.value) return "pick";
		if (goneDefaultDeploymentId.value !== null && pickSource.value !== "browser") return "default";
		return null;
	});
	const defaultDeploymentId = computed(() => "defaultDeploymentId" in state.value ? state.value.defaultDeploymentId : null);
	const defaultDeployment = computed(() => deployments.value.find((d) => d.deployment_id === defaultDeploymentId.value) ?? null);
	/**
	* True when this browser has no pick of its own and so runs on whatever
	* the workspace says: its default deployment, or Comfy Cloud without one.
	*/
	const followsWorkspace = computed(() => pickSource.value !== "browser");
	const canSetDefault = computed(() => pendingServerFact("BE-20674", workspaceStore.activeWorkspace?.role === "owner"));
	/**
	* True once a listing has answered, and while a reload of it is in flight.
	* False before any listing answers, when the account cannot pick, and when
	* the load failed with no listing to show. A listing that answered is shown
	* even when a newer load fails or never answers.
	*/
	const isVisible = computed(() => "deployments" in state.value);
	const isSwitching = computed(() => state.value.phase === "switching");
	const listingRefused = shallowRef(false);
	/**
	* The deployment this page booted on, from the first listing that
	* answered: null for Comfy Cloud (a gone pick, a rollout refusal, an ingest
	* without these routes, or a boot listing the editor gave up on; see
	* `bootOnComfyCloud`), undefined before the model source is known. The
	* editor's node catalog is that deployment's Release as it was at boot,
	* since a pick or a workspace switch reloads the page.
	*/
	const bootDeployment = shallowRef(void 0);
	/**
	* A change made elsewhere since this page booted that its nodes do not
	* show, read from the latest listing: `release` when its deployment now
	* runs another Release, `deployment` when it now runs on another
	* deployment or Comfy Cloud with other nodes (an owner changed the
	* default it follows, or its pick is gone). Null when nothing changed.
	*/
	const changeSinceBoot = computed(() => {
		const boot = bootDeployment.value;
		if (boot === void 0 || !isVisible.value) return null;
		return changeBetween(boot, pickedDeployment.value);
	});
	const unsupportedPacks = shallowRef([]);
	watch(bootDeployment, async (boot) => {
		if (!boot || !workspaceStore.workspaceId) return;
		try {
			const answer = await workspaceApi.getReleaseUnsupportedPacks();
			if (answer.release_id === boot.release_id) unsupportedPacks.value = answer.packs;
		} catch (err) {
			reportError(err, {
				surface: "workspace",
				errorType: "error_loading_release_unsupported_packs",
				level: "warning"
			});
		}
	});
	/**
	* The pack the boot deployment's build could not load for this Comfy
	* Registry id, matched on its registry id, then its folder.
	*/
	function unsupportedPackFor(cnrId) {
		const packs = unsupportedPacks.value;
		return packs.find((pack) => pack.registry_id === cnrId) ?? packs.find((pack) => pack.folder === cnrId);
	}
	const switcherOpenAsks = shallowRef(0);
	/** How many mounted switchers can answer `requestSwitcherOpen`. */
	const switcherMounts = shallowRef(0);
	function requestSwitcherOpen() {
		switcherOpenAsks.value++;
	}
	/**
	* Orders the answers. Each `load()` takes the next number (`latestRequest`);
	* `lastApplied` is the number of the newest answer put on screen. A listing
	* or a 403 applies when it is newer than that, so a listing that answered
	* stays shown when a newer load fails or never answers; an older listing
	* still passes on a gone pick it reports. A plain failure
	* applies only when it is the latest load asked for and nothing newer has
	* applied, so it never replaces a listing that may still arrive. A default
	* the server took moves `lastApplied` up to `latestRequest`, which drops
	* every listing asked for before the change.
	*/
	let latestRequest = 0;
	let lastApplied = 0;
	const reportedLoadFailures = /* @__PURE__ */ new Set();
	let requestBeforeStart = /* @__PURE__ */ new Map();
	function load() {
		return loadListing([]);
	}
	/**
	* Name a deployment whose start the server took on every listing, until one
	* asked for after the start offers Start on it again or no longer lists it.
	*/
	function followStart(deploymentId) {
		requestBeforeStart = new Map(requestBeforeStart).set(deploymentId, latestRequest);
	}
	function forgetSettledStarts(request, deployments) {
		requestBeforeStart = new Map([...requestBeforeStart].filter(([deploymentId, beforeStart]) => {
			if (request <= beforeStart) return true;
			return deployments.find((d) => d.deployment_id === deploymentId)?.can_start === false;
		}));
	}
	async function loadListing(retryDelaysMs) {
		const id = workspaceStore.workspaceId;
		if (!id) return;
		const request = ++latestRequest;
		const event = await listingEvent(id, [...requestBeforeStart.keys()], retryDelaysMs, () => workspaceStore.workspaceId === id, (err) => noteLoadFailure(id, err));
		if (workspaceStore.workspaceId !== id) return;
		if (event.type === "loaded") forgetSettledStarts(request, event.deployments);
		applyAnswer(id, request, event);
	}
	function applyAnswer(workspaceId, request, event) {
		if (request <= lastApplied) {
			if (event.type === "loaded") keepPickGone(event.gonePickedDeploymentId);
			return;
		}
		if (event.type === "loadFailed") {
			if (request === latestRequest) dispatch(event);
			return;
		}
		lastApplied = request;
		dispatch(event);
		listingRefused.value = event.type === "loadRefused";
		if (event.type === "loaded") noteListing(event.gonePickedDeploymentId);
		if (event.type === "loadRefused" && bootDeployment.value === void 0) bootDeployment.value = null;
		rememberBootTarget(workspaceId);
	}
	function noteLoadFailure(workspaceId, err) {
		if (isTransient(err) && readDeploymentHint(workspaceId) === "unknown" && !hasDeploymentLink()) setUnconfirmedCloudHint(workspaceId);
		const datadogOnly = gotNoResponse(err) || isSessionRefused(err);
		const reportKind = datadogOnly ? "datadogOnly" : "sentry";
		if (reportedLoadFailures.has(reportKind) || workspaceStore.workspaceId !== workspaceId) return;
		reportedLoadFailures.add(reportKind);
		reportError(err, {
			surface: "workspace",
			errorType: "error_loading_deployment_listing",
			...datadogOnly && { sentryMode: "never" },
			...isSessionRefused(err) && {
				level: "warning",
				tags: {
					status: 401,
					outcome: "denied"
				}
			}
		});
	}
	function rememberBootTarget(workspaceId) {
		setDeploymentHint(workspaceId, pickedDeployment.value?.deployment_id ?? null);
	}
	function reloadOnto(workspaceId, deploymentId) {
		setDeploymentHint(workspaceId, deploymentId);
		reloadForDeploymentSwitch(() => {
			dispatch({ type: "switchFailed" });
			load();
		});
	}
	function keepPickGone(gonePickedDeploymentId) {
		if (gonePickedDeploymentId !== null && pickedDeployment.value === null) sawPickGone.value = true;
	}
	function noteListing(gonePickedDeploymentId) {
		if (gonePickedDeploymentId !== null) sawPickGone.value = true;
		else if (pickedDeployment.value !== null) sawPickGone.value = false;
		if (bootDeployment.value === void 0) bootDeployment.value = pickedDeployment.value;
	}
	let forgettingGonePick = null;
	let forgottenGonePickId = null;
	async function forgetGonePick() {
		const id = workspaceStore.workspaceId;
		if (!id || state.value.phase !== "ready") return;
		const goneId = state.value.gonePickedDeploymentId;
		if (goneId === null || goneId === forgottenGonePickId) return;
		if (forgettingGonePick) return;
		const controller = new AbortController();
		forgettingGonePick = controller;
		try {
			await workspaceApi.clearDeployment(id, { signal: controller.signal });
		} catch (err) {
			if (!controller.signal.aborted) reportForgetFailure(err);
			return;
		} finally {
			forgettingGonePick = null;
		}
		forgottenGonePickId = goneId;
		await load();
	}
	function reportForgetFailure(err) {
		const datadogOnly = gotNoResponse(err) || isSessionRefused(err) || isRefused(err);
		reportError(err, {
			surface: "workspace",
			errorType: "error_forgetting_gone_deployment_pick",
			level: "warning",
			...datadogOnly && { sentryMode: "never" }
		});
	}
	watch(isSwitching, (switching) => {
		if (switching) forgettingGonePick?.abort();
	}, { flush: "sync" });
	let firstLoad = null;
	/**
	* Another workspace, or another account (signed in without a reload), has
	* its own deployments: drop the old listing at once rather than show it
	* until the new one answers, and drop any listing still in flight. The
	* deployment this page booted on stays, since its nodes are still the
	* editor's until a reload.
	*/
	watch(() => workspaceStore.workspaceId, () => {
		dispatch({ type: "workspaceChanged" });
		forgettingGonePick?.abort();
		sawPickGone.value = false;
		listingRefused.value = false;
		lastApplied = latestRequest;
		firstLoad = null;
	}, { flush: "sync" });
	/**
	* The page's first load, started at boot so the editor learns which
	* deployment it booted on; later calls wait on that same load. It retries
	* a failure with no definite answer (`DEPLOYMENT_LISTING_RETRY_DELAYS_MS`)
	* and reports only the last one.
	*/
	function loadOnce() {
		if (!firstLoad && workspaceStore.workspaceId) firstLoad = loadListing(DEPLOYMENT_LISTING_RETRY_DELAYS_MS);
		return firstLoad ?? Promise.resolve();
	}
	/**
	* The editor starts on Comfy Cloud's models when the boot listing failed
	* or did not answer in time. A listing that answers later does not change
	* that; it shows as `changeSinceBoot` when it names a deployment.
	*/
	function bootOnComfyCloud() {
		if (bootDeployment.value === void 0) bootDeployment.value = null;
	}
	/**
	* Pick a deployment for this browser, or null for Comfy Cloud, then reload so
	* the editor boots on it. Resolves to the server's refusal, or null when
	* the pick took (the page is reloading) or there was nothing to do.
	* Choosing what this browser already runs on does nothing, so a browser
	* that follows the workspace default keeps following it. Picking Comfy
	* Cloud while following a default is this browser's own choice: it wins
	* over the default, until `followWorkspace` drops it.
	*/
	async function pick(deploymentId) {
		const id = workspaceStore.workspaceId;
		if (!id || state.value.phase !== "ready") return null;
		if (deploymentId === pickedDeploymentId.value) return null;
		return pickAndReload(id, deploymentId);
	}
	function runsOnComfyCloud() {
		if (listingRefused.value) return true;
		return isVisible.value && pickedDeploymentId.value === null;
	}
	async function pickFromLink(deploymentId) {
		const id = workspaceStore.workspaceId;
		if (!id || state.value.phase === "switching") return { kind: "unchanged" };
		let timeout;
		if (!await Promise.race([loadOnce().then(() => true), new Promise((resolve) => {
			timeout = setTimeout(() => resolve(false), 45e3);
		})]).finally(() => clearTimeout(timeout))) return { kind: "timedOut" };
		if (workspaceStore.workspaceId !== id || isSwitching.value) return { kind: "unchanged" };
		if (deploymentId === null ? runsOnComfyCloud() : deploymentId === pickedDeploymentId.value) return { kind: "unchanged" };
		return pickLinkAndReload(id, deploymentId);
	}
	async function pickLinkAndReload(workspaceId, deploymentId) {
		dispatch({
			type: "switchStarted",
			target: deploymentId
		});
		const controller = new AbortController();
		let timeout;
		const selection = (deploymentId === null ? workspaceApi.clearDeployment(workspaceId, { signal: controller.signal }) : workspaceApi.pickDeployment(workspaceId, { deployment_id: deploymentId }, controller.signal)).then(() => ({ kind: "picked" }), (error) => ({
			kind: "refused",
			message: errorMessage(error)
		}));
		const outcome = await Promise.race([selection, new Promise((resolve) => {
			timeout = setTimeout(() => {
				resolve({ kind: "timedOut" });
				controller.abort();
			}, DEPLOYMENT_LISTING_BACKSTOP_MS);
		})]).finally(() => clearTimeout(timeout));
		if (workspaceStore.workspaceId !== workspaceId) return { kind: "unchanged" };
		if (outcome.kind === "picked") reloadOnto(workspaceId, deploymentId);
		else dispatch({ type: "switchFailed" });
		return outcome;
	}
	async function pickAndReload(workspaceId, deploymentId) {
		dispatch({
			type: "switchStarted",
			target: deploymentId
		});
		try {
			if (deploymentId === null) await workspaceApi.clearDeployment(workspaceId);
			else await workspaceApi.pickDeployment(workspaceId, { deployment_id: deploymentId });
		} catch (err) {
			dispatch({ type: "switchFailed" });
			return errorMessage(err);
		}
		reloadOnto(workspaceId, deploymentId);
		return null;
	}
	async function followInPlace(workspaceId) {
		dispatch({
			type: "switchStarted",
			target: pickedDeploymentId.value
		});
		try {
			await workspaceApi.clearDeployment(workspaceId, { follow: "workspace" });
		} catch (err) {
			dispatch({ type: "switchFailed" });
			return errorMessage(err);
		}
		lastApplied = latestRequest;
		dispatch({ type: "followedInPlace" });
		await load();
		return null;
	}
	/**
	* Drop this browser's own pick so it runs on whatever the workspace says
	* (its default deployment, or Comfy Cloud), then reload. Resolves like `pick`.
	*/
	async function followWorkspace() {
		const id = workspaceStore.workspaceId;
		if (!id || state.value.phase !== "ready") return null;
		if (followsWorkspace.value) return null;
		if (defaultDeploymentId.value === pickedDeploymentId.value) return followInPlace(id);
		dispatch({
			type: "switchStarted",
			target: defaultDeploymentId.value
		});
		try {
			await workspaceApi.clearDeployment(id, { follow: "workspace" });
		} catch (err) {
			dispatch({ type: "switchFailed" });
			return errorMessage(err);
		}
		reloadOnto(id, defaultDeploymentId.value);
		return null;
	}
	/** True when this default would change what this browser runs on. */
	function defaultMovesThisBrowser(deploymentId) {
		return followsWorkspace.value && deploymentId !== pickedDeploymentId.value;
	}
	/**
	* Set the workspace's default deployment (owner only), or clear it with null.
	* Members with no pick of their own move to it at their next boot. This
	* browser reloads only when it has no pick of its own, since only then
	* does the new default change what it runs on. Otherwise the new default
	* shows at once and the listing is refreshed to confirm it; a failed
	* refresh keeps the new default on screen, since the server has it, and a
	* listing asked for before the change is dropped when it lands.
	* Resolves to the server's refusal, or null when the default took.
	*/
	async function setDefault(deploymentId) {
		const id = workspaceStore.workspaceId;
		if (!id || state.value.phase !== "ready") return null;
		if (deploymentId === (defaultDeploymentId.value ?? goneDefaultDeploymentId.value)) return null;
		dispatch({
			type: "switchStarted",
			target: pickedDeploymentId.value
		});
		try {
			if (deploymentId === null) await workspaceApi.clearDefaultDeployment(id);
			else await workspaceApi.setDefaultDeployment(id, { deployment_id: deploymentId });
		} catch (err) {
			dispatch({ type: "switchFailed" });
			return errorMessage(err);
		}
		if (defaultMovesThisBrowser(deploymentId)) {
			reloadOnto(id, deploymentId);
			return null;
		}
		lastApplied = latestRequest;
		dispatch({
			type: "defaultChanged",
			defaultDeploymentId: deploymentId
		});
		await load();
		return null;
	}
	return {
		state,
		deployments,
		pickedDeploymentId,
		pickedDeployment,
		goneDeployment,
		pickSource,
		defaultDeploymentId,
		goneDefaultDeploymentId,
		defaultDeployment,
		followsWorkspace,
		canSetDefault,
		isVisible,
		isSwitching,
		listingRefused,
		bootDeployment,
		changeSinceBoot,
		unsupportedPackFor,
		switcherOpenAsks,
		load,
		loadOnce,
		followStart,
		bootOnComfyCloud,
		forgetGonePick,
		pick,
		pickFromLink,
		followWorkspace,
		setDefault,
		defaultMovesThisBrowser,
		requestSwitcherOpen,
		switcherMounts
	};
});
async function listingEvent(workspaceId, startedDeploymentIds, retryDelaysMs, stillWanted, onFailure) {
	for (let attempt = 0;; attempt++) try {
		return loadedEvent(await workspaceApi.listDeployments(workspaceId, startedDeploymentIds));
	} catch (err) {
		if (!(attempt < retryDelaysMs.length) || !isTransient(err) || !stillWanted()) return loadFailure(err, onFailure);
		await new Promise((resolve) => setTimeout(resolve, retryDelaysMs[attempt]));
		if (!stillWanted()) return { type: "loadFailed" };
	}
}
/**
* A listing request that got no definite answer: no response (a network
* error or the request timeout), a 408 or 429, or a 5xx. A failure before
* the request (the sign-in step) is not retried.
*/
function isTransient(err) {
	if (!(err instanceof WorkspaceApiError)) return false;
	const { status } = err;
	return status === void 0 || status === 408 || status === 429 || status >= 500;
}
function gotNoResponse(err) {
	return err instanceof WorkspaceApiError && err.status === void 0;
}
function isSessionRefused(err) {
	return err instanceof WorkspaceApiError && err.status === 401;
}
function isRefused(err) {
	return err instanceof WorkspaceApiError && (err.status === 403 || err.status === 404);
}
function loadFailure(err, onFailure) {
	if (isRefused(err)) return { type: "loadRefused" };
	onFailure(err);
	return { type: "loadFailed" };
}
function errorMessage(err) {
	return err instanceof Error ? err.message : String(err);
}
export { readDeploymentHint as a, hasDeploymentLink as i, reloadForDeploymentSwitch as n, takeDeploymentSwitchLanding as r, useDeploymentPickStore as t };
