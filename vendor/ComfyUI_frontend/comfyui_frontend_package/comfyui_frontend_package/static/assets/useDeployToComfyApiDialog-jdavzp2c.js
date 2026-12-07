import "./rolldown-runtime-BRpiWFbD.js";
import { E as withModifiers, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, Lt as ref, O as Fragment, P as computed, R as createElementBlock, U as createVNode, Zt as toDisplayString, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { Wn as createReusableTemplate } from "./vendor-reka-ui-CdjMsLQH.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Video_default } from "./Video-B_Cs4ozq.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as DialogTitle_default } from "./DialogTitle-B0XWzFI2.js";
import { t as useExternalLink } from "./useExternalLink-NF1bMG6w.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { D as union, O as unknown, S as object, T as string, k as url, l as array, w as record, x as number } from "./vendor-zod-D92eNrQO.js";
import { t as useAuthDialogs } from "./useAuthDialogs-CyehrMv1.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { gt as zDeployToCloudError, st as zCreateDeployBundleResponse } from "./requestTimeout-GIQqyddr.js";
import { n as api } from "./api-DTnuz4nY.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { a as tagPlatformUrl, i as platformSurfaceLink, n as platformLinkRel } from "./platformLink-CmNnauj3.js";
import { i as useAuthStore, p as useApiKeyAuthStore } from "./authStore-DmAXxuET.js";
import { t as downloadBlob } from "./downloadUtil-BdXvGyyC.js";
import { t as useCopyToClipboard } from "./useCopyToClipboard-ti-NZhzH.js";
import { t as DISTRIBUTION } from "./types-qcWAupLx.js";
import { n as handoffFileName, t as buildAgentHandoffDocument } from "./agentHandoff-BQXtv6r9.js";
import { n as useBriefCopy, t as openAgentApp } from "./agentApps-DzHT0O_D.js";
import { N as useModelToNodeStore, P as matchesWidgetName } from "./assetsStore-l_XrSCSE.js";
import { r as isModelFileName } from "./missingModelScan-Go0nj2oh.js";
import { Yt as getCnrIdFromProperties } from "./litegraph-CwPlehmj.js";
import { i as collectReachableSubgraphDefinitions, s as parseFlattenableSubgraphDefinitions } from "./comboWidgetInventory-DdlVeZs0.js";
import { n as DEPLOY_VIDEO_POSTER_SRC, r as DEPLOY_VIDEO_SOURCES } from "./constants-KJLdy0M4.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
// src/platform/workflow/deploy/api/installationBundleApi.ts
var BUNDLE_TIMEOUT_MS = 9e4;
var zBundleCreated = zCreateDeployBundleResponse.extend({ url: url({ protocol: /^https$/ }) });
var REASON_BY_ERROR_CODE = {
	missing_credentials: "unauthorized",
	unauthorized: "unauthorized",
	invalid_api_key_format: "unauthorized",
	too_many_bundles: "too_many_bundles",
	too_large: "too_large",
	offline: "offline",
	builder_busy: "busy",
	builder_unavailable: "unavailable",
	builder_rejected: "invalid_request",
	invalid_body: "invalid_request",
	multiple_credentials: "invalid_request"
};
async function readJson(response) {
	try {
		return await response.json();
	} catch {
		return;
	}
}
function failureReason(status, body) {
	const parsed = zDeployToCloudError.safeParse(body);
	if (parsed.success) return REASON_BY_ERROR_CODE[parsed.data.error];
	if (status === 413) return "too_large";
	return status < 500 ? "invalid_request" : "unavailable";
}
async function postBundle(credential, request) {
	try {
		return {
			ok: true,
			response: await api.fetchApi("/deploy/bundle", {
				method: "POST",
				headers: {
					...credential,
					"Content-Type": "application/json"
				},
				body: JSON.stringify(request),
				timeoutMs: BUNDLE_TIMEOUT_MS
			})
		};
	} catch (cause) {
		return {
			ok: false,
			cause
		};
	}
}
async function uploadBundle(credential, request) {
	const sent = await postBundle(credential, request);
	if (!sent.ok) return {
		ok: false,
		reason: "unavailable",
		cause: sent.cause
	};
	const body = await readJson(sent.response);
	if (!sent.response.ok) return {
		ok: false,
		reason: failureReason(sent.response.status, body),
		cause: body
	};
	const created = zBundleCreated.safeParse(body);
	return created.success ? {
		ok: true,
		url: created.data.url
	} : {
		ok: false,
		reason: "unavailable",
		cause: created.error
	};
}
async function createInstallationBundle(credential, workflow) {
	const bundle = await uploadBundle(credential, { workflow });
	if (!workflow || bundle.ok || bundle.reason !== "too_large") return bundle;
	return uploadBundle(credential, {});
}
// src/platform/workflow/deploy/composables/useInstallationDeploy.ts
var FAILURE_MESSAGE_KEY = {
	unauthorized: "deployToComfyApi.bundleUnauthorized",
	too_many_bundles: "deployToComfyApi.bundleTooMany",
	too_large: "deployToComfyApi.bundleTooLarge",
	offline: "deployToComfyApi.bundleUnavailable",
	busy: "deployToComfyApi.bundleBusy",
	unavailable: "deployToComfyApi.bundleUnavailable",
	invalid_request: "deployToComfyApi.bundleRejected"
};
var REPORTED_REASONS = /* @__PURE__ */ new Set(["unavailable", "invalid_request"]);
function useInstallationDeploy() {
	const authStore = useAuthStore();
	const apiKeyAuthStore = useApiKeyAuthStore();
	const workflowStore = useWorkflowStore();
	const { showSignInDialog } = useAuthDialogs();
	const toast = useToast();
	const state = ref({ status: "idle" });
	function captureOpenWorkflow() {
		const workflow = workflowStore.activeWorkflow;
		workflow?.changeTracker.prepareForSave();
		return workflow?.activeState;
	}
	async function workspaceToken() {
		try {
			return {
				ok: true,
				token: await authStore.getWorkspaceAuthToken()
			};
		} catch (cause) {
			return {
				ok: false,
				cause
			};
		}
	}
	async function promptSignIn() {
		try {
			return {
				ok: true,
				signedIn: await showSignInDialog()
			};
		} catch (cause) {
			return {
				ok: false,
				cause
			};
		}
	}
	async function deployCredential() {
		const owner = authStore.currentUserIdentity();
		const workspace = await workspaceToken();
		if (!workspace.ok) return {
			ok: false,
			reason: "unavailable",
			cause: workspace.cause
		};
		if (workspace.token) return {
			ok: true,
			header: { Authorization: `Bearer ${workspace.token}` },
			owner
		};
		if (authStore.isAuthenticated) return {
			ok: false,
			reason: "unauthorized"
		};
		const apiKeyHeader = apiKeyAuthStore.getAuthHeader();
		return apiKeyHeader ? {
			ok: true,
			header: apiKeyHeader,
			owner
		} : {
			ok: false,
			reason: "signed_out"
		};
	}
	async function signedInCredential() {
		const credential = await deployCredential();
		if (credential.ok || credential.reason !== "signed_out") return credential;
		const prompt = await promptSignIn();
		if (!prompt.ok) return {
			ok: false,
			reason: "unavailable",
			cause: prompt.cause
		};
		if (!prompt.signedIn) return credential;
		const retried = await deployCredential();
		if (retried.ok || retried.reason !== "signed_out") return retried;
		return {
			ok: false,
			reason: "unauthorized"
		};
	}
	function notifyFailure(reason, cause) {
		if (REPORTED_REASONS.has(reason)) reportError(cause ?? reason, {
			errorType: "error_creating_installation_bundle",
			surface: "platform",
			context: { reason }
		});
		toast.error(t(FAILURE_MESSAGE_KEY[reason]));
	}
	function stopUploading() {
		state.value = { status: "idle" };
	}
	function fail(failure) {
		if (failure.reason !== "signed_out") notifyFailure(failure.reason, failure.cause);
		stopUploading();
	}
	async function deploy() {
		const workflow = captureOpenWorkflow();
		state.value = { status: "uploading" };
		const credential = await signedInCredential();
		if (!credential.ok) return fail(credential);
		const { owner } = credential;
		if (owner !== authStore.currentUserIdentity()) return stopUploading();
		const bundle = await createInstallationBundle(credential.header, workflow);
		if (owner !== authStore.currentUserIdentity()) return stopUploading();
		if (!bundle.ok) return fail(bundle);
		state.value = {
			status: "ready",
			url: tagPlatformUrl(bundle.url, "deploy-installation-button")
		};
	}
	return {
		state,
		deploy
	};
}
// src/platform/workflow/deploy/components/DeployInstallationButton.vue
var DeployInstallationButton_default = /* @__PURE__ */ defineComponent({
	__name: "DeployInstallationButton",
	emits: ["opened"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const { state, deploy } = useInstallationDeploy();
		function track(buttonId) {
			useTelemetry()?.trackUiButtonClicked({
				button_id: buttonId,
				element_group: "deploy_to_comfy_api"
			});
		}
		function openBuilder() {
			track("deploy_to_comfy_api_builder_opened");
			emit("opened");
		}
		async function deployInstallation() {
			track("deploy_to_comfy_api_platform_clicked");
			await deploy();
		}
		return (_ctx, _cache) => {
			return unref(state).status === "ready" ? (openBlock(), createBlock(unref(Button_default), {
				key: 0,
				variant: "inverted",
				size: "lg",
				class: "w-full @xl:w-auto",
				as: "a",
				href: unref(state).url,
				target: "_blank",
				rel: unref(platformLinkRel)(),
				"data-testid": "deploy-to-comfy-api-open-builder",
				onClick: openBuilder,
				onAuxclick: withModifiers(openBuilder, ["middle"])
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("deployToComfyApi.openBuilder")) + " ", 1), _cache[0] || (_cache[0] = createBaseVNode("i", {
					class: "icon-[lucide--square-arrow-out-up-right]",
					"aria-hidden": "true"
				}, null, -1))]),
				_: 1
			}, 8, ["href", "rel"])) : (openBlock(), createBlock(unref(Button_default), {
				key: 1,
				variant: "inverted",
				size: "lg",
				class: "w-full @xl:w-auto",
				loading: unref(state).status === "uploading",
				"data-testid": "deploy-to-comfy-api-platform",
				onClick: deployInstallation
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("deployToComfyApi.deployOnPlatform")), 1)]),
				_: 1
			}, 8, ["loading"]));
		};
	}
});
// src/platform/workflow/deploy/utils/buildInputs.ts
function widgetStrings(values) {
	if (!values) return [];
	return (Array.isArray(values) ? values : Object.values(values)).filter((value) => typeof value === "string");
}
function embeddedModelNames(properties) {
	const models = properties?.models;
	if (!Array.isArray(models)) return [];
	return models.flatMap((model) => typeof model === "object" && model !== null && "name" in model && typeof model.name === "string" ? [model.name] : []);
}
var CORE_PACK_ID = "comfy-core";
function recordedPack(properties) {
	const id = getCnrIdFromProperties(properties);
	if (!id || id === CORE_PACK_ID) return void 0;
	const version = properties?.ver;
	return typeof version === "string" && version ? {
		id,
		version
	} : { id };
}
var zNode = object({
	id: union([string(), number()]),
	type: string(),
	widgets_values: union([array(unknown()), record(string(), unknown())]).optional().catch(void 0),
	properties: record(string(), unknown()).optional().catch(void 0)
});
function parseNodes(nodes) {
	return nodes.flatMap((node) => {
		const parsed = zNode.safeParse(node);
		return parsed.success ? [parsed.data] : [];
	});
}
var zWorkflowShape = object({
	nodes: array(unknown()).catch([]),
	definitions: object({ subgraphs: array(unknown()).catch([]) }).catch({ subgraphs: [] })
});
function workflowParts(graph) {
	const parsed = zWorkflowShape.safeParse(graph);
	if (!parsed.success) return {
		roots: [],
		subgraphs: []
	};
	return {
		roots: parseNodes(parsed.data.nodes),
		subgraphs: parseFlattenableSubgraphDefinitions(parsed.data.definitions.subgraphs, parseNodes)
	};
}
function loaderModelValues(values, inputs) {
	if (!values) return [];
	if (Array.isArray(values)) return widgetStrings(values).filter(isModelFileName);
	return Object.entries(values).flatMap(([name, value]) => inputs.some((selector) => matchesWidgetName(name, selector)) && typeof value === "string" && value ? [value] : []);
}
function modelNames(node, modelInputsFor) {
	const embedded = embeddedModelNames(node.properties);
	const inputs = modelInputsFor(node.type);
	if (!inputs.length) return embedded;
	return [...embedded, ...loaderModelValues(node.widgets_values, inputs)];
}
function deriveBuildInputs(graph, workflow, modelInputsFor = () => []) {
	const { roots, subgraphs } = workflowParts(graph);
	const definitions = collectReachableSubgraphDefinitions(roots, subgraphs);
	const subgraphIds = new Set(definitions.map((definition) => definition.id));
	const nodes = [...roots, ...definitions.flatMap((definition) => parseNodes(definition.nodes))];
	const nodeClasses = /* @__PURE__ */ new Set();
	const packVersions = /* @__PURE__ */ new Map();
	const models = /* @__PURE__ */ new Set();
	for (const node of nodes) {
		if (!subgraphIds.has(node.type)) nodeClasses.add(node.type);
		const pack = recordedPack(node.properties);
		if (pack) {
			const versions = packVersions.get(pack.id) ?? /* @__PURE__ */ new Set();
			if (pack.version) versions.add(pack.version);
			packVersions.set(pack.id, versions);
		}
		for (const name of modelNames(node, modelInputsFor)) models.add(name);
	}
	const collator = new Intl.Collator("en");
	function sorted(values) {
		return [...values].sort((a, b) => collator.compare(a, b));
	}
	return {
		workflowName: workflow.name,
		workflowFileName: workflow.fileName,
		nodeClasses: sorted(nodeClasses),
		nodePacks: [...packVersions].map(([id, versions]) => ({
			id,
			versions: sorted(versions)
		})).sort((a, b) => collator.compare(a.id, b.id)),
		models: sorted(models)
	};
}
// src/platform/workflow/deploy/composables/useAgentHandoff.ts
var UNTITLED_WORKFLOW_NAME = "workflow";
function useAgentHandoff(distribution = DISTRIBUTION) {
	const workflowStore = useWorkflowStore();
	const toast = useToast();
	const modelToNodeStore = useModelToNodeStore();
	const { copyToClipboard } = useCopyToClipboard();
	function modelInputsByLoader() {
		modelToNodeStore.registerDefaults();
		const inputs = /* @__PURE__ */ new Map();
		for (const providers of Object.values(modelToNodeStore.modelToNodeMap)) for (const { nodeDef, key } of providers ?? []) {
			if (!key) continue;
			const keys = inputs.get(nodeDef.name) ?? [];
			if (!keys.includes(key)) inputs.set(nodeDef.name, [...keys, key]);
		}
		return inputs;
	}
	function snapshot() {
		const workflow = workflowStore.activeWorkflow;
		workflow?.changeTracker.prepareForSave();
		const name = workflow?.filename.replace(/\.json$/i, "") || UNTITLED_WORKFLOW_NAME;
		const graph = workflow?.activeState ?? {};
		const loaders = modelInputsByLoader();
		return {
			graph,
			inputs: deriveBuildInputs(graph, {
				name,
				fileName: handoffFileName(name)
			}, (nodeType) => loaders.get(nodeType) ?? [])
		};
	}
	function captureInputs() {
		return snapshot().inputs;
	}
	function prepareHandoff() {
		const { graph, inputs } = snapshot();
		return {
			brief: buildAgentHandoffDocument({
				distribution,
				inputs
			}),
			downloadWorkflow() {
				if (distribution !== "cloud") return;
				downloadBlob(inputs.workflowFileName, new Blob([JSON.stringify(graph, null, 2)], { type: "application/json" }));
			}
		};
	}
	function reportHandoffFailure(error, errorType) {
		reportError(error, {
			errorType,
			surface: "platform"
		});
		toast.error(t("g.error"), {
			description: t("deployToComfyApi.briefFailed"),
			duration: 5e3
		});
	}
	async function copyBrief() {
		try {
			const { brief, downloadWorkflow } = prepareHandoff();
			if (!await copyToClipboard(brief, { toastOnSuccess: false })) {
				reportError(/* @__PURE__ */ new Error("The clipboard refused the brief"), {
					errorType: "error_copying_deploy_agent_brief",
					surface: "platform"
				});
				return false;
			}
			downloadWorkflow();
			return true;
		} catch (error) {
			reportHandoffFailure(error, "error_copying_deploy_agent_brief");
			return false;
		}
	}
	function openBriefIn(app) {
		try {
			const { brief, downloadWorkflow } = prepareHandoff();
			downloadWorkflow();
			openAgentApp(app, brief);
		} catch (error) {
			reportHandoffFailure(error, "error_opening_deploy_agent_brief");
		}
	}
	return {
		captureInputs,
		copyBrief,
		openBriefIn
	};
}
// src/platform/workflow/deploy/components/DeployToComfyApiCard.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "@container w-[min(640px,calc(100vw-2rem))]" };
var _hoisted_2 = {
	"data-testid": "deploy-to-comfy-api-card",
	class: "relative max-h-[85dvh] overflow-y-auto rounded-2xl border bg-background shadow-2xl"
};
var _hoisted_3 = { class: "p-2" };
var _hoisted_4 = { class: "flex flex-col gap-9 p-6 @xl:gap-6 @xl:p-9" };
var _hoisted_5 = { class: "flex flex-col gap-4" };
var _hoisted_6 = { class: "my-0 text-sm/5 text-muted-foreground" };
var _hoisted_7 = {
	class: "my-0 text-sm/5 text-muted-foreground",
	"data-testid": "deploy-to-comfy-api-summary"
};
var _hoisted_8 = { class: "flex flex-col-reverse gap-2.5 @xl:flex-row @xl:items-center @xl:justify-end" };
// src/platform/workflow/deploy/components/DeployToComfyApiCard.vue
var DeployToComfyApiCard_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	__name: "DeployToComfyApiCard",
	props: {
		videoSources: { default: () => [] },
		posterSrc: { default: "" },
		deploysInstallation: {
			type: Boolean,
			default: false
		}
	},
	emits: ["done", "dismiss"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const { t } = useI18n();
		const { buildDocsUrl } = useExternalLink();
		const { captureInputs, copyBrief } = useAgentHandoff();
		const [DefineDocsLink, ReuseDocsLink] = createReusableTemplate();
		const { isCopying, copied, copyWith } = useBriefCopy();
		const docsUrl = buildDocsUrl("/development/overview", {
			campaign: "deploy_card",
			includeLocale: true
		});
		const inputs = captureInputs();
		const platformUrl = computed(() => platformSurfaceLink("/profile/deploy?onboarding=comfy_api", "deploy-to-comfy-api-card"));
		const summary = computed(() => [
			t("deployToComfyApi.summaryPacks", inputs.nodePacks.length),
			t("deployToComfyApi.summaryModels", inputs.models.length),
			t("deployToComfyApi.summaryClasses", inputs.nodeClasses.length)
		].join(" · "));
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock(Fragment, null, [createVNode(unref(DefineDocsLink), null, {
				default: withCtx(() => [createVNode(unref(Button_default), {
					variant: "link",
					size: "link",
					class: "w-fit",
					as: "a",
					href: unref(docsUrl),
					target: "_blank",
					rel: "noopener noreferrer"
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("deployToComfyApi.readDocs")) + " ", 1), _cache[4] || (_cache[4] = createBaseVNode("i", {
						"aria-hidden": "true",
						class: "icon-[lucide--square-arrow-out-up-right]"
					}, null, -1))]),
					_: 1
				}, 8, ["href"])]),
				_: 1
			}), createBaseVNode("div", _hoisted_1, [createBaseVNode("div", _hoisted_2, [
				createVNode(unref(Button_default), {
					variant: "muted-textonly",
					size: "icon",
					"aria-label": _ctx.$t("g.close"),
					class: "absolute top-3 right-3 z-20",
					onClick: _cache[0] || (_cache[0] = ($event) => emit("dismiss"))
				}, {
					default: withCtx(() => [..._cache[5] || (_cache[5] = [createBaseVNode("i", { class: "icon-[lucide--x]" }, null, -1)])]),
					_: 1
				}, 8, ["aria-label"]),
				createBaseVNode("div", _hoisted_3, [createVNode(unref(Video_default), {
					sources: __props.videoSources,
					"poster-src": __props.posterSrc,
					autoplay: "",
					muted: "",
					loop: "",
					"plays-inline": "",
					"playback-labels": {
						play: _ctx.$t("g.play"),
						pause: _ctx.$t("g.pause")
					},
					"data-testid": "deploy-to-comfy-api-video",
					class: "aspect-video w-full rounded-lg object-cover"
				}, {
					fallback: withCtx(() => [..._cache[6] || (_cache[6] = [createBaseVNode("div", {
						"data-testid": "deploy-to-comfy-api-video-placeholder",
						class: "grid aspect-video w-full place-items-center rounded-lg bg-secondary"
					}, [createBaseVNode("span", {
						class: "grid size-16 place-items-center rounded-full border border-foreground/30 bg-foreground/10",
						"aria-hidden": "true"
					}, [createBaseVNode("i", { class: "icon-[lucide--play] size-6" })])], -1)])]),
					_: 1
				}, 8, [
					"sources",
					"poster-src",
					"playback-labels"
				])]),
				createBaseVNode("section", _hoisted_4, [createBaseVNode("div", _hoisted_5, [
					createVNode(unref(DialogTitle_default), { class: "my-0 text-xl @xl:text-2xl" }, {
						default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("deployToComfyApi.title")), 1)]),
						_: 1
					}),
					createBaseVNode("p", _hoisted_6, toDisplayString(_ctx.$t("deployToComfyApi.body")), 1),
					createBaseVNode("p", _hoisted_7, toDisplayString(summary.value), 1),
					createVNode(unref(ReuseDocsLink), { class: "@xl:hidden" })
				]), createBaseVNode("footer", _hoisted_8, [
					createVNode(unref(ReuseDocsLink), { class: "hidden @xl:mr-auto @xl:inline-flex" }),
					createVNode(unref(Button_default), {
						variant: "secondary",
						size: "lg",
						class: "w-full @xl:w-auto",
						"data-testid": "deploy-to-comfy-api-agent",
						loading: unref(isCopying),
						onClick: _cache[1] || (_cache[1] = ($event) => unref(copyWith)(unref(copyBrief)))
					}, {
						default: withCtx(() => [unref(copied) ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [_cache[7] || (_cache[7] = createBaseVNode("i", {
							class: "icon-[lucide--check]",
							"aria-hidden": "true"
						}, null, -1)), createTextVNode(" " + toDisplayString(_ctx.$t("deployToComfyApi.copied")), 1)], 64)) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [_cache[8] || (_cache[8] = createBaseVNode("i", {
							class: "icon-[lucide--copy]",
							"aria-hidden": "true"
						}, null, -1)), createTextVNode(" " + toDisplayString(_ctx.$t("deployToComfyApi.deployWithAgent")), 1)], 64))]),
						_: 1
					}, 8, ["loading"]),
					__props.deploysInstallation ? (openBlock(), createBlock(DeployInstallationButton_default, {
						key: 0,
						onOpened: _cache[2] || (_cache[2] = ($event) => emit("done"))
					})) : (openBlock(), createBlock(unref(Button_default), {
						key: 1,
						variant: "inverted",
						size: "lg",
						class: "w-full @xl:w-auto",
						as: "a",
						href: platformUrl.value,
						target: "_blank",
						rel: unref(platformLinkRel)(),
						"data-testid": "deploy-to-comfy-api-platform",
						onClick: _cache[3] || (_cache[3] = ($event) => emit("done"))
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("deployToComfyApi.deployOnPlatform")), 1)]),
						_: 1
					}, 8, ["href", "rel"]))
				])])
			])])], 64);
		};
	}
});
// src/platform/workflow/deploy/composables/useDeployToComfyApiDialog.ts
var DIALOG_KEY = "global-deploy-to-comfy-api";
function useDeployToComfyApiDialog() {
	const dialogStore = useDialogStore();
	function hide() {
		dialogStore.closeDialog({ key: DIALOG_KEY });
	}
	function show({ deploysInstallation } = {}) {
		dialogStore.showDialog({
			key: DIALOG_KEY,
			component: DeployToComfyApiCard_default,
			props: {
				videoSources: DEPLOY_VIDEO_SOURCES,
				posterSrc: DEPLOY_VIDEO_POSTER_SRC,
				deploysInstallation,
				onDone: hide,
				onDismiss: hide
			},
			dialogComponentProps: {
				dismissOnPointerDownOutside: true,
				headless: true
			}
		});
	}
	return {
		show,
		hide
	};
}
export { useDeployToComfyApiDialog };
