import { r as __name } from "./rolldown-runtime-BRpiWFbD.js";
import { J as isComboInputSpec } from "./workflowService-D_zplbSg.js";
import { dn as resolveActivePromotedWidgetConsumers, ln as buildPromotedWidgetExecutionSources, sn as resolvePromotedWidgetSource, un as hasActivePromotedWidgetConsumer } from "./litegraph-CwPlehmj.js";
import { t as groupBy } from "./groupBy-BROZt9Mq.js";
import { v as resolveComboValues } from "./litegraphUtil-DXmsMHBb.js";
import { t as useBillingContext } from "./useBillingContext-D5ZiGR-n.js";
import { i as useNodeDefStore } from "./nodeDefStore-Co79OQLa.js";
import { g as clearPreservedQuery, h as capturePreservedQuery, m as PRESERVED_QUERY_NAMESPACES, t as useTeamWorkspaceStore, v as hydratePreservedQuery, y as mergePreservedQueryIntoQuery } from "./teamWorkspaceStore-CSah9ulw.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, L as createCommentVNode, O as Fragment, R as createElementBlock, U as createVNode, Zt as toDisplayString, c as useRoute, ft as renderList, l as useRouter, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as isObject } from "./isObject-D5BYTiTQ.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { Ct as LGraphEventMode, S as isExecutionPathActive, g as getNodeByExecutionId, p as getExecutionIdByNode, t as collectAllNodes } from "./graphTraversalUtil-DQ0GPUCP.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
import { l as getComfyPlatformBaseUrl, t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { u as paymentIntentSourceForAddCreditsClick } from "./checkoutJourney-DZjESAj8.js";
import { t as useBillingCapabilities } from "./useBillingCapabilities-Bg_ipG6r.js";
import { t as useBillingDialogs } from "./useBillingDialogs-djulJQA5.js";
import { t as AppDialogPanel_default } from "./AppDialogPanel-CAdgkyC8.js";
import { n as parseAnnotatedPath } from "./createAnnotatedPath-D5CVF9Gx.js";
import { t as useAuthDialogs } from "./useAuthDialogs-CyehrMv1.js";
import { t as useWorkspaceSwitch } from "./useWorkspaceSwitch-D7Wa6c9k.js";
import { t as resolveWidgetValueAsset } from "./resolveWidgetValueAsset-C3xr9Wyl.js";
// src/platform/billing/components/PersonalWalletCreditsDialog.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "m-0 text-sm text-muted-foreground" };
var _hoisted_2 = {
	key: 0,
	class: "m-0 mt-4 flex list-none flex-col gap-2 p-0"
};
// src/platform/billing/components/PersonalWalletCreditsDialog.vue
var PersonalWalletCreditsDialog_default = /* @__PURE__ */ defineComponent({
	__name: "PersonalWalletCreditsDialog",
	props: {
		credential: {},
		teamWorkspaces: {},
		teamApiKeysUrl: {},
		onSwitchWorkspace: { type: Function },
		onAddCredits: { type: Function },
		onClose: { type: Function }
	},
	setup(__props) {
		return (_ctx, _cache) => {
			return openBlock(), createBlock(AppDialogPanel_default, {
				size: "compact",
				"data-testid": "personal-wallet-credits-message",
				onClose: __props.onClose
			}, {
				title: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("credits.personalWallet.title")), 1)]),
				footer: withCtx(() => [__props.credential === "api_key" ? (openBlock(), createBlock(unref(Button_default), {
					key: 0,
					as: "a",
					href: __props.teamApiKeysUrl,
					target: "_blank",
					rel: "noopener",
					variant: "secondary",
					size: "lg",
					class: "no-underline"
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("credits.personalWallet.createTeamApiKey")) + " ", 1), _cache[0] || (_cache[0] = createBaseVNode("i", { class: "icon-[lucide--external-link]" }, null, -1))]),
					_: 1
				}, 8, ["href"])) : createCommentVNode("", true), __props.credential === "api_key" || __props.teamWorkspaces.length === 0 ? (openBlock(), createBlock(unref(Button_default), {
					key: 1,
					variant: "primary",
					size: "lg",
					onClick: __props.onAddCredits
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("credits.personalWallet.addCredits")), 1)]),
					_: 1
				}, 8, ["onClick"])) : createCommentVNode("", true)]),
				default: withCtx(() => [createBaseVNode("p", _hoisted_1, toDisplayString(__props.credential === "api_key" ? _ctx.$t("credits.personalWallet.apiKeyDescription") : __props.teamWorkspaces.length > 0 ? _ctx.$t("credits.personalWallet.sessionDescription") : _ctx.$t("credits.personalWallet.sessionNoTeamsDescription")), 1), __props.credential === "session" && __props.teamWorkspaces.length > 0 ? (openBlock(), createElementBlock("ul", _hoisted_2, [(openBlock(true), createElementBlock(Fragment, null, renderList(__props.teamWorkspaces, (workspace) => {
					return openBlock(), createElementBlock("li", { key: workspace.id }, [createVNode(unref(Button_default), {
						variant: "secondary",
						size: "lg",
						class: "w-full",
						onClick: ($event) => __props.onSwitchWorkspace(workspace.id)
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("credits.personalWallet.switchTo", { workspaceName: workspace.name })), 1)]),
						_: 2
					}, 1032, ["onClick"])]);
				}), 128))])) : createCommentVNode("", true)]),
				_: 1
			}, 8, ["onClose"]);
		};
	}
});
// src/platform/billing/subscription/composables/useTopUpUrlLoader.ts
var NAMESPACE = PRESERVED_QUERY_NAMESPACES.TOPUP;
var OUT_OF_CREDITS = "out_of_credits";
/**
* Carries an out-of-credits top-up across a workspace switch's page reload,
* so the next boot opens it in the workspace the switch landed in.
*/
function setOutOfCreditsTopUpResume(resume) {
	if (resume) capturePreservedQuery(NAMESPACE, { topup: OUT_OF_CREDITS }, ["topup"]);
	else clearPreservedQuery(NAMESPACE);
}
/** What a `?topup=` value asks for, given whether its workspace link was refused. */
function topUpLinkAction({ param, workspaceLinkRefused }) {
	if (param === void 0) return "none";
	if (typeof param !== "string" || !param) return "strip";
	return workspaceLinkRefused ? "refuse" : "open";
}
/**
* Opens the credit top-up dialog from a `?topup=1` deep link, to send existing
* paid users straight to buying more credits (lifecycle emails).
*
* Gated to users who can top up; an ineligible user is a silent no-op with the
* param stripped. Fails closed when the link's `?workspace=` was refused, so a
* purchase never credits a workspace the link did not name. Survives the login
* redirect via the preserved-query system, like the pricing URL loader.
*/
function useTopUpUrlLoader() {
	const route = useRoute();
	const router = useRouter();
	const { showTopUpCreditsDialog } = useBillingDialogs();
	const { canTopUp, initialize } = useBillingCapabilities();
	const telemetry = useTelemetry();
	function stripParam(query) {
		const cleanQuery = { ...query };
		delete cleanQuery.topup;
		router.replace({ query: cleanQuery }).catch((error) => {
			console.warn("[useTopUpUrlLoader] Failed to clean URL params:", error);
		});
		clearPreservedQuery(NAMESPACE);
	}
	function openIfAllowed(param) {
		if (!canTopUp.value) return;
		if (param === OUT_OF_CREDITS) {
			showTopUpCreditsDialog({ isInsufficientCredits: true });
			return;
		}
		telemetry?.trackAddApiCreditButtonClicked({ source: "deep_link" });
		showTopUpCreditsDialog({ source: paymentIntentSourceForAddCreditsClick("deep_link") });
	}
	/** Reads `?topup=`, strips it, and opens the dialog when the gate allows. */
	async function loadTopUpFromUrl({ workspaceLinkRefused = false } = {}) {
		hydratePreservedQuery(NAMESPACE);
		const query = mergePreservedQueryIntoQuery(NAMESPACE, route.query) ?? route.query;
		const action = topUpLinkAction({
			param: query.topup,
			workspaceLinkRefused
		});
		if (action === "none") return;
		if (action === "open") await initialize();
		stripParam(query);
		if (action === "refuse") useToast().info(t("workspace.deepLinkTopUpRefused"));
		if (action === "open") openIfAllowed(query.topup);
	}
	return { loadTopUpFromUrl };
}
// src/platform/workspace/ports/workspaceCreditsSource.ts
function useWorkspaceCreditsSource() {
	const workspace = useTeamWorkspaceStore();
	const { switchWorkspace } = useWorkspaceSwitch();
	return {
		get teamWorkspaces() {
			return workspace.sharedWorkspaces;
		},
		switchWorkspace,
		switchToPersonalWorkspace: async () => {
			if (!await workspace.initialize().then(() => true, () => false)) return "failed";
			if (!workspace.personalWorkspace) return "active";
			if (!await switchWorkspace(workspace.personalWorkspace.id)) return "failed";
			return workspace.isSwitching ? "reloading" : "active";
		}
	};
}
// src/platform/billing/subscription/composables/useAccountPreconditionDialog.ts
var PERSONAL_WALLET_DIALOG_KEY = "personal-wallet-credits";
function subscriptionDialogOptions(context) {
	return {
		reason: context.source ?? "subscription_required",
		...context.creditsLocked !== void 0 && { creditsLocked: context.creditsLocked },
		...context.refusalType && { refusalType: context.refusalType },
		...context.runRefused && { runRefused: true },
		...context.googleSignInRequired && { googleSignInRequired: true }
	};
}
function useAccountPreconditionDialog() {
	const { showApiNodesSignInDialog } = useAuthDialogs();
	const { showSubscriptionRequiredDialog, showTopUpCreditsDialog } = useBillingDialogs();
	const dialogStore = useDialogStore();
	function closePersonalWalletDialog() {
		dialogStore.closeDialog({ key: PERSONAL_WALLET_DIALOG_KEY });
	}
	function showTopUpForExhaustedBalance(context) {
		const { fetchStatus, fetchBalance } = useBillingContext();
		Promise.allSettled([fetchStatus(), fetchBalance()]);
		showTopUpCreditsDialog({
			isInsufficientCredits: true,
			...context.source && { source: context.source }
		});
	}
	function showPersonalWalletDialog(credential, context) {
		const creditsSource = useWorkspaceCreditsSource();
		closePersonalWalletDialog();
		dialogStore.showDialog({
			key: PERSONAL_WALLET_DIALOG_KEY,
			component: PersonalWalletCreditsDialog_default,
			props: {
				credential,
				teamWorkspaces: creditsSource.teamWorkspaces,
				teamApiKeysUrl: `${getComfyPlatformBaseUrl()}/profile/api-keys`,
				onSwitchWorkspace: async (workspaceId) => {
					if (await creditsSource.switchWorkspace(workspaceId)) closePersonalWalletDialog();
				},
				onAddCredits: async () => {
					setOutOfCreditsTopUpResume(true);
					const personalSwitch = await creditsSource.switchToPersonalWorkspace();
					if (personalSwitch === "reloading") return;
					setOutOfCreditsTopUpResume(false);
					if (personalSwitch === "failed") return;
					closePersonalWalletDialog();
					showTopUpForExhaustedBalance(context);
				},
				onClose: closePersonalWalletDialog
			},
			dialogComponentProps: { headless: true }
		});
	}
	async function open(precondition, context = {}) {
		switch (precondition) {
			case "sign_in":
				showApiNodesSignInDialog(context.nodeType ? [context.nodeType] : []);
				return true;
			case "subscription": return showSubscriptionRequiredDialog(subscriptionDialogOptions(context));
			case "credits":
				showTopUpForExhaustedBalance(context);
				return true;
			case "personal_wallet_session":
				showPersonalWalletDialog("session", context);
				return true;
			case "personal_wallet_api_key":
				showPersonalWalletDialog("api_key", context);
				return true;
		}
	}
	return { open };
}
// src/utils/jsonUtil.ts
function parseJsonWithNonFinite(text) {
	try {
		return JSON.parse(text);
	} catch {
		return JSON.parse(replaceNonFiniteTokens(text));
	}
}
var NON_FINITE_TOKEN = /(?<![\w.-])(?:-?Infinity|NaN)(?![\w.])/y;
function replaceNonFiniteTokens(text) {
	const parts = [];
	let inString = false;
	let segmentStart = 0;
	for (let index = 0; index < text.length; index++) {
		const char = text[index];
		if (inString && char === "\\") {
			index++;
			continue;
		}
		if (char === "\"") {
			inString = !inString;
			continue;
		}
		if (inString) continue;
		NON_FINITE_TOKEN.lastIndex = index;
		if (!NON_FINITE_TOKEN.test(text)) continue;
		parts.push(text.slice(segmentStart, index), "null");
		segmentStart = NON_FINITE_TOKEN.lastIndex;
		index = segmentStart - 1;
	}
	if (!parts.length) return text;
	console.warn("JSON contained non-finite numeric tokens (NaN/Infinity); they were replaced with null.");
	parts.push(text.slice(segmentStart));
	return parts.join("");
}
// src/platform/workflowErrors/missingMedia/missingMediaScan.ts
function isComboWidget(widget) {
	return widget.type === "combo";
}
/** The widget a user can actually edit. */
function isEditableValueOwner(node, widget) {
	const input = node.getSlotFromWidget(widget);
	if (input?.link != null) return false;
	if (!node.isSubgraphNode()) return true;
	return !!input?.widgetId && hasActivePromotedWidgetConsumer(node, input.name);
}
function mediaTypeFromSpec(spec) {
	if (!spec || !isComboInputSpec(spec)) return void 0;
	if (spec.video_upload) return "video";
	if (spec.image_upload || spec.animated_image_upload) return "image";
	if (spec.audio_upload) return "audio";
}
/**
* Scan combo widgets on media nodes for file values that may be missing.
*
* With the asset API enabled, `isMissing` is left `undefined` so
* `verifyMediaCandidates` resolves it against the asset listing on every
* backend. Without it, `isMissing` is resolved immediately from widget
* options unless an output annotation needs generated-history verification.
*/
function scanAllMediaCandidates(rootGraph) {
	const allNodes = collectAllNodes(rootGraph);
	const candidates = [];
	for (const node of allNodes) {
		if (!node.widgets?.length) continue;
		if (node.mode === LGraphEventMode.NEVER || node.mode === LGraphEventMode.BYPASS) continue;
		candidates.push(...scanNodeMediaCandidates(rootGraph, node));
	}
	return candidates;
}
function resolveMediaMissingState(widget, value) {
	if (useFeatureFlags().flags.assetsEnabled) return void 0;
	const options = resolveComboValues(widget);
	const { filepath, rootFolder } = parseAnnotatedPath(value);
	if (rootFolder !== "input") return options.includes(value) ? false : void 0;
	if (options.includes(value) || options.includes(filepath)) return false;
	return filepath.includes("/") ? void 0 : true;
}
/** Scan media; includeTemp is only for known deletions, not verification. */
function scanNodeMediaCandidates(rootGraph, node, { includeTemp = false } = {}) {
	if (!node.widgets?.length) return [];
	const executionId = getExecutionIdByNode(rootGraph, node);
	if (!executionId) return [];
	if (node.isUploading) return [];
	const nodeDefStore = useNodeDefStore();
	const candidates = [];
	for (const widget of node.widgets) {
		if (!isComboWidget(widget)) continue;
		const mediaType = mediaTypeFromSpec(nodeDefStore.getInputSpecForWidget(node, widget.name));
		if (!mediaType) continue;
		if (!isEditableValueOwner(node, widget)) continue;
		const value = widget.value;
		if (typeof value !== "string" || !value.trim()) continue;
		if (!includeTemp && parseAnnotatedPath(value).rootFolder === "temp") continue;
		const isMissing = resolveMediaMissingState(widget, value);
		const candidate = {
			nodeId: executionId,
			nodeType: (resolvePromotedWidgetSource(rootGraph, node, widget)?.sourceNode ?? node).type,
			widgetName: widget.name,
			mediaType,
			name: value,
			isMissing
		};
		if (node.isSubgraphNode()) {
			const consumers = resolveActivePromotedWidgetConsumers(node, widget.name);
			candidate.promotedSources = buildPromotedWidgetExecutionSources(executionId, consumers);
		}
		candidates.push(candidate);
	}
	return candidates;
}
function isMissingMediaCandidateScopeActive(rootGraph, candidate) {
	if (!rootGraph) return false;
	const executionId = String(candidate.nodeId);
	if (!isExecutionPathActive(rootGraph, executionId)) return false;
	const node = getNodeByExecutionId(rootGraph, executionId);
	if (!node) return false;
	const widget = node.widgets?.find((candidateWidget) => candidateWidget.name === candidate.widgetName);
	if (!widget) return false;
	return widget.value === candidate.name && isEditableValueOwner(node, widget);
}
function isMissingMediaCandidateActive(rootGraph, candidate) {
	return candidate.isMissing === true && isMissingMediaCandidateScopeActive(rootGraph, candidate);
}
/** Resolve pending candidates against the asset store, then a remote hash lookup when assets are enabled. */
async function verifyMediaCandidates(candidates, { signal } = {}) {
	if (signal?.aborted) return;
	const pending = candidates.filter((c) => c.isMissing === void 0);
	const firstRejection = (await Promise.allSettled(Object.entries(groupBy(pending, (p) => p.name)).map(async ([name, candidateGroup]) => {
		const asset = await resolveWidgetValueAsset(name, { signal });
		const isMissing = asset === void 0 ? void 0 : asset === null;
		for (const candidate of candidateGroup) candidate.isMissing = isMissing;
	}))).find((r) => r.status === "rejected");
	if (firstRejection && !signal?.aborted) throw firstRejection.reason;
}
/** Group confirmed-missing candidates by file name into view models. */
function groupCandidatesByName(candidates) {
	const map = /* @__PURE__ */ new Map();
	for (const c of candidates) {
		const existing = map.get(c.name);
		if (existing) existing.referencingNodes.push({
			nodeId: c.nodeId,
			nodeType: c.nodeType,
			widgetName: c.widgetName
		});
		else map.set(c.name, {
			name: c.name,
			mediaType: c.mediaType,
			representative: c,
			referencingNodes: [{
				nodeId: c.nodeId,
				nodeType: c.nodeType,
				widgetName: c.widgetName
			}]
		});
	}
	return Array.from(map.values());
}
/** Group confirmed-missing candidates by media type. */
function groupCandidatesByMediaType(candidates) {
	const grouped = groupBy(candidates, (c) => c.mediaType);
	return [
		"image",
		"video",
		"audio"
	].filter((t) => t in grouped).map((mediaType) => ({
		mediaType,
		items: groupCandidatesByName(grouped[mediaType])
	}));
}
// src/types/metadataTypes.ts
/**
* Tag names used in ComfyUI metadata
*/
var ComfyMetadataTags = /* @__PURE__ */ function(ComfyMetadataTags) {
	ComfyMetadataTags["PROMPT"] = "PROMPT";
	ComfyMetadataTags["WORKFLOW"] = "WORKFLOW";
	return ComfyMetadataTags;
}({});
var ASCII$1 = /* @__PURE__ */ function(ASCII) {
	ASCII[ASCII["GLTF"] = 1179937895] = "GLTF";
	ASCII[ASCII["JSON"] = 1313821514] = "JSON";
	ASCII[ASCII["OPEN_BRACE"] = 123] = "OPEN_BRACE";
	return ASCII;
}({});
var GltfSizeBytes = /* @__PURE__ */ function(GltfSizeBytes) {
	GltfSizeBytes[GltfSizeBytes["HEADER"] = 12] = "HEADER";
	GltfSizeBytes[GltfSizeBytes["CHUNK_HEADER"] = 8] = "CHUNK_HEADER";
	return GltfSizeBytes;
}({});
// src/utils/fileUtil.ts
/**
* Reads a file (optionally capped to its first `maxBytes`) into an ArrayBuffer.
* Resolves `null` when the read errors, aborts, or yields no result, so callers
* can guard with a single truthiness check before parsing. The underlying
* `FileReader` error reason is intentionally not surfaced; callers treat any
* failure as "no metadata" rather than distinguishing causes.
* @param file - The file to read.
* @param maxBytes - Optional cap; when set, only the first `maxBytes` are read.
*/
function readFileAsArrayBuffer(file, maxBytes) {
	return new Promise((resolve) => {
		const reader = new FileReader();
		reader.onload = () => {
			resolve(reader.result instanceof ArrayBuffer ? reader.result : null);
		};
		reader.onerror = () => resolve(null);
		reader.onabort = () => resolve(null);
		const blob = maxBytes === void 0 ? file : file.slice(0, maxBytes);
		reader.readAsArrayBuffer(blob);
	});
}
// src/scripts/metadata/avif.ts
var readNullTerminatedString = (dataView, start, end) => {
	let length = 0;
	while (start + length < end && dataView.getUint8(start + length) !== 0) length++;
	return {
		str: new TextDecoder("utf-8").decode(new Uint8Array(dataView.buffer, dataView.byteOffset + start, length)),
		length: length + 1
	};
};
var parseInfeBox = (dataView, start) => {
	const version = dataView.getUint8(start);
	const flags = dataView.getUint32(start) & 16777215;
	let offset = start + 4;
	let item_ID;
	let item_protection_index;
	let item_type;
	if (version >= 2) {
		if (version === 2) {
			item_ID = dataView.getUint16(offset);
			offset += 2;
		} else {
			item_ID = dataView.getUint32(offset);
			offset += 4;
		}
		item_protection_index = dataView.getUint16(offset);
		offset += 2;
		item_type = String.fromCharCode(...new Uint8Array(dataView.buffer, dataView.byteOffset + offset, 4));
		offset += 4;
		const { str: item_name, length: name_len } = readNullTerminatedString(dataView, offset, dataView.byteLength);
		offset += name_len;
		const content_type = readNullTerminatedString(dataView, offset, dataView.byteLength).str;
		return {
			box_header: {
				size: 0,
				type: "infe"
			},
			version,
			flags,
			item_ID,
			item_protection_index,
			item_type,
			item_name,
			content_type
		};
	}
	throw new Error(`Unsupported infe box version: ${version}`);
};
var parseIinfBox = (dataView, range) => {
	if (!range) throw new Error("iinf box not found");
	const version = dataView.getUint8(range.start);
	const flags = dataView.getUint32(range.start) & 16777215;
	let offset = range.start + 4;
	const entry_count = version === 0 ? dataView.getUint16(offset) : dataView.getUint32(offset);
	offset += version === 0 ? 2 : 4;
	const entries = [];
	for (let i = 0; i < entry_count; i++) {
		const boxSize = dataView.getUint32(offset);
		if (String.fromCharCode(...new Uint8Array(dataView.buffer, dataView.byteOffset + offset + 4, 4)) === "infe") {
			const infe = parseInfeBox(dataView, offset + 8);
			infe.box_header.size = boxSize;
			entries.push(infe);
		}
		offset += boxSize;
	}
	return {
		box_header: {
			size: range.end - range.start + 8,
			type: "iinf"
		},
		version,
		flags,
		entry_count,
		entries
	};
};
var parseIlocBox = (dataView, range) => {
	if (!range) throw new Error("iloc box not found");
	const version = dataView.getUint8(range.start);
	const flags = dataView.getUint32(range.start) & 16777215;
	let offset = range.start + 4;
	const sizes = dataView.getUint8(offset++);
	const offset_size = sizes >> 4 & 15;
	const length_size = sizes & 15;
	const base_offset_size = dataView.getUint8(offset) >> 4 & 15;
	const index_size = version === 1 || version === 2 ? dataView.getUint8(offset) & 15 : 0;
	offset++;
	const item_count = version < 2 ? dataView.getUint16(offset) : dataView.getUint32(offset);
	offset += version < 2 ? 2 : 4;
	const items = [];
	for (let i = 0; i < item_count; i++) {
		const item_ID = version < 2 ? dataView.getUint16(offset) : dataView.getUint32(offset);
		offset += version < 2 ? 2 : 4;
		if (version === 1 || version === 2) offset += 2;
		const data_reference_index = dataView.getUint16(offset);
		offset += 2;
		const base_offset = base_offset_size > 0 ? dataView.getUint32(offset) : 0;
		offset += base_offset_size;
		const extent_count = dataView.getUint16(offset);
		offset += 2;
		const extents = [];
		for (let j = 0; j < extent_count; j++) {
			if ((version === 1 || version === 2) && index_size > 0) offset += index_size;
			const extent_offset = dataView.getUint32(offset);
			offset += offset_size;
			const extent_length = dataView.getUint32(offset);
			offset += length_size;
			extents.push({
				extent_offset,
				extent_length
			});
		}
		items.push({
			item_ID,
			data_reference_index,
			base_offset,
			extent_count,
			extents
		});
	}
	return {
		box_header: {
			size: range.end - range.start + 8,
			type: "iloc"
		},
		version,
		flags,
		offset_size,
		length_size,
		base_offset_size,
		index_size,
		item_count,
		items
	};
};
function findBox(dataView, start, end, type) {
	let offset = start;
	while (offset < end) {
		if (offset + 8 > end) break;
		const boxLength = dataView.getUint32(offset);
		const boxType = String.fromCharCode(...new Uint8Array(dataView.buffer, dataView.byteOffset + offset + 4, 4));
		if (boxLength === 0) break;
		if (boxType === type) return {
			start: offset + 8,
			end: offset + boxLength
		};
		if (offset + boxLength > end) break;
		offset += boxLength;
	}
	return null;
}
function parseAvifMetadata(buffer) {
	const metadata = {};
	const dataView = new DataView(buffer);
	if (dataView.getUint32(4) !== 1718909296 || dataView.getUint32(8) !== 1635150182) {
		console.error("Not a valid AVIF file");
		return {};
	}
	const metaBox = findBox(dataView, 0, dataView.byteLength, "meta");
	if (!metaBox) return {};
	const metaBoxContentStart = metaBox.start + 4;
	const exifInfe = parseIinfBox(dataView, findBox(dataView, metaBoxContentStart, metaBox.end, "iinf")).entries.find((e) => e.item_type === "Exif");
	if (!exifInfe) return {};
	const exifIloc = parseIlocBox(dataView, findBox(dataView, metaBoxContentStart, metaBox.end, "iloc")).items.find((i) => i.item_ID === exifInfe.item_ID);
	if (!exifIloc || exifIloc.extents.length === 0) return {};
	const exifExtent = exifIloc.extents[0];
	const itemData = new Uint8Array(buffer, exifExtent.extent_offset, exifExtent.extent_length);
	let tiffHeaderOffset = -1;
	for (let i = 0; i < itemData.length - 4; i++) if (itemData[i] === 77 && itemData[i + 1] === 77 && itemData[i + 2] === 0 && itemData[i + 3] === 42 || itemData[i] === 73 && itemData[i + 1] === 73 && itemData[i + 2] === 42 && itemData[i + 3] === 0) {
		tiffHeaderOffset = i;
		break;
	}
	if (tiffHeaderOffset !== -1) {
		const data = parseExifData$1(itemData.subarray(tiffHeaderOffset));
		for (const key in data) {
			const value = data[key];
			if (typeof value === "string") {
				if (key === "usercomment") try {
					const metadataJson = parseJsonWithNonFinite(value);
					if (metadataJson.prompt) metadata[ComfyMetadataTags.PROMPT] = metadataJson.prompt;
					if (metadataJson.workflow) metadata[ComfyMetadataTags.WORKFLOW] = metadataJson.workflow;
				} catch (e) {
					console.error("Failed to parse usercomment JSON", e);
				}
				else {
					const [metadataKey, ...metadataValueParts] = value.split(":");
					const metadataValue = metadataValueParts.join(":").trim();
					if (metadataKey.toLowerCase() === ComfyMetadataTags.PROMPT.toLowerCase() || metadataKey.toLowerCase() === ComfyMetadataTags.WORKFLOW.toLowerCase()) try {
						const jsonValue = parseJsonWithNonFinite(metadataValue);
						metadata[metadataKey.toLowerCase()] = jsonValue;
					} catch (e) {
						console.error(`Failed to parse JSON for ${metadataKey}`, e);
					}
				}
			}
		}
	} else console.warn("TIFF header not found in EXIF data.");
	return metadata;
}
function parseExifData$1(exifData) {
	const isLittleEndian = String.fromCharCode(...exifData.slice(0, 2)) === "II";
	function readInt(offset, isLittleEndian, length) {
		const arr = exifData.slice(offset, offset + length);
		if (length === 2) return new DataView(arr.buffer, arr.byteOffset, arr.byteLength).getUint16(0, isLittleEndian);
		return new DataView(arr.buffer, arr.byteOffset, arr.byteLength).getUint32(0, isLittleEndian);
	}
	const ifdOffset = readInt(4, isLittleEndian, 4);
	function parseIFD(offset) {
		const numEntries = readInt(offset, isLittleEndian, 2);
		const result = {};
		for (let i = 0; i < numEntries; i++) {
			const entryOffset = offset + 2 + i * 12;
			const tag = readInt(entryOffset, isLittleEndian, 2);
			const type = readInt(entryOffset + 2, isLittleEndian, 2);
			const numValues = readInt(entryOffset + 4, isLittleEndian, 4);
			const valueOffset = readInt(entryOffset + 8, isLittleEndian, 4);
			let value;
			if (type === 2) value = new TextDecoder("utf-8").decode(exifData.subarray(valueOffset, valueOffset + numValues - 1));
			result[tag] = value;
		}
		return result;
	}
	return parseIFD(ifdOffset);
}
__name(parseExifData$1, "parseExifData");
async function getFromAvifFile(file) {
	const buffer = await readFileAsArrayBuffer(file);
	if (!buffer) return {};
	try {
		const comfyMetadata = parseAvifMetadata(buffer);
		const result = {};
		if (comfyMetadata.prompt) result.prompt = JSON.stringify(comfyMetadata.prompt);
		if (comfyMetadata.workflow) result.workflow = JSON.stringify(comfyMetadata.workflow);
		return result;
	} catch (e) {
		console.error("Parser: Error parsing AVIF metadata:", e);
		return {};
	}
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.avif = window.comfyAPI.avif || {};
window.comfyAPI.avif.getFromAvifFile = getFromAvifFile;
// src/scripts/metadata/flac.ts
function getFromFlacBuffer(buffer) {
	const dataView = new DataView(buffer);
	if (String.fromCharCode(...new Uint8Array(buffer, 0, 4)) !== "fLaC") {
		console.error("Not a valid FLAC file");
		return {};
	}
	let offset = 4;
	let vorbisComment = null;
	while (offset < dataView.byteLength) {
		const isLastBlock = dataView.getUint8(offset) & 128;
		const blockType = dataView.getUint8(offset) & 127;
		const blockSize = dataView.getUint32(offset, false) & 16777215;
		offset += 4;
		if (blockType === 4) vorbisComment = parseVorbisComment(new DataView(buffer, offset, blockSize));
		offset += blockSize;
		if (isLastBlock) break;
	}
	return vorbisComment ?? {};
}
async function getFromFlacFile(file) {
	const buffer = await readFileAsArrayBuffer(file);
	if (!buffer) return {};
	try {
		return getFromFlacBuffer(buffer);
	} catch (e) {
		console.error("Parser: Error parsing FLAC metadata:", e);
		return {};
	}
}
function parseVorbisComment(dataView) {
	let offset = 0;
	const vendorLength = dataView.getUint32(offset, true);
	offset += 4 + vendorLength;
	const userCommentListLength = dataView.getUint32(offset, true);
	offset += 4;
	const comments = {};
	for (let i = 0; i < userCommentListLength; i++) {
		const commentLength = dataView.getUint32(offset, true);
		offset += 4;
		const comment = getString(dataView, offset, commentLength);
		offset += commentLength;
		const ind = comment.indexOf("=");
		const key = comment.substring(0, ind);
		comments[key] = comment.substring(ind + 1);
	}
	return comments;
}
function getString(dataView, offset, length) {
	let string = "";
	for (let i = 0; i < length; i++) string += String.fromCharCode(dataView.getUint8(offset + i));
	return string;
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.flac = window.comfyAPI.flac || {};
window.comfyAPI.flac.getFromFlacBuffer = getFromFlacBuffer;
window.comfyAPI.flac.getFromFlacFile = getFromFlacFile;
// src/scripts/metadata/latent.ts
function getFromLatentFile(file) {
	return new Promise((r) => {
		const reader = new FileReader();
		reader.onload = (event) => {
			try {
				const safetensorsData = new Uint8Array(event.target?.result);
				const headerSize = new DataView(safetensorsData.buffer).getUint32(0, true);
				const offset = 8;
				r(JSON.parse(new TextDecoder().decode(safetensorsData.slice(offset, offset + headerSize))).__metadata__);
			} catch {
				r(void 0);
			}
		};
		reader.onerror = () => r(void 0);
		reader.onabort = () => r(void 0);
		const slice = file.slice(0, 4194304);
		reader.readAsArrayBuffer(slice);
	});
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.latent = window.comfyAPI.latent || {};
window.comfyAPI.latent.getFromLatentFile = getFromLatentFile;
// src/scripts/metadata/png.ts
async function decompressZlib(data) {
	const decompressed = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate"));
	return new Uint8Array(await new Response(decompressed).arrayBuffer());
}
async function getFromPngBuffer(buffer) {
	const pngData = new Uint8Array(buffer);
	const dataView = new DataView(pngData.buffer);
	if (dataView.getUint32(0) !== 2303741511) {
		console.error("Not a valid PNG file");
		return {};
	}
	let offset = 8;
	const txt_chunks = {};
	while (offset < pngData.length) {
		const length = dataView.getUint32(offset);
		const type = String.fromCharCode(...pngData.slice(offset + 4, offset + 8));
		const chunkEnd = offset + 8 + length;
		if (type === "IEND") break;
		if (chunkEnd > pngData.length) {
			console.error(`PNG chunk "${type}" runs past the end of the file`);
			break;
		}
		if (type === "tEXt" || type === "comf" || type === "iTXt") {
			const keywordLength = pngData.subarray(offset + 8, chunkEnd).indexOf(0);
			if (keywordLength === -1) {
				console.error(`PNG chunk "${type}" has an unterminated keyword`);
				offset += 12 + length;
				continue;
			}
			const keyword_end = offset + 8 + keywordLength;
			const keyword = String.fromCharCode(...pngData.slice(offset + 8, keyword_end));
			let textStart = keyword_end + 1;
			let isCompressed = false;
			let compressionMethod = 0;
			if (type === "iTXt") {
				isCompressed = pngData[textStart] === 1;
				compressionMethod = pngData[textStart + 1];
				textStart += 2;
				while (pngData[textStart] !== 0 && textStart < chunkEnd) textStart++;
				if (textStart < chunkEnd) textStart++;
				while (pngData[textStart] !== 0 && textStart < chunkEnd) textStart++;
				if (textStart < chunkEnd) textStart++;
			}
			let contentArraySegment = pngData.slice(textStart, chunkEnd);
			if (isCompressed) {
				if (compressionMethod === 0) try {
					contentArraySegment = await decompressZlib(contentArraySegment);
				} catch (e) {
					console.error(`Failed to decompress iTXt chunk "${keyword}":`, e);
					offset += 12 + length;
					continue;
				}
				else {
					console.warn(`Unsupported compression method ${compressionMethod} for iTXt chunk "${keyword}"`);
					offset += 12 + length;
					continue;
				}
			}
			txt_chunks[keyword] = new TextDecoder("utf-8").decode(contentArraySegment);
		}
		offset += 12 + length;
	}
	return txt_chunks;
}
async function getFromPngFile(file) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = async (event) => {
			const buffer = event.target?.result;
			if (!(buffer instanceof ArrayBuffer)) {
				reject(/* @__PURE__ */ new Error("Failed to read file as ArrayBuffer"));
				return;
			}
			try {
				resolve(await getFromPngBuffer(buffer));
			} catch (error) {
				reject(error);
			}
		};
		reader.onerror = () => reject(reader.error);
		reader.onabort = () => reject(/* @__PURE__ */ new Error("FileReader aborted"));
		reader.readAsArrayBuffer(file);
	});
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.png = window.comfyAPI.png || {};
window.comfyAPI.png.getFromPngBuffer = getFromPngBuffer;
window.comfyAPI.png.getFromPngFile = getFromPngFile;
// src/scripts/metadata/webp.ts
function parseExifData(exifData) {
	const isLittleEndian = String.fromCharCode(...exifData.slice(0, 2)) === "II";
	function readInt(offset, isLittleEndian, length) {
		const arr = exifData.slice(offset, offset + length);
		const view = new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
		return length === 2 ? view.getUint16(0, isLittleEndian) : view.getUint32(0, isLittleEndian);
	}
	const ifdOffset = readInt(4, isLittleEndian, 4);
	function parseIFD(offset) {
		const numEntries = readInt(offset, isLittleEndian, 2);
		const result = {};
		for (let i = 0; i < numEntries; i++) {
			const entryOffset = offset + 2 + i * 12;
			const tag = readInt(entryOffset, isLittleEndian, 2);
			const type = readInt(entryOffset + 2, isLittleEndian, 2);
			const numValues = readInt(entryOffset + 4, isLittleEndian, 4);
			const valueOffset = readInt(entryOffset + 8, isLittleEndian, 4);
			let value;
			if (type === 2) value = new TextDecoder("utf-8").decode(exifData.subarray(valueOffset, valueOffset + numValues - 1));
			result[tag] = value;
		}
		return result;
	}
	return parseIFD(ifdOffset);
}
function getFromWebpFile(file) {
	return file.arrayBuffer().then((buffer) => {
		const webp = new Uint8Array(buffer);
		const dataView = new DataView(webp.buffer);
		if (dataView.getUint32(0) !== 1380533830 || dataView.getUint32(8) !== 1464156752) {
			console.error("Not a valid WEBP file");
			return {};
		}
		let offset = 12;
		const txt_chunks = {};
		while (offset < webp.length) {
			const chunk_length = dataView.getUint32(offset + 4, true);
			if (String.fromCharCode(...webp.slice(offset, offset + 4)) === "EXIF") {
				let exifOffset = offset + 8;
				let exifLength = chunk_length;
				if (String.fromCharCode(...webp.slice(exifOffset, exifOffset + 6)) == "Exif\0\0") {
					exifOffset += 6;
					exifLength -= 6;
				}
				const data = parseExifData(webp.slice(exifOffset, exifOffset + exifLength));
				for (const key in data) {
					const value = data[Number(key)];
					if (typeof value === "string") {
						const index = value.indexOf(":");
						txt_chunks[value.slice(0, index)] = value.slice(index + 1);
					}
				}
				break;
			}
			offset += 8 + chunk_length + chunk_length % 2;
		}
		return txt_chunks;
	}).catch(() => ({}));
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.webp = window.comfyAPI.webp || {};
window.comfyAPI.webp.getFromWebpFile = getFromWebpFile;
// src/scripts/metadata/legacyComment.ts
var parseBlob = (comment) => {
	try {
		const parsed = parseJsonWithNonFinite(comment);
		if (typeof parsed !== "object" || parsed === null) return null;
		return Array.isArray(parsed) ? null : parsed;
	} catch {
		return null;
	}
};
/** Old VHS stored `prompt` as a JSON string inside the JSON comment. */
var readField = (value) => {
	if (typeof value !== "string") return value;
	try {
		const parsed = parseJsonWithNonFinite(value);
		return typeof parsed === "object" && parsed !== null ? parsed : void 0;
	} catch {
		return;
	}
};
/**
* Reads the workflow and prompt out of a `comment` tag that holds the whole
* metadata dict as one JSON object, as VideoHelperSuite's Video Combine wrote
* MP4/WebM/MKV outputs before January 2026.
*/
function getFromLegacyComment(comment) {
	const blob = parseBlob(comment);
	if (!blob) return {};
	const metadata = {};
	const workflow = readField(blob.workflow);
	if (workflow) metadata.workflow = workflow;
	const prompt = readField(blob.prompt);
	if (prompt) metadata.prompt = prompt;
	return metadata;
}
/**
* Fills `workflow`/`prompt` from a legacy JSON `comment` when the file has
* neither under its own key. Files that do carry the keys are left alone.
*/
function withLegacyCommentFallback(metadata, comment) {
	if (metadata.workflow || metadata.prompt) return metadata;
	if (typeof comment !== "string") return metadata;
	return {
		...metadata,
		...getFromLegacyComment(comment)
	};
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.legacyComment = window.comfyAPI.legacyComment || {};
window.comfyAPI.legacyComment.getFromLegacyComment = getFromLegacyComment;
window.comfyAPI.legacyComment.withLegacyCommentFallback = withLegacyCommentFallback;
// src/scripts/metadata/ebml.ts
var WEBM_SIGNATURE = [
	26,
	69,
	223,
	163
];
var MAX_READ_BYTES$2 = 2097152;
var EBML_ID = {
	SIMPLE_TAG: new Uint8Array([103, 200]),
	TAG_NAME: new Uint8Array([69, 163]),
	TAG_VALUE: new Uint8Array([68, 135])
};
var ASCII = {
	OPEN_BRACE: 123,
	NULL: 0,
	PRINTABLE_MIN: 32,
	PRINTABLE_MAX: 126
};
var MASK = {
	MSB: 128,
	ALL_BITS_SET: -1
};
var hasWebmSignature = (data) => WEBM_SIGNATURE.every((byte, index) => data[index] === byte);
var readVint = (data, pos) => {
	if (pos >= data.length) return null;
	const byte = data[pos];
	if ((byte & MASK.MSB) === MASK.MSB) return {
		value: byte & ~MASK.MSB,
		length: 1
	};
	const length = findFirstSetBitPosition(byte);
	if (length === 0 || pos + length > data.length) return null;
	return {
		value: calculateVintValue(data, pos, length),
		length
	};
};
var calculateVintValue = (data, pos, length) => {
	let value = data[pos] & 255 >> length;
	for (let i = 1; i < length; i++) value = value << 8 | data[pos + i];
	const allBitsSet = Math.pow(2, 7 * length) - 1;
	return value === allBitsSet ? MASK.ALL_BITS_SET : value;
};
var findFirstSetBitPosition = (byte) => {
	for (let mask = MASK.MSB, position = 1; mask !== 0; mask >>= 1, position++) if ((byte & mask) !== 0) return position;
	return 0;
};
var matchesId = (data, pos, id) => {
	if (pos + id.length > data.length) return false;
	for (let i = 0; i < id.length; i++) if (data[pos + i] !== id[i]) return false;
	return true;
};
var findNextTag = (data, pos) => {
	if (!matchesId(data, pos, EBML_ID.SIMPLE_TAG)) return null;
	const tagSize = readVint(data, pos + 2);
	if (!tagSize || tagSize.value <= 0) return null;
	const tagEnd = pos + 2 + tagSize.length + tagSize.value;
	if (tagEnd > data.length) return null;
	return {
		tagEnd,
		contents: extractTagContents(data, pos + 2 + tagSize.length, tagEnd)
	};
};
var extractTagContents = (data, start, end) => {
	const nameInfo = findElementsInTag(data, start, end, EBML_ID.TAG_NAME);
	const valueInfo = findElementsInTag(data, start, end, EBML_ID.TAG_VALUE);
	if (!nameInfo || !valueInfo) return null;
	return {
		name: nameInfo,
		value: valueInfo
	};
};
var findElementsInTag = (data, start, end, id) => {
	for (let pos = start; pos < end - 1;) {
		if (matchesId(data, pos, id)) {
			const size = readVint(data, pos + 2);
			if (size && size.value > 0) return {
				pos: pos + 2 + size.length,
				len: size.value
			};
		}
		pos++;
	}
	return null;
};
var processTagContents = (data, contents, meta) => {
	try {
		const name = extractEbmlTagName(data, contents.name.pos, contents.name.len);
		if (!name) return;
		const value = extractEbmlTagValue(data, name, contents.value.pos, contents.value.len);
		if (value !== null) meta[name.toLowerCase()] = value;
	} catch {}
};
var extractEbmlTagValue = (data, name, pos, len) => {
	if (name === ComfyMetadataTags.PROMPT || name === ComfyMetadataTags.WORKFLOW) return readJson(data, pos, len);
	return ebmlToString(data, pos, len);
};
var extractEbmlTagName = (data, start, length) => {
	if (length <= 0) return null;
	const textRange = findReadableTextRange(data, start, length);
	if (!textRange) return null;
	return new TextDecoder().decode(data.subarray(textRange.start, textRange.end)).trim();
};
var findReadableTextRange = (data, start, length) => {
	const isPrintableAscii = (byte) => byte >= ASCII.PRINTABLE_MIN && byte <= ASCII.PRINTABLE_MAX;
	let textStart = start;
	while (textStart < start + length && !isPrintableAscii(data[textStart])) textStart++;
	if (textStart >= start + length) return null;
	let textEnd = textStart;
	while (textEnd < start + length && data[textEnd] !== ASCII.NULL) textEnd++;
	return {
		start: textStart,
		end: textEnd
	};
};
var readJson = (data, start, length) => {
	if (length <= 0) return null;
	const nullTerminatorPos = findNullTerminator(data, start, length);
	const jsonStartPos = findJsonStart(data, start, nullTerminatorPos - start);
	if (jsonStartPos === null) return null;
	return parseJsonText(decodeJsonText(data, jsonStartPos, nullTerminatorPos));
};
var decodeJsonText = (data, start, end) => {
	return new TextDecoder().decode(data.subarray(start, end));
};
var parseJsonText = (jsonText) => {
	const jsonEndPos = findJsonEnd(jsonText);
	if (jsonEndPos === null) return null;
	try {
		return parseJsonWithNonFinite(jsonText.substring(0, jsonEndPos));
	} catch {
		return null;
	}
};
var findNullTerminator = (data, start, maxLength) => {
	const end = Math.min(start + maxLength, data.length);
	for (let pos = start; pos < end; pos++) if (data[pos] === ASCII.NULL) return pos;
	return end;
};
var findJsonStart = (data, start, length) => {
	for (let pos = start; pos < start + length; pos++) if (data[pos] === ASCII.OPEN_BRACE) return pos;
	return null;
};
var findJsonEnd = (text) => {
	let braceCount = 1;
	let pos = 1;
	while (braceCount > 0 && pos < text.length) {
		if (text[pos] === "{") braceCount++;
		if (text[pos] === "}") braceCount--;
		pos++;
	}
	return braceCount === 0 ? pos : null;
};
var ebmlToString = (data, start, length) => {
	if (length <= 0) return "";
	const endPos = findNullTerminator(data, start, length);
	return new TextDecoder().decode(data.subarray(start, endPos)).trim();
};
var parseMetadata = (data) => {
	const meta = {};
	for (let pos = 0; pos < data.length - 2;) {
		const tagInfo = findNextTag(data, pos);
		if (!tagInfo) {
			pos++;
			continue;
		}
		const { tagEnd, contents } = tagInfo;
		if (contents) processTagContents(data, contents, meta);
		pos = tagEnd;
	}
	return withLegacyCommentFallback(meta, meta.comment);
};
var parseWebmBuffer = (buffer) => {
	try {
		const data = new Uint8Array(buffer);
		if (data.length < 4 || !hasWebmSignature(data)) return {};
		return parseMetadata(data);
	} catch {
		return {};
	}
};
/**
* Extracts ComfyUI Workflow metadata from a WebM file
* @param file - The WebM file to extract metadata from
*/
async function getFromWebmFile(file) {
	const buffer = await readFileAsArrayBuffer(file, MAX_READ_BYTES$2);
	if (!buffer) return {};
	return parseWebmBuffer(buffer);
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.ebml = window.comfyAPI.ebml || {};
window.comfyAPI.ebml.getFromWebmFile = getFromWebmFile;
// src/scripts/metadata/gltf.ts
var MAX_READ_BYTES$1 = 1 << 20;
var isJsonChunk = (chunk) => !!chunk && chunk.chunkTypeIdentifier === ASCII$1.JSON;
var isValidChunkRange = (start, length, bufferSize) => start + length <= bufferSize;
var byteArrayToString = (bytes) => new TextDecoder().decode(bytes);
var parseGltfBinaryHeader = (dataView) => {
	if (dataView.byteLength < GltfSizeBytes.HEADER) return null;
	const magicNumber = dataView.getUint32(0, true);
	if (magicNumber !== ASCII$1.GLTF) return null;
	return {
		magicNumber,
		gltfFormatVersion: dataView.getUint32(4, true),
		totalLengthBytes: dataView.getUint32(8, true)
	};
};
var parseChunkHeaderAtOffset = (dataView, offset) => {
	if (offset + GltfSizeBytes.CHUNK_HEADER > dataView.byteLength) return null;
	return {
		chunkLengthBytes: dataView.getUint32(offset, true),
		chunkTypeIdentifier: dataView.getUint32(offset + 4, true)
	};
};
var extractJsonChunk = (buffer) => {
	const dataView = new DataView(buffer);
	if (!parseGltfBinaryHeader(dataView)) return null;
	const chunkOffset = GltfSizeBytes.HEADER;
	const firstChunk = parseChunkHeaderAtOffset(dataView, chunkOffset);
	if (!firstChunk || !isJsonChunk(firstChunk)) return null;
	const jsonStart = chunkOffset + GltfSizeBytes.CHUNK_HEADER;
	if (!isValidChunkRange(jsonStart, firstChunk.chunkLengthBytes, dataView.byteLength)) return null;
	return {
		start: jsonStart,
		length: firstChunk.chunkLengthBytes
	};
};
var extractJsonChunkData = (buffer) => {
	const chunkLocation = extractJsonChunk(buffer);
	if (!chunkLocation) return null;
	return new Uint8Array(buffer, chunkLocation.start, chunkLocation.length);
};
var parseJson = (text) => {
	try {
		return parseJsonWithNonFinite(text);
	} catch {
		return null;
	}
};
var isJsonObject = (value) => typeof value === "object" && value !== null;
var parseMetadataValue = (value) => {
	const parsed = typeof value === "string" ? parseJson(value) : value;
	return isJsonObject(parsed) ? parsed : void 0;
};
var extractComfyMetadata = (jsonData) => {
	const metadata = {};
	const { asset } = jsonData;
	if (!isJsonObject(asset) || !isJsonObject(asset.extras)) return metadata;
	const { extras } = asset;
	if (extras.workflow) {
		const parsedValue = parseMetadataValue(extras.workflow);
		if (parsedValue) metadata[ComfyMetadataTags.WORKFLOW.toLowerCase()] = parsedValue;
	}
	if (extras.prompt) {
		const parsedValue = parseMetadataValue(extras.prompt);
		if (parsedValue) metadata[ComfyMetadataTags.PROMPT.toLowerCase()] = parsedValue;
	}
	return metadata;
};
var processGltfFileBuffer = (buffer) => {
	const jsonChunk = extractJsonChunkData(buffer);
	if (!jsonChunk) return {};
	const parsedJson = parseJson(byteArrayToString(jsonChunk));
	if (!isJsonObject(parsedJson)) return {};
	return extractComfyMetadata(parsedJson);
};
/**
* Extract ComfyUI metadata from a GLTF binary file (GLB)
*/
async function getGltfBinaryMetadata(file) {
	const buffer = await readFileAsArrayBuffer(file, MAX_READ_BYTES$1);
	if (!buffer) return {};
	try {
		return processGltfFileBuffer(buffer);
	} catch {
		return {};
	}
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.gltf = window.comfyAPI.gltf || {};
window.comfyAPI.gltf.getGltfBinaryMetadata = getGltfBinaryMetadata;
// src/scripts/metadata/isobmff.ts
var MAX_READ_BYTES = 67108864;
var LARGE_HEADER_BYTES = 16;
var BOX_TYPES = {
	USER_DATA: [
		117,
		100,
		116,
		97
	],
	META_DATA: [
		109,
		101,
		116,
		97
	],
	ITEM_LIST: [
		105,
		108,
		115,
		116
	],
	KEYS: [
		107,
		101,
		121,
		115
	],
	DATA: [
		100,
		97,
		116,
		97
	],
	MOVIE: [
		109,
		111,
		111,
		118
	],
	COMMENT: [
		169,
		99,
		109,
		116
	]
};
var SIZES = {
	HEADER: 8,
	VERSION: 4,
	LOCALE: 4,
	ITEM_MIN: 8
};
var bufferMatchesBoxType = (data, pos, boxType) => {
	if (pos + 4 > data.length) return false;
	for (let i = 0; i < 4; i++) if (data[pos + i] !== boxType[i]) return false;
	return true;
};
var readUint32 = (data, pos) => {
	if (pos + 4 > data.length) return 0;
	return data[pos] << 24 | data[pos + 1] << 16 | data[pos + 2] << 8 | data[pos + 3];
};
var findIsobmffBoxByType = (data, startPos, endPos, boxType) => {
	for (let pos = startPos; pos < endPos - 8; pos++) {
		const size = readUint32(data, pos);
		if (size < SIZES.ITEM_MIN) continue;
		if (bufferMatchesBoxType(data, pos + 4, boxType)) return {
			start: pos + SIZES.HEADER,
			end: pos + size
		};
		if (pos + size > endPos) return null;
		pos += size - 1;
	}
	return null;
};
var extractJson = (data, start, end) => {
	let jsonStart = start;
	while (jsonStart < end && data[jsonStart] !== ASCII$1.OPEN_BRACE) jsonStart++;
	if (jsonStart >= end) return null;
	try {
		return parseJsonWithNonFinite(new TextDecoder().decode(data.slice(jsonStart, end)));
	} catch {
		return null;
	}
};
var readUtf8String = (data, start, end) => new TextDecoder().decode(data.slice(start, end));
var parseKeysBox = (data, keysBoxStart, keysBoxEnd) => {
	const keysMap = /* @__PURE__ */ new Map();
	let pos = keysBoxStart + 4;
	if (pos + 4 > keysBoxEnd) return keysMap;
	const entryCount = readUint32(data, pos);
	pos += 4;
	for (let i = 1; i <= entryCount; i++) {
		if (pos + SIZES.HEADER > keysBoxEnd) break;
		const keySize = readUint32(data, pos);
		pos += SIZES.HEADER;
		const keyNameEnd = pos + keySize - SIZES.HEADER;
		if (keySize < SIZES.ITEM_MIN || keyNameEnd > keysBoxEnd) break;
		const keyName = readUtf8String(data, pos, keyNameEnd);
		keysMap.set(i, keyName);
		pos = keyNameEnd;
	}
	return keysMap;
};
var extractMetadataValueFromDataBox = (data, dataBoxStart, dataBoxEnd, keyName) => {
	const valueStart = dataBoxStart + SIZES.VERSION + SIZES.LOCALE;
	if (valueStart >= dataBoxEnd) return null;
	const lowerKeyName = keyName.toLowerCase();
	if (lowerKeyName === ComfyMetadataTags.PROMPT.toLowerCase() || lowerKeyName === ComfyMetadataTags.WORKFLOW.toLowerCase()) return extractJson(data, valueStart, dataBoxEnd);
	return null;
};
var parseIlstItem = (data, itemStart, itemEnd, keysMap, metadata) => {
	if (itemStart + SIZES.HEADER > itemEnd) return;
	const itemIndex = readUint32(data, itemStart + 4);
	const keyName = keysMap.get(itemIndex);
	if (!keyName) {
		if (bufferMatchesBoxType(data, itemStart + 4, BOX_TYPES.COMMENT)) readCommentItem(data, itemStart, itemEnd, metadata);
		return;
	}
	const dataBox = findIsobmffBoxByType(data, itemStart + SIZES.HEADER, itemEnd, BOX_TYPES.DATA);
	if (dataBox) {
		const value = extractMetadataValueFromDataBox(data, dataBox.start, dataBox.end, keyName);
		if (value !== null) metadata[keyName.toLowerCase()] = value;
	}
};
var readCommentItem = (data, itemStart, itemEnd, metadata) => {
	const dataBox = findIsobmffBoxByType(data, itemStart + SIZES.HEADER, itemEnd, BOX_TYPES.DATA);
	if (!dataBox) return;
	const valueStart = dataBox.start + SIZES.VERSION + SIZES.LOCALE;
	if (valueStart >= dataBox.end) return;
	metadata.comment = readUtf8String(data, valueStart, dataBox.end);
};
var parseIlstBox = (data, ilstStart, ilstEnd, keysMap, metadata) => {
	let pos = ilstStart;
	while (pos < ilstEnd - SIZES.HEADER) {
		const itemSize = readUint32(data, pos);
		if (itemSize <= SIZES.HEADER || pos + itemSize > ilstEnd) break;
		parseIlstItem(data, pos, pos + itemSize, keysMap, metadata);
		pos += itemSize;
	}
};
var findUserDataBox = (data) => {
	const topLevelBox = findIsobmffBoxByType(data, 0, data.length, BOX_TYPES.USER_DATA);
	if (topLevelBox) return topLevelBox;
	const moovBox = findIsobmffBoxByType(data, 0, data.length, BOX_TYPES.MOVIE);
	if (!moovBox) return null;
	return findIsobmffBoxByType(data, moovBox.start, moovBox.end, BOX_TYPES.USER_DATA);
};
var parseIsobmffMetadata = (data) => {
	const metadata = {};
	const userDataBox = findUserDataBox(data);
	if (!userDataBox) return metadata;
	const metaBox = findIsobmffBoxByType(data, userDataBox.start, userDataBox.end, BOX_TYPES.META_DATA);
	if (!metaBox) return metadata;
	const metaContentStart = metaBox.start + SIZES.VERSION;
	const keysBox = findIsobmffBoxByType(data, metaContentStart, metaBox.end, BOX_TYPES.KEYS);
	const keysMap = keysBox ? parseKeysBox(data, keysBox.start, keysBox.end) : /* @__PURE__ */ new Map();
	const ilstBox = findIsobmffBoxByType(data, metaContentStart, metaBox.end, BOX_TYPES.ITEM_LIST);
	if (!ilstBox) return metadata;
	parseIlstBox(data, ilstBox.start, ilstBox.end, keysMap, metadata);
	return withLegacyCommentFallback(metadata, metadata.comment);
};
var readFileRange = async (file, start, end) => {
	const buffer = await readFileAsArrayBuffer(new File([file.slice(start, end)], file.name));
	return buffer ? new Uint8Array(buffer) : null;
};
var readBoxSize = (header) => {
	if (header.length < SIZES.HEADER) return null;
	const size = readUint32(header, 0) >>> 0;
	if (size !== 1) return size >= SIZES.HEADER ? size : null;
	if (header.length < LARGE_HEADER_BYTES) return null;
	const largeSize = (readUint32(header, 8) >>> 0) * 2 ** 32 + (readUint32(header, 12) >>> 0);
	return largeSize >= LARGE_HEADER_BYTES ? largeSize : null;
};
var findTopLevelMetadataBox = async (file) => {
	let movieBox = null;
	let pos = 0;
	while (pos + SIZES.HEADER <= file.size) {
		const header = await readFileRange(file, pos, pos + LARGE_HEADER_BYTES);
		if (!header) break;
		const size = readBoxSize(header);
		if (!size || size > file.size - pos) break;
		const box = {
			start: pos,
			end: pos + size
		};
		if (bufferMatchesBoxType(header, 4, BOX_TYPES.USER_DATA)) return box;
		if (!movieBox && bufferMatchesBoxType(header, 4, BOX_TYPES.MOVIE)) movieBox = box;
		pos += size;
	}
	return movieBox;
};
var readMetadataRegion = async (file) => {
	if (file.size > MAX_READ_BYTES) {
		const box = await findTopLevelMetadataBox(file);
		if (box && box.end - box.start <= MAX_READ_BYTES) return readFileRange(file, box.start, box.end);
	}
	const buffer = await readFileAsArrayBuffer(file, MAX_READ_BYTES);
	return buffer ? new Uint8Array(buffer) : null;
};
/**
* Extracts ComfyUI Workflow metadata from an ISO Base Media File Format (ISOBMFF) file
* (e.g., MP4, MOV) by parsing the `udta.meta.keys` and `udta.meta.ilst` boxes,
* falling back to a JSON '©cmt' comment (legacy VideoHelperSuite outputs).
* @param file - The file to extract metadata from.
*/
async function getFromIsobmffFile(file) {
	const data = await readMetadataRegion(file);
	if (!data) return {};
	try {
		return parseIsobmffMetadata(data);
	} catch (e) {
		console.error("Parser: Error parsing ISOBMFF metadata:", e);
		return {};
	}
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.isobmff = window.comfyAPI.isobmff || {};
window.comfyAPI.isobmff.getFromIsobmffFile = getFromIsobmffFile;
// src/scripts/metadata/json.ts
function getDataFromJSON(file) {
	return new Promise((resolve) => {
		const reader = new FileReader();
		reader.onload = async () => {
			try {
				if (typeof reader.result !== "string") {
					resolve(void 0);
					return;
				}
				const jsonContent = parseJsonWithNonFinite(reader.result);
				if (jsonContent.templates) {
					resolve({ templates: jsonContent.templates });
					return;
				}
				if (isApiJson(jsonContent)) {
					resolve({ prompt: jsonContent });
					return;
				}
				resolve({ workflow: jsonContent });
			} catch {
				resolve(void 0);
			}
		};
		reader.onerror = () => resolve(void 0);
		reader.onabort = () => resolve(void 0);
		reader.readAsText(file);
	});
}
function isApiJson(data) {
	return isObject(data) && Object.values(data).every((v) => v.class_type);
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.json = window.comfyAPI.json || {};
window.comfyAPI.json.getDataFromJSON = getDataFromJSON;
// src/scripts/metadata/mp3.ts
var NULL$1 = "\0";
/** Extracts the JSON text from an `<key>\0{...}\0` ID3 text frame. */
function readNullTerminatedJson(header, key) {
	const frameStart = header.indexOf(`${key}${NULL$1}{`);
	if (frameStart === -1) return void 0;
	const jsonStart = frameStart + key.length + 1;
	const jsonEnd = header.indexOf(`}${NULL$1}`, jsonStart);
	if (jsonEnd === -1) return void 0;
	return header.slice(jsonStart, jsonEnd + 1);
}
async function getMp3Metadata(file) {
	const arrayBuffer = await readFileAsArrayBuffer(file);
	if (!arrayBuffer) return {
		prompt: void 0,
		workflow: void 0
	};
	const sig_bytes = new Uint8Array(arrayBuffer, 0, 3);
	if ((sig_bytes[0] != 255 || sig_bytes[1] != 251) && (sig_bytes[0] != 73 || sig_bytes[1] != 68 || sig_bytes[2] != 51)) console.error("Invalid file signature.");
	let header = "";
	while (header.length < arrayBuffer.byteLength) {
		const page = String.fromCharCode(...new Uint8Array(arrayBuffer, header.length, Math.min(4096, arrayBuffer.byteLength - header.length)));
		header += page;
		if (page.match("ÿû")) break;
	}
	let workflow;
	let prompt;
	const prompt_s = readNullTerminatedJson(header, "prompt");
	if (prompt_s) try {
		prompt = parseJsonWithNonFinite(prompt_s);
	} catch (e) {
		console.error("Failed to parse MP3 prompt metadata", e);
	}
	const workflow_s = readNullTerminatedJson(header, "workflow");
	if (workflow_s) try {
		workflow = parseJsonWithNonFinite(workflow_s);
	} catch (e) {
		console.error("Failed to parse MP3 workflow metadata", e);
	}
	return {
		prompt,
		workflow
	};
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.mp3 = window.comfyAPI.mp3 || {};
window.comfyAPI.mp3.getMp3Metadata = getMp3Metadata;
// src/scripts/metadata/ogg.ts
var NULL = "\0";
/** Extracts the JSON text from a `<key>={...}` Vorbis comment ending at a null byte. */
function readVorbisCommentJson(header, key) {
	const commentStart = header.indexOf(`${key}={`);
	if (commentStart === -1) return void 0;
	const jsonStart = commentStart + key.length + 1;
	const firstClose = header.indexOf("}", jsonStart);
	if (firstClose === -1) return void 0;
	const commentEnd = header.indexOf(NULL, firstClose);
	if (commentEnd === -1) return void 0;
	return header.slice(jsonStart, commentEnd).match(/\{.*\}/)?.[0];
}
async function getOggMetadata(file) {
	const arrayBuffer = await readFileAsArrayBuffer(file);
	if (!arrayBuffer) return {
		prompt: void 0,
		workflow: void 0
	};
	if (String.fromCharCode(...new Uint8Array(arrayBuffer, 0, 4)) !== "OggS") console.error("Invalid file signature.");
	let oggs = 0;
	let header = "";
	while (header.length < arrayBuffer.byteLength) {
		const page = String.fromCharCode(...new Uint8Array(arrayBuffer, header.length, Math.min(4096, arrayBuffer.byteLength - header.length)));
		if (page.match("OggS\0")) oggs++;
		header += page;
		if (oggs > 1) break;
	}
	let workflow;
	let prompt;
	const prompt_s = readVorbisCommentJson(header, "prompt");
	if (prompt_s) try {
		prompt = parseJsonWithNonFinite(prompt_s);
	} catch (e) {
		console.error("Failed to parse Ogg prompt metadata", e);
	}
	const workflow_s = readVorbisCommentJson(header, "workflow");
	if (workflow_s) try {
		workflow = parseJsonWithNonFinite(workflow_s);
	} catch (e) {
		console.error("Failed to parse Ogg workflow metadata", e);
	}
	return {
		prompt,
		workflow
	};
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.ogg = window.comfyAPI.ogg || {};
window.comfyAPI.ogg.getOggMetadata = getOggMetadata;
// src/scripts/metadata/svg.ts
async function getSvgMetadata(file) {
	const text = await file.text();
	const metadataMatch = /<metadata>\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*<\/metadata>/i.exec(text);
	if (metadataMatch && metadataMatch[1]) try {
		return parseJsonWithNonFinite(metadataMatch[1].trim());
	} catch (error) {
		console.error("Error parsing SVG metadata:", error);
		return {};
	}
	return {};
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.svg = window.comfyAPI.svg || {};
window.comfyAPI.svg.getSvgMetadata = getSvgMetadata;
// src/scripts/metadata/parser.ts
async function getWorkflowDataFromFile(file) {
	if (file.type === "image/png") return await getFromPngFile(file);
	if (file.type === "image/avif") return await getFromAvifFile(file);
	if (file.type === "image/webp") {
		const pngInfo = await getFromWebpFile(file);
		return {
			workflow: pngInfo.workflow || pngInfo.Workflow,
			prompt: pngInfo.prompt || pngInfo.Prompt
		};
	}
	if (file.type === "audio/mpeg") return await getMp3Metadata(file);
	if (file.type === "audio/ogg") return await getOggMetadata(file);
	if (file.type === "audio/flac" || file.type === "audio/x-flac") {
		const pngInfo = await getFromFlacFile(file);
		return {
			workflow: pngInfo.workflow || pngInfo.Workflow,
			prompt: pngInfo.prompt || pngInfo.Prompt
		};
	}
	if (file.type === "video/webm" || file.type === "video/x-matroska" || file.type === "video/matroska" || file.name.toLowerCase().endsWith(".mkv")) return await getFromWebmFile(file);
	if (file.name.endsWith(".mp4") || file.name.endsWith(".mov") || file.name.endsWith(".m4v") || file.type === "video/mp4" || file.type === "video/quicktime" || file.type === "video/x-m4v") return await getFromIsobmffFile(file);
	if (file.type === "image/svg+xml" || file.name.endsWith(".svg")) return await getSvgMetadata(file);
	if (file.type === "model/gltf-binary" || file.name.endsWith(".glb")) return await getGltfBinaryMetadata(file);
	if (file.name.endsWith(".latent") || file.name.endsWith(".safetensors")) return await getFromLatentFile(file);
	if (file.type === "application/json" || file.name.endsWith(".json")) return getDataFromJSON(file);
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.parser = window.comfyAPI.parser || {};
window.comfyAPI.parser.getWorkflowDataFromFile = getWorkflowDataFromFile;
export { getFromFlacFile as a, isMissingMediaCandidateActive as c, scanNodeMediaCandidates as d, verifyMediaCandidates as f, useTopUpUrlLoader as h, getFromLatentFile as i, isMissingMediaCandidateScopeActive as l, useAccountPreconditionDialog as m, getFromWebpFile as n, getFromAvifFile as o, parseJsonWithNonFinite as p, getFromPngFile as r, groupCandidatesByMediaType as s, getWorkflowDataFromFile as t, scanAllMediaCandidates as u };
