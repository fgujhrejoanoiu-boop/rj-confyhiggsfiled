const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./AgentConsentCard-D8ON098K.js","./rolldown-runtime-BRpiWFbD.js","./vendor-vue-core-xxWoVcO6.js","./vendor-reka-ui-CdjMsLQH.js","./src-BVoFnOlM.js","./Video-B_Cs4ozq.js","./Button-CoT2AfEN.js","./useAttrsClass-CU6kGRkH.js","./DialogTitle-B0XWzFI2.js","./Message-DabkmWOI.js","./litegraph-CwPlehmj.js","./vendor-markdown-Dlj6kCMz.js","./graphTraversalUtil-DQ0GPUCP.js","./vendor-yjs-Bh2hYDwU.js","./reportError-CUQVjaiG.js","./errorUtil-BGbSgWl-.js","./workflowSchema-B6huQDkk.js","./vendor-zod-D92eNrQO.js","./toString-C_t_qRR4.js","./assert-DvgcKY-c.js","./omit-LTwel6GD.js","./colorUtil-D-D-whVk.js","./isEqual-7EiYd8jm.js","./noop-CWUDMooX.js","./cloneDeep-CMKFoWak.js","./globalThis-DFbHzJPE.js","./isPlainObject-CdSPyrbw.js","./isEqualsSameValueZero-DLLDQsYR.js","./isObject-D5BYTiTQ.js","./src-lQcnQeYD.js","./i18n-OvyeX6hR.js","./vendor-i18n-n2l7ieho.js","./preload-helper-DoZtAiAe.js","./formatUtil-CVVfOH6u.js","./commands-BXYA0RaQ.js","./main-CA5XIWnE.js","./nodeDefs-CYW1KujQ.js","./settings-C2cS1pKl.js","./safeStorage-BBAnGJwN.js","./applyTheme-Cg-2ymig.js","./feedback-CocInXPr.js","./useCurrentUser-DZl2tIO8.js","./currentUserAccess-C16fB32U.js","./desktopHostSession-CnllDGOS.js","./authStore-DmAXxuET.js","./vendor-firebase-fr9S0oI4.js","./api-DTnuz4nY.js","./requestTimeout-GIQqyddr.js","./vendor-axios-P5YX29hy.js","./get-BuKyhOX3.js","./vendor-sentry-CWdnZE7U.js","./toastStore-CzWiSO09.js","./devFeatureFlagOverride-BdUcDOk3.js","./firebase-CFq09Dz3.js","./remoteConfigStore-ClYoBq9k.js","./useSafeStorage-CuwDwrON.js","./useFeatureFlags-C-Rah0yy.js","./delay-B4tJnmgk.js","./teamWorkspaceStore-CSah9ulw.js","./authStoreAccess-rKrdW6_E.js","./telemetry-9npY_Iva.js","./storageIO-BoX-YI3j.js","./errors-DUzXSAQw.js","./ssoRequiredDialogKey-DdXjbZmC.js","./dialogStore-Ddforclw.js","./cloudWebSessionStore-CEd_r6v0.js","./types-qcWAupLx.js","./refreshRemoteConfig-vMnksu9g.js","./dialogService-BYfPDCyq.js","./isArguments-C5y-5OMs.js","./isArrayLike-CYjZQ44x.js","./settingStore-BaLbTeox.js","./useCopyToClipboard-ti-NZhzH.js","./appInstance-r1LPhlrK.js","./systemStatsStore-BNWzVqbh.js","./Input-D7kAYU0d.js","./useErrorHandling-ZZUipK13.js","./commandStore-BYM_Opso.js","./groupBy-BROZt9Mq.js","./iteratee-mbu4VF3U.js","./feedbackDialog-aaK30Jwq.js","./TypeformEmbed-JlcUi10j.js","./useTypeformEmbed-qoHbQRaD.js","./agentConsentStore-WcGfQD1r.js","./v4-CwhPP3vG.js","./agentConversationStore-CNp_0wU4.js","./workflowStore-m2IvrHtU.js","./treeUtil-CvZUKZzY.js","./agentApiSchema-D4Sl1d4K.js","./creditsUtil-j6J0cDdw.js","./agentPanelStore-DCJBY1jI.js","./clamp-D6K3QEp8.js","./useAuthDialogs-CyehrMv1.js"])))=>i.map(i=>d[i]);
import "./rolldown-runtime-BRpiWFbD.js";
import { Xr as until } from "./vendor-reka-ui-CdjMsLQH.js";
import { Lt as ref, P as computed, St as watch, W as defineAsyncComponent, d as defineStore, m as storeToRefs } from "./vendor-vue-core-xxWoVcO6.js";
import { t as useCurrentUser } from "./useCurrentUser-DZl2tIO8.js";
import { n as i18n } from "./i18n-OvyeX6hR.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { f as SessionRevokedError, t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { t as useAuthDialogs } from "./useAuthDialogs-CyehrMv1.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
import { t as productLink } from "./productLink-CktLr1mG.js";
import { n as safeSessionStorage, t as safeLocalStorage } from "./safeStorage-BBAnGJwN.js";
import { i as useAgentComposerStore, n as useAgentConsentStore, t as agentConsentErrorTags } from "./agentConsentStore-WcGfQD1r.js";
import { t as useAgentConversationStore } from "./agentConversationStore-CNp_0wU4.js";
import { t as useAgentPanelStore } from "./agentPanelStore-DCJBY1jI.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { t as __vitePreload } from "./preload-helper-DoZtAiAe.js";
// src/workbench/extensions/agent/utils/agentEntryPoints.ts
var ENTRY_POINTS$1 = {
	job_failure: {
		icon: "icon-[lucide--history]",
		askKey: "agent.entryPoints.job_failure.ask",
		intro: "A job in my queue failed. Help me understand why and fix it."
	},
	node_search: {
		icon: "icon-[lucide--search]",
		askKey: "agent.entryPoints.node_search.ask",
		cloudAskKey: "agent.entryPoints.node_search.askCloud",
		row: {
			label: "nodeSearch.askAgent.findAndInstall",
			description: "nodeSearch.askAgent.findAndInstallDescription"
		},
		cloudRow: {
			label: "nodeSearch.askAgent.findAlternative",
			description: "nodeSearch.askAgent.findAlternativeDescription"
		},
		intro: "I searched the node library and found no node for this."
	},
	template_search: {
		icon: "icon-[lucide--search]",
		askKey: "agent.entryPoints.template_search.ask",
		intro: "I searched the templates and found nothing for this."
	},
	model_search: {
		icon: "icon-[lucide--search]",
		askKey: "agent.entryPoints.model_search.ask",
		cloudAskKey: "agent.entryPoints.model_search.askCloud",
		row: {
			label: "modelSearch.askAgent.findAndDownload",
			link: "assetBrowser.askAgent.findAndDownload"
		},
		cloudRow: {
			label: "modelSearch.askAgent.findSimilar",
			link: "assetBrowser.askAgent.findSimilar"
		},
		intro: "I searched my models and found no model for this."
	},
	download_failure: {
		icon: "icon-[lucide--download]",
		askKey: "agent.entryPoints.download_failure.ask",
		intro: "A model download for a template failed."
	},
	workflow_issues: { askKey: "agent.entryPoints.workflow_issues.ask" }
};
function entryPointPanelSource(entryPoint) {
	return entryPoint === void 0 || entryPoint === "workflow_issues" ? "error_context" : entryPoint;
}
function entryPointAskKey(entryPoint, distribution) {
	const presentation = ENTRY_POINTS$1[entryPoint];
	return distribution === "cloud" ? presentation.cloudAskKey ?? presentation.askKey : presentation.askKey;
}
/** The copy for an entry point's Ask agent row, worded for where it runs. */
function entryPointRowKeys(entryPoint, distribution) {
	const { row, cloudRow } = ENTRY_POINTS$1[entryPoint];
	return distribution === "cloud" ? cloudRow ?? row : row;
}
function entryPointAskDistribution(context, { isCloud }) {
	return isCloud || context.prefersAlternative ? "cloud" : "local";
}
// src/workbench/extensions/agent/agentDocs.ts
var AGENT_DOCS_URL = productLink("https://docs.comfy.org/agent-tools/in-app-agent", "agent_panel");
var AGENT_COST_DOCS_URL = `${AGENT_DOCS_URL}#what-it-costs`;
// src/platform/workflowErrors/agentEntryPoint.ts
var AGENT_ENTRY_POINTS = [
	"job_failure",
	"node_search",
	"template_search",
	"model_search",
	"download_failure",
	"workflow_issues"
];
var ENTRY_POINT_CATEGORIES = {
	job_failure: "execution_failure",
	node_search: "search_no_results",
	template_search: "search_no_results",
	model_search: "search_no_results",
	download_failure: "download_failure",
	workflow_issues: "validation"
};
function buildEntryPointContext(entryPoint, { label, problems }) {
	const category = ENTRY_POINT_CATEGORIES[entryPoint];
	return {
		entryPoint,
		label,
		count: problems.length,
		problems: problems.map((problem) => ({
			category,
			...problem
		}))
	};
}
// src/workbench/extensions/agent/services/agent/pendingSignInAccept.ts
var STORAGE_KEY = "Comfy.AgentPanel.PendingSignInAccept";
var PENDING_SIGN_IN_ACCEPT_TTL_MS = 6e5;
function writePendingSignInAccept({ draft, errorContext }) {
	const savedAt = Date.now();
	if (errorContext && tryWrite({
		draft,
		errorContext,
		savedAt
	})) return;
	tryWrite({
		draft,
		savedAt
	});
}
function tryWrite(record) {
	try {
		return safeSessionStorage.setItem(STORAGE_KEY, JSON.stringify(record)) === "ok";
	} catch {
		return false;
	}
}
function clearPendingSignInAccept() {
	safeSessionStorage.removeItem(STORAGE_KEY);
}
var ERROR_SCOPES = [
	"single",
	"card",
	"all"
];
var ERROR_CATEGORIES = [
	"missing_model",
	"missing_media",
	"missing_node",
	"validation",
	"execution_failure",
	"search_no_results",
	"download_failure"
];
var ENTRY_POINTS = AGENT_ENTRY_POINTS;
var MISSING_PACK_REASONS = ["manager_unavailable", "not_in_registry"];
var isString = (value) => typeof value === "string";
var isOptionalString = (value) => value === void 0 || isString(value);
function hasFields(value, checks) {
	if (typeof value !== "object" || value === null) return false;
	const record = value;
	return Object.entries(checks).every(([key, check]) => check(record[key]));
}
var PROBLEM_FIELDS = {
	category: (value) => ERROR_CATEGORIES.includes(value),
	catalogId: isOptionalString,
	jobId: isOptionalString,
	message: isString,
	details: isOptionalString,
	nodeId: isOptionalString,
	nodeType: isOptionalString,
	nodeTitle: isOptionalString
};
var CONTEXT_FIELDS = {
	scope: (value) => value === void 0 || ERROR_SCOPES.includes(value),
	count: (value) => typeof value === "number" && Number.isFinite(value),
	problems: (value) => Array.isArray(value) && value.every((problem) => hasFields(problem, PROBLEM_FIELDS)),
	label: isString,
	severity: (value) => value === void 0 || value === "error" || value === "warning",
	workflowName: isOptionalString,
	workflowPath: isOptionalString,
	packId: (value) => value === null || isOptionalString(value),
	reason: (value) => value === void 0 || MISSING_PACK_REASONS.includes(value),
	entryPoint: (value) => value === void 0 || ENTRY_POINTS.includes(value),
	prefersAlternative: (value) => value === void 0 || typeof value === "boolean"
};
function isErrorContext(value) {
	return hasFields(value, CONTEXT_FIELDS);
}
function readPendingSignInAccept() {
	try {
		const { draft, savedAt, errorContext } = JSON.parse(safeSessionStorage.getItem(STORAGE_KEY) ?? "null") ?? {};
		if (typeof draft !== "string" || typeof savedAt !== "number") return null;
		const age = Date.now() - savedAt;
		if (age < 0 || age > PENDING_SIGN_IN_ACCEPT_TTL_MS) return null;
		return isErrorContext(errorContext) ? {
			draft,
			errorContext
		} : { draft };
	} catch {
		return null;
	}
}
function hasPendingSignInAccept() {
	return readPendingSignInAccept() !== null;
}
function takePendingSignInAccept() {
	const pending = readPendingSignInAccept();
	clearPendingSignInAccept();
	return pending;
}
// src/workbench/extensions/agent/stores/agent/agentConsentIntroductionStore.ts
var RESPONDED_PREFIX = "Comfy.AgentConsent.IntroductionResponded";
var useAgentConsentIntroductionStore = defineStore("agentConsentIntroduction", () => {
	const { isLoggedIn, resolvedUserInfo } = useCurrentUser();
	const workspaceStore = useTeamWorkspaceStore();
	const isContinuingSignIn = ref(false);
	const scope = computed(() => {
		if (!isLoggedIn.value) return "signed-out";
		const userId = resolvedUserInfo.value?.id;
		const workspaceId = workspaceStore.activeWorkspaceId;
		return userId && workspaceId ? `${userId}.${workspaceId}` : null;
	});
	function hasResponded(responseScope) {
		return safeLocalStorage.getItem(`${RESPONDED_PREFIX}.${responseScope}`) === "true";
	}
	function markResponded() {
		if (!scope.value) return false;
		return safeLocalStorage.setItem(`${RESPONDED_PREFIX}.${scope.value}`, "true") === "ok";
	}
	function canRecordResponse() {
		if (!scope.value) return false;
		const probeKey = `${RESPONDED_PREFIX}.${scope.value}.probe`;
		if (safeLocalStorage.setItem(probeKey, "true") !== "ok") return false;
		safeLocalStorage.removeItem(probeKey);
		return true;
	}
	return {
		scope,
		hasResponded,
		markResponded,
		canRecordResponse,
		isContinuingSignIn
	};
});
// src/workbench/extensions/agent/composables/agent/useAgentConsent.ts
var CONSENT_DIALOG_KEY = "agent-consent";
var ERROR_WORKFLOW_RESTORE_TIMEOUT_MS = 1e4;
var SIGNED_IN_USER_TIMEOUT_MS = 1e4;
var CONSENT_MEDIA_BASE = "https://media.comfy.org/website/comfy-agent";
var CONSENT_VIDEO_SOURCES = [{
	src: `${CONSENT_MEDIA_BASE}/agent-consent-v2-1280.webm`,
	type: "video/webm"
}, {
	src: `${CONSENT_MEDIA_BASE}/agent-consent-v2-1280.mp4`,
	type: "video/mp4"
}];
var CONSENT_POSTER_SRC = `${CONSENT_MEDIA_BASE}/agent-consent-v2-poster.jpg`;
var AgentConsentCard = defineAsyncComponent(() => __vitePreload(() => import("./AgentConsentCard-D8ON098K.js"), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92]), import.meta.url));
var CARD_ERROR_TYPE = {
	save: "agent_consent_setting_write_failure",
	load: "agent_consent_setting_load_failure",
	signIn: "agent_consent_sign_in_failure"
};
function consentFailureReport(error) {
	const tags = agentConsentErrorTags(error);
	return error instanceof SessionRevokedError ? {
		level: "warning",
		tags: {
			...tags,
			failure_code: error.code
		}
	} : { tags };
}
function useAgentConsent() {
	const dialogStore = useDialogStore();
	const { showSignInDialog } = useAuthDialogs();
	const consentStore = useAgentConsentStore();
	const introductionStore = useAgentConsentIntroductionStore();
	const composerStore = useAgentComposerStore();
	const conversationStore = useAgentConversationStore();
	const toast = useToast();
	const { isLoggedIn, resolvedUserInfo } = useCurrentUser();
	const { accepted, identity, isChecking } = storeToRefs(consentStore);
	const { t } = i18n.global;
	function reportRequestExit(exit, trigger) {
		useTelemetry()?.trackAgentConsentOfferExited({
			exit,
			stage: "request",
			retry_armed: false,
			trigger
		});
	}
	function showConsentDialog(trigger, persistOnAccept = true, expectedIdentity, { canShow, onExit } = {}, initialError = "") {
		if (canShow && !canShow() || dialogStore.isDialogOpen("agent-consent")) return Promise.resolve(false);
		return new Promise((resolve) => {
			let settled = false;
			let saving = false;
			let shown = false;
			let saveErrorShown = false;
			let cardError = initialError;
			const reportOutcome = (decision) => {
				useTelemetry()?.trackAgentConsentResolved({
					decision,
					save_error_shown: saveErrorShown
				});
			};
			let scopeChanged = false;
			const stopScopeWatch = watch([identity, isLoggedIn], () => {
				scopeChanged = true;
				dialogStore.closeDialog({ key: CONSENT_DIALOG_KEY });
			}, { flush: "sync" });
			const closeWith = (result) => {
				if (settled) return;
				settled = true;
				clearPendingSignInAccept();
				stopScopeWatch();
				dialogStore.closeDialog({ key: CONSENT_DIALOG_KEY });
				resolve(result);
			};
			function markIntroductionResponded() {
				if (shown) introductionStore.markResponded();
			}
			function showCardError(kind, error) {
				if (settled) return;
				saving = false;
				cardError = kind;
				if (kind === "save") saveErrorShown = true;
				reportError(error, {
					surface: "agent",
					errorType: CARD_ERROR_TYPE[kind],
					...consentFailureReport(error)
				});
				dialogStore.updateDialog({
					key: CONSENT_DIALOG_KEY,
					contentProps: {
						accepting: false,
						error: kind
					},
					dialogComponentProps: {
						closable: true,
						dismissOnPointerDownOutside: true
					}
				});
			}
			function finishAcceptance(saved) {
				if (settled) return;
				if (!persistOnAccept) reportOutcome("accepted_pending_sign_in");
				else reportOutcome(saved ? "accepted" : "accept_not_persisted");
				closeWith(saved);
			}
			function unlockCard() {
				if (settled) return;
				saving = false;
				dialogStore.updateDialog({
					key: CONSENT_DIALOG_KEY,
					contentProps: {
						accepting: false,
						error: ""
					},
					dialogComponentProps: {
						closable: true,
						dismissOnPointerDownOutside: true
					}
				});
			}
			async function retryFailedLoad() {
				await consentStore.load();
				if (expectedIdentity && identity.value !== expectedIdentity) {
					closeWith(false);
					return;
				}
				if (accepted.value) {
					closeWith(true);
					return;
				}
				unlockCard();
			}
			const accept = async () => {
				if (saving || settled) return;
				const retrying = cardError;
				if (retrying !== "load") markIntroductionResponded();
				saving = true;
				cardError = "";
				dialogStore.updateDialog({
					key: CONSENT_DIALOG_KEY,
					contentProps: {
						accepting: true,
						error: ""
					},
					dialogComponentProps: {
						closable: false,
						dismissOnPointerDownOutside: false
					}
				});
				try {
					if (retrying === "load") {
						await retryFailedLoad();
						return;
					}
					finishAcceptance(persistOnAccept ? await consentStore.accept(expectedIdentity) : true);
				} catch (error) {
					showCardError(retrying === "load" ? "load" : "save", error);
				}
			};
			dialogStore.showDialog({
				key: CONSENT_DIALOG_KEY,
				component: AgentConsentCard,
				props: {
					title: t("agent.consent.title"),
					paragraphs: [t("agent.consent.body1"), t(persistOnAccept ? "agent.consent.body2" : "agent.consent.body2BeforeSignIn")],
					videoSources: CONSENT_VIDEO_SOURCES,
					posterSrc: CONSENT_POSTER_SRC,
					docsUrl: AGENT_DOCS_URL,
					requiresSignIn: !persistOnAccept,
					accepting: false,
					error: initialError,
					onVnodeMounted: () => {
						shown = true;
						useTelemetry()?.trackAgentConsentShown({ trigger });
					},
					onAccept: () => void accept(),
					onReject: () => {
						if (settled) return;
						markIntroductionResponded();
						reportOutcome("rejected");
						onExit?.("declined");
						closeWith(false);
					}
				},
				dialogComponentProps: {
					dismissOnPointerDownOutside: true,
					headless: true,
					onClose: () => {
						if (settled) return;
						settled = true;
						stopScopeWatch();
						if (shown) {
							clearPendingSignInAccept();
							reportOutcome("dismissed");
							if (!scopeChanged) onExit?.("dismissed");
						} else reportRequestExit("card_closed_before_mount", trigger);
						resolve(false);
					}
				}
			});
		});
	}
	async function saveAcceptanceAfterSignIn() {
		try {
			if (!resolvedUserInfo.value) await until(resolvedUserInfo).toBeTruthy({ timeout: SIGNED_IN_USER_TIMEOUT_MS });
			const decisionIdentity = await consentStore.ensureScope();
			if (!decisionIdentity || !await consentStore.accept(decisionIdentity)) {
				useTelemetry()?.trackAgentConsentResolved({
					decision: "accept_not_persisted",
					save_error_shown: false
				});
				return null;
			}
			useTelemetry()?.trackAgentConsentResolved({
				decision: "accepted",
				save_error_shown: false
			});
			return decisionIdentity;
		} catch (error) {
			reportError(error, {
				surface: "agent",
				errorType: "agent_consent_setting_write_failure",
				...consentFailureReport(error)
			});
			toast.error(t("g.error"), { description: t("agent.consent.saveError") });
			return null;
		}
	}
	function heldDraftText() {
		const heldId = composerStore.gateHold?.clientMessageId;
		if (heldId === void 0) return "";
		return conversationStore.getPendingSend(heldId)?.text.trim() ?? "";
	}
	async function acceptAfterSignIn(trigger, hooks) {
		let cardError = "";
		for (;;) {
			if (!await showConsentDialog(trigger, false, void 0, hooks, cardError)) return null;
			introductionStore.isContinuingSignIn = true;
			try {
				writePendingSignInAccept({
					draft: heldDraftText(),
					errorContext: hooks.errorContext
				});
				let signedIn;
				try {
					signedIn = await showSignInDialog();
				} catch (error) {
					clearPendingSignInAccept();
					reportError(error, {
						surface: "agent",
						errorType: "agent_consent_sign_in_failure",
						...consentFailureReport(error)
					});
					cardError = "signIn";
					continue;
				}
				if (!signedIn) return null;
				clearPendingSignInAccept();
				return await saveAcceptanceAfterSignIn();
			} finally {
				introductionStore.isContinuingSignIn = false;
			}
		}
	}
	async function errorWorkflowRestored(errorContext, savedIdentity) {
		const { workflowPath } = errorContext;
		if (workflowPath) {
			const workflowStore = useWorkflowStore();
			await until(() => workflowStore.activeWorkflow?.path === workflowPath).toBe(true, { timeout: ERROR_WORKFLOW_RESTORE_TIMEOUT_MS }).catch(() => {});
		}
		return isLoggedIn.value && accepted.value && identity.value === savedIdentity;
	}
	async function resumeAcceptAfterReload({ draft, errorContext }) {
		introductionStore.isContinuingSignIn = true;
		let saved;
		try {
			saved = await saveAcceptanceAfterSignIn();
		} finally {
			introductionStore.isContinuingSignIn = false;
		}
		if (errorContext && saved && await errorWorkflowRestored(errorContext, saved)) {
			const panelStore = useAgentPanelStore();
			panelStore.view = { screen: "chat" };
			panelStore.open(entryPointPanelSource(errorContext.entryPoint));
			panelStore.pendingErrorContext = errorContext;
		}
		if (errorContext && saved && identity.value !== saved) return;
		if (draft && !composerStore.draft && composerStore.prompt.references.length === 0 && composerStore.attachments.length === 0 && !composerStore.gateHold) composerStore.restorePrompt({
			text: draft,
			references: []
		}, []);
	}
	async function requestConsentForCurrentUser(trigger, hooks) {
		let decisionIdentity = null;
		let reading = false;
		try {
			decisionIdentity = await consentStore.ensureScope();
			if (!decisionIdentity) {
				reportRequestExit("scope_changed_before_read", trigger);
				return null;
			}
			reading = true;
			await consentStore.load();
		} catch (error) {
			reportError(error, {
				surface: "agent",
				errorType: "agent_consent_setting_load_failure",
				...consentFailureReport(error)
			});
			if (!reading || !decisionIdentity) {
				reportRequestExit("scope_probe_failed", trigger);
				toast.error(t("g.error"), { description: t("agent.consent.loadError") });
				return null;
			}
			if (!await showConsentDialog(trigger, true, decisionIdentity, hooks, "load")) return null;
			return decisionIdentity;
		}
		if (identity.value !== decisionIdentity) {
			reportRequestExit("scope_changed_after_read", trigger);
			return null;
		}
		if (!accepted.value && !await showConsentDialog(trigger, true, decisionIdentity, hooks)) return null;
		return decisionIdentity;
	}
	async function withConsent(trigger, onAccept, hooks = {}) {
		if (introductionStore.isContinuingSignIn) await until(() => introductionStore.isContinuingSignIn).toBe(false);
		const decisionIdentity = isLoggedIn.value ? await requestConsentForCurrentUser(trigger, hooks) : await acceptAfterSignIn(trigger, hooks);
		if (!decisionIdentity || identity.value !== decisionIdentity || !accepted.value) return;
		onAccept();
	}
	return {
		accepted,
		isChecking,
		withConsent,
		resumeAcceptAfterReload
	};
}
export { hasPendingSignInAccept as a, AGENT_COST_DOCS_URL as c, entryPointAskKey as d, entryPointPanelSource as f, clearPendingSignInAccept as i, ENTRY_POINTS$1 as l, useAgentConsent as n, takePendingSignInAccept as o, entryPointRowKeys as p, useAgentConsentIntroductionStore as r, buildEntryPointContext as s, CONSENT_DIALOG_KEY as t, entryPointAskDistribution as u };
