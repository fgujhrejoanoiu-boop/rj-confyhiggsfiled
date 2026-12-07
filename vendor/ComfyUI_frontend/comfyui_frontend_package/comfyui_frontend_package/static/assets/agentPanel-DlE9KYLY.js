import "./rolldown-runtime-BRpiWFbD.js";
import { ri as whenever, ur as useEventListener } from "./vendor-reka-ui-CdjMsLQH.js";
import { At as effectScope, Lt as ref, P as computed, St as watch, m as storeToRefs } from "./vendor-vue-core-xxWoVcO6.js";
import { t as useCurrentUser } from "./useCurrentUser-DZl2tIO8.js";
import { t as useOnboardingTourStore } from "./onboardingTourStore-v_e2Dubs.js";
import { t as safeLocalStorage } from "./safeStorage-BBAnGJwN.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { t as useFirstRunEntry } from "./firstRunEntry-DFqHobor.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { a as hasPendingSignInAccept, i as clearPendingSignInAccept, n as useAgentConsent, o as takePendingSignInAccept, r as useAgentConsentIntroductionStore, t as CONSENT_DIALOG_KEY } from "./useAgentConsent-DuEI0qNg.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { n as useWorkflowTabActivityStore } from "./browserTabTitleStore-ngyJphir.js";
import { n as setAgentTabTitlePrefix } from "./agentTabTitlePrefix-C4BMwZXK.js";
import { i as useAgentComposerStore, m as selectedNodeKey, n as useAgentConsentStore, t as agentConsentErrorTags } from "./agentConsentStore-WcGfQD1r.js";
import { t as useAgentPanelStore } from "./agentPanelStore-DCJBY1jI.js";
import { d as useExtensionService } from "./workflowService-D_zplbSg.js";
import { n as useCanvasStore } from "./canvasStore-DwYa2U-2.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
import { _ as getNodeByLocatorId } from "./graphTraversalUtil-DQ0GPUCP.js";
// src/workbench/extensions/agent/services/agent/workflowTabActivityTracker.ts
/**
* Keeps workflowTabActivityStore consistent with the tab strip while the
* agent panel is unmounted: activating a tab clears its unseen dot and
* closing tabs prunes stale state. Registered once from the extension
* setup, so the watchers outlive panel close and app-mode switches.
*/
function registerWorkflowTabActivityTracker(enabled) {
	const scope = effectScope(true);
	let trackerScope;
	scope.run(() => {
		const workflowStore = useWorkflowStore();
		const tabActivity = useWorkflowTabActivityStore();
		watch(enabled, (isEnabled) => {
			trackerScope?.stop();
			trackerScope = void 0;
			if (!isEnabled) {
				tabActivity.clearAgentActivity();
				setAgentTabTitlePrefix(null);
				return;
			}
			trackerScope = effectScope();
			trackerScope.run(() => {
				watch(() => workflowStore.activeWorkflow?.path, (path) => {
					if (path !== void 0) tabActivity.markSeen(path);
				});
				watch(() => workflowStore.openWorkflows.map((tab) => tab.path), (paths) => tabActivity.pruneClosed(paths));
			});
		}, { immediate: true });
	});
	return () => {
		trackerScope?.stop();
		scope.stop();
	};
}
// src/extensions/core/agentPanel.ts
var ACTIVATION_VISITS_STORAGE_KEY = "Comfy.AgentPanel.activationVisits";
var AUTOMATIC_ACTIVATION_VISITS = 2;
function claimAutomaticActivationVisit() {
	if (safeLocalStorage.backend !== "localStorage") return false;
	const stored = safeLocalStorage.read(ACTIVATION_VISITS_STORAGE_KEY);
	if (!stored.ok) return false;
	const storedVisits = Number(stored.value ?? 0);
	const priorVisits = Number.isSafeInteger(storedVisits) && storedVisits >= 0 ? storedVisits : 0;
	if (priorVisits >= AUTOMATIC_ACTIVATION_VISITS) return false;
	return safeLocalStorage.setItem(ACTIVATION_VISITS_STORAGE_KEY, String(priorVisits + 1)) === "ok";
}
function automaticActivationVisitsComplete() {
	if (safeLocalStorage.backend !== "localStorage") return true;
	const stored = safeLocalStorage.read(ACTIVATION_VISITS_STORAGE_KEY);
	if (!stored.ok) return true;
	const storedVisits = Number(stored.value ?? 0);
	return Number.isSafeInteger(storedVisits) ? storedVisits >= AUTOMATIC_ACTIVATION_VISITS : false;
}
var registered = false;
function registerAgentPanelExtension() {
	if (registered) return;
	useExtensionService().registerExtension({
		name: "Comfy.AgentPanel",
		beforeLoadGraph() {
			useCanvasStore().stopNodePicking();
		},
		afterLoadGraph(app) {
			const composer = useAgentComposerStore();
			if (composer.nodeScope !== useWorkflowStore().activeWorkflow?.instanceId) return;
			const rootGraph = app.rootGraphOrUndefined;
			if (!rootGraph) return;
			composer.setNodes(composer.nodes.flatMap((reference) => {
				const node = getNodeByLocatorId(rootGraph, selectedNodeKey(reference));
				return node ? [{
					...reference,
					title: node.title
				}] : [];
			}));
		},
		setup() {
			const agentPanelStore = useAgentPanelStore();
			const consentStore = useAgentConsentStore();
			const introductionStore = useAgentConsentIntroductionStore();
			const { enabled } = storeToRefs(agentPanelStore);
			const workspaceStore = useTeamWorkspaceStore();
			const { resolvedUserInfo, isLoggedIn, isAuthInitialized } = useCurrentUser();
			const { withConsent, resumeAcceptAfterReload } = useAgentConsent();
			const { firstRunHoldsScreen, isStartupDecided, isLocalFirstRun, whenStartupDecided } = useFirstRunEntry();
			const onboardingTourStore = useOnboardingTourStore();
			const dialogStore = useDialogStore();
			const firstSessionDeferralScope = localFirstSessionDeferralScope(resolvedUserInfo.value?.id);
			registerWorkflowTabActivityTracker(enabled);
			watch(() => consentStore.accepted, (value) => {
				agentPanelStore.consentAccepted = value;
			}, {
				immediate: true,
				flush: "sync"
			});
			const screenBusyReason = () => onboardingTourStore.activeTour !== null ? "tour_active" : dialogStore.dialogStack.length > 0 ? "dialog_open" : null;
			const screenHolder = () => firstRunHoldsScreen.value ? "first_run_screen" : screenBusyReason();
			const screenIsClear = computed(() => screenHolder() === null);
			const reportedWithheld = /* @__PURE__ */ new Set();
			const withholdOffer = (reason) => {
				if (!introductionOwed()) return;
				const key = `${introductionStore.scope}:${reason}`;
				if (reportedWithheld.has(key)) return;
				reportedWithheld.add(key);
				useTelemetry()?.trackAgentConsentNotOffered({ reason });
			};
			const offerHeld = ref(false);
			const holdOffer = (reason) => {
				withholdOffer(reason);
				offerHeld.value = true;
			};
			const dropHold = () => {
				offerHeld.value = false;
			};
			const reportedExits = /* @__PURE__ */ new Set();
			const reportOfferExit = (exit, stage) => {
				const retryArmed = offerHeld.value;
				const key = `${stage}:${exit}:${retryArmed}`;
				if (reportedExits.has(key)) return;
				reportedExits.add(key);
				useTelemetry()?.trackAgentConsentOfferExited({
					exit,
					stage,
					retry_armed: retryArmed
				});
			};
			let firstSessionDeferred;
			const deferringFirstSession = () => {
				firstSessionDeferred ??= isLocalFirstRun.value && claimFirstSessionDeferral(firstSessionDeferralScope);
				return firstSessionDeferred;
			};
			holdRestoredOpenUntilStartupDecided();
			useEventListener(window, "storage", (event) => {
				if (!event.isTrusted || event.key !== "Comfy.AgentPanel.open" || event.newValue !== "true" || isStartupDecided.value || agentPanelStore.isOpen || !isLocalFirstRun.value) return;
				queueMicrotask(agentPanelStore.holdRestoredOpen);
			});
			function holdRestoredOpenUntilStartupDecided() {
				if (!agentPanelStore.isOpen) return;
				if (useSettingStore().get("Comfy.TutorialCompleted")) return;
				if (firstSessionDeferralClaimed(firstSessionDeferralScope)) return;
				agentPanelStore.holdRestoredOpen();
				whenStartupDecided().then((decided) => {
					if (!decided || deferringFirstSession()) return;
					agentPanelStore.releaseRestoredOpen();
				}).catch((error) => {
					agentPanelStore.releaseRestoredOpen();
					reportError(error, {
						surface: "agent",
						errorType: "failure_holding_restored_agent_panel"
					});
				});
			}
			const consentCardSeenIn = /* @__PURE__ */ new Set();
			const launchInActivationWindow = !automaticActivationVisitsComplete();
			whenever(() => dialogStore.isDialogOpen(CONSENT_DIALOG_KEY), () => {
				const { scope } = introductionStore;
				if (scope) consentCardSeenIn.add(scope);
			});
			let signedInThisPage = false;
			watch(isLoggedIn, (loggedIn) => {
				if (loggedIn) signedInThisPage = true;
			}, {
				immediate: true,
				flush: "sync"
			});
			const sessionEnded = () => signedInThisPage && !isLoggedIn.value;
			function introductionOwed() {
				const { scope } = introductionStore;
				return scope !== null && !introductionStore.hasResponded(scope);
			}
			const offerEligible = () => agentPanelStore.enabled && isAuthInitialized.value && !sessionEnded() && !introductionStore.isContinuingSignIn && introductionOwed() && !consentStore.isChecking && !consentStore.accepted;
			const offerIneligibility = () => consentStore.isChecking ? "consent_unresolved" : consentStore.accepted ? "consent_already_accepted" : null;
			let autoShowInFlight = false;
			function finishAutomaticOffer(offeredIdentity) {
				autoShowInFlight = false;
				if (consentStore.identity !== offeredIdentity) loadConsentIfEligible();
				else if (offerHeld.value && screenIsClear.value) loadConsentIfEligible();
			}
			const offerConsentUnprompted = () => {
				if (autoShowInFlight) {
					reportOfferExit("offer_in_flight", "offer");
					return;
				}
				if (!offerEligible()) {
					const ineligible = offerIneligibility();
					if (ineligible) reportOfferExit(ineligible, "offer");
					if (consentStore.accepted) dropHold();
					return;
				}
				const { scope } = introductionStore;
				if (scope && consentCardSeenIn.has(scope)) {
					reportOfferExit("card_already_seen", "offer");
					dropHold();
					return;
				}
				const held = screenHolder();
				if (held) {
					holdOffer(held);
					return;
				}
				const offeredIdentity = consentStore.identity;
				autoShowInFlight = true;
				dropHold();
				agentPanelStore.suppressRestoredOpen();
				let shownOverClosedPanel = false;
				withConsent("first_load", () => {
					if (!agentPanelStore.enabled || agentPanelStore.isOpen) return;
					if (automaticActivationVisitsComplete() && !shownOverClosedPanel) return;
					agentPanelStore.open("automatic_consent");
				}, { canShow: () => {
					const held = screenHolder();
					if (held) holdOffer(held);
					const showing = held === null && agentPanelStore.enabled && !sessionEnded();
					if (showing) shownOverClosedPanel = !agentPanelStore.isOpen;
					return showing;
				} }).finally(() => finishAutomaticOffer(offeredIdentity));
			};
			function prepareStartupPanel() {
				if (!introductionOwed()) {
					dropHold();
					return false;
				}
				if (!launchInActivationWindow) {
					reportOfferExit("activation_window_complete", "startup");
					dropHold();
					return false;
				}
				if (!introductionStore.canRecordResponse()) {
					withholdOffer("storage_unavailable");
					dropHold();
					return false;
				}
				if (deferringFirstSession()) {
					withholdOffer("first_session_deferred");
					dropHold();
					return false;
				}
				return true;
			}
			const offerWhenStartupDecided = () => {
				whenStartupDecided().then((decided) => {
					if (!decided) {
						if (offerEligible()) withholdOffer("boot_undecided");
						else {
							const ineligible = offerIneligibility();
							if (ineligible) reportOfferExit(ineligible, "startup");
						}
						return;
					}
					if (!prepareStartupPanel()) return;
					offerConsentUnprompted();
				}).catch((error) => {
					reportOfferExit("startup_probe_failed", "startup");
					reportError(error, {
						surface: "agent",
						errorType: "agent_consent_auto_offer_failure"
					});
				});
			};
			let activationPending = false;
			let activationOffered = false;
			const openWhenStartupDecided = () => {
				if (!agentPanelStore.enabled || activationPending || activationOffered) return;
				activationPending = true;
				whenStartupDecided().then((decided) => {
					if (decided && agentPanelStore.enabled) {
						activationOffered = true;
						if (deferringFirstSession()) return;
						if (claimAutomaticActivationVisit() && !agentPanelStore.isOpen) agentPanelStore.open("activation");
					}
				}).catch((error) => {
					reportError(error, {
						surface: "agent",
						errorType: "agent_panel_activation_failure"
					});
				}).finally(() => {
					activationPending = false;
				});
			};
			let resumingAccept = false;
			let pendingAcceptChecked = false;
			let pendingAcceptAccount;
			function resumePendingAccept() {
				if (pendingAcceptChecked) return false;
				if (!isLoggedIn.value) {
					pendingAcceptChecked = true;
					clearPendingSignInAccept();
					return false;
				}
				const accountId = resolvedUserInfo.value?.id;
				pendingAcceptAccount ??= accountId;
				if (!accountId || workspaceStore.isSwitching) return hasPendingSignInAccept();
				pendingAcceptChecked = true;
				const pending = takePendingSignInAccept();
				if (pending === null || accountId !== pendingAcceptAccount) return false;
				resumingAccept = true;
				resumeAcceptAfterReload(pending).finally(() => {
					resumingAccept = false;
					loadConsentIfEligible();
				});
				return true;
			}
			const loadConsentIfEligible = () => {
				if (!isAuthInitialized.value) return;
				if (resumingAccept || resumePendingAccept()) return;
				if (!agentPanelStore.enabled) return;
				if (!isLoggedIn.value) {
					if (!sessionEnded()) offerWhenStartupDecided();
					return;
				}
				if (!resolvedUserInfo.value) return;
				const identity = consentStore.identity;
				consentStore.load().then((isAccepted) => {
					if (identity !== consentStore.identity) return;
					if (isAccepted) {
						reportOfferExit("consent_already_accepted", "load");
						dropHold();
					} else offerWhenStartupDecided();
				}).catch((error) => {
					reportOfferExit("consent_read_failed", "load");
					reportError(error, {
						surface: "agent",
						errorType: "agent_consent_setting_load_failure",
						tags: agentConsentErrorTags(error)
					});
				});
			};
			watch([
				() => resolvedUserInfo.value?.id,
				() => consentStore.identity,
				() => isAuthInitialized.value
			], loadConsentIfEligible);
			whenever(() => offerHeld.value && screenIsClear.value, () => {
				loadConsentIfEligible();
			});
			setupFlagGate(loadConsentIfEligible, openWhenStartupDecided);
		}
	});
	registered = true;
}
function setupFlagGate(loadConsentIfEligible, openWhenStartupDecided) {
	const agentPanelStore = useAgentPanelStore();
	watch(() => [agentPanelStore.comfyAgent?.state === "ready", agentPanelStore.comfyAgent], ([enabled]) => {
		agentPanelStore.enabled = enabled;
		loadConsentIfEligible();
		openWhenStartupDecided();
		if (!enabled) useCanvasStore().stopNodePicking();
	}, { immediate: true });
	watch(() => agentPanelStore.flagsSettled, (settled) => {
		agentPanelStore.gateSettled = settled;
	}, { immediate: true });
}
var FIRST_SESSION_DEFERRED_STORAGE_KEY = "Comfy.AgentPanel.firstSessionDeferred";
function localFirstSessionDeferralScope(accountId) {
	if (safeLocalStorage.backend !== "localStorage") return accountId ?? "default";
	return safeLocalStorage.getItem("Comfy.userId") ?? accountId ?? "default";
}
function firstSessionDeferralKey(scope) {
	return `${FIRST_SESSION_DEFERRED_STORAGE_KEY}.${scope}`;
}
function claimFirstSessionDeferral(scope) {
	if (firstSessionDeferralClaimed(scope)) return false;
	return safeLocalStorage.setItem(firstSessionDeferralKey(scope), "true") === "ok";
}
function firstSessionDeferralClaimed(scope) {
	if (safeLocalStorage.backend !== "localStorage") return true;
	const stored = safeLocalStorage.read(firstSessionDeferralKey(scope));
	return !stored.ok || stored.value !== null;
}
window.comfyAPI = window.comfyAPI || {};
window.comfyAPI.agentPanel = window.comfyAPI.agentPanel || {};
window.comfyAPI.agentPanel.registerAgentPanelExtension = registerAgentPanelExtension;
export { registerAgentPanelExtension };
