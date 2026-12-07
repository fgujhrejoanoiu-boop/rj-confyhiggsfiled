const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./missingModelMetadata-MTybXDVv.js","./missingModelMetadata-FABfv-VO.js","./rolldown-runtime-BRpiWFbD.js","./formatUtil-CVVfOH6u.js","./reportError-CUQVjaiG.js","./errorUtil-BGbSgWl-.js","./vendor-vue-core-xxWoVcO6.js","./envUtil-DW0OJ5py.js","./sidebarTabStore-DtXPd1ib.js","./i18n-OvyeX6hR.js","./vendor-i18n-n2l7ieho.js","./preload-helper-DoZtAiAe.js","./commands-BXYA0RaQ.js","./main-CA5XIWnE.js","./nodeDefs-CYW1KujQ.js","./settings-C2cS1pKl.js","./commandStore-BYM_Opso.js","./groupBy-BROZt9Mq.js","./iteratee-mbu4VF3U.js","./get-BuKyhOX3.js","./toString-C_t_qRR4.js","./cloneDeep-CMKFoWak.js","./globalThis-DFbHzJPE.js","./isEqualsSameValueZero-DLLDQsYR.js","./isObject-D5BYTiTQ.js","./isArguments-C5y-5OMs.js","./isArrayLike-CYjZQ44x.js","./useErrorHandling-ZZUipK13.js","./toastStore-CzWiSO09.js"])))=>i.map(i=>d[i]);
import "./rolldown-runtime-BRpiWFbD.js";
import { Br as createBounds, Bt as ensureNonZeroUuid, Fr as createMutationView, Gt as LGraphNode, Hr as snapPoint, Ir as DEFAULT_MIN_SCALE, Jt as getCnrIdFromNode, Ln as NodeOutputSlot, Qt as captureWidgetRestorationSlots, Yn as withGraphIntentSource, Yt as getCnrIdFromProperties, _t as ExecutableNodeDTO, f as anyItemOverlapsRect, fn as resolveConcretePromotedWidget, ft as LGraph, kr as inputAsSerialisable, kt as selectedCanvasNodes, lt as insertItems, mn as promotedInputSource, mt as normalizeSubgraphDefinitionIds, n as LGraphCanvas, t as LiteGraph, wn as NodeInputSlot } from "./litegraph-CwPlehmj.js";
import { Er as useNow, Mr as useResizeObserver, or as useElementBounding, ur as useEventListener } from "./vendor-reka-ui-CdjMsLQH.js";
import { A as isMediaFile, D as hasAudioType, G as syncPromotedComboHostOptions, O as hasImageType, Ot as omit, Q as nextValueForLinkedTarget, Rt as keyBy, St as beginChangeCaptureSuppression, Tt as toolkit, Z as isValueControlWidget, a as useDeprecatedNodesStore, c as graphsAwaitingNodeTypes, d as useExtensionService, f as applyLegacyGraphPatches, gt as pasteFromClipspace, ht as copyToClipspace, k as hasVideoType, l as markOpenGraphsAwaitingNodeTypes, mt as clipspace, n as useWorkflowService, o as useNodeReplacementStore, p as useWidgetStore, s as presentRootGraph, u as isGraphLoadHookOrigin, w as extractFilesFromDragEvent } from "./workflowService-D_zplbSg.js";
import { Bt as shallowRef, Et as withCtx, F as createBaseVNode, Ft as reactive, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, U as createVNode, Zt as toDisplayString, ft as renderList, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { n as createToastId, t as useToast } from "./toastStore-CzWiSO09.js";
import { l as PromptExecutionError, n as api } from "./api-DTnuz4nY.js";
import { c as getWorkflowMode, n as useCanvasStore, o as visibleCanvasViewport } from "./canvasStore-DwYa2U-2.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { a as getDatadogRum, i as reportError } from "./reportError-CUQVjaiG.js";
import { n as TelemetryEvents, r as normalizeExecutionTriggerSource } from "./types-CVQHLgeE.js";
import { t as useErrorHandling } from "./useErrorHandling-ZZUipK13.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { i as isGraphLoading, n as endGraphLoad, r as getGraphLoadGeneration, t as beginGraphLoad } from "./graphLoadState-x6Aix297.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { c as setBackendNodeText, f as t, l as st } from "./i18n-OvyeX6hR.js";
import { a as desktopHostSessionRevision, c as desktopHostWorkspaceToken, r as desktopHostPartnerNodeToken, s as desktopHostUser, u as isDesktopHostSignedIn } from "./desktopHostSession-CnllDGOS.js";
import { f as partnerNodeTokens, i as useAuthStore, p as useApiKeyAuthStore } from "./authStore-DmAXxuET.js";
import { t as partnerRunGateBlocksAutoQueue } from "./usePartnerNodesRunGate-DCOauLWL.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as AppDialogPanel_default } from "./AppDialogPanel-CAdgkyC8.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { r as formatCredits } from "./creditsUtil-j6J0cDdw.js";
import { t as useBillingCapabilities } from "./useBillingCapabilities-Bg_ipG6r.js";
import { B as promptErrorHasLockedCredits, F as normalizePromptError, G as servedBudgetCapRefusal, H as promptRefusalPrecondition, K as servedRunRefusal, L as formatResetDate, R as isBudgetCheckUnavailable, U as resolveAccountPrecondition, V as promptErrorNeedsGoogleSignIn, W as retryAfterSeconds, r as useDialogService, z as ownerBudgetRefusal } from "./dialogService-BYfPDCyq.js";
import { x as usePlatformHandoff } from "./useBillingDialogs-djulJQA5.js";
import { n as platformLinkRel } from "./platformLink-CmNnauj3.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
import { a as getFromFlacFile, c as isMissingMediaCandidateActive, f as verifyMediaCandidates, i as getFromLatentFile, l as isMissingMediaCandidateScopeActive, m as useAccountPreconditionDialog, n as getFromWebpFile, o as getFromAvifFile, p as parseJsonWithNonFinite, r as getFromPngFile, t as getWorkflowDataFromFile, u as scanAllMediaCandidates } from "./parser-CsPcbfmO.js";
import { b as useFreeTierQuota } from "./useBillingContext-D5ZiGR-n.js";
import { t as getExecutionContext } from "./getExecutionContext-Dqkt8p4q.js";
import { n as toError, t as getErrorMessage } from "./errorUtil-BGbSgWl-.js";
import { $t as parseNodeId, C as isMissingCandidateActive, Ct as LGraphEventMode, G as outputLinkIds, Wt as tryNormalizeNodeExecutionId, _t as applyViewport, b as isAncestorPathActive, g as getNodeByExecutionId, j as triggerCallbackOnAllNodes, l as forEachNode, p as getExecutionIdByNode, t as collectAllNodes, tn as toNodeId, x as isCandidateScopeActive, yt as measureViewportFromElement, zt as getAncestorExecutionIds } from "./graphTraversalUtil-DQ0GPUCP.js";
import { c as updatePendingWarnings, d as useMissingModelStore, l as useMissingMediaStore, n as useMissingNodesErrorStore, t as useExecutionErrorStore } from "./executionErrorStore-Cin7GTL1.js";
import { g as initDefaultWorkflow, h as getDefaultWorkflow, r as ComfyWorkflow, t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { n as safeSessionStorage, t as safeLocalStorage } from "./safeStorage-BBAnGJwN.js";
import { n as useReleaseNoticeStore, o as skipLeavePromptOnce, r as confirmUnsavedWorkBeforeSwitch, t as releaseNoticeId } from "./releaseNoticeStore-NvsR7k-5.js";
import { r as fullDeploymentLabel } from "./useDeploymentLabels-DVMNjSQu.js";
import { a as readDeploymentHint, i as hasDeploymentLink, n as reloadForDeploymentSwitch, t as useDeploymentPickStore } from "./deploymentPickStore-B7S3usnZ.js";
import { A as DEPLOYMENT_LISTING_BACKSTOP_MS, P as DEPLOYMENT_LISTING_NO_HINT_WAIT_MS, t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { i as useJobPreviewStore, n as useExecutionStore } from "./executionStore-D0-Pdm1A.js";
import { t as useWorkspaceStore } from "./workspaceStore-Byyh_JzM.js";
import { O as zDynamicGroupInputSpec, T as zDynamicComboInputSpec, g as isComboInputSpecV2, h as isComboInputSpecV1 } from "./inputSpecInterpreter-DKSWh6vk.js";
import { l as isImageNode, m as isVideoNode, n as compressWidgetInputSlots, p as isSelectOnly, r as executeWidgetsCallback } from "./litegraphUtil-DXmsMHBb.js";
import { t as clamp } from "./clamp-D6K3QEp8.js";
import { a as useCanvasScheduler, n as useSubgraphNavigationStore } from "./subgraphNavigationStore-DceXBRsK.js";
import { i as scanAllModelCandidates, n as hasPendingVerification, o as verifyAssetSupportedCandidates, r as isModelFileName, t as enrichWithEmbeddedMetadata } from "./missingModelScan-Go0nj2oh.js";
import { a as resolveDynamicInputSpec, i as useNodeDefStore, t as SYSTEM_NODE_DEFS } from "./nodeDefStore-Co79OQLa.js";
import { E as normalizeI18nKey } from "./formatUtil-CVVfOH6u.js";
import { n as useApp, t as registerApp } from "./appInstance-r1LPhlrK.js";
import { t as useKeybindingService } from "./keybindingService-Du_w7UqI.js";
import { i as addBreadcrumb } from "./vendor-sentry-CWdnZE7U.js";
import { a as getCurrentNodeAddSource, i as markGraphLoadFailurePresented, r as isGraphLoadFailurePresented, t as deserialiseAndCreate } from "./vintageClipboard-D0Ae8QLN.js";
import { m as toLinkId, n as zClipboardItems, t as validateComfyWorkflow, u as zNodePackMetadata } from "./workflowSchema-B6huQDkk.js";
import { a as collectSubgraphDefinitions, r as buildSubgraphExecutionPaths, s as parseFlattenableSubgraphDefinitions } from "./comboWidgetInventory-DdlVeZs0.js";
import { n as DOMWidgetImpl, o as useDomWidgetStore, t as ComponentWidgetImpl } from "./domWidget-mJUn4zGc.js";
import { t as useJobModelDownloadStore } from "./jobModelDownloadStore-D8upxPV2.js";
import { a as pasteAudioNodes, c as pasteVideoNode, i as pasteAudioNode, l as pasteVideoNodes, n as useLitegraphService, o as pasteImageNode, s as pasteImageNodes, u as createNode } from "./litegraphService-CWMHA8th.js";
import { t as useCommandStore } from "./commandStore-BYM_Opso.js";
import { t as useExtensionStore } from "./extensionStore-ChOL0HKR.js";
import { M as assetService, N as useModelToNodeStore } from "./assetsStore-l_XrSCSE.js";
import { n as createSharedObjectUrl, r as releaseSharedObjectUrl, t as useNodeOutputStore } from "./nodeOutputStore-CAuJ228u.js";
import { t as __vitePreload } from "./preload-helper-DoZtAiAe.js";
import { t as cloneDeep } from "./cloneDeep-CMKFoWak.js";
import { t as clone } from "./utils-CHdDX1sS.js";
import { s as SUPPORTED_MESH_EXTENSIONS } from "./constants-6Ctkc_XQ.js";
import { t as Load3dUtils } from "./Load3dUtils-B32JF7b3.js";
// src/core/graph/subgraph/promotedWidgetControl.ts
function collectPromotedControlTargets(node) {
	if (!node.isSubgraphNode()) return [];
	const targets = [];
	for (const [index, input] of node.inputs.entries()) {
		if (!input.widgetId) continue;
		if (node.isInputConnected(index)) continue;
		const source = promotedInputSource(node, input);
		if (!source) continue;
		const resolution = resolveConcretePromotedWidget(node, source.nodeId, source.widgetName);
		if (resolution.status !== "resolved") continue;
		const { linkedWidgets } = resolution.resolved.widget;
		if (!linkedWidgets?.some(isValueControlWidget)) continue;
		const hostWidget = node.getWidgetFromSlot(input);
		if (!hostWidget) continue;
		targets.push({
			hostWidget,
			linkedWidgets
		});
	}
	return targets;
}
function applyTarget(target, nodeId) {
	const next = nextValueForLinkedTarget({
		target: target.hostWidget,
		linkedWidgets: target.linkedWidgets,
		nodeId
	});
	if (next === void 0) return;
	target.hostWidget.value = next;
	target.hostWidget.callback?.(next);
}
function controlValueRunBefore() {
	return useSettingStore().get("Comfy.WidgetControlMode") === "before";
}
/**
* Host widgets that have run control at least once, so `before` mode can skip
* the first execution (mirroring the interior control widget's HAS_EXECUTED).
*
* Keyed by the widget instance so entries are released when the graph is
* cleared and its widgets are recreated, avoiding stale state across reloads.
*/
var executedWidgets = /* @__PURE__ */ new WeakSet();
/**
* Applies `control_after_generate` to a subgraph host node's promoted widgets.
*
* The interior control widget short-circuits for promoted inputs because the
* interior widget is link-fed by the subgraph boundary, so its value is dead.
* The authoritative value lives on the host node (store-backed), and this
* applies the next controlled value there.
*/
function applyPromotedWidgetControl(node, phase) {
	const runBefore = controlValueRunBefore();
	if (phase === "beforeQueued" && !runBefore) return;
	if (phase === "afterQueued" && runBefore) return;
	for (const target of collectPromotedControlTargets(node)) {
		if (phase === "afterQueued") {
			applyTarget(target, node.id);
			continue;
		}
		if (executedWidgets.has(target.hostWidget)) applyTarget(target, node.id);
		executedWidgets.add(target.hostWidget);
	}
}
// src/platform/auth/partnerNode/partnerNodeQueueToken.ts
/**
* Who mints for `workspaceId`: a signed-in host session with its OAuth access
* token for that workspace, else the Firebase user with its ID token.
*/
function mintTarget(workspaceId) {
	const hostUser = desktopHostUser.value;
	if (hostUser) return {
		ownerUid: hostUser.id,
		workspaceId,
		credential: () => desktopHostWorkspaceToken(workspaceId)
	};
	const authStore = useAuthStore();
	const ownerUid = authStore.currentUser?.uid;
	if (!ownerUid) return void 0;
	return {
		ownerUid,
		workspaceId,
		credential: () => authStore.getIdToken()
	};
}
/** The workspace's partner-node token for `auth_token_comfy_org`, or the workspace token when none is available or the Desktop session changed meanwhile. */
async function queueAuthToken(workspaceToken, workspaceId) {
	if (!workspaceToken || !workspaceId || false) return workspaceToken;
	if (!useFeatureFlags().flags.partnerNodeTokenEnabled) return workspaceToken;
	const startedUnder = desktopHostSessionRevision();
	const sessionChanged = () => desktopHostSessionRevision() !== startedUnder;
	const fromDesktop = await desktopHostPartnerNodeToken(workspaceId);
	if (fromDesktop) return fromDesktop;
	if (sessionChanged()) return workspaceToken;
	const target = mintTarget(workspaceId);
	if (!target) return workspaceToken;
	const minted = await partnerNodeTokens.tokenFor(target);
	if (sessionChanged()) return workspaceToken;
	return minted ?? workspaceToken;
}
// src/platform/billing/components/BudgetCheckUnavailableDialog.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = { class: "flex items-center gap-2" };
var _hoisted_2$1 = { class: "m-0 text-sm text-muted-foreground" };
// src/platform/billing/components/BudgetCheckUnavailableDialog.vue
var BudgetCheckUnavailableDialog_default = /* @__PURE__ */ defineComponent({
	__name: "BudgetCheckUnavailableDialog",
	props: {
		availableAt: {},
		onTryAgain: { type: Function },
		onClose: { type: Function }
	},
	setup(__props) {
		const { t } = useI18n();
		const now = useNow({ interval: 1e3 });
		const waitSeconds = computed(() => Math.max(0, Math.ceil((__props.availableAt - now.value.getTime()) / 1e3)));
		function tryAgain() {
			__props.onClose();
			__props.onTryAgain();
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(AppDialogPanel_default, {
				size: "compact",
				class: "w-90 max-w-full",
				"data-testid": "budget-check-unavailable-dialog",
				onClose: __props.onClose
			}, {
				title: withCtx(() => [createBaseVNode("span", _hoisted_1$1, [_cache[0] || (_cache[0] = createBaseVNode("i", {
					class: "icon-[lucide--cloud-off] text-muted-foreground",
					"aria-hidden": "true"
				}, null, -1)), createTextVNode(" " + toDisplayString(unref(t)("subscription.plansLink.runRefusedTitle")), 1)])]),
				footer: withCtx(() => [createVNode(unref(Button_default), {
					variant: "muted-textonly",
					size: "lg",
					onClick: __props.onClose
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("g.close")), 1)]),
					_: 1
				}, 8, ["onClick"]), createVNode(unref(Button_default), {
					variant: "inverted",
					size: "lg",
					disabled: waitSeconds.value > 0,
					onClick: tryAgain
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(waitSeconds.value > 0 ? unref(t)("subscription.plansLink.budgetRefused.unavailable.tryAgainIn", { seconds: waitSeconds.value }) : unref(t)("subscription.plansLink.budgetRefused.unavailable.tryAgain")), 1)]),
					_: 1
				}, 8, ["disabled"])]),
				default: withCtx(() => [createBaseVNode("p", _hoisted_2$1, toDisplayString(unref(t)("subscription.plansLink.budgetRefused.unavailable.body")), 1)]),
				_: 1
			}, 8, ["onClose"]);
		};
	}
});
// src/platform/billing/components/OwnerBudgetRefusalDialog.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex flex-col gap-3" };
var _hoisted_2 = { class: "m-0 text-sm text-muted-foreground" };
var _hoisted_3 = {
	key: 0,
	class: "m-0 flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground"
};
var _hoisted_4 = { class: "flex justify-between gap-2" };
var _hoisted_5 = { class: "text-destructive" };
// src/platform/billing/components/OwnerBudgetRefusalDialog.vue
var OwnerBudgetRefusalDialog_default = /* @__PURE__ */ defineComponent({
	__name: "OwnerBudgetRefusalDialog",
	props: {
		refusal: {},
		onClose: { type: Function }
	},
	setup(__props) {
		const { canSetBudgets } = useBillingCapabilities();
		useTelemetry()?.trackBillingEvent({
			operation: "budget_refusal",
			stage: "viewed",
			outcome: "pending",
			reason: __props.refusal.reason,
			view: "owner",
			has_reset_date: true,
			can_set_budgets: canSetBudgets.value
		});
		const { t, te, locale } = useI18n();
		const showsOtherBudgets = ref(false);
		const { href: budgetsHref, track: trackRaiseBudget } = usePlatformHandoff("/profile/billing?tab=budgets", { target: "budgets" });
		function raiseBudget() {
			trackRaiseBudget();
			__props.onClose();
		}
		function toggleOtherBudgets() {
			showsOtherBudgets.value = !showsOtherBudgets.value;
			if (!showsOtherBudgets.value) return;
			useTelemetry()?.trackBillingEvent({
				operation: "budget_refusal",
				stage: "other_budgets_expanded",
				outcome: "pending",
				reason: __props.refusal.reason
			});
		}
		function credits(value) {
			return formatCredits({
				value,
				locale: locale.value,
				numberOptions: {
					minimumFractionDigits: 0,
					maximumFractionDigits: 0
				}
			});
		}
		function scopeLabel(scopeKind) {
			const key = `subscription.plansLink.budgetRefused.owner.scope.${scopeKind}`;
			return te(key) ? t(key) : scopeKind;
		}
		const body = computed(() => {
			const ownerKey = canSetBudgets.value ? `subscription.plansLink.budgetRefused.owner.${__props.refusal.cap}` : `subscription.plansLink.budgetRefused.owner.cannotRaise.${__props.refusal.cap}`;
			return [
				t(ownerKey, {
					spent: credits(__props.refusal.spentCredits),
					limit: credits(__props.refusal.limitCredits),
					resetDate: formatResetDate(__props.refusal.resetsAt)
				}),
				t("subscription.plansLink.budgetRefused.runningJobsMayStop"),
				...__props.refusal.otherBudgets.length === 0 ? [t("subscription.plansLink.budgetRefused.owner.creditsDontRaiseBudget")] : []
			].join(" ");
		});
		return (_ctx, _cache) => {
			return openBlock(), createBlock(AppDialogPanel_default, {
				size: "compact",
				class: "w-90 max-w-full",
				"data-testid": "owner-budget-refusal-dialog",
				onClose: __props.onClose
			}, {
				title: withCtx(() => [createTextVNode(toDisplayString(unref(t)("subscription.plansLink.runRefusedTitle")), 1)]),
				footer: withCtx(() => [createVNode(unref(Button_default), {
					variant: "muted-textonly",
					size: "lg",
					onClick: __props.onClose
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("g.close")), 1)]),
					_: 1
				}, 8, ["onClick"]), unref(canSetBudgets) ? (openBlock(), createBlock(unref(Button_default), {
					key: 0,
					as: "a",
					variant: "inverted",
					size: "lg",
					href: unref(budgetsHref),
					target: "_blank",
					rel: unref(platformLinkRel)(),
					onClick: raiseBudget
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("subscription.plansLink.budgetRefused.owner.raiseBudget")) + " ", 1), _cache[0] || (_cache[0] = createBaseVNode("i", {
						class: "icon-[lucide--arrow-up-right]",
						"aria-hidden": "true"
					}, null, -1))]),
					_: 1
				}, 8, ["href", "rel"])) : createCommentVNode("", true)]),
				default: withCtx(() => [createBaseVNode("div", _hoisted_1, [createBaseVNode("p", _hoisted_2, toDisplayString(body.value), 1), __props.refusal.otherBudgets.length > 0 ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [createVNode(unref(Button_default), {
					variant: "outline",
					size: "md",
					class: "self-start",
					"aria-expanded": showsOtherBudgets.value,
					onClick: toggleOtherBudgets
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("subscription.plansLink.budgetRefused.owner.moreBudgets", { n: __props.refusal.otherBudgets.length }, __props.refusal.otherBudgets.length)) + " ", 1), createBaseVNode("i", {
						class: normalizeClass(showsOtherBudgets.value ? "icon-[lucide--chevron-up]" : "icon-[lucide--chevron-down]"),
						"aria-hidden": "true"
					}, null, 2)]),
					_: 1
				}, 8, ["aria-expanded"]), showsOtherBudgets.value ? (openBlock(), createElementBlock("ul", _hoisted_3, [(openBlock(true), createElementBlock(Fragment, null, renderList(__props.refusal.otherBudgets, (budget, index) => {
					return openBlock(), createElementBlock("li", { key: index }, [createBaseVNode("span", _hoisted_4, [createBaseVNode("span", null, toDisplayString(scopeLabel(budget.scopeKind)), 1), createBaseVNode("span", null, [createBaseVNode("span", _hoisted_5, toDisplayString(credits(budget.spentCredits)), 1), createTextVNode(" " + toDisplayString(unref(t)("subscription.plansLink.budgetRefused.owner.ofLimit", { limit: credits(budget.limitCredits) })), 1)])])]);
				}), 128))])) : createCommentVNode("", true)], 64)) : createCommentVNode("", true)])]),
				_: 1
			}, 8, ["onClose"]);
		};
	}
});
// src/platform/billing/budgetRefusalDialog.ts
var DIALOG_KEY = "budget-refusal";
function closeBudgetRefusalDialog() {
	useDialogStore().closeDialog({ key: DIALOG_KEY });
}
function showLatestBudgetRefusal(component, props) {
	closeBudgetRefusalDialog();
	useDialogService().showLayoutDialog({
		key: DIALOG_KEY,
		component,
		props
	});
}
/** Opens the run refusal for a hard cap with the amounts Cloud served to the Owner, replacing any refusal already shown. */
function showOwnerBudgetRefusalDialog(refusal) {
	showLatestBudgetRefusal(OwnerBudgetRefusalDialog_default, {
		refusal,
		onClose: closeBudgetRefusalDialog
	});
}
/** Reports a hard-cap refusal that a member sees in the run error; any other refusal reports nothing. */
function trackMemberBudgetRefusalViewed(response) {
	const refusal = servedBudgetCapRefusal(response);
	if (!refusal) return;
	useTelemetry()?.trackBillingEvent({
		operation: "budget_refusal",
		stage: "viewed",
		outcome: "pending",
		reason: refusal.reason,
		view: "member",
		has_reset_date: refusal.hasResetDate
	});
}
/** Opens the run refusal for a budget check outage, replacing any refusal already shown; Try again waits `retryAfterSeconds`, never resubmits on its own, and `onTryAgain` says whether it resubmitted. */
function showBudgetCheckUnavailableDialog({ retryAfterSeconds, onTryAgain }) {
	showLatestBudgetRefusal(BudgetCheckUnavailableDialog_default, {
		availableAt: Date.now() + retryAfterSeconds * 1e3,
		onTryAgain: () => {
			const result = onTryAgain();
			useTelemetry()?.trackBillingEvent({
				operation: "budget_check_unavailable",
				stage: "retried",
				outcome: "pending",
				result
			});
		},
		onClose: closeBudgetRefusalDialog
	});
	useTelemetry()?.trackBillingEvent({
		operation: "budget_check_unavailable",
		stage: "viewed",
		outcome: "pending"
	});
}
// src/platform/telemetry/utils/workflowExecutionContext.ts
function toWorkflowExecutionContext(executionContext, { executableNodeCount, executionScope, viewMode }) {
	return {
		workflow_type: executionContext.is_template ? "template" : "custom",
		view_mode: viewMode,
		execution_scope: executionScope,
		total_node_count: executionContext.total_node_count,
		executable_node_count: executableNodeCount,
		custom_node_count: executionContext.custom_node_count,
		api_node_count: executionContext.api_node_count,
		subgraph_count: executionContext.subgraph_count
	};
}
// src/platform/workflow/execution/promptBuildErrorFingerprint.ts
var IDENTITY_POSITIONS = [
	[/^(Circular reference detected while resolving (?:input|output) \d+ of node) [\s\S]*$/, "$1 N"],
	[/ in node [\s\S]*? of subgraph [\s\S]*$/, " in node N of subgraph N"],
	[/\b(Subgraph)?Node \S+ has no graph/, "$1Node N has no graph"],
	[/^(No link found in parent graph for id \[[^\]]*\] slot \[[^\]]*\])\s+[\s\S]*$/, "$1"],
	[/\[[^\]]*\]/g, "[]"],
	[/: \S+$/, ": N"],
	[/\d+/g, "N"]
];
/** Groups prompt build failures independently of workflow instance details. */
function promptBuildErrorFingerprint(error) {
	const { name, message } = toError(error);
	return [
		"error_building_prompt",
		name,
		IDENTITY_POSITIONS.reduce((text, [position, placeholder]) => text.replace(position, placeholder), message)
	];
}
// src/platform/workflowErrors/nodeReplacement/missingNodeScan.ts
function replacementFieldsFor(nodeType) {
	const replacement = useNodeReplacementStore().getReplacementFor(nodeType);
	return {
		isReplaceable: replacement !== null,
		replacement: replacement ?? void 0
	};
}
function withCurrentReplacement(nodeType) {
	if (typeof nodeType === "string") return nodeType;
	return {
		...nodeType,
		...replacementFieldsFor(nodeType.type)
	};
}
/** Scan the live graph for unregistered node types and build a full MissingNodeType list. */
function scanMissingNodes(rootGraph) {
	const missingNodeTypes = [];
	const allNodes = collectAllNodes(rootGraph);
	for (const node of allNodes) {
		if (node.mode === LGraphEventMode.NEVER || node.mode === LGraphEventMode.BYPASS) continue;
		const originalType = node.last_serialization?.type ?? node.type;
		if (originalType in LiteGraph.registered_node_types) continue;
		const cnrId = getCnrIdFromNode(node);
		const executionId = getExecutionIdByNode(rootGraph, node);
		missingNodeTypes.push({
			type: originalType,
			nodeId: executionId ?? String(node.id),
			cnrId,
			...replacementFieldsFor(originalType)
		});
	}
	return missingNodeTypes;
}
/** Re-scan the graph for missing nodes and update the error store. */
function rescanAndSurfaceMissingNodes(rootGraph) {
	const types = scanMissingNodes(rootGraph);
	if (useMissingNodesErrorStore().surfaceMissingNodes(types)) useExecutionErrorStore().showErrorOverlay();
}
/** Re-resolve replacements on surfaced and pending missing nodes, for replacements that loaded after the workflow. */
function refreshMissingNodeReplacements() {
	const store = useMissingNodesErrorStore();
	const surfaced = store.missingNodesError?.nodeTypes;
	if (surfaced) store.setMissingNodeTypes(surfaced.map(withCurrentReplacement));
	for (const workflow of useWorkflowStore().openWorkflows) {
		const pending = workflow.pendingWarnings?.missingNodeTypes;
		if (!pending) continue;
		updatePendingWarnings(workflow, { missingNodeTypes: pending.map(withCurrentReplacement) });
	}
}
// src/platform/workspace/loadedRelease.ts
var KEPT_RELEASE_KEY = "Comfy.Deployment.ReleaseForReload";
var RELEASE_CHANGED = "RELEASE_CHANGED";
var RUN_NOTICE_OWNER = "refusedRun";
var keptForThisPage = null;
function isKeptRelease(value) {
	return typeof value === "object" && value !== null && "deploymentId" in value && typeof value.deploymentId === "string" && "staleReleaseIds" in value && Array.isArray(value.staleReleaseIds) && value.staleReleaseIds.every((id) => typeof id === "string") && "releaseId" in value && typeof value.releaseId === "string";
}
function keepForReload(kept) {
	try {
		safeSessionStorage.setItem(KEPT_RELEASE_KEY, JSON.stringify(kept));
	} catch {
		return;
	}
}
function takeReleaseKeptForReload() {
	keptForThisPage = null;
	const outcome = safeSessionStorage.read(KEPT_RELEASE_KEY);
	if (!outcome.ok || !safeSessionStorage.remove(KEPT_RELEASE_KEY).ok) return;
	try {
		const kept = outcome.value === null ? null : JSON.parse(outcome.value);
		if (isKeptRelease(kept)) keptForThisPage = kept;
	} catch {
		return;
	}
}
function changedReleaseId(error) {
	if (!(error instanceof PromptExecutionError) || error.status !== 409) return void 0;
	const body = error.response.error;
	if (typeof body !== "object" || body === null) return void 0;
	if (!("type" in body) || body.type !== RELEASE_CHANGED) return void 0;
	return "release_id" in body && typeof body.release_id === "string" ? body.release_id : null;
}
async function reloadOntoNewRelease(deployment) {
	if (!await confirmUnsavedWorkBeforeSwitch(deployment, { reload: true })) return;
	const store = useDeploymentPickStore();
	if (store.isSwitching) return;
	skipLeavePromptOnce();
	reloadForDeploymentSwitch(() => void store.load());
}
function releaseNotice(releaseId) {
	const runsOn = useDeploymentPickStore().pickedDeployment;
	if (!runsOn || releaseId === null || runsOn.release_id !== releaseId) return {
		title: t("deploymentSwitcher.releaseChangedRunUnknown"),
		target: t("deploymentSwitcher.releaseChangedRunUnknownTarget")
	};
	const deployment = fullDeploymentLabel(runsOn);
	const version = runsOn.release_version;
	return {
		title: version === void 0 ? t("deploymentSwitcher.releaseChangedRunNoVersion", { deployment }, { escapeParameter: false }) : t("deploymentSwitcher.releaseChangedRun", {
			deployment,
			version
		}, { escapeParameter: false }),
		target: deployment
	};
}
function handledReleaseChange(error) {
	const releaseId = changedReleaseId(error);
	if (releaseId === void 0) return false;
	const store = useDeploymentPickStore();
	const boot = store.bootDeployment;
	if (boot && releaseId !== null) {
		const listed = store.deployments.find((candidate) => candidate.deployment_id === boot.deployment_id);
		const previous = keptForThisPage?.deploymentId === boot.deployment_id ? keptForThisPage : void 0;
		const sent = previous?.staleReleaseIds.includes(boot.release_id) ? previous.releaseId : void 0;
		keepForReload({
			deploymentId: boot.deployment_id,
			staleReleaseIds: [...new Set([
				...previous?.staleReleaseIds ?? [],
				sent,
				boot.release_id,
				listed?.release_id
			].filter((id) => id !== void 0))],
			releaseId
		});
	}
	const notice = releaseNotice(releaseId);
	useReleaseNoticeStore().markShown(RUN_NOTICE_OWNER);
	useToast().info(notice.title, {
		id: releaseNoticeId,
		action: {
			label: t("deploymentSwitcher.reload"),
			onClick: () => void reloadOntoNewRelease(notice.target)
		}
	});
	return true;
}
// src/platform/queue/submission/queueSubmission.ts
function hasQueueingGraphReloadedInPlace(graph, queueingGraphGeneration) {
	return isGraphLoading(graph) || getGraphLoadGeneration(graph) !== queueingGraphGeneration;
}
function hasQueueingScopeChanged(rootGraph, { queueingWorkflowKey, queueingGraph, queueingGraphGeneration }) {
	const currentWorkflow = useWorkspaceStore().workflow.activeWorkflow;
	return (currentWorkflow?.instanceId ?? currentWorkflow?.path) !== queueingWorkflowKey || rootGraph !== queueingGraph || hasQueueingGraphReloadedInPlace(queueingGraph, queueingGraphGeneration);
}
function servedBudgetRefusal(error) {
	const { flags } = useFeatureFlags();
}
function servedOwnerBudgetRefusal(error) {
	const refusal = servedBudgetRefusal(error);
	return refusal && ownerBudgetRefusal(refusal.response);
}
function servedBudgetCheckOutage(error) {
	const refusal = servedBudgetRefusal(error);
	return refusal && isBudgetCheckUnavailable(refusal.response) ? retryAfterSeconds(refusal.retryAfter) : void 0;
}
function servedRefusal(error) {
	const { flags } = useFeatureFlags();
	if (!flags.billingNewUxEnabled) return void 0;
	return error instanceof PromptExecutionError ? servedRunRefusal(error.response, { readsBudgetCaps: flags.workspaceBudgetsHardCapsEnabled }) : void 0;
}
function unshapedPromptFailure(error) {
	if (Object.keys(error.response.node_errors ?? {}).length > 0) return null;
	return {
		type: "server_error",
		message: error.toString() || `HTTP ${error.status ?? "error"}`,
		details: ""
	};
}
function withCloudRefusalReason(promptError, error) {
	return promptError;
}
var QueueSubmission = class {
	app;
	queueItems = [];
	nextQueueRequestId = 1;
	processingQueue = false;
	constructor(app) {
		this.app = app;
	}
	async queuePrompt(number, batchCount, optionsOrQueueNodeIds) {
		const { queueNodeIds, intent } = Array.isArray(optionsOrQueueNodeIds) ? { queueNodeIds: optionsOrQueueNodeIds } : optionsOrQueueNodeIds;
		if (intent?.trigger_source === "auto_queue" && partnerRunGateBlocksAutoQueue()) return false;
		const requestId = this.nextQueueRequestId++;
		const queueingWorkflow = useWorkspaceStore().workflow.activeWorkflow;
		this.queueItems.push({
			number,
			batchCount,
			queueNodeIds,
			requestId,
			workflowQueueIntent: intent,
			queueingWorkflowKey: queueingWorkflow?.instanceId ?? queueingWorkflow?.path,
			queueingGraph: queueingWorkflow?.graph ?? this.app.rootGraph,
			queueingGraphGeneration: getGraphLoadGeneration(queueingWorkflow?.graph ?? this.app.rootGraph)
		});
		api.dispatchCustomEvent("promptQueueing", {
			requestId,
			batchCount
		});
		if (this.processingQueue) return false;
		this.processingQueue = true;
		const executionStore = useExecutionStore();
		const executionErrorStore = useExecutionErrorStore();
		const telemetry = useTelemetry();
		executionErrorStore.clearRunErrors();
		let queueResultOverride = null;
		const teamWorkspaceStore = useTeamWorkspaceStore();
		try {
			await teamWorkspaceStore.waitForWorkspaceSwitch();
		} catch (error) {
			useDialogService().showErrorDialog(error, {
				title: t("errorDialog.promptExecutionError"),
				reportType: "promptExecutionError"
			});
			this.queueItems.length = 0;
			this.processingQueue = false;
			return false;
		}
		const workspaceIdBeforeAuthentication = teamWorkspaceStore.activeWorkspaceId;
		const workspaceGenerationBeforeAuthentication = teamWorkspaceStore.workspaceTransitionGeneration;
		const workspaceAuthToken = await useAuthStore().getWorkspaceAuthToken();
		const executionWorkspaceId = teamWorkspaceStore.activeWorkspaceId;
		const executionWorkspaceGeneration = teamWorkspaceStore.workspaceTransitionGeneration;
		const comfyOrgAuthToken = await queueAuthToken(workspaceAuthToken, executionWorkspaceId);
		const workspaceChangedWhileAuthenticating = (workspaceIdBeforeAuthentication !== executionWorkspaceId || workspaceGenerationBeforeAuthentication !== executionWorkspaceGeneration) && workspaceIdBeforeAuthentication !== null;
		const desktopHostAuth = isDesktopHostSignedIn();
		const comfyOrgApiKey = desktopHostAuth ? null : useApiKeyAuthStore().getApiKey();
		const isApiKeySessionExecution = !desktopHostAuth && !useAuthStore().currentUser && !useAuthStore().sessionOnlyUser && useApiKeyAuthStore().isAuthenticated;
		if (executionWorkspaceId && !comfyOrgAuthToken && !isApiKeySessionExecution) {
			useDialogService().showErrorDialog(new Error(t("toastMessages.userNotAuthenticated")), {
				title: t("errorDialog.promptExecutionError"),
				reportType: "promptExecutionError"
			});
			this.queueItems.length = 0;
			this.processingQueue = false;
			return false;
		}
		try {
			while (this.queueItems.length) {
				const { number, batchCount, queueNodeIds, requestId, workflowQueueIntent, ...queueingScope } = this.queueItems.pop();
				const { queueingGraph, queueingGraphGeneration } = queueingScope;
				let queuedCount = 0;
				let acceptedCount = 0;
				const workflowExecutionIntent = { trigger_source: normalizeExecutionTriggerSource(workflowQueueIntent?.trigger_source) };
				const previewMethod = useSettingStore().get("Comfy.Execution.PreviewMethod");
				const isPartialExecution = !!queueNodeIds?.length;
				let stoppedOnWorkflowChange = false;
				for (let i = 0; i < batchCount; i++) {
					if (hasQueueingScopeChanged(this.app.rootGraph, queueingScope)) {
						stoppedOnWorkflowChange = true;
						break;
					}
					let executionContext;
					let submissionAccepted = false;
					if (telemetry) try {
						executionContext = getExecutionContext();
					} catch (error) {
						console.error("[Telemetry] Workflow context collection failed", error);
					}
					const queuedNodes = collectAllNodes(queueingGraph);
					forEachNode(queueingGraph, (node) => {
						for (const widget of node.widgets ?? []) widget.beforeQueued?.({ isPartialExecution });
						applyPromotedWidgetControl(node, "beforeQueued");
					});
					const queuedWorkflow = useWorkspaceStore().workflow.activeWorkflow;
					const queuedRunErrorKey = executionErrorStore.captureRunErrorKey();
					const queuedMode = getWorkflowMode(queuedWorkflow);
					const startTime = performance.now();
					const p = await this.app.graphToPrompt(queueingGraph).catch((error) => {
						telemetry?.trackExecutionOutcome({
							startTime,
							endTime: performance.now(),
							success: false,
							failureReason: "prompt_build_failed",
							...workflowExecutionIntent
						});
						reportError(error, {
							surface: "graph",
							errorType: "error_building_prompt",
							fingerprint: promptBuildErrorFingerprint(error),
							logToConsole: false
						});
						throw error;
					});
					if (hasQueueingGraphReloadedInPlace(queueingGraph, queueingGraphGeneration)) {
						stoppedOnWorkflowChange = true;
						break;
					}
					let workflowContext;
					if (executionContext) workflowContext = toWorkflowExecutionContext(executionContext, {
						executableNodeCount: Object.keys(p.output).length,
						executionScope: isPartialExecution ? "partial" : "full",
						viewMode: queuedMode
					});
					if (workspaceChangedWhileAuthenticating || executionWorkspaceId !== teamWorkspaceStore.activeWorkspaceId || executionWorkspaceGeneration !== teamWorkspaceStore.workspaceTransitionGeneration) {
						useDialogService().showErrorDialog(new Error(t("errorDialog.workspaceChangedDuringExecution")), {
							title: t("errorDialog.promptExecutionError"),
							reportType: "promptExecutionError"
						});
						queueResultOverride = false;
						break;
					}
					try {
						api.authToken = comfyOrgAuthToken;
						api.apiKey = comfyOrgApiKey ?? void 0;
						api.loadedReleaseId = void 0;
						executionErrorStore.recordNodeErrors(null, queuedRunErrorKey);
						const res = await api.queuePrompt(number, p, {
							partialExecutionTargets: queueNodeIds,
							previewMethod
						});
						const responseReceivedAt = performance.now();
						delete api.authToken;
						delete api.apiKey;
						delete api.loadedReleaseId;
						submissionAccepted = Boolean(res.prompt_id);
						if (!res.prompt_id) telemetry?.trackExecutionOutcome({
							startTime,
							endTime: responseReceivedAt,
							success: false,
							failureReason: "submission_rejected",
							...workflowExecutionIntent,
							...workflowContext && { workflowContext }
						});
						executionErrorStore.recordSubmissionNodeErrors(res.node_errors, queuedRunErrorKey, res.prompt_id);
						queueResultOverride = null;
						try {
							if (res.prompt_id) executionStore.storeJob({
								id: res.prompt_id,
								nodes: Object.keys(p.output),
								promptOutput: p.output,
								startTime,
								submissionAcceptedAt: responseReceivedAt,
								workflow: queuedWorkflow,
								mode: queuedMode,
								workflowContext,
								workflowExecutionIntent
							});
						} catch (error) {
							console.warn("Failed to store queued job metadata", {
								promptId: res.prompt_id,
								error
							});
						}
						if (executionErrorStore.hasNodeError) {
							if (useSettingStore().get("Comfy.RightSidePanel.ShowErrorsTab")) executionErrorStore.showErrorOverlay();
							this.app.canvas.draw(true, true);
						}
					} catch (error) {
						telemetry?.trackExecutionOutcome({
							startTime,
							endTime: performance.now(),
							success: false,
							failureReason: error instanceof PromptExecutionError ? "submission_rejected" : "submission_failed",
							...workflowExecutionIntent,
							...workflowContext && { workflowContext }
						});
						if (error instanceof PromptExecutionError) queueResultOverride = !error.response.node_errors;
						if (handledReleaseChange(error)) {
							queueResultOverride = false;
							break;
						}
						const outageRetryAfterSeconds = servedBudgetCheckOutage(error);
						if (outageRetryAfterSeconds !== void 0) {
							const remainingBatchCount = batchCount - i;
							showBudgetCheckUnavailableDialog({
								retryAfterSeconds: outageRetryAfterSeconds,
								onTryAgain: () => {
									if (hasQueueingScopeChanged(this.app.rootGraph, queueingScope) || teamWorkspaceStore.workspaceTransitionGeneration !== executionWorkspaceGeneration) return "workflow_changed";
									this.app.queuePrompt(number, remainingBatchCount, {
										queueNodeIds,
										intent: workflowQueueIntent
									}).catch(useErrorHandling().toastErrorHandler);
									return "resubmitted";
								}
							});
							reportError(error, {
								surface: "billing",
								errorType: "error_checking_workspace_budget"
							});
							break;
						}
						const ownerRefusal = servedOwnerBudgetRefusal(error);
						if (ownerRefusal) {
							showOwnerBudgetRefusalDialog(ownerRefusal);
							console.error(error);
							break;
						}
						trackMemberBudgetRefusalViewed(servedBudgetRefusal(error)?.response);
						const hasPromptNodeErrors = error instanceof PromptExecutionError && Object.keys(error.response.node_errors ?? {}).length > 0;
						const promptError = error instanceof PromptExecutionError ? normalizePromptError(error.response.error) ?? unshapedPromptFailure(error) : null;
						const promptPrecondition = promptError ? resolveAccountPrecondition({
							exceptionType: promptError.type,
							exceptionMessage: promptError.message
						}) ?? promptRefusalPrecondition(servedRefusal(error)) : void 0;
						if (promptPrecondition) {
							if (await useAccountPreconditionDialog().open(promptPrecondition, {
								runRefused: true,
								creditsLocked: promptErrorHasLockedCredits(error instanceof PromptExecutionError ? error.response.error : null),
								...promptError?.type && promptError.type !== "error" && { refusalType: promptError.type },
								...error instanceof PromptExecutionError && promptErrorNeedsGoogleSignIn(error.response.error) && { googleSignInRequired: true }
							})) {
								console.error(error);
								break;
							}
						}
						if (error instanceof PromptExecutionError && promptError?.type === "missing_node_type") rescanAndSurfaceMissingNodes(this.app.rootGraph);
						else if (error instanceof PromptExecutionError && error.status === 403 && !hasPromptNodeErrors) {
							const raw = error.response;
							const rawError = raw.error && typeof raw.error === "object" ? raw.error : void 0;
							const detail = typeof raw.message === "string" ? raw.message : typeof rawError?.message === "string" ? rawError.message : typeof raw.error === "string" ? raw.error : t("errorDialog.accessRestrictedMessage");
							useDialogService().showErrorDialog(new Error(detail), {
								title: t("errorDialog.accessRestrictedTitle"),
								reportType: "accessRestrictedError"
							});
						} else if (!useSettingStore().get("Comfy.RightSidePanel.ShowErrorsTab") || !(error instanceof PromptExecutionError)) useDialogService().showErrorDialog(error, {
							title: t("errorDialog.promptExecutionError"),
							reportType: "promptExecutionError"
						});
						console.error(error);
						if (error instanceof PromptExecutionError) {
							const nodeErrors = error.response.node_errors;
							executionErrorStore.recordNodeErrors(nodeErrors ?? null, queuedRunErrorKey);
							if ((!nodeErrors || Object.keys(nodeErrors).length === 0) && promptError) executionErrorStore.recordPromptError(withCloudRefusalReason(promptError, error), queuedRunErrorKey);
							if (useSettingStore().get("Comfy.RightSidePanel.ShowErrorsTab")) executionErrorStore.showErrorOverlay();
							this.app.canvas.draw(true, true);
						}
						break;
					}
					queuedCount++;
					if (submissionAccepted) acceptedCount++;
					executeWidgetsCallback(queuedNodes, "afterQueued", { isPartialExecution });
					for (const node of queuedNodes) applyPromotedWidgetControl(node, "afterQueued");
					useFreeTierQuota().trackRun();
				}
				if (stoppedOnWorkflowChange) useToast().warning(t("toastMessages.batchStoppedOnWorkflowChange", {
					queued: acceptedCount,
					requested: batchCount
				}));
				if (queuedCount > 0) {
					this.app.canvas.draw(true, true);
					this.app.ui.queue.update().catch((error) => {
						reportError(error, {
							surface: "graph",
							errorType: "queue_ui_update_failure"
						});
					});
					api.dispatchCustomEvent("promptQueued", {
						number,
						batchCount: queuedCount,
						requestId
					});
				}
			}
		} finally {
			this.processingQueue = false;
		}
		return queueResultOverride ?? !executionErrorStore.lastNodeErrors;
	}
};
// src/composables/element/useCanvasPositionConversion.ts
var sharedConverter = null;
/**
* Convert between canvas and client positions
* @param canvasElement - The canvas element
* @param lgCanvas - The litegraph canvas
* @returns The canvas position conversion functions
*/
var useCanvasPositionConversion = (canvasElement, lgCanvas) => {
	const { left, top, update } = useElementBounding(canvasElement);
	const clientPosToCanvasPos = (pos) => {
		const { offset, scale } = lgCanvas.ds;
		return [(pos[0] - left.value) / scale - offset[0], (pos[1] - top.value) / scale - offset[1]];
	};
	const canvasPosToClientPos = (pos) => {
		const { offset, scale } = lgCanvas.ds;
		return [(pos[0] + offset[0]) * scale + left.value, (pos[1] + offset[1]) * scale + top.value];
	};
	return {
		clientPosToCanvasPos,
		canvasPosToClientPos,
		update
	};
};
function useSharedCanvasPositionConversion() {
	if (sharedConverter) return sharedConverter;
	const lgCanvas = useCanvasStore().getCanvas();
	sharedConverter = useCanvasPositionConversion(lgCanvas.canvas, lgCanvas);
	return sharedConverter;
}
// src/renderer/core/canvas/cameraState.ts
var defaultScaleRange = {
	minScale: DEFAULT_MIN_SCALE,
	maxScale: 10
};
function normalizeCameraState(value, { minScale, maxScale } = defaultScaleRange) {
	if (!value || typeof value !== "object" || !("offset" in value) || !("scale" in value) || typeof value.offset !== "object" || value.offset === null) return null;
	if ("0" in value.offset && "1" in value.offset && typeof value.offset[0] === "number" && Number.isFinite(value.offset[0]) && typeof value.offset[1] === "number" && Number.isFinite(value.offset[1]) && typeof value.scale === "number" && Number.isFinite(value.scale) && value.scale > 0) return {
		offset: [value.offset[0], value.offset[1]],
		scale: clamp(value.scale, minScale, maxScale)
	};
	return null;
}
// src/core/graph/loadSerialisedNode.ts
function createMissingNode(type, title = "", serialization) {
	const node = new LGraphNode(title, type);
	node.has_errors = true;
	node.last_serialization = serialization;
	return node;
}
function loadSerialisedNode(graph, info, { resetInvalidValues = false, snapTo = LiteGraph.alwaysSnapToGrid ? graph.getSnapToGridSize() : 0 } = {}) {
	const node = "configuredNode" in info ? info.configuredNode : LiteGraph.createNode(info.type, info.title) ?? createMissingNode(info.type, "", info);
	if (!("configuredNode" in info)) {
		node.id = toNodeId(info.id);
		captureWidgetRestorationSlots(node);
		graph.add(node, true);
		node.configure(info);
		if (LiteGraph.alwaysSnapToGrid) node.snapToGrid(snapTo);
	}
	const size = node.computeSize();
	size[0] = Math.max(node.size[0], size[0]);
	size[1] = Math.max(node.size[1], size[1]);
	snapPoint(size, snapTo, "ceil");
	node.setSize(size);
	for (const widget of node.widgets ?? []) {
		migrateLegacyWidgetValue(node, widget);
		resetInvalidComboValue(widget, resetInvalidValues);
	}
	useExtensionService().invokeExtensions("loadedGraphNode", node);
	return node;
}
function migrateLegacyWidgetValue(node, widget) {
	if (["KSampler", "KSamplerAdvanced"].includes(node.type) && widget.name === "sampler_name" && typeof widget.value === "string" && widget.value.startsWith("sample_")) widget.value = widget.value.slice(7);
	if ([
		"KSampler",
		"KSamplerAdvanced",
		"PrimitiveNode"
	].includes(node.type) && widget.name === "control_after_generate") {
		if (widget.value === true) widget.value = "randomize";
		else if (widget.value === false) widget.value = "fixed";
	}
}
function resetInvalidComboValue(widget, resetInvalidValues) {
	if (widget.type !== "combo") return;
	const values = widget.options.values;
	if (!Array.isArray(values) || values.length === 0) return;
	const availableValues = values;
	if (widget.value == null || resetInvalidValues && !availableValues.includes(widget.value) && !(typeof widget.value === "string" && isModelFileName(widget.value))) widget.value = values[0];
}
// src/core/graph/withGraphConfiguring.ts
var configuringGraphLevel = 0;
function isGraphConfiguring() {
	return configuringGraphLevel > 0;
}
function withGraphConfiguring(fn) {
	configuringGraphLevel++;
	try {
		return fn();
	} finally {
		configuringGraphLevel--;
	}
}
// src/scripts/altDropHint.ts
var SHOWN_COUNT_KEY = "Comfy.AltDropHint.ShownCount";
var MAX_SHOWS = 3;
var HINT_DURATION_MS = 6e3;
var HINT_TOAST_ID = createToastId();
var sessionCount = 0;
function shownCount() {
	const stored = Number(safeLocalStorage.getItem(SHOWN_COUNT_KEY));
	return Math.max(Number.isFinite(stored) ? stored : 0, sessionCount);
}
function recordCount(count) {
	sessionCount = count;
	safeLocalStorage.setItem(SHOWN_COUNT_KEY, String(count));
}
/**
* Tells the user once in a while that Alt-drop adds a dropped media file as a
* Load node, after a drop opened the file's embedded workflow instead.
*/
function showAltDropHint() {
	const count = shownCount();
	if (count >= MAX_SHOWS) return;
	recordCount(count + 1);
	useToast().info(t("toastMessages.altDropHint"), {
		id: HINT_TOAST_ID,
		duration: HINT_DURATION_MS
	});
}
/** The user already knows Alt-drop, so the hint is never shown again. */
function markAltDropUsed() {
	recordCount(MAX_SHOWS);
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.altDropHint = window.comfyAPI.altDropHint || {};
window.comfyAPI.altDropHint.showAltDropHint = showAltDropHint;
window.comfyAPI.altDropHint.markAltDropUsed = markAltDropUsed;
// src/platform/telemetry/perf/perfMark.ts
/**
* Thin performance instrumentation primitives.
*
* The browser Performance API records the marks and measures for local
* inspection. Callers retain the returned measurements for structured reports.
* Sentry breadcrumbs are a secondary consumer so a startup error carries the
* phase timings that preceded it.
*/
var NOOP_PERF_SPAN = {
	startMs: 0,
	stop: () => 0
};
/**
* Begin a named performance span.
*
* Records a `performance.mark('<name>:start')`. Calling `stop()` records
* `performance.mark('<name>:end')` + `performance.measure('<name>', ...)`,
* adds a Sentry breadcrumb, and returns the elapsed milliseconds. Repeat
* `stop()` calls return the first measured duration without re-recording.
*
* @example
* const span = perfMark('bootstrap/object-info')
* await this.getNodeDefs()
* const ms = span.stop()
*/
function perfMark(name) {
	const startName = `${name}:start`;
	const endName = `${name}:end`;
	try {
		performance.mark(startName);
		const startMs = performance.now();
		let durationMs;
		return {
			startMs,
			stop() {
				if (durationMs !== void 0) return durationMs;
				try {
					performance.mark(endName);
					durationMs = _measure(name, startName, endName, startMs);
					_emitToSentry(name, durationMs);
					return durationMs;
				} catch {
					durationMs = 0;
					return 0;
				}
			}
		};
	} catch {
		return NOOP_PERF_SPAN;
	}
}
/**
* Mark a single point-in-time milestone (no duration).
*/
function perfPoint(name) {
	try {
		performance.mark(name);
		_emitToSentry(name, 0);
	} catch {
		return;
	}
}
/**
* Measure from the navigation time origin to now and return the elapsed ms.
*/
function perfMeasureSinceOrigin(name) {
	const durationMs = performance.now();
	try {
		performance.measure(name, {
			start: 0,
			end: durationMs
		});
	} catch {
		return durationMs;
	}
	_emitToSentry(name, durationMs);
	return durationMs;
}
function _measure(name, startName, endName, fallbackStart) {
	try {
		return performance.measure(name, startName, endName).duration;
	} catch {
		return performance.now() - fallbackStart;
	}
}
function _emitToSentry(name, durationMs) {
	try {
		addBreadcrumb({
			category: "perf",
			message: name,
			level: "info",
			data: { duration_ms: durationMs }
		});
	} catch {
		return;
	}
}
// src/platform/telemetry/perf/bootstrapTracer.ts
/**
* Structured performance tracing for the app startup/bootstrap sequence.
*
* Each phase maps to one of the known bottlenecks from profiling:
*
*   Phase                          | Typical range (cloud, Lighthouse)
*   ───────────────────────────────┼──────────────────────────────────
*   startup/entry-modules          | variable  (time origin → bootstrap(): HTML + static imports)
*   startup/remote-config          | ~0–0.5 s  (pre-Firebase, blocking)
*   startup/telemetry-init         | ~0–0.3 s
*   startup/local-auth             | non-cloud (local web or desktop host session)
*   startup/firebase-init          | ~0–0.1 s
*   startup/router                 | ~0 s      (route table; cloud routes import)
*   startup/sentry-init            | ~0–0.1 s
*   auth-gate/initialized          | variable  (Firebase session restore + timeout/retry)
*   auth-gate/user-store           | ~0–2.5 s  (GET /api/user/*)
*   auth-gate/needs-login          | ~0 s      (computed resolution)
*   bootstrap/settings             | ~0.2 s    (parallel, non-blocking)
*   bootstrap/workflows            | ~0.3 s    (parallel, non-blocking)
*   bootstrap/i18n                 | parallel  (custom node translations)
*   bootstrap/graph-view-chunk     | variable  (lazy GraphView route import)
*   bootstrap/new-user             | ~0 s      (new-user defaults)
*   bootstrap/extensions-load      | ~0.5 s    (fetch + import /extensions JS)
*     ├ extensions-load-core       | subset    (core entry-point import)
*     └ extensions-load-custom     | subset    (backend-provided extension imports)
*   bootstrap/deployment-pick      | cloud     (deployment lookup)
*   bootstrap/sync-workflows       | ~0 s      (workflow store sync)
*   bootstrap/extensions-init      | ~0.3 s    (extension.init() hooks)
*   bootstrap/object-info          | ~0.7 s    (GET /api/object_info)
*   bootstrap/extensions           | ~0.5 s    (addCustomNodeDefs + registerCustomNodes)
*   bootstrap/vue-node-defs        | ~0.1 s    (node def store update)
*   bootstrap/extensions-setup     | ~0.5 s    (extension.setup() hooks)
*   bootstrap/workflow-restore     | ~0.3 s    (initial workflow, tabs, URL template)
*
* The two `extensions-load-*` rows are nested inside `extensions-load` rather
* than replacing it: the aggregate stays intact for the existing monitors, and
* the residual (aggregate minus both children) is `api.getExtensions()` plus
* bookkeeping. So read the children and the residual against the aggregate —
* never sum rows across the flattened phase map, which would double-count
* extension load time.
*
* These children add two to `phase_count` when both run, so thresholds based
* on the old count must shift. Each duration is rounded independently, so the
* residual can be off by a millisecond or two in either direction and can read
* negative on a fast load. The phase map carries only the rounded values.
*
* Startup ends when the loading screen comes down, not when any one subsystem
* finishes. `complete()` is therefore called from the single place that owns
* that transition (`GraphCanvas`'s onMounted `finally`), so the trace covers
* the extension and object-info phases that run inside `ComfyApp.setup()` and
* so a startup that threw still reports. A startup that never gets there is
* reported by `armWatchdog()`, armed from `main.ts` before blocking startup
* work begins.
*
* Usage:
*   import { bootstrapTracer } from '@/platform/telemetry/perf/bootstrapTracer'
*
*   await bootstrapTracer.settle('bootstrap/object-info', () => this.getNodeDefs())
*/
/**
* Startup past this is abnormal by any reading — the slowest healthy cloud
* load profiled is ~5 s, and the reports that prompted this instrumentation
* were minutes.
*/
var BOOTSTRAP_WATCHDOG_MS = 3e4;
var SAFE_ERROR_NAMES = /* @__PURE__ */ new Set([
	"AggregateError",
	"DOMException",
	"Error",
	"EvalError",
	"RangeError",
	"ReferenceError",
	"SyntaxError",
	"TypeError",
	"UnauthorizedError",
	"URIError"
]);
function safeErrorName(error) {
	try {
		if (!(error instanceof Error)) return typeof error;
		const { name } = error;
		return typeof name === "string" && SAFE_ERROR_NAMES.has(name) ? name : "Error";
	} catch {
		return "uninspectable";
	}
}
function toRumTimingName(name) {
	return name.replace(/\//g, ".");
}
function untracedMs(rows, totalMs) {
	let tracedMs = 0;
	let coveredUntil = 0;
	for (const { startMs, durationMs } of rows) {
		const endMs = Math.min(startMs + durationMs, totalMs);
		tracedMs += Math.max(0, endMs - Math.max(startMs, coveredUntil));
		coveredUntil = Math.max(coveredUntil, endMs);
	}
	return totalMs - tracedMs;
}
var HiddenTimeMeter = class {
	_hiddenMs = 0;
	_hiddenSince;
	_listening = new AbortController();
	constructor() {
		if (typeof document === "undefined") return;
		const buffered = performance.getEntriesByType("visibility-state");
		if (buffered.length > 0) for (const entry of buffered) this._record(entry.name === "hidden", entry.startTime);
		else if (document.visibilityState === "hidden") this._hiddenSince = 0;
		document.addEventListener("visibilitychange", () => this._record(document.visibilityState === "hidden", performance.now()), { signal: this._listening.signal });
	}
	_record(hidden, atMs) {
		if (hidden) this._hiddenSince ??= atMs;
		else if (this._hiddenSince !== void 0) {
			this._hiddenMs += atMs - this._hiddenSince;
			this._hiddenSince = void 0;
		}
	}
	stop() {
		this._listening.abort();
	}
	hiddenMsUntil(nowMs) {
		const open = this._hiddenSince === void 0 ? 0 : nowMs - this._hiddenSince;
		return Math.round(this._hiddenMs + Math.max(0, open));
	}
};
var BootstrapTracer = class {
	_spans = /* @__PURE__ */ new Map();
	_timings = [];
	_completed = false;
	_outcome;
	_timeoutReported = false;
	_watchdog;
	_hidden = new HiddenTimeMeter();
	_failurePhases = /* @__PURE__ */ new Map();
	/**
	* Start timing a phase. Returns a handle; call `.stop()` when complete.
	* Calling startPhase for the same phase twice is safe (second call is a no-op
	* and returns the existing span's handle).
	*/
	startPhase(phase) {
		if (this._spans.has(phase)) return { stop: () => 0 };
		this._spans.set(phase, perfMark(phase));
		return { stop: () => this._stopPhase(phase) };
	}
	_stopPhase(phase) {
		const span = this._spans.get(phase);
		if (!span) return 0;
		this._spans.delete(phase);
		const durationMs = span.stop();
		this._publishRumTiming(phase);
		this._timings.push({
			name: phase,
			startMs: Math.round(span.startMs),
			durationMs: Math.round(durationMs)
		});
		return durationMs;
	}
	/** Time `work`, record its phase, and preserve its settlement. */
	async settle(phase, work) {
		const span = this.startPhase(phase);
		try {
			return await work();
		} catch (error) {
			if (!this._completed && !this._failurePhases.has(error)) this._failurePhases.set(error, phase);
			throw error;
		} finally {
			span.stop();
		}
	}
	noteFailure(phase, error) {
		if (!this._completed && !this._failurePhases.has(error)) this._failurePhases.set(error, phase);
	}
	/**
	* Record a phase that began at the navigation time origin, such as the
	* static module graph evaluated before any startup code can run.
	*/
	recordSinceTimeOrigin(phase) {
		const durationMs = perfMeasureSinceOrigin(phase);
		this._publishRumTiming(phase);
		this._timings.push({
			name: phase,
			startMs: 0,
			durationMs: Math.round(durationMs)
		});
	}
	/**
	* Record a named milestone with no duration (e.g. "app shell mounted").
	*/
	milestone(name) {
		const milestoneName = `bootstrap/milestone/${name}`;
		perfPoint(milestoneName);
		this._publishRumTiming(milestoneName);
	}
	_publishRumTiming(name) {
		getDatadogRum()?.addTiming(toRumTimingName(name));
	}
	/**
	* Completed phases, in the order they started.
	*
	* Built from what this tracer measured rather than re-scanned out of
	* `performance.getEntriesByType('measure')`: that buffer is shared with
	* every other measure in the app and can be cleared by anyone.
	*/
	summary() {
		return [...this._timings].sort((a, b) => a.startMs - b.startMs);
	}
	/**
	* `timed_out` is not terminal: startup can still finish after the watchdog
	* fires, and the outcome then becomes `completed` or `failed`.
	*/
	get outcome() {
		return this._outcome ?? (this._timeoutReported ? "timed_out" : "pending");
	}
	complete(outcome = "completed", terminal) {
		if (this._completed) return;
		this._completed = true;
		this._outcome = outcome;
		clearTimeout(this._watchdog);
		const failure = outcome === "failed" ? this._failureCause(terminal) : void 0;
		this._failurePhases = /* @__PURE__ */ new Map();
		for (const phase of Array.from(this._spans.keys())) this._stopPhase(phase);
		this._report(outcome, void 0, failure);
		this._hidden.stop();
	}
	_failureCause(terminal) {
		const newestOpen = Array.from(this._spans.keys()).at(-1);
		if (terminal) return {
			failure_phase: this._failurePhases.get(terminal.error) ?? newestOpen ?? "untraced",
			failure_error: safeErrorName(terminal.error)
		};
		const first = this._failurePhases.entries().next().value;
		if (first) {
			const [error, phase] = first;
			return {
				failure_phase: phase,
				failure_error: safeErrorName(error)
			};
		}
		return { failure_phase: newestOpen ?? "untraced" };
	}
	/**
	* Report startup as still running if it has not completed by `deadlineMs`.
	*
	* A session that hangs never reaches `complete()`, so without this the loads
	* users actually report — the ones that spin for minutes — are the only ones
	* that produce no data at all. The watchdog row does not end the trace: the
	* terminal row still follows if startup eventually finishes.
	*/
	armWatchdog(deadlineMs = BOOTSTRAP_WATCHDOG_MS) {
		clearTimeout(this._watchdog);
		if (this._completed || this._timeoutReported) return;
		this._watchdog = setTimeout(() => {
			if (this._completed || this._timeoutReported) return;
			this._timeoutReported = true;
			this._report("timed_out", [...this._spans.keys()]);
		}, deadlineMs);
	}
	suspendWatchdog() {
		clearTimeout(this._watchdog);
		this._watchdog = void 0;
	}
	resumeWatchdog() {
		if (!this._completed && this._watchdog === void 0) this.armWatchdog();
	}
	_report(outcome, pending, failure) {
		try {
			const totalMs = Math.round(performance.now());
			const rows = this.summary();
			const hiddenMs = Math.min(this._hidden.hiddenMsUntil(totalMs), totalMs);
			const metadata = {
				total_ms: totalMs,
				outcome,
				phase_count: rows.length,
				untraced_ms: untracedMs(rows, totalMs),
				hidden_ms: hiddenMs,
				visible_ms: totalMs - hiddenMs,
				phases: Object.fromEntries(rows.map((r) => [r.name, r.durationMs])),
				...pending?.length ? { pending } : {},
				...failure
			};
			getDatadogRum()?.addAction(TelemetryEvents.BOOTSTRAP_COMPLETE, metadata);
			useTelemetry()?.trackBootstrapComplete(metadata);
			if (outcome === "completed") getDatadogRum()?.setViewLoadingTime();
			this._logSummary(rows, totalMs);
		} catch {
			return;
		}
	}
	/**
	* Log the startup summary to the console in a compact table.
	* Only emits in dev or when DEBUG_PERF is set.
	*/
	_logSummary(rows, totalMs) {
		if (safeLocalStorage.getItem("DEBUG_PERF") !== "true") return;
		if (rows.length === 0) return;
		console.warn("[Bootstrap] Startup trace\n" + rows.map((r) => `  ${r.startMs}ms  ${r.name}: ${r.durationMs}ms`).join("\n") + `\n  Total wall-clock: ${totalMs}ms\n  Untraced: ${untracedMs(rows, totalMs)}ms`);
	}
};
/** Singleton tracer — import and use directly. */
var bootstrapTracer = new BootstrapTracer();
// src/platform/telemetry/nodeAdded/installNodeAddedTelemetry.ts
/**
* Wire `app:node_added_to_workflow` telemetry into a graph. Bulk additions
* during workflow load are skipped — `workflow_imported` already covers those.
*/
function installNodeAddedTelemetry(graph) {
	graph.events.addEventListener("node:added", ({ detail: { node } }) => {
		if (isGraphLoading(graph)) return;
		useTelemetry()?.trackNodeAdded({
			node_type: node.type,
			source: getCurrentNodeAddSource()
		});
	});
}
// src/platform/telemetry/utils/groupMissingNodesByPack.ts
var UNKNOWN_PACK_ID = "unknown";
function groupMissingNodesByPack(missingNodes) {
	const byPack = /* @__PURE__ */ new Map();
	for (const node of missingNodes) {
		const type = typeof node === "string" ? node : node.type;
		const packId = typeof node === "string" ? UNKNOWN_PACK_ID : node.cnrId || UNKNOWN_PACK_ID;
		const existing = byPack.get(packId);
		if (existing) existing.add(type);
		else byPack.set(packId, /* @__PURE__ */ new Set([type]));
	}
	return Array.from(byPack, ([pack_id, types]) => ({
		pack_id,
		node_types: Array.from(types)
	}));
}
// src/platform/workflow/core/utils/restoreDynamicGroupInputs.ts
function restoreDynamicGroupInputs(node, inputs) {
	const definition = useNodeDefStore().fromLGraphNode(node);
	const names = /* @__PURE__ */ new Map();
	const restoredCombos = /* @__PURE__ */ new Set();
	const groups = [];
	function restore(specs, prefix = "") {
		for (const [key, spec] of Object.entries({
			...specs.required,
			...specs.optional
		})) {
			const name = `${prefix}${key}`;
			const controller = node.widgets?.find((widget) => widget.name === name);
			if (!controller) continue;
			const combo = zDynamicComboInputSpec.safeParse(spec).data;
			if (combo) {
				const selected = combo[1].options.find((option) => option.key === inputs[name]);
				if (selected) {
					controller.value = selected.key;
					controller.callback?.(selected.key);
					restoredCombos.add(name);
					restore(selected.inputs, `${name}.`);
				}
				continue;
			}
			const group = zDynamicGroupInputSpec.safeParse(spec).data;
			if (!group) continue;
			groups.push(name);
			restoreRows(name, {
				...group[1].template.required,
				...group[1].template.optional
			}, controller);
		}
	}
	function restoreRows(name, fields, controller) {
		const rows = /* @__PURE__ */ new Map();
		for (const input of Object.keys(inputs)) {
			if (!input.startsWith(`${name}.`)) continue;
			const suffix = input.slice(name.length + 1);
			const separator = suffix.indexOf(".");
			if (separator === -1) continue;
			const index = suffix.slice(0, separator);
			const field = suffix.slice(separator + 1);
			if (!/^(0|[1-9][0-9]*)$/.test(index) || !Object.hasOwn(fields, field)) continue;
			if (!rows.has(index)) rows.set(index, rows.size);
			names.set(input, `${name}.${rows.get(index)}.${field}`);
		}
		controller.value = rows.size;
	}
	if (definition) restore(definition.input);
	return Object.fromEntries(Object.entries(inputs).filter(([name]) => !restoredCombos.has(name) && (names.has(name) || !groups.some((group) => name === group || name.startsWith(`${group}.`)))).map(([name, value]) => [names.get(name) ?? name, value]));
}
// src/utils/linkFixer.ts
function isLiveGraph(graph) {
	return "getNodeById" in graph;
}
function getNodeById(graph, id) {
	if (isLiveGraph(graph)) {
		const parsedNodeId = parseNodeId(id);
		return parsedNodeId ? graph.getNodeById(parsedNodeId) : null;
	}
	return graph.nodes.find((node) => node.id == id);
}
function outputLinkIdsOf(node, slot) {
	const slotData = node.outputs?.[slot];
	if (!slotData) return void 0;
	if (!(slotData instanceof NodeOutputSlot)) return slotData.links ?? void 0;
	const { graph, id } = slotData.node;
	if (!graph) return void 0;
	const ids = outputLinkIds(graph, id, slot);
	return ids.length ? ids : void 0;
}
function extendLink(link) {
	return {
		link,
		id: link[0],
		origin_id: link[1],
		origin_slot: link[2],
		target_id: link[3],
		target_slot: link[4],
		type: link[5]
	};
}
/**
* Takes a ISerialisedGraph or live LGraph and inspects the links and nodes to ensure the linking
* makes logical sense. Can apply fixes when passed the `fix` argument as true.
*
* Note that fixes are a best-effort attempt. Seems to get it correct in most cases, but there is a
* chance it correct an anomaly that results in placing an incorrect link (say, if there were two
* links in the data). Users should take care to not overwrite work until manually checking the
* result.
*/
function fixBadLinks(graph, options = {}) {
	const { fix = false, silent = false, logger: _logger = console } = options;
	const logger = { log: (...args) => {
		if (!silent) _logger.log(...args);
	} };
	const patchedNodeSlots = {};
	const data = {
		patchedNodes: [],
		deletedLinks: []
	};
	/**
	* Internal patch node. We keep track of changes in patchedNodeSlots in case we're in a dry run.
	*/
	function patchNodeSlot(node, ioDir, slot, linkId, op) {
		const patchedNode = patchedNodeSlots[node.id] ?? {};
		patchedNodeSlots[node.id] = patchedNode;
		if (ioDir == 0) {
			patchedNode["inputs"] = patchedNode["inputs"] || {};
			if (patchedNode["inputs"][slot] !== void 0) {
				logger.log(` > Already set ${node.id}.inputs[${slot}] to ${patchedNode["inputs"][slot]} Skipping.`);
				return false;
			}
			const linkIdToSet = op === "REMOVE" ? null : linkId;
			const inputSlot = node.inputs?.[slot];
			if (fix && !inputSlot) {
				logger.log(` > Cannot patch ${node.id}.inputs[${slot}] because the input slot is missing.`);
				return false;
			}
			patchedNode["inputs"][slot] = linkIdToSet;
			if (fix && !(inputSlot instanceof NodeInputSlot)) {
				const writable = inputSlot;
				writable.link = linkIdToSet;
			}
		} else {
			patchedNode["outputs"] = patchedNode["outputs"] || {};
			patchedNode["outputs"][slot] = patchedNode["outputs"][slot] || {
				links: [...outputLinkIdsOf(node, slot) ?? []],
				changes: {}
			};
			if (patchedNode["outputs"][slot]["changes"][linkId] !== void 0) {
				logger.log(` > Already set ${node.id}.outputs[${slot}] to ${patchedNode["inputs"][slot]}! Skipping.`);
				return false;
			}
			patchedNode["outputs"][slot]["changes"][linkId] = op;
			if (op === "ADD") {
				if (patchedNode["outputs"][slot]["links"].indexOf(linkId) !== -1) {
					logger.log(` > Hmmm.. asked to add ${linkId} but it is already in list...`);
					return false;
				}
				patchedNode["outputs"][slot]["links"].push(linkId);
				if (fix && !(node.outputs?.[slot] instanceof NodeOutputSlot)) {
					node.outputs = node.outputs || [];
					const writable = node.outputs[slot] ??= {};
					writable.links = writable.links || [];
					writable.links.push(linkId);
				}
			} else {
				const linkIdIndex = patchedNode["outputs"][slot]["links"].indexOf(linkId);
				if (linkIdIndex === -1) {
					logger.log(` > Hmmm.. asked to remove ${linkId} but it doesn't exist...`);
					return false;
				}
				patchedNode["outputs"][slot]["links"].splice(linkIdIndex, 1);
				if (fix && !(node.outputs?.[slot] instanceof NodeOutputSlot)) (node.outputs?.[slot]).links?.splice(linkIdIndex, 1);
			}
		}
		data.patchedNodes.push(node);
		return true;
	}
	/**
	* Internal to check if a node (or patched data) has a linkId.
	*/
	function nodeHasLinkId(node, ioDir, slot, linkId) {
		let has;
		const patchedNode = patchedNodeSlots[node.id];
		if (ioDir === 0) {
			const nodeHasIt = node.inputs?.[slot]?.link === linkId;
			if (patchedNode?.inputs) {
				const patchedHasIt = patchedNode.inputs[slot] === linkId;
				if (fix && nodeHasIt !== patchedHasIt) throw Error("Error. Expected node to match patched data.");
				has = patchedHasIt;
			} else has = nodeHasIt;
		} else {
			const nodeHasIt = outputLinkIdsOf(node, slot)?.includes(toLinkId(linkId));
			const patchedOutput = patchedNode?.outputs?.[slot];
			if (patchedOutput?.changes[linkId]) {
				const patchedHasIt = patchedOutput.links.includes(linkId);
				if (fix && nodeHasIt !== patchedHasIt) throw Error("Error. Expected node to match patched data.");
				has = patchedHasIt;
			} else has = !!nodeHasIt;
		}
		return has;
	}
	/**
	* Internal to check if a node (or patched data) has a linkId.
	*/
	function nodeHasAnyLink(node, ioDir, slot) {
		let hasAny;
		const patchedNode = patchedNodeSlots[node.id];
		if (ioDir === 0) {
			const nodeHasAny = node.inputs?.[slot]?.link != null;
			if (patchedNode?.inputs) {
				const patchedHasAny = patchedNode.inputs[slot] != null;
				if (fix && nodeHasAny !== patchedHasAny) throw Error("Error. Expected node to match patched data.");
				hasAny = patchedHasAny;
			} else hasAny = nodeHasAny;
		} else {
			const nodeHasAny = outputLinkIdsOf(node, slot)?.length;
			const patchedOutput = patchedNode?.outputs?.[slot];
			if (patchedOutput?.changes) {
				const patchedHasAny = patchedOutput.links.length;
				if (fix && nodeHasAny !== patchedHasAny) throw Error("Error. Expected node to match patched data.");
				hasAny = !!patchedHasAny;
			} else hasAny = !!nodeHasAny;
		}
		return hasAny;
	}
	const linksReverse = [...isLiveGraph(graph) ? Array.from(graph.links.values()) : graph.links];
	linksReverse.reverse();
	for (const l of linksReverse) {
		if (!l) continue;
		const link = !Array.isArray(l) ? l : extendLink(l);
		const originNode = getNodeById(graph, link.origin_id);
		const originHasLink = () => nodeHasLinkId(originNode, 1, link.origin_slot, link.id);
		const patchOrigin = (op, id = link.id) => patchNodeSlot(originNode, 1, link.origin_slot, id, op);
		const targetNode = getNodeById(graph, link.target_id);
		const targetHasLink = () => nodeHasLinkId(targetNode, 0, link.target_slot, link.id);
		const targetHasAnyLink = () => nodeHasAnyLink(targetNode, 0, link.target_slot);
		const patchTarget = (op, id = link.id) => patchNodeSlot(targetNode, 0, link.target_slot, id, op);
		const originLog = `origin(${link.origin_id}).outputs[${link.origin_slot}].links`;
		const targetLog = `target(${link.target_id}).inputs[${link.target_slot}].link`;
		if (!originNode || !targetNode) {
			if (!originNode && !targetNode) logger.log(`Link ${link.id} is invalid, both origin ${link.origin_id} and target ${link.target_id} do not exist`);
			else if (!originNode) {
				logger.log(`Link ${link.id} is funky... origin ${link.origin_id} does not exist, but target ${link.target_id} does.`);
				if (targetHasLink()) {
					logger.log(` > [PATCH] ${targetLog} does have link, will remove the inputs' link first.`);
					patchTarget("REMOVE", -1);
				}
			} else if (!targetNode) {
				logger.log(`Link ${link.id} is funky... target ${link.target_id} does not exist, but origin ${link.origin_id} does.`);
				if (originHasLink()) {
					logger.log(` > [PATCH] Origin's links' has ${link.id}; will remove the link first.`);
					patchOrigin("REMOVE");
				}
			}
			continue;
		}
		if (targetHasLink() || originHasLink()) {
			if (!originHasLink()) {
				logger.log(`${link.id} is funky... ${originLog} does NOT contain it, but ${targetLog} does.`);
				logger.log(` > [PATCH] Attempt a fix by adding this ${link.id} to ${originLog}.`);
				patchOrigin("ADD");
			} else if (!targetHasLink()) {
				logger.log(`${link.id} is funky... ${targetLog} is NOT correct (is ${targetNode.inputs?.[link.target_slot]?.link}), but ${originLog} contains it`);
				if (!targetHasAnyLink()) {
					logger.log(` > [PATCH] ${targetLog} is not defined, will set to ${link.id}.`);
					if (!patchTarget("ADD")) {
						logger.log(` > [PATCH] Nvm, ${targetLog} already patched. Removing ${link.id} from ${originLog}.`);
						patchOrigin("REMOVE");
					}
				} else {
					logger.log(` > [PATCH] ${targetLog} is defined, removing ${link.id} from ${originLog}.`);
					patchOrigin("REMOVE");
				}
			}
		}
	}
	for (const l of linksReverse) {
		if (!l) continue;
		const link = !Array.isArray(l) ? l : extendLink(l);
		const originNode = getNodeById(graph, link.origin_id);
		const targetNode = getNodeById(graph, link.target_id);
		if ((!originNode || !nodeHasLinkId(originNode, 1, link.origin_slot, link.id)) && (!targetNode || !nodeHasLinkId(targetNode, 0, link.target_slot, link.id))) {
			logger.log(`${link.id} is def invalid; BOTH origin node ${link.origin_id} ${!originNode ? "is removed" : `doesn't have ${link.id}`} and ${link.origin_id} target node ${!targetNode ? "is removed" : `doesn't have ${link.id}`}.`);
			data.deletedLinks.push(link.id);
			continue;
		}
	}
	if (fix) {
		for (let i = data.deletedLinks.length - 1; i >= 0; i--) {
			logger.log(`Deleting link #${data.deletedLinks[i]}.`);
			if (isLiveGraph(graph)) graph._removeLink(toLinkId(data.deletedLinks[i]));
			else {
				const links = graph.links;
				const idx = links.findIndex((l) => l != null && (l[0] === data.deletedLinks[i] || "id" in l && l.id === data.deletedLinks[i]));
				if (idx === -1) logger.log(`INDEX NOT FOUND for #${data.deletedLinks[i]}`);
				logger.log(`splicing ${idx} from links`);
				links.splice(idx, 1);
			}
		}
		if (!isLiveGraph(graph)) graph.links = graph.links.filter((link) => link !== null);
	}
	if (!data.patchedNodes.length && !data.deletedLinks.length) return {
		hasBadLinks: false,
		fixed: false,
		graph,
		patched: data.patchedNodes.length,
		deleted: data.deletedLinks.length
	};
	logger.log(`${fix ? "Made" : "Would make"} ${data.patchedNodes.length || "no"} node link patches, and ${data.deletedLinks.length || "no"} stale link removals.`);
	const hasChanges = !!(data.patchedNodes.length || data.deletedLinks.length);
	let hasBadLinks = hasChanges;
	if (fix) hasBadLinks = fixBadLinks(graph, {
		fix: false,
		silent: true
	}).hasBadLinks;
	return {
		hasBadLinks,
		fixed: fix && hasChanges && !hasBadLinks,
		graph,
		patched: data.patchedNodes.length,
		deleted: data.deletedLinks.length
	};
}
// src/platform/workflow/validation/composables/useWorkflowValidation.ts
function useWorkflowValidation() {
	const toast = useToast();
	function tryFixLinks(graphData, options = {}) {
		const { silent = false } = options;
		const logs = [];
		const linkValidation = fixBadLinks(graphData, {
			fix: true,
			silent,
			logger: { log: (...args) => {
				logs.push(args.join(" "));
			} }
		});
		if (!silent && logs.length > 0) toast.warning(t("toastMessages.workflowValidationTitle"), { description: logs.join("\n") });
		if (linkValidation.fixed) {
			if (!silent) toast.success(t("toastMessages.workflowLinksFixedTitle"), { description: t("toastMessages.workflowLinksFixed", {
				patched: linkValidation.patched,
				deleted: linkValidation.deleted
			}) });
		}
		return linkValidation.graph;
	}
	/**
	* Validates a workflow, including link validation and schema validation
	*/
	async function validateWorkflow(graphData, options = {}) {
		const { silent = false } = options;
		let validatedData = null;
		const validatedGraphData = await validateComfyWorkflow(graphData, (err) => {
			if (!silent) toast.warning(err);
		});
		if (validatedGraphData) try {
			validatedData = tryFixLinks(validatedGraphData, { silent });
		} catch (err) {
			console.error(err);
		}
		return { graphData: validatedData };
	}
	return { validateWorkflow };
}
// src/scripts/rootGraphDomWidgets.ts
function domWidgetsOf(node) {
	return (node.widgets ?? []).filter((w) => w instanceof DOMWidgetImpl || w instanceof ComponentWidgetImpl);
}
function registerDomWidgets(graph) {
	const store = useDomWidgetStore();
	forEachNode(graph, (node) => {
		for (const widget of domWidgetsOf(node)) store.registerWidget(widget);
	});
}
function unregisterDomWidgets(graph) {
	const store = useDomWidgetStore();
	forEachNode(graph, (node) => {
		for (const widget of domWidgetsOf(node)) store.unregisterWidget(widget.id);
	});
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.rootGraphDomWidgets = window.comfyAPI.rootGraphDomWidgets || {};
window.comfyAPI.rootGraphDomWidgets.registerDomWidgets = registerDomWidgets;
window.comfyAPI.rootGraphDomWidgets.unregisterDomWidgets = unregisterDomWidgets;
// src/services/subgraphService.ts
var useSubgraphService = () => {
	const nodeDefStore = useNodeDefStore();
	/** Loads a single subgraph definition and registers it with the node def store */
	function registerLitegraphNode(nodeDef, subgraph, exportedSubgraph) {
		const instanceData = {
			id: -1,
			type: exportedSubgraph.id,
			pos: [0, 0],
			size: [100, 100],
			inputs: [],
			outputs: [],
			flags: {},
			order: 0,
			mode: 0
		};
		useLitegraphService().registerSubgraphNodeDef(nodeDef, subgraph, instanceData);
	}
	function createNodeDef(exportedSubgraph) {
		const { id, name } = exportedSubgraph;
		const nodeDef = {
			input: { required: {} },
			output: [],
			output_is_list: [],
			output_name: [],
			output_tooltips: [],
			name: id,
			display_name: name,
			description: exportedSubgraph.description || `Subgraph node for ${name}`,
			category: "subgraph",
			output_node: false,
			python_module: "nodes"
		};
		nodeDefStore.addNodeDef(nodeDef);
		return nodeDef;
	}
	/** Loads all exported subgraph definitions from workflow into `graph`. */
	function loadSubgraphs(graphData, graph) {
		const subgraphs = graphData.definitions?.subgraphs;
		if (!subgraphs) return;
		const normalized = normalizeSubgraphDefinitionIds(subgraphs, graphData.nodes);
		graphData.definitions.subgraphs = normalized.subgraphs;
		if (normalized.rootNodes) graphData.nodes = normalized.rootNodes;
		const exportedSubgraphs = normalized.subgraphs;
		const missingSubgraphs = exportedSubgraphs.filter(({ id }) => !graph.subgraphs.has(id));
		const createdSubgraphs = graph.createSubgraphs(missingSubgraphs);
		const loadedSubgraphs = new Map(graph.subgraphs);
		for (const [index, data] of missingSubgraphs.entries()) loadedSubgraphs.set(data.id, createdSubgraphs[index]);
		for (const subgraphData of exportedSubgraphs) {
			const subgraph = loadedSubgraphs.get(subgraphData.id);
			if (!subgraph) continue;
			registerNewSubgraph(subgraph, subgraphData);
		}
	}
	/** Registers a new subgraph (e.g. user converted from nodes) */
	function registerNewSubgraph(subgraph, exportedSubgraph) {
		registerLitegraphNode(createNodeDef(exportedSubgraph), subgraph, exportedSubgraph);
	}
	return {
		loadSubgraphs,
		registerNewSubgraph
	};
};
// src/renderer/core/canvas/interaction/canvasInteractionMode.ts
function createCanvasInteractionMode() {
	const canvasStore = useCanvasStore();
	return { isSelectOnly: () => canvasStore.isPickingNodes };
}
// src/utils/executionUtil.ts
function isExportedWidgetValueWrapper(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value) && "__value__" in value;
}
/**
* Inverse of the wrapping applied during Export (API). Curve values carry a
* type marker and may be objects; untyped wrappers are reserved for arrays so
* ordinary objects containing a `__value__` property pass through unchanged.
*/
function unwrapExportedWidgetValue(value) {
	if (isExportedWidgetValueWrapper(value) && (value.__type__ === "CURVE" || Array.isArray(value.__value__))) return value.__value__;
	return value;
}
/**
* Converts the current graph workflow for sending to the API.
* @note Node widgets are updated before serialization to prepare queueing.
*
* @param graph The graph to convert.
* @param options The options for the conversion.
*  - `sortNodes`: Whether to sort the nodes by execution order.
* @returns The workflow and node links
*/
var graphToPrompt = async (graph, options = {}) => {
	const { sortNodes = false } = options;
	for (const node of graph.computeExecutionOrder(false)) {
		const innerNodes = node.getInnerNodes ? node.getInnerNodes(/* @__PURE__ */ new Map()) : [node];
		for (const innerNode of innerNodes) if (innerNode.isVirtualNode) innerNode.applyToGraph?.();
	}
	const workflow = graph.serialize({ sortNodes });
	for (const node of workflow.nodes) {
		for (const slot of node.inputs ?? []) delete slot.localized_name;
		for (const slot of node.outputs ?? []) delete slot.localized_name;
	}
	compressWidgetInputSlots(workflow);
	workflow.extra ??= {};
	workflow.extra.frontendVersion = "1.61.13";
	const nodeDtoMap = /* @__PURE__ */ new Map();
	for (const node of graph.computeExecutionOrder(false)) {
		const dto = new ExecutableNodeDTO(node, [], nodeDtoMap);
		nodeDtoMap.set(dto.id, dto);
		if (node.mode === LGraphEventMode.NEVER || node.mode === LGraphEventMode.BYPASS) continue;
		for (const innerNode of dto.getInnerNodes()) nodeDtoMap.set(innerNode.id, innerNode);
	}
	const output = {};
	for (const node of nodeDtoMap.values()) {
		if (node.isVirtualNode || node.mode === LGraphEventMode.NEVER || node.mode === LGraphEventMode.BYPASS) continue;
		const inputs = {};
		const { widgets } = node;
		if (widgets) for (const [i, widget] of widgets.entries()) {
			if (!widget.name || widget.options.serialize === false) continue;
			const widgetValue = widget.serializeValue ? await widget.serializeValue(node, i) : widget.value;
			inputs[widget.name] = widget.type === "curve" && widgetValue != null ? {
				__type__: "CURVE",
				__value__: widgetValue
			} : Array.isArray(widgetValue) ? { __value__: widgetValue } : widgetValue;
		}
		for (const [i, input] of node.inputs.entries()) {
			const resolvedInput = node.resolveInput(i);
			if (!resolvedInput) continue;
			if (resolvedInput.widgetInfo) {
				const { value } = resolvedInput.widgetInfo;
				inputs[input.name] = Array.isArray(value) ? { __value__: value } : value;
				continue;
			}
			inputs[input.name] = [resolvedInput.origin_id, resolvedInput.origin_slot];
		}
		const cnrId = zNodePackMetadata.shape.cnr_id.safeParse(node.properties.cnr_id).data;
		const auxId = zNodePackMetadata.shape.aux_id.safeParse(node.properties.aux_id).data;
		const packVersion = zNodePackMetadata.shape.ver.safeParse(node.properties.ver).data;
		output[node.id] = {
			inputs,
			class_type: node.comfyClass,
			_meta: {
				title: node.title,
				...cnrId && { cnr_id: cnrId },
				...auxId && { aux_id: auxId },
				...packVersion && { ver: packVersion }
			}
		};
	}
	for (const { inputs } of Object.values(output)) for (const [i, input] of Object.entries(inputs)) if (Array.isArray(input) && input.length === 2 && !Object.hasOwn(output, input[0])) delete inputs[i];
	return {
		workflow,
		output
	};
};
// src/platform/workspace/composables/waitForDeploymentPick.ts
function bootHint() {
	if (hasDeploymentLink()) return "deployment";
	return readDeploymentHint(useTeamWorkspaceStore().workspaceId);
}
/** Whether this page may boot on a deployment: the boot listing's answer, else false only for a confirmed Comfy Cloud hint. */
function couldBootOnDeployment() {
	const { bootDeployment } = useDeploymentPickStore();
	if (bootDeployment !== void 0) return bootDeployment !== null;
	return bootHint() !== "cloud";
}
function listingWaitMs(hint) {
	if (hint === "deployment") return DEPLOYMENT_LISTING_BACKSTOP_MS;
	if (hint === "unconfirmed") return 0;
	return DEPLOYMENT_LISTING_NO_HINT_WAIT_MS;
}
/** Waits at most `ms` for the page's first deployments listing to settle. */
function waitForDeploymentListing(ms) {
	let timeout;
	return Promise.race([useDeploymentPickStore().loadOnce(), new Promise((resolve) => {
		timeout = setTimeout(resolve, ms);
	})]).finally(() => clearTimeout(timeout));
}
/** Waits for the boot listing to say where this page runs; `onLateDeployment` runs if a late listing names a deployment. */
async function waitForDeploymentPick(onLateDeployment = () => {}) {
	const store = useDeploymentPickStore();
	const hint = bootHint();
	if (!couldBootOnDeployment()) {
		store.bootOnComfyCloud();
		return true;
	}
	const listing = store.loadOnce();
	let timeout;
	try {
		if (await Promise.race([listing.then(() => store.bootDeployment !== void 0), new Promise((resolve) => {
			timeout = setTimeout(() => resolve(false), listingWaitMs(hint));
		})])) return true;
		store.bootOnComfyCloud();
		if (hint === "deployment") return false;
		listing.then(() => {
			if (store.pickedDeployment !== null) onLateDeployment();
		});
		return true;
	} finally {
		clearTimeout(timeout);
	}
}
/**
* `releaseModelOptions` on Comfy Cloud unless this page is known to boot on
* Comfy Cloud's own models (`couldBootOnDeployment`), undefined elsewhere
* so a scan never waits on the listing.
*/
function cloudReleaseModelOptions() {}
// src/platform/workflowErrors/missingModel/missingModelPipeline.ts
function endOnAbort(work, signal) {
	const aborted = new Promise((resolve) => {
		if (signal.aborted) resolve();
		else signal.addEventListener("abort", () => resolve(), { once: true });
	});
	return Promise.race([work, aborted]);
}
function cacheModelCandidates(wf, confirmed) {
	if (!wf) return;
	updatePendingWarnings(wf, { missingModelCandidates: confirmed });
}
function clearMissingModels(wf, silent) {
	useExecutionErrorStore().surfaceMissingModels([], { silent });
	cacheModelCandidates(wf, []);
}
function hasDownloadMetadata(candidate) {
	return !!candidate.url && !!candidate.directory;
}
function toModelFile(candidate) {
	return {
		name: candidate.name,
		url: candidate.url,
		directory: candidate.directory,
		hash: candidate.hash,
		hash_type: candidate.hashType
	};
}
function getCurrentMissingModelMetadata(missingModelStore) {
	return missingModelStore.missingModelCandidates?.filter(hasDownloadMetadata).map(toModelFile) ?? [];
}
async function runMissingModelPipeline(options) {
	const { missingModelStore } = options;
	const controller = missingModelStore.createVerificationAbortController();
	const run = scanAndVerify(controller, options);
	const endScan = () => missingModelStore.endScan(controller);
	run.then(({ surfaced }) => surfaced).then(endScan, endScan);
	return run;
}
async function scanAndVerify(controller, { graph, graphData, missingModelStore, missingNodeTypes, silent = false, onVerified }) {
	const getDirectory = (nodeType) => useModelToNodeStore().getCategoryForNodeType(nodeType);
	const isAssetBrowserWidget = assetService.shouldUseWidgetAssetPicker;
	const candidates = scanAllModelCandidates(graph, isAssetBrowserWidget, getDirectory, void 0);
	const enrichedCandidates = enrichWithEmbeddedMetadata(candidates, graphData).filter((c) => isCandidateScopeActive(graph, c));
	const confirmedCandidates = enrichedCandidates.filter((c) => c.isMissing === true);
	const hasDeferredCandidates = enrichedCandidates.some(hasPendingVerification);
	const missingModels = confirmedCandidates.filter(hasDownloadMetadata).map(toModelFile);
	const activeWf = useWorkspaceStore().workflow.activeWorkflow;
	updatePendingWarnings(activeWf, {
		...missingNodeTypes ? { missingNodeTypes } : {},
		missingModelCandidates: confirmedCandidates
	});
	if (!enrichedCandidates.length) {
		clearMissingModels(activeWf, silent);
		onVerified?.([]);
		return {
			missingModels,
			confirmedCandidates,
			surfaced: Promise.resolve()
		};
	}
	const isStillSelected = (candidate) => {
		if (candidate.nodeId == null) return true;
		return (getNodeByExecutionId(graph, String(candidate.nodeId))?.widgets?.find((w) => w.name === candidate.widgetName))?.value === candidate.name;
	};
	const surfaceActiveCandidates = () => {
		const confirmed = enrichedCandidates.filter((c) => isMissingCandidateActive(graph, c) && isStillSelected(c));
		useExecutionErrorStore().surfaceMissingModels(confirmed, { silent });
		cacheModelCandidates(activeWf, confirmed);
		onVerified?.(enrichedCandidates.filter((c) => isCandidateScopeActive(graph, c) && isStillSelected(c)));
	};
	const reportVerificationFailure = (err) => {
		if (controller.signal.aborted) return;
		console.warn("[Missing Model Pipeline] Missing model verification failed:", err);
		reportError(err, {
			surface: "assets",
			errorType: "missing_model_verification_failed"
		});
		useToast().warning(st("toastMessages.missingModelVerificationFailed", "Failed to verify missing models. Some models may not be shown in the Issues tab."), { duration: 5e3 });
	};
	if (!confirmedCandidates.length && !hasDeferredCandidates) {
		surfaceActiveCandidates();
		return {
			missingModels,
			confirmedCandidates,
			surfaced: Promise.resolve()
		};
	}
	return {
		missingModels,
		confirmedCandidates,
		surfaced: endOnAbort((hasDeferredCandidates ? verifyAssetSupportedCandidates(enrichedCandidates, controller.signal) : Promise.resolve()).then(async () => {
			if (controller.signal.aborted) return;
			if (!enrichedCandidates.some((c) => isMissingCandidateActive(graph, c))) {
				surfaceActiveCandidates();
				return;
			}
			const verifiedDownloadableCandidates = enrichedCandidates.filter((c) => c.isMissing === true).filter(hasDownloadMetadata);
			const missingModelMetadata = __vitePreload(() => import("./missingModelMetadata-MTybXDVv.js"), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28]), import.meta.url);
			Promise.allSettled(verifiedDownloadableCandidates.map(async (c) => {
				const { fetchAndStoreModelMetadata } = await missingModelMetadata;
				await fetchAndStoreModelMetadata(c.url, missingModelStore, controller.signal);
			}));
			await api.getFolderPaths({ signal: controller.signal }).then((paths) => {
				if (controller.signal.aborted) return;
				missingModelStore.setFolderPaths(paths);
			}).catch((err) => {
				if (controller.signal.aborted) return;
				console.warn("[Missing Model Pipeline] Failed to fetch folder paths:", err);
			}).finally(() => {
				if (controller.signal.aborted) return;
				surfaceActiveCandidates();
			});
		}).catch(reportVerificationFailure), controller.signal)
	};
}
async function refreshMissingModelPipeline({ graph, reloadNodeDefs, missingModelStore, silent = true }) {
	await reloadNodeDefs?.();
	await missingModelStore.untilScanEnds();
	const scannedGraph = graph ?? useApp().rootGraph;
	const graphData = scannedGraph.serialize();
	const activeWorkflowState = useWorkspaceStore().workflow.activeWorkflow?.activeState;
	const currentModelMetadata = getCurrentMissingModelMetadata(missingModelStore);
	const models = activeWorkflowState?.models?.length ? activeWorkflowState.models : currentModelMetadata;
	return runMissingModelPipeline({
		graph: scannedGraph,
		graphData: models.length ? {
			...graphData,
			models
		} : graphData,
		missingModelStore,
		silent
	});
}
// src/platform/workflowErrors/missingMedia/missingMediaPipeline.ts
function cacheMediaCandidates(wf, confirmed) {
	if (!wf) return;
	updatePendingWarnings(wf, { missingMediaCandidates: confirmed });
}
async function runMissingMediaPipeline({ rootGraph, silent = false, onVerified }) {
	const missingMediaStore = useMissingMediaStore();
	const activeWf = useWorkspaceStore().workflow.activeWorkflow;
	const candidates = scanAllMediaCandidates(rootGraph).filter((candidate) => isMissingMediaCandidateScopeActive(rootGraph, candidate));
	if (!candidates.length) {
		cacheMediaCandidates(activeWf, []);
		onVerified?.([]);
		return;
	}
	if (candidates.some((c) => c.isMissing === void 0)) {
		const controller = missingMediaStore.createVerificationAbortController();
		verifyMediaCandidates(candidates, { signal: controller.signal }).then(() => {
			if (controller.signal.aborted) return;
			const confirmed = candidates.filter((candidate) => isMissingMediaCandidateActive(rootGraph, candidate));
			if (confirmed.length) useExecutionErrorStore().surfaceMissingMedia(confirmed, { silent });
			cacheMediaCandidates(activeWf, confirmed);
			onVerified?.(candidates.filter((candidate) => isMissingMediaCandidateScopeActive(rootGraph, candidate)));
		}).catch((err) => {
			console.warn("[Missing Media Pipeline] Asset verification failed:", err);
			useToast().warning(st("toastMessages.missingMediaVerificationFailed", "Failed to verify missing media. Some inputs may not be shown in the Issues tab."), { duration: 5e3 });
		});
	} else {
		const confirmed = candidates.filter((c) => c.isMissing === true);
		useExecutionErrorStore().surfaceMissingMedia(confirmed, { silent });
		cacheMediaCandidates(activeWf, confirmed);
		onVerified?.(candidates);
	}
}
// src/utils/slowHasSelectorUtil.ts
var ROOT_HAS = /(?:^|[\s>+~,(])(?::root|html|body)(?![\w-])(?:[^\s>+~,()]|\([^()]*\))*:has\(\s*(?![>+~\s])/;
function isSlowHasSelector(selector) {
	return ROOT_HAS.test(selector);
}
function describeSheet(sheet) {
	if (sheet.href) return sheet.href.replace(/[?#].*$/, "");
	const owner = sheet.ownerNode;
	if (owner && "id" in owner && owner.id) return `<style id="${owner.id}">`;
	return "an inline <style>";
}
function collectSlowHasSelectors(rules, found, imported) {
	for (const rule of rules) {
		if ("styleSheet" in rule && rule.styleSheet) imported.push(rule.styleSheet);
		if ("selectorText" in rule && typeof rule.selectorText === "string" && isSlowHasSelector(rule.selectorText)) found.push(rule.selectorText);
		if ("cssRules" in rule) collectSlowHasSelectors(rule.cssRules, found, imported);
	}
}
function warnAboutSheet(sheet) {
	const found = [];
	const imported = [];
	try {
		collectSlowHasSelectors(sheet.cssRules, found, imported);
	} catch {
		return;
	}
	for (const selector of found) console.warn(`[ComfyUI] Slow selector in ${describeSheet(sheet)}: ${selector}\n:has() on :root, html or body can make the browser restyle the whole document on every DOM insertion. Put :has() on the closest container, or match direct children with :has(> ...).`);
	imported.forEach(warnAboutSheet);
}
function warnAboutSlowHasSelectors(sheets = document.styleSheets) {
	for (const sheet of sheets) warnAboutSheet(sheet);
}
// src/utils/migration/migrateReroute.ts
/**
* Identifies all legacy Reroute nodes in a workflow
*/
function findLegacyRerouteNodes(workflow) {
	return workflow.nodes.filter((node) => node.type === "Reroute");
}
/**
* Checks if the workflow has no native reroutes
*/
function noNativeReroutes(workflow) {
	return !workflow.extra?.reroutes?.length && !workflow.extra?.linkExtensions?.length;
}
/**
* Gets the center position of a node
*/
function getNodeCenter(node) {
	return [node.pos[0] + node.size[0] / 2, node.pos[1] + node.size[1] / 2];
}
var ConversionContext = class {
	workflow;
	nodeById;
	linkById;
	rerouteById;
	rerouteByNodeId;
	linkExtensions;
	/** Reroutes that has at least a valid link pass through it */
	validReroutes;
	_rerouteIdCounter = 0;
	constructor(workflow) {
		this.workflow = workflow;
		this.nodeById = keyBy(workflow.nodes.map(cloneDeep), "id");
		this.linkById = keyBy(workflow.links.map((l) => ({
			id: l[0],
			origin_id: l[1],
			origin_slot: l[2],
			target_id: l[3],
			target_slot: l[4],
			type: l[5]
		})), "id");
		const reroutes = findLegacyRerouteNodes(workflow).map((node, index) => ({
			nodeId: node.id,
			id: index + 1,
			pos: getNodeCenter(node),
			linkIds: []
		}));
		this._rerouteIdCounter = reroutes.length + 1;
		this.rerouteByNodeId = keyBy(reroutes, "nodeId");
		this.rerouteById = keyBy(reroutes, "id");
		this.linkExtensions = [];
		this.validReroutes = /* @__PURE__ */ new Set();
	}
	/**
	* Gets the chain of reroute nodes leading to the given node
	*/
	_getRerouteChain(node) {
		const nodes = [];
		let currentNode = node;
		while (currentNode?.type === "Reroute") {
			nodes.push(currentNode);
			const linkId = currentNode.inputs?.[0]?.link ?? 0;
			const inputLink = Object.hasOwn(this.linkById, linkId) ? this.linkById[linkId] : void 0;
			if (!inputLink) break;
			currentNode = this.nodeById[inputLink.origin_id];
		}
		return nodes;
	}
	_connectRerouteChain(rerouteNodes) {
		const reroutes = rerouteNodes.map((node) => this.rerouteByNodeId[node.id]);
		for (const reroute of reroutes) this.validReroutes.add(reroute);
		for (let i = 0; i < rerouteNodes.length - 1; i++) {
			const to = reroutes[i];
			to.parentId = reroutes[i + 1].id;
		}
		return reroutes;
	}
	_createNewLink(startingLink, endingLink, rerouteNodes) {
		if (rerouteNodes.length === 0) throw new Error("No reroute nodes found");
		const reroute = this.rerouteByNodeId[rerouteNodes[0].id];
		this.linkExtensions.push({
			id: endingLink.id,
			parentId: reroute.id
		});
		const reroutes = this._connectRerouteChain(rerouteNodes);
		for (const reroute of reroutes) {
			reroute.linkIds ??= [];
			reroute.linkIds.push(endingLink.id);
			delete reroute.floating;
		}
		return {
			id: endingLink.id,
			origin_id: startingLink.origin_id,
			origin_slot: startingLink.origin_slot,
			target_id: endingLink.target_id,
			target_slot: endingLink.target_slot,
			type: endingLink.type
		};
	}
	_createNewInputFloatingLink(endingLink, rerouteNodes) {
		const reroutes = this._connectRerouteChain(rerouteNodes);
		for (const reroute of reroutes) if (!reroute.linkIds?.length) reroute.floating = { slotType: "input" };
		return {
			id: this._rerouteIdCounter++,
			origin_id: -1,
			origin_slot: -1,
			target_id: endingLink.target_id,
			target_slot: endingLink.target_slot,
			type: endingLink.type,
			parentId: reroutes[0].id
		};
	}
	_createNewOutputFloatingLink(startingLink, rerouteNodes) {
		const reroutes = this._connectRerouteChain(rerouteNodes);
		for (const reroute of reroutes) if (!reroute.linkIds?.length) reroute.floating = { slotType: "output" };
		return {
			id: this._rerouteIdCounter++,
			origin_id: startingLink.origin_id,
			origin_slot: startingLink.origin_slot,
			target_id: -1,
			target_slot: -1,
			type: startingLink.type,
			parentId: reroutes[0].id
		};
	}
	_reconnectLinks(nodes, links) {
		for (const node of nodes) {
			for (const input of node.inputs ?? []) input.link = null;
			for (const output of node.outputs ?? []) output.links = [];
		}
		const nodesById = keyBy(nodes, "id");
		for (const link of links) {
			nodesById[link.origin_id].outputs[link.origin_slot].links.push(link.id);
			const targetNode = nodesById[link.target_id];
			targetNode.inputs[link.target_slot].link = link.id;
		}
	}
	migrateReroutes() {
		const links = [];
		const floatingLinks = [];
		const endingLinks = [];
		for (const link of Object.values(this.linkById)) {
			const sourceIsReroute = Boolean(this.rerouteByNodeId[link.origin_id]);
			const targetIsReroute = Boolean(this.rerouteByNodeId[link.target_id]);
			if (!sourceIsReroute && !targetIsReroute) links.push(link);
			else if (sourceIsReroute && !targetIsReroute) endingLinks.push(link);
		}
		for (const endingLink of endingLinks) {
			const endingRerouteNode = this.nodeById[endingLink.origin_id];
			const rerouteNodes = this._getRerouteChain(endingRerouteNode);
			const startingLinkId = rerouteNodes[rerouteNodes.length - 1]?.inputs?.[0]?.link ?? -1;
			if (Object.hasOwn(this.linkById, startingLinkId)) {
				const startingLink = this.linkById[startingLinkId];
				links.push(this._createNewLink(startingLink, endingLink, rerouteNodes));
			} else floatingLinks.push(this._createNewInputFloatingLink(endingLink, rerouteNodes));
		}
		const floatingEndingRerouteNodes = Object.keys(this.rerouteByNodeId).map((nodeId) => this.nodeById[nodeId]).filter((rerouteNode) => {
			const output = rerouteNode.outputs?.[0];
			if (!output) return false;
			return !output.links?.length;
		});
		for (const rerouteNode of floatingEndingRerouteNodes) {
			const rerouteNodes = this._getRerouteChain(rerouteNode);
			const startingLinkId = rerouteNodes[rerouteNodes.length - 1]?.inputs?.[0]?.link ?? -1;
			if (Object.hasOwn(this.linkById, startingLinkId)) {
				const startingLink = this.linkById[startingLinkId];
				floatingLinks.push(this._createNewOutputFloatingLink(startingLink, rerouteNodes));
			}
		}
		const nodes = Object.values(this.nodeById).filter((node) => node.type !== "Reroute");
		this._reconnectLinks(nodes, links);
		return {
			...this.workflow,
			nodes,
			links: links.map((link) => [
				link.id,
				link.origin_id,
				link.origin_slot,
				link.target_id,
				link.target_slot,
				link.type
			]),
			floatingLinks: floatingLinks.length > 0 ? floatingLinks : void 0,
			extra: {
				...this.workflow.extra,
				reroutes: Array.from(this.validReroutes).map((reroute) => omit(reroute, "nodeId")),
				linkExtensions: this.linkExtensions
			}
		};
	}
};
/**
* Main function to migrate legacy reroute nodes to native reroute points
*/
var migrateLegacyRerouteNodes = (workflow) => {
	if (findLegacyRerouteNodes(workflow).length === 0) return workflow;
	const newWorkflow = JSON.parse(JSON.stringify(workflow));
	if (!newWorkflow.extra) newWorkflow.extra = {};
	return new ConversionContext(newWorkflow).migrateReroutes();
};
// src/scripts/pnginfo.ts
var getAvifMetadata = getFromAvifFile;
var getFlacMetadata = getFromFlacFile;
var getLatentMetadata = getFromLatentFile;
var getPngMetadata = getFromPngFile;
var getWebpMetadata = getFromWebpFile;
var A1111_NEGATIVE_PROMPT_PREFIX = "\nNegative prompt:";
function normalizeA1111Parameters(parameters) {
	const stepsIndex = parameters.lastIndexOf("\nSteps:");
	if (stepsIndex === -1 || parameters.lastIndexOf(A1111_NEGATIVE_PROMPT_PREFIX, stepsIndex) > -1) return parameters;
	return `${parameters.slice(0, stepsIndex)}${A1111_NEGATIVE_PROMPT_PREFIX}${parameters.slice(stepsIndex)}`;
}
async function importA1111(initialGraph, parameters, beforeGraphClear) {
	let graph = initialGraph;
	const normalizedParameters = normalizeA1111Parameters(parameters);
	const p = normalizedParameters.lastIndexOf("\nSteps:");
	if (p > -1) {
		const matchResult = normalizedParameters.substr(p).split("\n")[1].match(/* @__PURE__ */ new RegExp("\\s*([^:]+:\\s*([^\"\\{].*?|\".*?\"|\\{.*?\\}))\\s*(,|$)", "g"));
		if (!matchResult) return "not-a1111";
		const opts = matchResult.reduce((acc, n) => {
			const s = n.split(":");
			if (s[1].endsWith(",")) s[1] = s[1].substr(0, s[1].length - 1);
			acc[s[0].trim().toLowerCase()] = s[1].trim();
			return acc;
		}, {});
		const p2 = normalizedParameters.lastIndexOf(A1111_NEGATIVE_PROMPT_PREFIX, p);
		if (p2 > -1) {
			let positive = normalizedParameters.substr(0, p2).trim();
			let negative = normalizedParameters.substring(p2 + 17, p).trim();
			const ckptNode = LiteGraph.createNode("CheckpointLoaderSimple");
			const clipSkipNode = LiteGraph.createNode("CLIPSetLastLayer");
			const positiveNode = LiteGraph.createNode("CLIPTextEncode");
			const negativeNode = LiteGraph.createNode("CLIPTextEncode");
			const samplerNode = LiteGraph.createNode("KSampler");
			const imageNode = LiteGraph.createNode("EmptyLatentImage");
			const vaeNode = LiteGraph.createNode("VAEDecode");
			const saveNode = LiteGraph.createNode("SaveImage");
			if (!ckptNode || !clipSkipNode || !positiveNode || !negativeNode || !samplerNode || !imageNode || !vaeNode || !saveNode) {
				console.error("Failed to create required nodes for A1111 import");
				return "core-nodes-unavailable";
			}
			const hires = { samplerNode: null };
			const ceil64 = (v) => Math.ceil(v / 64) * 64;
			function getWidget(node, name) {
				return node?.widgets?.find((w) => w.name === name);
			}
			function setWidgetValue(node, name, value, isOptionPrefix) {
				const w = getWidget(node, name);
				if (!w) return;
				if (isOptionPrefix) {
					const o = w.options.values?.find((v) => v.startsWith(String(value)));
					if (o) w.value = o;
					else {
						console.warn(`Unknown value '${value}' for widget '${name}'`, node);
						w.value = value;
					}
				} else w.value = value;
			}
			function createLoraNodes(clipNode, text, prevClip, prevModel, targetSamplerNode) {
				const loras = [];
				text = text.replace(/<lora:([^:]+:[^>]+)>/g, (_m, c) => {
					const s = c.split(":");
					const weight = parseFloat(s[1]);
					if (isNaN(weight)) console.warn("Invalid LORA", _m);
					else loras.push({
						name: s[0],
						weight
					});
					return "";
				});
				for (const l of loras) {
					const loraNode = LiteGraph.createNode("LoraLoader");
					if (!loraNode) continue;
					graph.add(loraNode);
					setWidgetValue(loraNode, "lora_name", l.name, true);
					setWidgetValue(loraNode, "strength_model", l.weight);
					setWidgetValue(loraNode, "strength_clip", l.weight);
					prevModel.node.connect(prevModel.index, loraNode, 0);
					prevClip.node.connect(prevClip.index, loraNode, 1);
					prevModel = {
						node: loraNode,
						index: 0
					};
					prevClip = {
						node: loraNode,
						index: 1
					};
				}
				prevClip.node.connect(1, clipNode, 0);
				prevModel.node.connect(0, targetSamplerNode, 0);
				if (hires.samplerNode) prevModel.node.connect(0, hires.samplerNode, 0);
				return {
					text,
					prevModel,
					prevClip
				};
			}
			function replaceEmbeddings(text) {
				if (!embeddings.length) return text;
				return text.replaceAll(new RegExp("\\b(" + embeddings.map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\b|\\b") + ")\\b", "ig"), "embedding:$1");
			}
			function popOpt(name) {
				const v = opts[name];
				delete opts[name];
				return v;
			}
			const { embeddings, embeddingsLoaded } = await api.getEmbeddings().then((embeddings) => ({
				embeddings,
				embeddingsLoaded: true
			})).catch((error) => {
				console.error("Failed to load embeddings for A1111 import:", error);
				return {
					embeddings: [],
					embeddingsLoaded: false
				};
			});
			graph = await beforeGraphClear?.() ?? graph;
			withGraphIntentSource("load", () => {
				graph.clear();
				graph.add(ckptNode);
				graph.add(clipSkipNode);
				graph.add(positiveNode);
				graph.add(negativeNode);
				graph.add(samplerNode);
				graph.add(imageNode);
				graph.add(vaeNode);
				graph.add(saveNode);
				ckptNode.connect(1, clipSkipNode, 0);
				clipSkipNode.connect(0, positiveNode, 0);
				clipSkipNode.connect(0, negativeNode, 0);
				ckptNode.connect(0, samplerNode, 0);
				positiveNode.connect(0, samplerNode, 1);
				negativeNode.connect(0, samplerNode, 2);
				imageNode.connect(0, samplerNode, 3);
				vaeNode.connect(0, saveNode, 0);
				samplerNode.connect(0, vaeNode, 0);
				ckptNode.connect(2, vaeNode, 1);
				const handlers = {
					model(v) {
						setWidgetValue(ckptNode, "ckpt_name", v, true);
					},
					vae() {},
					"cfg scale"(v) {
						setWidgetValue(samplerNode, "cfg", +v);
					},
					"clip skip"(v) {
						setWidgetValue(clipSkipNode, "stop_at_clip_layer", -Number(v));
					},
					sampler(v) {
						let name = v.toLowerCase().replace("++", "pp").replaceAll(" ", "_");
						if (name.includes("karras")) {
							name = name.replace("karras", "").replace(/_+$/, "");
							setWidgetValue(samplerNode, "scheduler", "karras");
						} else setWidgetValue(samplerNode, "scheduler", "normal");
						const o = (getWidget(samplerNode, "sampler_name")?.options.values)?.find((v) => v === name || v === "sample_" + name);
						if (o) setWidgetValue(samplerNode, "sampler_name", o);
					},
					size(v) {
						const wxh = v.split("x");
						const w = ceil64(+wxh[0]);
						const h = ceil64(+wxh[1]);
						const hrUp = popOpt("hires upscale");
						const hrSz = popOpt("hires resize");
						hires.steps = popOpt("hires steps");
						let hrMethod = popOpt("hires upscaler");
						setWidgetValue(imageNode, "width", w);
						setWidgetValue(imageNode, "height", h);
						if (hrUp || hrSz) {
							let uw;
							let uh;
							if (hrUp) {
								uw = w * Number(hrUp);
								uh = h * Number(hrUp);
							} else if (hrSz) {
								const s = hrSz.split("x");
								uw = +s[0];
								uh = +s[1];
							} else return;
							let upscaleNode;
							let latentNode;
							if (hrMethod?.startsWith("Latent")) {
								latentNode = upscaleNode = LiteGraph.createNode("LatentUpscale");
								if (!upscaleNode) return;
								graph.add(upscaleNode);
								samplerNode.connect(0, upscaleNode, 0);
								switch (hrMethod) {
									case "Latent (nearest-exact)": hrMethod = "nearest-exact";
								}
								setWidgetValue(upscaleNode, "upscale_method", hrMethod, true);
							} else {
								const decode = LiteGraph.createNode("VAEDecodeTiled");
								if (!decode) return;
								graph.add(decode);
								samplerNode.connect(0, decode, 0);
								ckptNode.connect(2, decode, 1);
								const upscaleLoaderNode = LiteGraph.createNode("UpscaleModelLoader");
								if (!upscaleLoaderNode) return;
								graph.add(upscaleLoaderNode);
								setWidgetValue(upscaleLoaderNode, "model_name", hrMethod ?? "", true);
								const modelUpscaleNode = LiteGraph.createNode("ImageUpscaleWithModel");
								if (!modelUpscaleNode) return;
								graph.add(modelUpscaleNode);
								decode.connect(0, modelUpscaleNode, 1);
								upscaleLoaderNode.connect(0, modelUpscaleNode, 0);
								upscaleNode = LiteGraph.createNode("ImageScale");
								if (!upscaleNode) return;
								graph.add(upscaleNode);
								modelUpscaleNode.connect(0, upscaleNode, 0);
								const vaeEncodeNode = LiteGraph.createNode("VAEEncodeTiled");
								if (!vaeEncodeNode) return;
								latentNode = vaeEncodeNode;
								graph.add(vaeEncodeNode);
								upscaleNode.connect(0, vaeEncodeNode, 0);
								ckptNode.connect(2, vaeEncodeNode, 1);
							}
							setWidgetValue(upscaleNode, "width", ceil64(uw));
							setWidgetValue(upscaleNode, "height", ceil64(uh));
							const hrSamplerNode = LiteGraph.createNode("KSampler");
							if (!hrSamplerNode || !latentNode) return;
							hires.samplerNode = hrSamplerNode;
							graph.add(hrSamplerNode);
							ckptNode.connect(0, hrSamplerNode, 0);
							positiveNode.connect(0, hrSamplerNode, 1);
							negativeNode.connect(0, hrSamplerNode, 2);
							latentNode.connect(0, hrSamplerNode, 3);
							hrSamplerNode.connect(0, vaeNode, 0);
						}
					},
					steps(v) {
						setWidgetValue(samplerNode, "steps", +v);
					},
					seed(v) {
						setWidgetValue(samplerNode, "seed", +v);
					}
				};
				for (const opt in opts) {
					const handler = handlers[opt];
					if (handler) {
						const value = popOpt(opt);
						if (value !== void 0) handler(value);
					}
				}
				const { samplerNode: hrSamplerNode, steps: hrSteps } = hires;
				if (hrSamplerNode) {
					setWidgetValue(hrSamplerNode, "steps", hrSteps ? +hrSteps : getWidget(samplerNode, "steps")?.value);
					setWidgetValue(hrSamplerNode, "cfg", getWidget(samplerNode, "cfg")?.value);
					setWidgetValue(hrSamplerNode, "scheduler", getWidget(samplerNode, "scheduler")?.value);
					setWidgetValue(hrSamplerNode, "sampler_name", getWidget(samplerNode, "sampler_name")?.value);
					setWidgetValue(hrSamplerNode, "denoise", +(popOpt("denoising strength") ?? "1"));
				}
				let n = createLoraNodes(positiveNode, positive, {
					node: clipSkipNode,
					index: 0
				}, {
					node: ckptNode,
					index: 0
				}, samplerNode);
				positive = n.text;
				n = createLoraNodes(negativeNode, negative, n.prevClip, n.prevModel, samplerNode);
				negative = n.text;
				setWidgetValue(positiveNode, "text", replaceEmbeddings(positive));
				setWidgetValue(negativeNode, "text", replaceEmbeddings(negative));
				graph.arrange();
			});
			for (const opt of [
				"model hash",
				"ensd",
				"version",
				"vae hash",
				"ti hashes",
				"lora hashes",
				"hashes"
			]) delete opts[opt];
			if (Object.keys(opts).length) console.warn("Unhandled parameters:", opts);
			return embeddingsLoaded ? "imported" : "imported-without-embeddings";
		}
	}
	return "not-a1111";
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.pnginfo = window.comfyAPI.pnginfo || {};
window.comfyAPI.pnginfo.getAvifMetadata = getAvifMetadata;
window.comfyAPI.pnginfo.getFlacMetadata = getFlacMetadata;
window.comfyAPI.pnginfo.getLatentMetadata = getLatentMetadata;
window.comfyAPI.pnginfo.getPngMetadata = getPngMetadata;
window.comfyAPI.pnginfo.getWebpMetadata = getWebpMetadata;
window.comfyAPI.pnginfo.importA1111 = importA1111;
// src/renderer/core/layout/transform/graphRenderTransform.ts
var RENDER_SCALE_FACTOR = 1.2;
var anchorCache = /* @__PURE__ */ new WeakMap();
/**
* Returns a render anchor for a graph.
*
* @remarks
* The anchor is computed once per graph instance and cached for that graph's
* lifetime. This is intended for one-shot normalization passes.
*/
function getGraphRenderAnchor(graph) {
	const cached = anchorCache.get(graph);
	if (cached) return cached;
	const bounds = graph.nodes.length ? createBounds(graph.nodes) : void 0;
	const anchor = bounds ? {
		x: bounds[0],
		y: bounds[1]
	} : {
		x: 0,
		y: 0
	};
	anchorCache.set(graph, anchor);
	return anchor;
}
function unprojectPoint(point, anchor, scale) {
	if (scale === 1) return point;
	return {
		x: anchor.x + (point.x - anchor.x) / scale,
		y: anchor.y + (point.y - anchor.y) / scale
	};
}
function unprojectBounds(bounds, anchor, scale) {
	const topLeft = unprojectPoint({
		x: bounds.x,
		y: bounds.y
	}, anchor, scale);
	return {
		x: topLeft.x,
		y: topLeft.y,
		width: bounds.width / scale,
		height: bounds.height / scale
	};
}
// src/renderer/extensions/vueNodes/layout/ensureCorrectLayoutScale.ts
/**
* One-time legacy normalizer for workflows saved with Vue-scaled coordinates.
*
* Detects workflows saved in the old Vue coordinate space (where positions
* were mutated by 1.2x at runtime) and normalizes them back to canonical
* LiteGraph coordinates. Runs once per graph, then marks it as normalized.
*
* After normalization, rendering applies the 1.2x scale visually via CSS
* transforms rather than mutating persisted geometry.
*
* @param rendererVersion - Override for the renderer version check. When
*   graph metadata is missing, this value is used as a fallback.
* @param targetGraph - The graph to normalize.
*/
function ensureCorrectLayoutScale(rendererVersion, graph) {
	const currentRenderer = graph.extra.workflowRendererVersion;
	if (currentRenderer === "Vue-corrected") return false;
	if ((currentRenderer ?? rendererVersion) !== "Vue") return false;
	const anchor = getGraphRenderAnchor(graph);
	function applySnap(pos, method = "round") {
		if (LiteGraph.alwaysSnapToGrid) {
			const snapTo = graph.getSnapToGridSize();
			if (snapTo) snapPoint(pos, snapTo, method);
		}
	}
	function normalizedBounds(item) {
		const c = unprojectBounds({
			x: item.pos[0],
			y: item.pos[1],
			width: item.size[0],
			height: item.size[1]
		}, anchor, RENDER_SCALE_FACTOR);
		const pos = [c.x, c.y];
		const size = [c.width, c.height];
		applySnap(pos);
		applySnap(size, "ceil");
		return [
			pos[0],
			pos[1],
			size[0],
			size[1]
		];
	}
	function normalize(item) {
		const [x, y, width, height] = normalizedBounds(item);
		item.pos = [x, y];
		item.size = [width, height];
	}
	for (const node of graph.nodes) normalize(node);
	for (const reroute of graph.reroutes.values()) {
		const p = unprojectPoint({
			x: reroute.pos[0],
			y: reroute.pos[1]
		}, anchor, RENDER_SCALE_FACTOR);
		const pos = [p.x, p.y];
		applySnap(pos);
		reroute.pos = pos;
	}
	for (const group of graph.groups) group.boundingRect.set(normalizedBounds(group));
	if ("inputNode" in graph && "outputNode" in graph) {
		for (const ioNode of [graph.inputNode, graph.outputNode]) if (ioNode) normalize(ioNode);
	}
	graph.extra.workflowRendererVersion = "Vue-corrected";
	return true;
}
// src/scripts/app.ts
function isMeshModelFile(file) {
	const name = file.name.toLowerCase();
	return SUPPORTED_MESH_EXTENSIONS.has(name.slice(name.lastIndexOf(".")));
}
var dropActivationCollector = Symbol("dropActivationCollector");
function reportActiveWorkflowIfCurrent(workflow) {
	if (!workflow) return;
	const workflowStore = useWorkflowStore();
	if (workflowStore.isActive(workflow)) workflowStore.reportUserActivation(workflow);
}
function reportUserGraphActivation(workflow, options) {
	if (!workflow) return;
	const collect = options?.[dropActivationCollector];
	if (collect) {
		collect(workflow);
		return;
	}
	if (options?.initiator === "user") reportActiveWorkflowIfCurrent(workflow);
}
function forwardActivationOptions(options) {
	const collect = options?.[dropActivationCollector];
	return {
		...options?.initiator && { initiator: options.initiator },
		...collect && { [dropActivationCollector]: collect }
	};
}
function sanitizeNodeName(string) {
	const entityMap = {
		"&": "",
		"<": "",
		">": "",
		"\"": "",
		"'": "",
		"`": "",
		"=": ""
	};
	return string.replace(/[&<>"'`=]/g, function fromEntityMap(s) {
		return entityMap[s];
	});
}
function isOwnedByWorkflow(graph) {
	return useWorkflowStore().workflows.some((workflow) => workflow.graph === graph);
}
function createNodeOutputsMutationView(outputs, commit) {
	const views = /* @__PURE__ */ new WeakMap();
	const wrapNestedValue = (id, value) => {
		if (value === null || typeof value !== "object") return value;
		const existing = views.get(value)?.get(id);
		if (existing) return existing;
		const view = createMutationView(value, {
			commit: () => commit(id, outputs[id]),
			mapValue: (_property, nestedValue) => wrapNestedValue(id, nestedValue)
		});
		const viewsById = views.get(value) ?? /* @__PURE__ */ new Map();
		viewsById.set(id, view);
		views.set(value, viewsById);
		return view;
	};
	return new Proxy(outputs, {
		get(target, property) {
			const value = Reflect.get(target, property, target);
			if (typeof value === "function") return value.bind(target);
			return wrapNestedValue(String(property), value);
		},
		set(target, property, value) {
			const previous = Reflect.get(target, property, target);
			const updated = Reflect.set(target, property, value, target);
			if (updated && previous !== value) commit(String(property), value);
			return updated;
		},
		deleteProperty(target, property) {
			const existed = Reflect.has(target, property);
			const deleted = Reflect.deleteProperty(target, property);
			if (deleted && existed) commit(String(property), void 0);
			return deleted;
		}
	});
}
function toNodeDefs(response) {
	const translateNodeDef = (def) => {
		return {
			...def,
			category: (typeof def.category === "string" ? def.category : "").split("/").map((category) => st(`nodeCategories.${normalizeI18nKey(category)}`, category)).join("/")
		};
	};
	const isNodeDef = (value) => typeof value === "object" && value !== null && typeof value.name === "string";
	const entries = typeof response === "object" && response !== null && !Array.isArray(response) ? Object.entries(response) : [];
	const defs = Object.fromEntries(entries.filter((entry) => isNodeDef(entry[1])));
	setBackendNodeText(Object.values(defs));
	return toolkit.mapValues(defs, (def) => translateNodeDef(def));
}
var ComfyApp = class ComfyApp {
	queueSubmission = new QueueSubmission(this);
	/**
	* Content Clipboard, kept as statics for custom-node compatibility.
	* State lives in `@/scripts/clipspace`.
	*/
	static get clipspace() {
		return clipspace.current;
	}
	static set clipspace(value) {
		clipspace.current = value;
	}
	static get clipspace_invalidate_handler() {
		return clipspace.invalidateHandler;
	}
	static set clipspace_invalidate_handler(value) {
		clipspace.invalidateHandler = value;
	}
	static get clipspace_return_node() {
		return clipspace.returnNode;
	}
	static set clipspace_return_node(value) {
		clipspace.returnNode = value;
	}
	static open_maskeditor = null;
	static get maskeditor_is_opended() {
		return clipspace.maskEditorIsOpened;
	}
	static set maskeditor_is_opended(value) {
		clipspace.maskEditorIsOpened = value;
	}
	static copyToClipspace = copyToClipspace;
	static pasteFromClipspace = pasteFromClipspace;
	vueAppReady;
	api;
	ui;
	extensionManager;
	nodeOutputsData = {};
	_nodeOutputs = createNodeOutputsMutationView(this.nodeOutputsData, (id, output) => {
		if (!this.vueAppReady) return;
		const store = useNodeOutputStore();
		if (output === void 0) store.removeOutputFromLegacy(id);
		else store.setOutputFromLegacy(id, output);
	});
	nodePreviewImages;
	rootGraphRef = shallowRef(void 0);
	get rootGraphInternal() {
		return this.rootGraphRef.value;
	}
	set rootGraphInternal(graph) {
		this.rootGraphRef.value = graph;
	}
	/** @deprecated Use {@link rootGraph} instead */
	get graph() {
		return this.rootGraphInternal;
	}
	get rootGraph() {
		if (!this.rootGraphInternal) console.error("ComfyApp graph accessed before initialization");
		return this.rootGraphInternal;
	}
	get rootGraphOrUndefined() {
		return this.rootGraphInternal;
	}
	/**
	* Whether the root graph has been initialized. Safe to check without
	* triggering error logs, and reactive, so it can be watched.
	*/
	get isGraphReady() {
		return !!this.rootGraphInternal;
	}
	canvasInternal;
	/** The canvas, once {@link setup} has created it. Accessing it earlier is a bug. */
	get canvas() {
		return this.canvasInternal;
	}
	set canvas(value) {
		this.canvasInternal = value;
	}
	/** Same as {@link canvas}, but `undefined` before {@link setup} creates it. */
	get canvasOrUndefined() {
		return this.canvasInternal;
	}
	dragOverNode = null;
	canvasElRef = shallowRef();
	get canvasEl() {
		return unref(this.canvasElRef);
	}
	graphLoadQueue = Promise.resolve();
	fileLoadDiscoveryQueue = Promise.resolve();
	pendingCameras = /* @__PURE__ */ new WeakMap();
	get configuringGraph() {
		return isGraphConfiguring();
	}
	ctx;
	bodyTop;
	bodyLeft;
	bodyRight;
	bodyBottom;
	canvasContainer;
	menu;
	openClipspace = () => {};
	positionConversion;
	/**
	* The node errors from the previous execution.
	* @deprecated Use app.extensionManager.lastNodeErrors instead
	*/
	get lastNodeErrors() {
		return useExecutionErrorStore().lastNodeErrors;
	}
	/**
	* The error from the previous execution.
	* @deprecated Use app.extensionManager.lastExecutionError instead
	*/
	get lastExecutionError() {
		return useExecutionErrorStore().lastExecutionError;
	}
	/**
	* @deprecated Use useExecutionStore().executingNodeId instead
	* TODO: Update to support multiple executing nodes. This getter returns only the first executing node.
	* Consider updating consumers to handle multiple nodes or use executingNodeIds array.
	*/
	get runningNodeId() {
		return useExecutionStore().executingNodeId;
	}
	/**
	* @deprecated Use useWorkspaceStore().shiftDown instead
	*/
	get shiftDown() {
		return useWorkspaceStore().shiftDown;
	}
	/**
	* @deprecated Use useWidgetStore().widgets instead
	*/
	get widgets() {
		const widgetStore = useWidgetStore();
		return Object.assign(Object.fromEntries(widgetStore.widgets.entries()), widgetStore.coreWidgets);
	}
	/**
	* @deprecated storageLocation is always 'server' since
	* https://github.com/comfyanonymous/ComfyUI/commit/53c8a99e6c00b5e20425100f6680cd9ea2652218
	*/
	get storageLocation() {
		return "server";
	}
	/**
	* @deprecated storage migration is no longer needed.
	*/
	get isNewUserSession() {
		return false;
	}
	/**
	* @deprecated Use useExtensionStore().extensions instead
	*/
	get extensions() {
		return useExtensionStore().extensions;
	}
	/**
	* The progress on the current executing node, if the node reports any.
	* @deprecated Use useExecutionStore().executingNodeProgress instead
	*/
	get progress() {
		return useExecutionStore()._executingNodeProgress;
	}
	/**
	* @deprecated Use {@link isImageNode} from @/utils/litegraphUtil instead
	*/
	static isImageNode(node) {
		return isImageNode(node);
	}
	/**
	* Resets the canvas view to the default
	* @deprecated Use {@link useLitegraphService().resetView} instead
	*/
	resetView() {
		useLitegraphService().resetView();
	}
	constructor() {
		this.vueAppReady = false;
		this.api = api;
		this.nodeOutputs = {};
		this.nodePreviewImages = {};
	}
	get nodeOutputs() {
		return this._nodeOutputs;
	}
	set nodeOutputs(value) {
		if (value !== this._nodeOutputs) {
			for (const key of Object.keys(this.nodeOutputsData)) delete this.nodeOutputsData[key];
			Object.assign(this.nodeOutputsData, value);
		}
		if (this.vueAppReady) {
			useNodeOutputStore().replaceOutputsFromLegacy(this.nodeOutputsData);
			useExtensionService().invokeExtensions("onNodeOutputsUpdated", value);
		}
	}
	/**
	* If the user has specified a preferred format to receive preview images in,
	* this function will return that format as a url query param.
	* If the node's outputs are not images, this param should not be used, as it will
	* force the server to load the output file as an image.
	*/
	getPreviewFormatParam() {
		const preview_format = useSettingStore().get("Comfy.PreviewFormat");
		if (preview_format) return `&preview=${preview_format}`;
		else return "";
	}
	getRandParam() {
		return "&rand=" + Math.random();
	}
	static onClipspaceEditorSave() {
		if (clipspace.returnNode) ComfyApp.pasteFromClipspace(clipspace.returnNode);
	}
	static onClipspaceEditorClosed() {
		clipspace.returnNode = null;
	}
	/**
	* Adds a handler allowing drag+drop of files onto the window to load workflows
	*/
	addDropHandler() {
		useEventListener(document, "drop", async (event) => {
			try {
				if (event.defaultPrevented) return;
				event.preventDefault();
				event.stopPropagation();
				const canvas = this.canvas;
				canvas.adjustMouseEvent(event);
				canvas.graph_mouse[0] = event.canvasX;
				canvas.graph_mouse[1] = event.canvasY;
				const n = this.dragOverNode;
				this.dragOverNode = null;
				if (isSelectOnly(canvas)) return;
				if (await n?.onDragDrop?.(event)) return;
				const files = await extractFilesFromDragEvent(event);
				if (files.length === 0) {
					if (event.dataTransfer?.types.includes("application/x-comfy-asset-info")) {
						reportError(/* @__PURE__ */ new Error("Dropped asset card yielded no file"), {
							surface: "graph",
							errorType: "asset_drop_load_failure"
						});
						useToast().warning(t("toastMessages.assetDropFailed"));
					}
					return;
				}
				const workspace = useWorkspaceStore();
				let activatedByDrop;
				try {
					workspace.spinner = true;
					const imageFiles = files.filter(hasImageType);
					const audioFiles = files.filter(hasAudioType);
					const videoFiles = files.filter(hasVideoType);
					const totalMedia = imageFiles.length + audioFiles.length + videoFiles.length;
					const hasMultipleMedia = totalMedia > 1;
					const dropAsMedia = event.altKey && totalMedia > 0;
					const createdNodes = [];
					const handleFileOptions = {
						deferWarnings: true,
						onNodeCreated: (node) => createdNodes.push(node),
						[dropActivationCollector]: (workflow) => {
							activatedByDrop = workflow;
						}
					};
					if (hasMultipleMedia || dropAsMedia) {
						for (const file of files.filter((f) => !isMediaFile(f))) await this.handleFile(file, "file_drop", handleFileOptions);
						if (imageFiles.length > 0) await this.handleFileList(imageFiles);
						if (audioFiles.length > 0) await this.handleAudioFileList(audioFiles);
						if (videoFiles.length > 0) await this.handleVideoFileList(videoFiles);
					} else for (const file of files) await this.handleFile(file, "file_drop", handleFileOptions);
					this.positionNodes(createdNodes);
					if (dropAsMedia) markAltDropUsed();
					else if (activatedByDrop && files.length === 1 && totalMedia === 1) showAltDropHint();
				} finally {
					workspace.spinner = false;
					reportActiveWorkflowIfCurrent(activatedByDrop);
				}
				useWorkflowService().showPendingWarnings(void 0, activatedByDrop ? { opening: "brought_in" } : void 0);
			} catch (error) {
				if (isGraphLoadFailurePresented(error)) return;
				useToast().warning(t("toastMessages.dropFileError", { error: getErrorMessage(error) ?? t("g.unknownError") }));
			}
		});
		useEventListener(this.canvasElRef, "dragleave", async () => {
			if (!this.dragOverNode) return;
			this.dragOverNode = null;
			this.canvas.setDirty(false, true);
		});
		useEventListener(document, "dragover", (e) => e.preventDefault());
		useEventListener(this.canvasElRef, "dragover", (event) => {
			const canvas = this.canvas;
			canvas.adjustMouseEvent(event);
			const node = canvas.graph?.getNodeOnPos(event.canvasX, event.canvasY);
			if (!node?.onDragOver?.(event)) {
				this.dragOverNode = null;
				return;
			}
			this.dragOverNode = node;
			requestAnimationFrame(() => {
				this.canvas.setDirty(false, true);
			});
		}, false);
	}
	/**
	* Handle keypress
	*/
	addProcessKeyHandler() {
		const origProcessKey = LGraphCanvas.prototype.processKey;
		LGraphCanvas.prototype.processKey = function(e) {
			if (!this.graph) return;
			if (e.target instanceof Element && e.target.localName == "input") return;
			if (useKeybindingService().executeCanvasKeybinding(e)) {
				this.graph.change();
				return;
			}
			return origProcessKey.apply(this, [e]);
		};
	}
	/**
	* Handles updates from the API socket
	*/
	addApiUpdateHandlers() {
		api.addEventListener("status", ({ detail }) => {
			this.ui.setStatus(detail);
		});
		api.addEventListener("progress", () => {
			this.canvas.setDirty(true, false);
		});
		api.addEventListener("executing", () => {
			this.canvas.setDirty(true, false);
		});
		api.addEventListener("executed", ({ detail }) => {
			const executionStore = useExecutionStore();
			const isActive = executionStore.rememberStampAndCheckOutputOwner(detail.prompt_id, detail.workflow_id);
			const workflow = executionStore.queuedJobs[detail.prompt_id]?.workflow;
			const graph = workflow ? workflow.graph : isActive ? this.rootGraph : null;
			const executionId = tryNormalizeNodeExecutionId(detail.display_node || detail.node);
			if (!executionId) return;
			if (!isActive) return;
			useNodeOutputStore().setNodeOutputsByExecutionId(executionId, detail.output, { merge: detail.merge });
			if (!graph) return;
			const node = getNodeByExecutionId(graph, executionId);
			if (node && node.onExecuted) node.onExecuted(detail.output);
		});
		api.addEventListener("execution_start", ({ detail }) => {
			const executionStore = useExecutionStore();
			const isActive = executionStore.rememberStampAndCheckActiveWorkflow(detail.prompt_id, detail.workflow_id);
			const workflow = executionStore.queuedJobs[detail.prompt_id]?.workflow;
			const graph = workflow ? workflow.graph : isActive ? this.rootGraph : null;
			if (graph) triggerCallbackOnAllNodes(graph, "onExecutionStart");
		});
		api.addEventListener("execution_error", ({ detail }) => {
			const precondition = resolveAccountPrecondition({
				exceptionType: detail.exception_type,
				exceptionMessage: detail.exception_message
			});
			if (precondition) useAccountPreconditionDialog().open(precondition, {
				nodeType: detail.node_type,
				runRefused: true
			});
			this.canvas.draw(true, true);
		});
		api.addEventListener("b_preview_with_metadata", ({ detail }) => {
			const { blob, displayNodeId, jobId, workflowId } = detail;
			const { setNodePreviewsByExecutionId, revokePreviewsByExecutionId } = useNodeOutputStore();
			const displayNodeExecutionId = tryNormalizeNodeExecutionId(displayNodeId);
			if (!displayNodeExecutionId) return;
			const blobUrl = createSharedObjectUrl(blob);
			useJobPreviewStore().setPreviewUrl(jobId, blobUrl, displayNodeId);
			if (!useExecutionStore().rememberStampAndCheckOutputOwner(jobId, workflowId)) {
				releaseSharedObjectUrl(blobUrl);
				return;
			}
			revokePreviewsByExecutionId(displayNodeExecutionId);
			for (const executionId of getAncestorExecutionIds(displayNodeExecutionId)) setNodePreviewsByExecutionId(executionId, [blobUrl]);
			releaseSharedObjectUrl(blobUrl);
		});
		api.addEventListener("feature_flags", async () => {
			await useNodeReplacementStore().load();
			useDeprecatedNodesStore().rescan(this.rootGraphOrUndefined);
			refreshMissingNodeReplacements();
		});
		useJobModelDownloadStore();
		api.init();
	}
	addConfigureHandler() {
		const configure = LGraph.prototype.configure;
		LGraph.prototype.configure = function(...args) {
			return withGraphConfiguring(() => configure.apply(this, args));
		};
	}
	addAfterConfigureHandler(graph) {
		const { onConfigure } = graph;
		graph.onConfigure = function(...args) {
			triggerCallbackOnAllNodes(this, "onGraphConfigured");
			const r = onConfigure?.apply(this, args);
			triggerCallbackOnAllNodes(this, "onAfterGraphConfigured");
			return r;
		};
	}
	/** Create a root graph wired with the app's per-graph lifecycle hooks. */
	createRootGraph() {
		const graph = new LGraph();
		graph.events.addEventListener("subgraph-created", (e) => {
			try {
				const { subgraph, data } = e.detail;
				useSubgraphService().registerNewSubgraph(subgraph, data);
			} catch (err) {
				console.error("Failed to register subgraph", err);
				useToast().error(t("toastMessages.failedToRegisterSubgraph"), { description: getErrorMessage(err) ?? t("g.unknownError") });
			}
		});
		this.addAfterConfigureHandler(graph);
		installNodeAddedTelemetry(graph);
		applyLegacyGraphPatches(this, graph);
		return graph;
	}
	activateRootGraph(graph) {
		const previous = this.rootGraphInternal;
		if (previous === graph) {
			this.canvas.setGraph(graph);
			return;
		}
		for (const subgraph of graph.subgraphs.values()) useSubgraphService().registerNewSubgraph(subgraph, subgraph.asSerialisable());
		if (previous) unregisterDomWidgets(previous);
		this.rootGraphInternal = graph;
		registerDomWidgets(graph);
		this.canvas.setGraph(graph);
		this.scheduleCameraRestore(graph);
		if (previous && !isOwnedByWorkflow(previous)) previous.clear();
	}
	/** Whether `graph` still waits for the camera restore of its last load to run on a visible canvas. */
	hasPendingCamera(graph) {
		return this.pendingCameras.has(graph);
	}
	scheduleCameraRestore(graph) {
		const pending = this.pendingCameras.get(graph);
		if (!pending) return;
		useCanvasScheduler().schedule({
			key: "graph-load-camera",
			element: this.canvasEl,
			isCurrent: () => this.rootGraphInternal === graph && this.pendingCameras.get(graph) === pending,
			run: () => {
				const viewport = measureViewportFromElement(this.canvasEl);
				applyViewport(viewport, this.canvasEl, this.canvas.bgcanvas, this.canvas);
				pending.fit();
				this.canvas.draw(true, true);
				this.pendingCameras.delete(graph);
			}
		});
	}
	cancelPendingCamera(graph) {
		useCanvasScheduler().cancel("graph-load-camera");
		this.pendingCameras.delete(graph);
	}
	scheduleImportFit(graph) {
		if (!useSettingStore().get("Comfy.EnableWorkflowViewRestore")) return;
		this.pendingCameras.set(graph, {
			workflow: null,
			fit: () => this.fitViewUnlessGraphInView(graph)
		});
		this.scheduleCameraRestore(graph);
	}
	fitViewUnlessGraphInView(graph) {
		const { ds } = this.canvas;
		const [x, y, width, height] = visibleCanvasViewport(this.canvas);
		const [left, top] = ds.convertCanvasToOffset([x, y]);
		if (width && height && !anyItemOverlapsRect(graph._nodes, [
			left,
			top,
			width / ds.scale,
			height / ds.scale
		])) useLitegraphService().fitView();
	}
	rootGraphForLoad(workflow, clean) {
		if (workflow?.graph) return workflow.graph;
		const current = this.rootGraph;
		if (!clean) return current;
		return isOwnedByWorkflow(current) ? this.createRootGraph() : current;
	}
	/**
	* Set up the app on the page
	*/
	async setup(canvasEl) {
		this.bodyTop = document.getElementById("comfyui-body-top");
		this.bodyLeft = document.getElementById("comfyui-body-left");
		this.bodyRight = document.getElementById("comfyui-body-right");
		this.bodyBottom = document.getElementById("comfyui-body-bottom");
		this.canvasContainer = document.getElementById("graph-canvas-container");
		this.canvasElRef.value = canvasEl;
		const defaultWorkflowReady = initDefaultWorkflow();
		await bootstrapTracer.settle("bootstrap/sync-workflows", () => useWorkspaceStore().workflow.syncWorkflows());
		this.addProcessKeyHandler();
		this.addConfigureHandler();
		this.addApiUpdateHandlers();
		const graph = this.createRootGraph();
		this.rootGraphInternal = graph;
		const interactionMode = createCanvasInteractionMode();
		this.canvas = new LGraphCanvas(canvasEl, graph, { interactionMode });
		useCommandStore().setInteractionMode(interactionMode);
		this.canvas.state = reactive(this.canvas.state);
		this.ctx = canvasEl.getContext("2d");
		LiteGraph.alt_drag_do_clone_nodes = true;
		LiteGraph.macGesturesRequireMac = false;
		this.canvas.canvas.addEventListener("litegraph:set-graph", (e) => {
			const { newGraph } = e.detail;
			const widgetStore = useDomWidgetStore();
			const activeWidgets = Object.fromEntries(newGraph.nodes.flatMap((node) => node.widgets ?? []).filter((w) => w instanceof DOMWidgetImpl || w instanceof ComponentWidgetImpl).map((w) => [w.id, w]));
			for (const [widgetId, widgetState] of widgetStore.widgetStates.entries()) if (widgetId in activeWidgets) {
				widgetState.active = true;
				widgetState.widget = activeWidgets[widgetId];
			} else widgetState.active = false;
		});
		this.canvas.canvas.addEventListener("litegraph:set-graph", (e) => {
			const { newGraph, oldGraph } = e.detail;
			if (oldGraph) ensureCorrectLayoutScale(newGraph.extra.workflowRendererVersion, newGraph);
		});
		useResizeObserver(this.canvasElRef, ([canvasEl]) => {
			if (canvasEl.target instanceof HTMLCanvasElement) this.resizeCanvas(canvasEl.target);
		});
		await useSettingStore().activateExtensionSettingCallbacks();
		await bootstrapTracer.settle("bootstrap/extensions-init", () => useExtensionService().invokeExtensionsAsync("init"));
		await this.registerNodes();
		this.addDropHandler();
		await bootstrapTracer.settle("bootstrap/extensions-setup", () => useExtensionService().invokeExtensionsAsync("setup"));
		warnAboutSlowHasSelectors();
		await defaultWorkflowReady;
		this.positionConversion = useCanvasPositionConversion(this.canvasContainer, this.canvas);
	}
	resizeCanvas(canvas) {
		const viewport = measureViewportFromElement(canvas);
		applyViewport(viewport, canvas, this.canvas.bgcanvas, this.canvas);
		useCanvasScheduler().flush();
		this.canvas.draw(true, true);
	}
	updateVueAppNodeDefs(defs) {
		const frontendOnlyDefs = {};
		for (const [name, node] of Object.entries(LiteGraph.registered_node_types)) {
			if (name in defs || name in SYSTEM_NODE_DEFS || node.skip_list) continue;
			frontendOnlyDefs[name] = {
				name,
				display_name: name,
				category: node.category || "__frontend_only__",
				input: {
					required: {},
					optional: {}
				},
				output: [],
				output_name: [],
				output_is_list: [],
				output_node: false,
				python_module: "custom_nodes.frontend_only",
				description: node.description ?? `Frontend only node for ${name}`
			};
		}
		const allNodeDefs = {
			...frontendOnlyDefs,
			...defs,
			...SYSTEM_NODE_DEFS
		};
		const nodeDefStore = useNodeDefStore();
		const nodeDefArray = Object.values(allNodeDefs);
		useExtensionService().invokeExtensions("beforeRegisterVueAppNodeDefs", nodeDefArray);
		nodeDefStore.updateNodeDefs(nodeDefArray);
		for (const [name, nodeType] of Object.entries(LiteGraph.registered_node_types)) if (name in SYSTEM_NODE_DEFS) {
			const nodeDef = nodeDefStore.nodeDefsByName[name];
			nodeType.nodeData ??= nodeDef;
			nodeType.nodeData.isCoreNode ??= nodeDef.isCoreNode;
		}
		useModelToNodeStore().registerDefaults();
	}
	async getNodeDefs() {
		return toNodeDefs(await api.getNodeDefs());
	}
	/** Fetches the node definitions, or the HTTP status when the server refused, instead of reading the refusal as definitions. */
	async fetchNodeDefs() {
		const response = await api.fetchNodeDefs();
		if (!response.ok) return {
			ok: false,
			status: response.status
		};
		return {
			ok: true,
			defs: toNodeDefs(await response.json())
		};
	}
	/**
	* Registers nodes with the graph
	*/
	async registerNodes() {
		const defs = await bootstrapTracer.settle("bootstrap/object-info", () => this.getNodeDefs());
		await bootstrapTracer.settle("bootstrap/extensions", async () => {
			await this.registerNodesFromDefs(defs);
			await useExtensionService().invokeExtensionsAsync("registerCustomNodes");
		});
		if (this.vueAppReady) {
			const phase = bootstrapTracer.startPhase("bootstrap/vue-node-defs");
			try {
				this.updateVueAppNodeDefs(defs);
			} finally {
				phase.stop();
			}
		}
	}
	async registerNodeDef(nodeId, nodeDef) {
		return await useLitegraphService().registerNodeDef(nodeId, nodeDef);
	}
	async registerNodesFromDefs(defs) {
		await useExtensionService().invokeExtensionsAsync("addCustomNodeDefs", defs);
		await Promise.all(Object.keys(defs).map((nodeId) => this.registerNodeDef(nodeId, defs[nodeId])));
	}
	loadTemplateData(templateData) {
		if (!templateData.templates) return;
		for (const template of templateData.templates) {
			if (!template.data) continue;
			const data = parseJsonWithNonFinite(template.data);
			if (!data.reroutes) deserialiseAndCreate(template.data, this.canvas);
			else {
				const parsed = zClipboardItems.safeParse(data);
				if (!parsed.success) {
					reportError(parsed.error, {
						errorType: "failure_parsing_node_template",
						surface: "graph"
					});
					continue;
				}
				insertItems(this.canvas, parsed.data);
			}
			let maxY;
			for (const node of selectedCanvasNodes(this.canvas)) {
				const nodeBottom = node.pos[1] + node.size[1];
				if (maxY === void 0 || nodeBottom > maxY) maxY = nodeBottom;
			}
			if (maxY !== void 0) this.canvas.graph_mouse[1] = maxY + 50;
		}
	}
	showMissingNodesError(missingNodeTypes, options) {
		const activeWorkflow = useWorkspaceStore().workflow.activeWorkflow;
		updatePendingWarnings(activeWorkflow, { missingNodeTypes });
		if (!options?.deferWarnings) useWorkflowService().showPendingWarnings(activeWorkflow);
	}
	async reportGraphLoadFailure(error, options = {}) {
		const { notifyExtensions = true } = options;
		const failure = markGraphLoadFailurePresented(error);
		useDialogService().showErrorDialog(failure, {
			title: t("errorDialog.loadWorkflowTitle"),
			reportType: "loadWorkflowError"
		});
		console.error(failure);
		if (notifyExtensions) await useExtensionService().invokeExtensionsAsync("onGraphLoadError", failure);
		return failure;
	}
	/** Run `operation` after every earlier graph load or root graph switch has settled. */
	enqueueGraphLoad(operation) {
		const result = this.graphLoadQueue.then(operation);
		this.graphLoadQueue = result.then(() => void 0, () => void 0);
		return result;
	}
	async loadGraphData(graphData, clean = true, restore_view = true, workflow = null, options = {}) {
		return useMissingModelStore().whileWorkflowLoads(async () => {
			const { loaded, surfaceWarnings } = await this.enqueueGraphLoad(() => this.loadGraphDataNow(graphData, clean, restore_view, workflow, options));
			if (loaded === false && clean && !(workflow instanceof ComfyWorkflow)) await useWorkflowService().restoreRetainedWorkflow();
			await surfaceWarnings?.();
			if (loaded && typeof loaded !== "boolean") reportUserGraphActivation(loaded, options);
			return loaded;
		});
	}
	async enqueueImport(operation) {
		try {
			return await this.enqueueGraphLoad(operation);
		} catch (error) {
			await useWorkflowService().restoreRetainedWorkflow();
			throw error;
		}
	}
	async loadGraphDataNow(graphData, clean, restore_view, workflow, options) {
		if (options.isCurrent?.() === false || options.isReady?.() === false) return { loaded: false };
		if (!clean && workflow instanceof ComfyWorkflow && !workflow.graph) return { loaded: false };
		const { checkForRerouteMigration = false, openSource, shareId, deferWarnings = false, opening, skipAssetScans = false, silentAssetErrors = false, workflowNavigationId, isCurrent, isReady, resolveGraphData } = options;
		const backgroundRestore = !clean && workflow instanceof ComfyWorkflow && workflow.graph !== this.rootGraph;
		if (!backgroundRestore) await useExtensionService().invokeExtensionsAsync("beforeLoadGraph");
		if (!clean && workflow instanceof ComfyWorkflow && !workflow.graph) {
			await useExtensionService().invokeExtensionsAsync("onGraphLoadError", /* @__PURE__ */ new Error("The workflow graph was released while preparing the load"));
			return { loaded: false };
		}
		const skipUnreadyLoad = async () => {
			await useExtensionService().invokeExtensionsAsync("onGraphLoadError", new DOMException("Workflow load was replaced", "AbortError"));
			useSubgraphNavigationStore().updateHash("workflow-load", workflowNavigationId);
			return { loaded: false };
		};
		if (isReady?.() === false) return skipUnreadyLoad();
		const targetWorkflow = workflow instanceof ComfyWorkflow ? workflow : null;
		const graph = this.rootGraphForLoad(targetWorkflow, clean);
		const configureContext = {
			graph,
			workflow: targetWorkflow
		};
		const contentsBeforeReload = clean && targetWorkflow?.graph === graph ? graph.serialize() : void 0;
		const restoreContentsBeforeReload = () => {
			if (!contentsBeforeReload) return;
			try {
				withGraphIntentSource("load", () => graph.configure(contentsBeforeReload));
			} catch (error) {
				reportError(error, {
					surface: "graph",
					errorType: "failure_restoring_graph_after_reload"
				});
			}
		};
		try {
			beginGraphLoad(graph);
			let reset_invalid_values = false;
			const missingNodeTypes = [];
			try {
				if (resolveGraphData) {
					const resolved = resolveGraphData();
					if (!resolved) {
						endGraphLoad(graph);
						return await skipUnreadyLoad();
					}
					graphData = resolved;
				}
				if (!backgroundRestore) useWorkflowService().beforeLoadNewGraph(clean)();
				if (clean || graph === this.rootGraph) presentRootGraph(this, graph, {
					clean,
					skipAssetScans
				});
				if (clean) withGraphIntentSource("load", () => this.clean());
				if (!graphData || typeof graphData !== "object" || Array.isArray(graphData)) {
					graphData = getDefaultWorkflow();
					reset_invalid_values = true;
				}
				graphData = clone(graphData);
				if (useSettingStore().get("Comfy.Validation.Workflows")) {
					const { graphData: validatedGraphData } = await useWorkflowValidation().validateWorkflow(graphData);
					graphData = validatedGraphData ?? graphData;
				}
				if (checkForRerouteMigration && graphData.version === .4 && findLegacyRerouteNodes(graphData).length && noNativeReroutes(graphData)) {
					const toast = useToast();
					const migrationToastId = toast.warning(t("toastMessages.migrateToLitegraphReroute"), { action: {
						label: t("g.migrate"),
						onClick: async () => {
							await this.loadGraphData(migrateLegacyRerouteNodes(this.rootGraph.serialize()), false, false, useWorkflowStore().activeWorkflow);
							toast.dismiss(migrationToastId);
						}
					} });
				}
				useSubgraphService().loadSubgraphs(graphData, graph);
				await useExtensionService().invokeExtensionsAsync("beforeConfigureGraph", graphData, missingNodeTypes, configureContext);
				const nodeReplacementStore = useNodeReplacementStore();
				await nodeReplacementStore.load();
				const collectMissingNodes = (nodes, pathPrefix = "", displayName = "") => {
					if (!Array.isArray(nodes)) {
						console.warn("Workflow nodes data is missing or invalid, skipping node processing", {
							nodes,
							pathPrefix
						});
						return;
					}
					for (const n of nodes) if (!(n.type in LiteGraph.registered_node_types)) {
						if (!(n.mode === LGraphEventMode.NEVER || n.mode === LGraphEventMode.BYPASS)) {
							const replacement = nodeReplacementStore.getReplacementFor(n.type);
							const cnrId = getCnrIdFromProperties(n.properties);
							const executionId = pathPrefix ? `${pathPrefix}:${n.id}` : String(n.id);
							missingNodeTypes.push({
								type: n.type,
								nodeId: executionId,
								cnrId,
								...displayName && { hint: t("g.inSubgraph", { name: displayName }) },
								isReplaceable: replacement !== null,
								replacement: replacement ?? void 0
							});
						}
						n.type = sanitizeNodeName(n.type);
					}
				};
				collectMissingNodes(graphData.nodes);
				const subgraphDefs = collectSubgraphDefinitions(parseFlattenableSubgraphDefinitions(graphData.definitions?.subgraphs ?? []));
				const subgraphContainerIdMap = buildSubgraphExecutionPaths(graphData.nodes, subgraphDefs);
				for (const subgraph of subgraphDefs) {
					const paths = subgraphContainerIdMap.get(subgraph.id) ?? [];
					for (const pathPrefix of paths) collectMissingNodes(subgraph.nodes, pathPrefix, subgraph.name || subgraph.id);
				}
			} catch (error) {
				restoreContentsBeforeReload();
				try {
					if (clean) graphsAwaitingNodeTypes.add(graph);
					await this.reportGraphLoadFailure(error);
				} finally {
					endGraphLoad(graph);
				}
				useSubgraphNavigationStore().updateHash("workflow-load", workflowNavigationId);
				return { loaded: false };
			}
			const cancelReplacedLoad = () => useExtensionService().invokeExtensionsAsync("onGraphLoadError", new DOMException("Workflow load was replaced", "AbortError"));
			if (isCurrent?.() === false) {
				restoreContentsBeforeReload();
				endGraphLoad(graph);
				await cancelReplacedLoad();
				useSubgraphNavigationStore().updateHash("workflow-load", workflowNavigationId);
				return { loaded: false };
			}
			const workflowCameraState = graphData.extra?.ds;
			const fitView = () => {
				const savedCameraState = normalizeCameraState(workflowCameraState, {
					minScale: this.canvas.ds.min_scale,
					maxScale: this.canvas.ds.max_scale
				});
				if (restore_view && useSettingStore().get("Comfy.EnableWorkflowViewRestore")) {
					if (openSource === "template") useLitegraphService().fitView();
					else if (savedCameraState) {
						this.canvas.ds.offset = savedCameraState.offset;
						this.canvas.ds.scale = savedCameraState.scale;
						this.fitViewUnlessGraphInView(graph);
					} else useLitegraphService().fitView();
				}
			};
			let activatedWorkflow;
			const awaitedNodeTypes = graphsAwaitingNodeTypes.delete(graph);
			let loadSucceeded = false;
			try {
				if (!clean && workflow instanceof ComfyWorkflow && workflow.graph !== graph) {
					await useExtensionService().invokeExtensionsAsync("onGraphLoadError", /* @__PURE__ */ new Error("The workflow graph was released while preparing the load"));
					return { loaded: false };
				}
				try {
					graph.configure(graphData, void 0, { preserveMountedNodeSizes: options.restoreHistory });
					const originalMainGraphRenderer = graph.extra.workflowRendererVersion;
					ensureCorrectLayoutScale(originalMainGraphRenderer, graph);
					for (const subgraph of graph.subgraphs.values()) ensureCorrectLayoutScale(subgraph.extra.workflowRendererVersion || originalMainGraphRenderer, subgraph);
					const preservesPendingCamera = !restore_view && workflow !== null && workflow === this.pendingCameras.get(graph)?.workflow;
					if (!backgroundRestore && !preservesPendingCamera) {
						useCanvasScheduler().cancel("graph-load-camera");
						this.pendingCameras.delete(graph);
						if (restore_view) {
							this.pendingCameras.set(graph, {
								workflow,
								fit: fitView
							});
							this.scheduleCameraRestore(graph);
						}
					}
				} catch (error) {
					restoreContentsBeforeReload();
					if (clean) graphsAwaitingNodeTypes.add(graph);
					await this.reportGraphLoadFailure(error);
					return { loaded: false };
				}
				const snapTo = LiteGraph.alwaysSnapToGrid ? graph.getSnapToGridSize() : 0;
				withGraphIntentSource("load", () => forEachNode(graph, (node) => {
					loadSerialisedNode(graph, { configuredNode: node }, {
						resetInvalidValues: reset_invalid_values,
						snapTo
					});
				}));
				await withGraphIntentSource("load", () => useExtensionService().invokeExtensionsAsync("afterConfigureGraph", missingNodeTypes, configureContext));
				if (isCurrent?.() === false) {
					await cancelReplacedLoad();
					return { loaded: false };
				}
				const configuredGraphData = graph.serialize();
				if (!clean && workflow instanceof ComfyWorkflow && graph !== this.rootGraph) {
					workflow.changeTracker?.reset(configuredGraphData);
					loadSucceeded = true;
					return { loaded: true };
				}
				const effectiveShareId = shareId ?? (workflow instanceof ComfyWorkflow ? workflow.shareId : void 0);
				const telemetryPayload = {
					missing_node_count: missingNodeTypes.length,
					missing_node_types: missingNodeTypes.map((node) => typeof node === "string" ? node : node.type),
					missing_node_packs: groupMissingNodesByPack(missingNodeTypes),
					open_source: openSource ?? "unknown",
					...effectiveShareId ? { share_id: effectiveShareId } : {}
				};
				useTelemetry()?.trackWorkflowOpened(telemetryPayload);
				useTelemetry()?.trackWorkflowImported(telemetryPayload);
				try {
					await useWorkflowService().afterLoadNewGraph(workflow, configuredGraphData, graph, effectiveShareId);
				} catch (error) {
					if (this.rootGraph === graph) throw error;
					await useExtensionService().invokeExtensionsAsync("onGraphLoadError", error);
					return { loaded: void 0 };
				}
				await useExtensionService().invokeExtensionsAsync("afterLoadGraph");
				endGraphLoad(graph);
				activatedWorkflow = useWorkflowStore().activeWorkflow ?? void 0;
				const activeMissingNodeTypes = missingNodeTypes.filter((n) => typeof n === "string" || n.nodeId == null || isAncestorPathActive(graph, String(n.nodeId)));
				const loadedGraphData = graphData;
				const scanAssets = async () => {
					const errorStore = useExecutionErrorStore();
					const resourceScanKey = errorStore.captureRunErrorKey();
					let models;
					let media;
					const reconcile = () => {
						if (!models && !media) return;
						errorStore.retireResolvedMissingResourceErrors({
							models,
							media
						}, resourceScanKey);
					};
					await runMissingModelPipeline({
						graph,
						graphData: loadedGraphData,
						missingModelStore: useMissingModelStore(),
						missingNodeTypes: activeMissingNodeTypes,
						silent: silentAssetErrors,
						onVerified: (candidates) => {
							models = candidates;
							reconcile();
						}
					});
					await runMissingMediaPipeline({
						rootGraph: graph,
						silent: silentAssetErrors,
						onVerified: (candidates) => {
							media = candidates;
							reconcile();
						}
					});
				};
				const surfaceWarnings = async () => {
					if (this.rootGraph !== graph) return;
					if (!skipAssetScans) await scanAssets();
					if (deferWarnings || this.rootGraph !== graph) return;
					useWorkflowService().showPendingWarnings(void 0, {
						silent: silentAssetErrors,
						opening: opening ?? "brought_in"
					});
				};
				requestAnimationFrame(() => {
					this.canvas.setDirty(true, true);
				});
				loadSucceeded = true;
				return {
					loaded: activatedWorkflow ?? true,
					surfaceWarnings
				};
			} catch (error) {
				restoreContentsBeforeReload();
				if (clean) graphsAwaitingNodeTypes.add(graph);
				throw error;
			} finally {
				if (awaitedNodeTypes && !loadSucceeded) graphsAwaitingNodeTypes.add(graph);
				useSubgraphNavigationStore().updateHash("workflow-load", workflowNavigationId);
				endGraphLoad(graph);
				useExecutionErrorStore().retireResolvedMissingNodePromptError();
			}
		} finally {
			if (graph !== this.rootGraph) for (const subgraph of this.rootGraph.subgraphs.values()) useSubgraphService().registerNewSubgraph(subgraph, subgraph.asSerialisable());
		}
	}
	async refreshMissingModels(options = {}) {
		return refreshMissingModelPipeline({
			reloadNodeDefs: options.reloadDefs === false ? void 0 : async () => {
				await this.reloadNodeDefs();
			},
			missingModelStore: useMissingModelStore(),
			silent: options.silent ?? true
		});
	}
	async graphToPrompt(graph = this.rootGraph) {
		return graphToPrompt(graph, { sortNodes: useSettingStore().get("Comfy.Workflow.SortNodeIdOnSave") });
	}
	async queuePrompt(number, batchCount = 1, optionsOrQueueNodeIds = {}) {
		return this.queueSubmission.queuePrompt(number, batchCount, optionsOrQueueNodeIds);
	}
	showErrorOnFileLoad(file) {
		useToast().warning(t("toastMessages.fileLoadError", { fileName: file.name }));
	}
	/**
	* Loads workflow data from the specified file
	* @param {File} file
	*/
	async handleFile(file, openSource, options) {
		const fromGraphLoadHook = isGraphLoadHookOrigin(options);
		const previousDiscovery = this.fileLoadDiscoveryQueue;
		let releaseDiscovery;
		this.fileLoadDiscoveryQueue = new Promise((resolve) => {
			releaseDiscovery = resolve;
		});
		let workflowData;
		try {
			workflowData = await getWorkflowDataFromFile(file);
		} catch (error) {
			await previousDiscovery;
			releaseDiscovery();
			throw error;
		}
		await previousDiscovery;
		try {
			return this.handleParsedFile(file, openSource, options, workflowData, fromGraphLoadHook);
		} finally {
			releaseDiscovery();
		}
	}
	async handleParsedFile(file, openSource, options, workflowData, fromGraphLoadHook) {
		const fileName = file.name.replace(/\.\w+$/, "");
		const { workflow, prompt, parameters, templates } = workflowData ?? {};
		if (fromGraphLoadHook && Boolean(workflow || prompt || parameters)) return false;
		if (!(workflow || prompt || parameters || templates)) {
			const mediaNodeTypes = {
				image: ["LoadImage", pasteImageNode],
				audio: ["LoadAudio", pasteAudioNode],
				video: ["LoadVideo", pasteVideoNode]
			};
			const mediaType = Object.keys(mediaNodeTypes).find((t) => file.type.startsWith(t));
			if (mediaType) {
				const [nodeType, pasteFn] = mediaNodeTypes[mediaType];
				const transfer = new DataTransfer();
				transfer.items.add(file);
				const node = await createNode(this.canvas, nodeType);
				await pasteFn(this.canvas, transfer.items, node);
				if (node) options?.onNodeCreated?.(node);
				return;
			}
			if (isMeshModelFile(file)) {
				const node = await this.handleMeshFile(file);
				if (node) options?.onNodeCreated?.(node);
				return;
			}
			this.showErrorOnFileLoad(file);
			return;
		}
		if (templates && typeof templates === "object" && Array.isArray(templates)) this.loadTemplateData({ templates });
		if (workflow) try {
			const workflowObj = typeof workflow === "string" ? parseJsonWithNonFinite(workflow) : workflow;
			if (workflowObj && typeof workflowObj === "object" && !Array.isArray(workflowObj)) {
				const graphData = workflowObj;
				return await this.loadGraphData(graphData, true, true, fileName, {
					openSource,
					deferWarnings: options?.deferWarnings,
					...forwardActivationOptions(options)
				}) === false ? false : void 0;
			} else console.error("Invalid workflow structure, trying parameters fallback");
		} catch (err) {
			console.error("Failed to parse workflow:", err);
		}
		if (prompt) try {
			const promptObj = typeof prompt === "string" ? parseJsonWithNonFinite(prompt) : prompt;
			if (this.isApiJson(promptObj)) {
				try {
					return await this.loadApiJson(promptObj, fileName, {
						deferWarnings: options?.deferWarnings,
						...forwardActivationOptions(options)
					}) === false ? false : void 0;
				} catch (err) {
					reportError(err, {
						surface: "graph",
						errorType: "api_prompt_load_failure"
					});
					if (!isGraphLoadFailurePresented(err)) this.showErrorOnFileLoad(file);
				}
				return;
			}
		} catch (err) {
			console.error("Failed to parse prompt:", err);
		}
		if (parameters && typeof parameters === "string") return await this.enqueueImport(async () => {
			const lifecycle = { started: false };
			let releaseCaptureSuppression;
			let graph = this.rootGraph;
			try {
				const outcome = await importA1111(graph, parameters, async () => {
					try {
						await useExtensionService().invokeExtensionsAsync("beforeLoadGraph");
						lifecycle.started = true;
						useWorkflowService().beforeLoadNewGraph(false)();
					} finally {
						useMissingNodesErrorStore().setMissingNodeTypes([]);
					}
					releaseCaptureSuppression = beginChangeCaptureSuppression();
					graph = this.rootGraphForLoad(null, true);
					this.activateRootGraph(graph);
					return graph;
				});
				switch (outcome) {
					case "core-nodes-unavailable":
						useToast().warning(t("toastMessages.a1111CoreNodesUnavailable"));
						return;
					case "not-a1111":
						this.showErrorOnFileLoad(file);
						return;
					case "imported-without-embeddings":
						useToast().warning(t("g.warning"), { description: t("toastMessages.a1111EmbeddingsUnavailable") });
						break;
					case "imported": break;
					default: throw new Error(`Unhandled A1111 import outcome: ${outcome}`);
				}
				this.cancelPendingCamera(graph);
				await withGraphIntentSource("load", () => useExtensionService().invokeExtensionsAsync("afterConfigureGraph", [], {
					graph,
					workflow: null
				}));
				await useWorkflowService().afterLoadNewGraph(fileName, graph.serialize(), graph);
				const activatedWorkflow = useWorkflowStore().activeWorkflow;
				this.scheduleImportFit(graph);
				await useExtensionService().invokeExtensionsAsync("afterLoadGraph");
				reportUserGraphActivation(activatedWorkflow, options);
				return;
			} catch (error) {
				if (!lifecycle.started) throw error;
				throw await this.reportGraphLoadFailure(error);
			} finally {
				releaseCaptureSuppression?.();
			}
		});
		this.showErrorOnFileLoad(file);
	}
	/**
	* Uploads a mesh model file and creates a Load3DAdvanced node displaying it
	* @param {File} file
	*/
	async handleMeshFile(file) {
		const uploadedPath = await Load3dUtils.uploadFile(file, "3d");
		if (!uploadedPath) return null;
		const node = await createNode(this.canvas, "Load3DAdvanced");
		if (!node) return null;
		const modelWidget = node.widgets?.find((w) => w.name === "model_file");
		if (!modelWidget) return node;
		const values = modelWidget.options?.values;
		if (values && !values.includes(uploadedPath)) values.push(uploadedPath);
		modelWidget.value = uploadedPath;
		return node;
	}
	/**
	* Loads multiple files, connects to a batch node, and selects them
	* @param {FileList} fileList
	*/
	async handleFileList(fileList) {
		if (fileList.length === 0) return;
		if (!fileList[0].type.startsWith("image")) return;
		const imageNodes = await pasteImageNodes(this.canvas, fileList);
		if (imageNodes.length === 0) return;
		if (imageNodes.length > 1) {
			const batchImagesNode = await createNode(this.canvas, "BatchImagesNode");
			if (!batchImagesNode) return;
			this.positionBatchNodes(imageNodes, batchImagesNode);
			this.canvas.selectItems([...imageNodes, batchImagesNode]);
			imageNodes.forEach((imageNode, index) => {
				imageNode.connect(0, batchImagesNode, index);
			});
		} else this.canvas.selectItems(imageNodes);
	}
	async handleAudioFileList(fileList) {
		const audioNodes = await pasteAudioNodes(this.canvas, fileList);
		if (audioNodes.length === 0) return;
		this.positionNodes(audioNodes);
		this.canvas.selectItems(audioNodes);
	}
	async handleVideoFileList(fileList) {
		const videoNodes = await pasteVideoNodes(this.canvas, fileList);
		if (videoNodes.length === 0) return;
		this.positionNodes(videoNodes);
		this.canvas.selectItems(videoNodes);
	}
	/**
	* Positions batched nodes in drag and drop
	* @param nodes
	* @param batchNode
	*/
	positionNodes(nodes) {
		if (nodes.length <= 1) return;
		const [x, y] = nodes[0].getBounding();
		const nodeHeight = 150;
		nodes.forEach((node, index) => {
			if (index > 0) node.pos = [x, y + nodeHeight * index + 25 * (index + 1)];
		});
		this.canvas.graph?.change();
	}
	positionBatchNodes(nodes, batchNode) {
		const [x, y, width] = nodes[0].getBounding();
		batchNode.pos = [x + width + 100, y + 30];
		let height = 0;
		if (nodes[0].type === "LoadImage") height = 344;
		nodes.forEach((node, index) => {
			if (index > 0) node.pos = [x, y + height * index + 25 * (index + 1)];
		});
		this.canvas.graph?.change();
	}
	isApiJson(data) {
		if (!toolkit.isObject(data) || Array.isArray(data)) return false;
		if (Object.keys(data).length === 0) return false;
		return Object.values(data).every((node) => {
			if (!node || typeof node !== "object" || Array.isArray(node)) return false;
			const { class_type: classType, inputs } = node;
			const inputsIsRecord = toolkit.isObject(inputs) && !Array.isArray(inputs);
			return typeof classType === "string" && inputsIsRecord;
		});
	}
	async loadApiJson(apiData, fileName, options = {}) {
		return this.enqueueImport(() => this.loadApiJsonNow(apiData, fileName, options));
	}
	async loadApiJsonNow(apiData, fileName, options) {
		let lifecycleStarted = false;
		let lifecycleCompleted = false;
		let releaseCaptureSuppression;
		try {
			await useExtensionService().invokeExtensionsAsync("beforeLoadGraph");
			lifecycleStarted = true;
			useWorkflowService().beforeLoadNewGraph(false)();
			releaseCaptureSuppression = beginChangeCaptureSuppression();
			const graph = this.rootGraphForLoad(null, true);
			this.activateRootGraph(graph);
			withGraphIntentSource("load", () => this.clean());
			const ids = Object.keys(apiData);
			const localNodeIdsByApiId = /* @__PURE__ */ new Map();
			{
				const taken = new Set(ids.filter((id) => !id.includes(":")));
				for (const id of ids) {
					if (!id.includes(":")) {
						localNodeIdsByApiId.set(id, toNodeId(isNaN(+id) ? id : +id));
						continue;
					}
					let candidate = id.replaceAll(":", "_");
					while (taken.has(candidate)) candidate = `${candidate}_`;
					taken.add(candidate);
					localNodeIdsByApiId.set(id, toNodeId(candidate));
				}
			}
			const missingNodeTypes = [];
			const nodeReplacementStore = useNodeReplacementStore();
			await nodeReplacementStore.load();
			withGraphIntentSource("load", () => {
				for (const id of ids) {
					const data = apiData[id];
					const nodeId = localNodeIdsByApiId.get(id) ?? toNodeId(id);
					let node = LiteGraph.createNode(data.class_type);
					let placeholderEntry;
					if (!node) {
						const cnrId = zNodePackMetadata.shape.cnr_id.safeParse(data._meta?.cnr_id).data;
						const auxId = zNodePackMetadata.shape.aux_id.safeParse(data._meta?.aux_id).data;
						const packVersion = zNodePackMetadata.shape.ver.safeParse(data._meta?.ver).data;
						const missingNode = createMissingNode(sanitizeNodeName(data.class_type), data._meta?.title ?? data.class_type);
						node = missingNode;
						const widgetValues = [];
						const widgetValuesNamed = Object.create(null);
						for (const [input, value] of Object.entries(data.inputs)) if (value instanceof Array) node.addInput(input, "*");
						else {
							const widgetValue = unwrapExportedWidgetValue(value);
							widgetValues.push(widgetValue);
							widgetValuesNamed[input] = widgetValue;
						}
						if (cnrId) node.properties.cnr_id = cnrId;
						if (auxId) node.properties.aux_id = auxId;
						if (packVersion) node.properties.ver = packVersion;
						node.last_serialization = {
							id: nodeId,
							type: data.class_type,
							pos: [node.pos[0], node.pos[1]],
							size: [node.size[0], node.size[1]],
							flags: {},
							order: 0,
							mode: node.mode,
							title: data._meta?.title ?? data.class_type,
							inputs: node.inputs.map((input, i) => inputAsSerialisable(input, missingNode, i)),
							properties: { ...node.properties },
							widgets_values: widgetValues,
							widgets_values_named: widgetValuesNamed
						};
						const replacement = nodeReplacementStore.getReplacementFor(data.class_type);
						placeholderEntry = {
							type: data.class_type,
							cnrId: getCnrIdFromProperties(node.properties),
							isReplaceable: replacement !== null,
							replacement: replacement ?? void 0
						};
						missingNodeTypes.push(placeholderEntry);
					}
					node.id = nodeId;
					node.title = data._meta?.title ?? node.title;
					graph.add(node);
					if (placeholderEntry && node.last_serialization) {
						node.last_serialization.id = node.id;
						placeholderEntry.nodeId = String(node.id);
					}
				}
				const unresolvedInputs = [];
				const processNodeInputs = (id) => {
					const data = apiData[id];
					const currentNodeId = localNodeIdsByApiId.get(id) ?? toNodeId(id);
					const node = graph.getNodeById(currentNodeId);
					if (!node) return;
					const targetNode = node;
					const inputs = restoreDynamicGroupInputs(node, data.inputs);
					for (const input in inputs) {
						const value = inputs[input];
						if (value instanceof Array) {
							const connectInput = () => {
								const [fromId, fromSlot] = value;
								const fromNode = graph.getNodeById(localNodeIdsByApiId.get(String(fromId)) ?? toNodeId(fromId));
								if (!fromNode?.outputs[fromSlot]) return false;
								let toSlot = targetNode.inputs.findIndex((inp) => inp.name === input);
								if (toSlot === -1) try {
									const widget = targetNode.widgets?.find((w) => w.name === input);
									const convertFn = targetNode.convertWidgetToInput;
									if (widget && convertFn?.(widget)) toSlot = targetNode.inputs.findIndex((inp) => inp.name === input);
								} catch {
									return false;
								}
								if (toSlot === -1) return false;
								fromNode.connect(fromSlot, targetNode, toSlot);
								return true;
							};
							if (!connectInput()) unresolvedInputs.push(connectInput);
						} else {
							function applyWidgetValue() {
								const widget = targetNode.widgets?.find((w) => w.name === input);
								if (!widget) return false;
								const widgetValue = unwrapExportedWidgetValue(value);
								widget.value = widgetValue;
								try {
									widget.callback?.(widgetValue);
								} catch (error) {
									reportError(error, {
										surface: "graph",
										errorType: "failure_invoking_api_workflow_widget_callback",
										tags: {
											node_type: targetNode.type,
											widget_name: input
										},
										context: { fileName }
									});
								}
								return true;
							}
							if (!applyWidgetValue()) unresolvedInputs.push(applyWidgetValue);
						}
					}
				};
				for (const id of ids) processNodeInputs(id);
				let pendingInputs = unresolvedInputs;
				while (pendingInputs.length > 0) {
					const remainingInputs = pendingInputs.filter((applyInput) => !applyInput());
					if (remainingInputs.length === pendingInputs.length) break;
					pendingInputs = remainingInputs;
				}
				for (const node of graph.nodes) {
					if (!node.last_serialization) continue;
					node.last_serialization.inputs = node.inputs.map((input, i) => inputAsSerialisable(input, node, i));
				}
				graph.arrange();
			});
			this.cancelPendingCamera(graph);
			await withGraphIntentSource("load", () => useExtensionService().invokeExtensionsAsync("afterConfigureGraph", missingNodeTypes, {
				graph,
				workflow: null
			}));
			await useWorkflowService().afterLoadNewGraph(fileName ?? null, graph.serialize(), graph);
			const activatedWorkflow = useWorkflowStore().activeWorkflow;
			this.scheduleImportFit(graph);
			await useExtensionService().invokeExtensionsAsync("afterLoadGraph");
			reportUserGraphActivation(activatedWorkflow, options);
			lifecycleCompleted = true;
			if (missingNodeTypes.length) this.showMissingNodesError(missingNodeTypes, options);
		} catch (error) {
			if (!lifecycleCompleted) throw await this.reportGraphLoadFailure(error, { notifyExtensions: lifecycleStarted });
			throw error;
		} finally {
			releaseCaptureSuppression?.();
		}
	}
	/**
	* Registers a Comfy web extension with the app
	* @param {ComfyExtension} extension
	*/
	registerExtension(extension) {
		useExtensionService().registerExtension(extension);
	}
	/**
	* Collects context menu items from all extensions for canvas menus
	* @param canvas The canvas instance
	* @returns Array of context menu items from all extensions
	*/
	collectCanvasMenuItems(canvas) {
		return useExtensionService().invokeExtensions("getCanvasMenuItems", canvas).flat();
	}
	/**
	* Collects context menu items from all extensions for node menus
	* @param node The node being right-clicked
	* @returns Array of context menu items from all extensions
	*/
	collectNodeMenuItems(node) {
		return useExtensionService().invokeExtensions("getNodeMenuItems", node).flat();
	}
	/**
	* Reload node definitions, or register `given` ones, and refresh combo lists on all nodes; definitions owed to `addCustomNodeDefs` go through it first.
	* Resolves false, changing nothing, when the server refuses the definitions while they are owed.
	*/
	async reloadNodeDefs(given) {
		const defs = given ?? await this.fetchReloadedNodeDefs();
		if (!defs) return false;
		if (useExtensionStore().takeOwedNodeDefHooks()) await useExtensionService().invokeExtensionsAsync("addCustomNodeDefs", defs);
		for (const nodeId in defs) await this.registerNodeDef(nodeId, defs[nodeId]);
		markOpenGraphsAwaitingNodeTypes({ except: this.rootGraphOrUndefined });
		const nodeOutputStore = useNodeOutputStore();
		forEachNode(this.rootGraph, (node) => {
			const def = defs[node.type];
			node.refreshComboInNode?.(defs);
			if (!def?.input) return;
			if (node.widgets) {
				const nodeInputs = def.input;
				for (const widget of node.widgets) if (widget.type === "combo") {
					const inputSpec = resolveDynamicInputSpec(nodeInputs, widget.name, (name) => node.widgets?.find((item) => item.name === name)?.value)?.spec;
					if (inputSpec && isComboInputSpecV2(inputSpec)) widget.options.values = inputSpec[1]?.options;
					else if (inputSpec && isComboInputSpecV1(inputSpec)) widget.options.values = inputSpec[0];
				}
			}
			if (isImageNode(node) || isVideoNode(node)) nodeOutputStore.refreshNodeOutputs(node);
		});
		await useExtensionService().invokeExtensionsAsync("refreshComboInNodes", defs);
		syncPromotedComboHostOptions(this.rootGraph);
		if (this.vueAppReady) this.updateVueAppNodeDefs(defs);
		return true;
	}
	async fetchReloadedNodeDefs() {
		const fetched = await this.fetchNodeDefs();
		if (fetched.ok) return fetched.defs;
		reportError(/* @__PURE__ */ new Error(`GET /object_info answered ${fetched.status}`), {
			errorType: "late_extension_failed",
			surface: "platform",
			level: "warning",
			tags: { step: "reloadNodeDefs" }
		});
	}
	/**
	* Refresh combo list on whole nodes. False when the server refused to answer
	* with node definitions, so nothing was reloaded.
	*/
	async refreshComboInNodes() {
		const requestToastId = this.vueAppReady ? useToast().info(t("g.update"), { description: t("toastMessages.updateRequested") }) : void 0;
		try {
			const reloaded = await this.reloadNodeDefs();
			if (this.vueAppReady && reloaded) useToast().success(t("g.updated"), {
				description: t("toastMessages.nodeDefinitionsUpdated"),
				duration: 1e3
			});
			else if (this.vueAppReady) useToast().error(t("g.error"), { description: t("toastMessages.nodeDefinitionsUpdateFailed") });
			return reloaded;
		} catch (error) {
			if (this.vueAppReady) useToast().error(t("g.error"), { description: t("toastMessages.nodeDefinitionsUpdateFailed") });
			throw error;
		} finally {
			if (requestToastId !== void 0) useToast().dismiss(requestToastId);
		}
	}
	/**
	* Clean current state
	*/
	clean() {
		useNodeOutputStore().resetAllOutputsAndPreviews();
		const executionErrorStore = useExecutionErrorStore();
		executionErrorStore.setActiveGraph(null);
		useMissingNodesErrorStore().setMissingNodeTypes([]);
		if (!this.canvas.subgraph) {
			this.rootGraph.clear();
			ensureNonZeroUuid(this.rootGraph);
		}
		executionErrorStore.setActiveGraph(this.rootGraph.id);
	}
	clientPosToCanvasPos(pos) {
		if (!this.positionConversion) throw new Error("clientPosToCanvasPos called before setup");
		return this.positionConversion.clientPosToCanvasPos(pos);
	}
	canvasPosToClientPos(pos) {
		if (!this.positionConversion) throw new Error("canvasPosToClientPos called before setup");
		return this.positionConversion.canvasPosToClientPos(pos);
	}
};
var app = new ComfyApp();
registerApp(app);
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.app = window.comfyAPI.app || {};
window.comfyAPI.app.sanitizeNodeName = sanitizeNodeName;
window.comfyAPI.app.ComfyApp = ComfyApp;
window.comfyAPI.app.app = app;
export { couldBootOnDeployment as a, bootstrapTracer as c, takeReleaseKeptForReload as d, cloudReleaseModelOptions as i, useCanvasPositionConversion as l, sanitizeNodeName as n, waitForDeploymentListing as o, runMissingMediaPipeline as r, waitForDeploymentPick as s, ComfyApp as t, useSharedCanvasPositionConversion as u };
