import "./rolldown-runtime-BRpiWFbD.js";
import { m as categorizeBillingApiError, t as useBillingContext, y as useBillingRouting } from "./useBillingContext-D5ZiGR-n.js";
import { p as openSupportForm } from "./dialogService-BYfPDCyq.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, I as createBlock, Kt as unref, L as createCommentVNode, Lt as ref, P as computed, St as watch, U as createVNode, j as Teleport, st as onMounted, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { Hr as createSharedComposable, Ir as useTimestamp } from "./vendor-reka-ui-CdjMsLQH.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { t as Menu_default } from "./Menu-LM5x33B4.js";
import { t as useErrorHandling } from "./useErrorHandling-ZZUipK13.js";
import { r as pendingServerFact } from "./currentUserAccess-C16fB32U.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { t as productLink } from "./productLink-CktLr1mG.js";
import { f as isSalesManagedTier, m as isWithinEnterpriseEndingNotice, u as hasEndingNoticeStarted } from "./tierPricing-AAuYylEq.js";
import { u as paymentIntentSourceForAddCreditsClick } from "./checkoutJourney-DZjESAj8.js";
import { t as useBillingCapabilities } from "./useBillingCapabilities-Bg_ipG6r.js";
import { t as useBillingDialogs } from "./useBillingDialogs-djulJQA5.js";
import { t as useBillingUI } from "./useBillingUI-DOMMxmUz.js";
import { t as isTopUpDeniedPastDue } from "./usePaymentRecoveryDialog-BoCzMu8P.js";
import { t as useWorkspaceDialogs } from "./useWorkspaceDialogs-DNpVkGxa.js";
import { n as formatSubscriptionDate } from "./useScheduledPlanChange-o0IUjRuu.js";
import { t as useWorkspaceUI } from "./useWorkspaceUI-B-VdZd68.js";
import { n as useAccountUI } from "./DialogDescription-BrOcZ4WM.js";
// packages/account-core/src/core/billing/billingTab/cloudCreditBanners.ts
/** Cloud credit banners show only for a served active or ending plan; is_active decides when the server omits subscription_state. */
function cloudCreditBannersAllowed(subscriptionState, isActive) {
	if (subscriptionState === null) return isActive;
	return subscriptionState === "active" || subscriptionState === "cancel_scheduled";
}
// src/platform/billing/subscription/composables/useSubscriptionActions.ts
/** Opens the billing support form, tracks the click, and reports a failure to open it. */
function useMessageSupport() {
	const telemetry = useTelemetry();
	const { wrapWithErrorHandlingAsync, toastErrorHandler } = useErrorHandling();
	const isLoadingSupport = ref(false);
	const reportSupportFailure = (error) => {
		reportError(error, {
			surface: "billing",
			errorType: "contact_support_failed"
		});
		toastErrorHandler(error);
	};
	return {
		isLoadingSupport,
		handleMessageSupport: wrapWithErrorHandlingAsync(async () => {
			isLoadingSupport.value = true;
			telemetry?.trackHelpResourceClicked({
				resource_type: "help_feedback",
				is_external: true,
				source: "subscription"
			});
			openSupportForm("billing");
		}, reportSupportFailure, () => {
			isLoadingSupport.value = false;
		})
	};
}
/**
* Composable for handling subscription panel actions and loading states
*/
function useSubscriptionActions() {
	const { showTopUpCreditsDialog } = useBillingDialogs();
	const telemetry = useTelemetry();
	const { fetchBalance, fetchStatus } = useBillingContext();
	const { isLoadingSupport, handleMessageSupport } = useMessageSupport();
	onMounted(() => {
		handleRefresh();
	});
	const handleAddApiCredits = () => {
		telemetry?.trackAddApiCreditButtonClicked({ source: "settings_billing_panel" });
		showTopUpCreditsDialog({ source: paymentIntentSourceForAddCreditsClick("settings_billing_panel") });
	};
	const handleRefresh = async () => {
		try {
			await Promise.all([fetchBalance(), fetchStatus()]);
		} catch (error) {
			console.error("[useSubscriptionActions] Error refreshing data:", error);
		}
	};
	const handleLearnMoreClick = () => {
		window.open(productLink("https://docs.comfy.org/get_started/cloud", "subscription_learn_more"), "_blank");
	};
	return {
		isLoadingSupport,
		handleAddApiCredits,
		handleMessageSupport,
		handleRefresh,
		handleLearnMoreClick
	};
}
// src/platform/account/composables/useDeleteWorkspaceGate.ts
var HIDDEN_DENIALS$1 = /* @__PURE__ */ new Set([
	"not_a_member",
	"not_workspace_owner",
	"personal_workspace",
	"sales_managed_plan",
	"workspace_sso_attached"
]);
var DENIAL_TOOLTIP_KEYS$1 = {
	plan_not_ended: "workspacePanel.menu.deleteWorkspacePlanNotEndedTooltip",
	billing_operation_parked: "workspacePanel.menu.deleteWorkspaceBillingParkedTooltip",
	billing_operation_in_progress: "workspacePanel.menu.deleteWorkspaceBillingInProgressTooltip"
};
var GENERIC_TOOLTIP_KEY$1 = "workspacePanel.menu.deleteWorkspaceUnavailableTooltip";
function resolveDeleteWorkspaceGate({ resolved, canDelete, denial }) {
	if (!resolved) return { status: "hidden" };
	if (canDelete) return { status: "enabled" };
	if (denial !== void 0 && HIDDEN_DENIALS$1.has(denial)) return { status: "hidden" };
	return {
		status: "disabled",
		denial
	};
}
function useDeleteWorkspaceGate() {
	const { t, locale } = useI18n();
	const { subscription } = useBillingContext();
	const { canDeleteWorkspace, deleteWorkspaceDenial, hasResolvedCapabilities } = useBillingCapabilities();
	const gate = computed(() => resolveDeleteWorkspaceGate({
		resolved: hasResolvedCapabilities.value,
		canDelete: canDeleteWorkspace.value,
		denial: deleteWorkspaceDenial.value
	}));
	return {
		gate,
		tooltip: computed(() => {
			const current = gate.value;
			if (current.status !== "disabled") return void 0;
			const planEndDate = current.denial === "plan_not_ended" && subscription.value?.isCancelled ? formatSubscriptionDate(subscription.value.endDate, locale.value) : void 0;
			if (planEndDate) return t("workspacePanel.menu.deleteWorkspaceAfterPlanEndsTooltip", { date: planEndDate });
			const key = current.denial && DENIAL_TOOLTIP_KEYS$1[current.denial] || GENERIC_TOOLTIP_KEY$1;
			return t(key);
		})
	};
}
// src/platform/account/composables/useLeaveWorkspaceGate.ts
var HIDDEN_DENIALS = /* @__PURE__ */ new Set(["not_a_member", "personal_workspace_creator"]);
var DENIAL_TOOLTIP_KEYS = {
	workspace_creator: "workspacePanel.menu.leaveWorkspaceCreatorTooltip",
	only_owner: "workspacePanel.menu.leaveWorkspaceOnlyOwnerTooltip",
	membership_managed_by_directory: "workspacePanel.menu.leaveWorkspaceDirectoryTooltip"
};
var GENERIC_TOOLTIP_KEY = "workspacePanel.menu.leaveWorkspaceUnavailableTooltip";
function resolveLeaveWorkspaceGate({ resolved, canLeave, denial }) {
	if (!resolved) return { status: "hidden" };
	if (canLeave) return { status: "enabled" };
	if (denial !== void 0 && HIDDEN_DENIALS.has(denial)) return { status: "hidden" };
	return {
		status: "disabled",
		denial
	};
}
function useLeaveWorkspaceGate() {
	const { t } = useI18n();
	const { canLeaveWorkspace, leaveWorkspaceDenial, hasResolvedCapabilities } = useBillingCapabilities();
	const gate = computed(() => resolveLeaveWorkspaceGate({
		resolved: hasResolvedCapabilities.value,
		canLeave: canLeaveWorkspace.value,
		denial: leaveWorkspaceDenial.value
	}));
	return {
		gate,
		tooltip: computed(() => {
			const current = gate.value;
			if (current.status !== "disabled") return void 0;
			return t(current.denial && DENIAL_TOOLTIP_KEYS[current.denial] || GENERIC_TOOLTIP_KEY);
		})
	};
}
// src/platform/account/composables/useWorkspaceMenuItems.ts
function gatedItem(status, item) {
	return {
		...item,
		disabled: status === "disabled",
		focusableWhenDisabled: true
	};
}
/** Edit, Leave and Delete workspace: the one source for every workspace ⋯ menu. */
function useWorkspaceActionMenuItems() {
	const { t } = useI18n();
	const { canEditWorkspace } = useBillingCapabilities();
	const { gate: leaveGate, tooltip: leaveTooltip } = useLeaveWorkspaceGate();
	const { gate: deleteGate, tooltip: deleteTooltip } = useDeleteWorkspaceGate();
	const { showEditWorkspaceDialog, showDeleteWorkspaceDialog, showLeaveWorkspaceDialog } = useWorkspaceDialogs();
	function leaveWorkspace() {
		if (leaveGate.value.status !== "enabled") return;
		showLeaveWorkspaceDialog();
	}
	function deleteWorkspace() {
		if (deleteGate.value.status !== "enabled") return;
		showDeleteWorkspaceDialog();
	}
	return computed(() => {
		const items = [];
		if (canEditWorkspace.value) items.push({
			label: t("workspacePanel.menu.editWorkspace"),
			command: () => void showEditWorkspaceDialog()
		});
		const leave = leaveGate.value;
		if (leave.status !== "hidden") items.push(gatedItem(leave.status, {
			label: t("workspacePanel.menu.leaveWorkspace"),
			tooltip: leaveTooltip.value,
			command: leaveWorkspace
		}));
		const remove = deleteGate.value;
		if (remove.status !== "hidden") items.push(gatedItem(remove.status, {
			label: t("workspacePanel.menu.deleteWorkspace"),
			tooltip: deleteTooltip.value,
			command: deleteWorkspace,
			variant: "destructive"
		}));
		return items;
	});
}
/**
* Builds the Plan & Credits overflow-menu model: Cancel plan followed by the
* shared workspace actions.
*/
function useWorkspaceMenuItems() {
	const { t } = useI18n();
	const { billingStatus, isFreeTier, subscription } = useBillingContext();
	const { shouldUseWorkspaceBilling } = useBillingRouting();
	const { canCancel } = useBillingCapabilities();
	const { permissions, canAccessSubscriptionFeatures, isSubscriptionCancelled } = useAccountUI();
	const workspaceActionItems = useWorkspaceActionMenuItems();
	const { showCancelSubscriptionFlow } = useBillingDialogs();
	function cancelSubscription() {
		if (!canCancelPlan.value) return;
		showCancelSubscriptionFlow(subscription.value?.endDate ?? void 0);
	}
	const canCancelPlan = computed(() => {
		return permissions.value.canManageSubscriptionLifecycle && (canAccessSubscriptionFeatures.value || (billingStatus.value === "payment_failed" || billingStatus.value === "paused") && Boolean(subscription.value?.planSlug)) && !isSubscriptionCancelled.value && !isFreeTier.value && !isSalesManagedTier(subscription.value?.tier);
	});
	const menuItems = computed(() => [...canCancelPlan.value ? [{
		label: t("subscription.cancelPlan"),
		command: cancelSubscription
	}] : [], ...workspaceActionItems.value]);
	return {
		menuItems,
		menuEntries: computed(() => menuItems.value.flatMap((item, index) => index === 0 ? [item] : [{ separator: true }, item]))
	};
}
// src/platform/account/components/dialogs/settings/WorkspaceMenuButton.vue
var WorkspaceMenuButton_default = /* @__PURE__ */ defineComponent({
	__name: "WorkspaceMenuButton",
	props: { variant: { default: "muted-textonly" } },
	setup(__props) {
		const menuItems = useWorkspaceActionMenuItems();
		return (_ctx, _cache) => {
			return unref(menuItems).length > 0 ? (openBlock(), createBlock(unref(Menu_default), {
				key: 0,
				items: unref(menuItems),
				align: "end"
			}, {
				trigger: withCtx(() => [createVNode(unref(Button_default), {
					tooltip: _ctx.$t("g.moreOptions"),
					variant: __props.variant,
					size: "icon-lg",
					"aria-label": _ctx.$t("g.moreOptions"),
					icon: "icon-[lucide--ellipsis]"
				}, null, 8, [
					"tooltip",
					"variant",
					"aria-label"
				])]),
				_: 1
			}, 8, ["items"])) : createCommentVNode("", true);
		};
	}
});
// src/platform/account/components/dialogs/settings/WorkspaceHeaderMenu.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "order-last ml-auto" };
// src/platform/account/components/dialogs/settings/WorkspaceHeaderMenu.vue
var WorkspaceHeaderMenu_default = /* @__PURE__ */ defineComponent({
	__name: "WorkspaceHeaderMenu",
	setup(__props) {
		const { isWorkspaceMenuInHeader } = useWorkspaceUI();
		const { flags } = useFeatureFlags();
		return (_ctx, _cache) => {
			return unref(isWorkspaceMenuInHeader) ? (openBlock(), createBlock(Teleport, {
				key: 0,
				defer: "",
				to: "#settings-header-controls"
			}, [createBaseVNode("div", _hoisted_1, [createVNode(WorkspaceMenuButton_default, { variant: unref(flags).unifiedBillingSettingsEnabled ? "textonly" : void 0 }, null, 8, ["variant"])])])) : createCommentVNode("", true);
		};
	}
});
// src/platform/billing/composables/useLongDate.ts
/** Formats an ISO timestamp as a long localized UTC date, or '' when it is missing or invalid. */
function useLongDate() {
	const { d } = useI18n();
	function longDate(raw) {
		const date = raw ? new Date(raw) : null;
		if (!date || Number.isNaN(date.getTime())) return "";
		return d(date, {
			year: "numeric",
			month: "long",
			day: "numeric",
			timeZone: "UTC"
		});
	}
	return { longDate };
}
// src/platform/billing/composables/useTeamPlan.ts
function useTeamPlan() {
	const { canAccessSubscriptionFeatures, isInitialized, isTeamPlan, maxSeats, subscription } = useBillingContext();
	const isCancelled = computed(() => subscription.value?.isCancelled ?? false);
	return {
		maxSeats,
		hasTeamPlan: isTeamPlan,
		isOnTeamPlan: computed(() => isTeamPlan.value && canAccessSubscriptionFeatures.value && !isCancelled.value),
		isCancelled,
		hasMemberSeats: computed(() => maxSeats.value === 0 || (maxSeats.value ?? 0) > 1),
		isPlanLoading: computed(() => !isInitialized.value)
	};
}
// src/platform/billing/composables/usePlanEnded.ts
function usePlanEnded() {
	const { subscription, subscriptionStatus, canAccessSubscriptionFeatures } = useBillingContext();
	const { hasTeamPlan } = useTeamPlan();
	const isPlanTerminal = computed(() => subscriptionStatus.value === "ended" || subscriptionStatus.value === "canceled" && !canAccessSubscriptionFeatures.value);
	return {
		isPlanEnded: computed(() => {
			if (!isPlanTerminal.value) return false;
			if (hasTeamPlan.value) return true;
			const tier = subscription.value?.tier;
			return tier != null && isSalesManagedTier(tier);
		}),
		isPlanTerminal,
		isSalesManagedPlan: computed(() => {
			const tier = subscription.value?.tier;
			return tier == null ? true : isSalesManagedTier(tier);
		}),
		isEnterprisePlan: computed(() => subscription.value?.tier === "ENTERPRISE")
	};
}
// src/platform/billing/composables/useBillingBanner.ts
function toBannerAudience(served) {
	return served === "none" ? null : served;
}
var PERSONAL_TIERS = /* @__PURE__ */ new Set([
	"STANDARD",
	"CREATOR",
	"PRO",
	"FOUNDERS_EDITION"
]);
function legacyBannerAudience(tier, isTeamPlan) {
	if (pendingServerFact("BE-25244", tier === "ENTERPRISE")) return null;
	if (pendingServerFact("BE-25244", isTeamPlan)) return "team";
	return pendingServerFact("BE-25244", tier != null && PERSONAL_TIERS.has(tier)) ? "personal" : null;
}
function toEnterpriseEndingNotice(startsAt, now) {
	if (!startsAt) return null;
	return hasEndingNoticeStarted(startsAt, now) ? "started" : "scheduled";
}
function readSubscriptionInputs(subscription) {
	return {
		isLoaded: subscription !== null,
		hasFunds: subscription?.hasFunds ?? null,
		isCancelled: subscription?.isCancelled ?? false,
		endDate: subscription?.endDate ?? null,
		hasScheduledChange: subscription?.scheduledChange != null
	};
}
function useBillingBannerInternal() {
	const { canAccessSubscriptionFeatures, subscription, billingStatus, isTeamPlan, subscriptionState } = useBillingContext();
	const { permissions } = useBillingUI();
	const { flags } = useFeatureFlags();
	const { topUpDenial, runDeniedPaymentPastDue, billingNoticeAudience, endingNoticeStartsAt } = useBillingCapabilities();
	const { isPlanEnded, isPlanTerminal } = usePlanEnded();
	const planEndedDismissed = ref(false);
	const outOfCreditsDismissed = ref(false);
	const planChangeDismissed = ref(false);
	const now = useTimestamp({ interval: 6e4 });
	const enterpriseEndingNotice = computed(() => {
		if (flags.billingNewUxEnabled) return toEnterpriseEndingNotice(endingNoticeStartsAt.value, now.value);
		if (!pendingServerFact("BE-25244", subscription.value?.tier === "ENTERPRISE")) return null;
		return pendingServerFact("BE-25244", subscription.value?.isCancelled && isWithinEnterpriseEndingNotice(subscription.value.endDate, now.value)) ? "started" : "scheduled";
	});
	const bannerInputs = computed(() => ({
		billingControlEnabled: flags.billingControlEnabled,
		audience: flags.billingNewUxEnabled ? toBannerAudience(billingNoticeAudience.value) : legacyBannerAudience(subscription.value?.tier, isTeamPlan.value),
		enterpriseEndingNotice: enterpriseEndingNotice.value,
		billingStatus: billingStatus.value,
		canAccessSubscriptionFeatures: canAccessSubscriptionFeatures.value,
		canManage: permissions.value.canManageSubscription,
		isPlanEnded: isPlanEnded.value,
		isPlanTerminal: isPlanTerminal.value,
		planEndedDismissed: planEndedDismissed.value,
		outOfCreditsDismissed: outOfCreditsDismissed.value,
		planChangeDismissed: planChangeDismissed.value,
		topUpDeniedPastDue: isTopUpDeniedPastDue(topUpDenial.value),
		runDeniedPastDue: runDeniedPaymentPastDue.value,
		unifiedBillingSettingsEnabled: flags.unifiedBillingSettingsEnabled,
		isActive: subscription.value?.isActive === true,
		subscriptionState: subscriptionState.value,
		...readSubscriptionInputs(subscription.value)
	}));
	const kind = computed(() => null);
	const lifecycleKind = computed(() => null);
	const audience = computed(() => bannerInputs.value.audience);
	const hasExhaustedFunds = computed(() => subscription.value?.hasFunds === false);
	watch(hasExhaustedFunds, (exhausted) => {
		if (!exhausted) outOfCreditsDismissed.value = false;
	});
	function dismiss() {
		if (kind.value === "planEnded") planEndedDismissed.value = true;
		if (kind.value === "outOfCredits") outOfCreditsDismissed.value = true;
		if (kind.value === "planChange") planChangeDismissed.value = true;
	}
	return {
		kind,
		lifecycleKind,
		audience,
		dismiss
	};
}
var useBillingBanner = createSharedComposable(useBillingBannerInternal);
// src/platform/billing/composables/usePausedBanner.ts
var OWNER_COPY = {
	muted: false,
	titleKey: "subscription.paymentRecovery.title",
	bodyKey: "workspacePanel.billingStatus.paused.body",
	action: "updatePayment"
};
var MEMBER_COPY = {
	muted: true,
	titleKey: "subscription.paymentRecovery.title",
	bodyKey: "subscription.paymentRecovery.memberDescription",
	action: null
};
/** The Subscription paused copy every billing surface renders for `can_manage_billing` as received. */
function pausedBannerCopy(canManageBilling) {
	return canManageBilling ? OWNER_COPY : MEMBER_COPY;
}
/** Whether the served billing status puts the Subscription paused banner on every billing surface. */
function usePausedBanner() {
	const { kind } = useBillingBanner();
	return { isPaused: computed(() => kind.value === "paused") };
}
// src/platform/billing/composables/useResubscribe.ts
/**
* Reactivates a cancelled-but-still-active subscription and surfaces success or
* failure as a toast, tracking the in-flight state for the calling button.
* Resolves to the outcome so a confirm can stay open on refusal.
*/
function useResubscribe() {
	const { t } = useI18n();
	const toast = useToast();
	const { resubscribe } = useBillingContext();
	const { shouldUseWorkspaceBilling } = useBillingRouting();
	const { canReactivatePlan } = useBillingUI();
	const isResubscribing = ref(false);
	async function handleResubscribe() {
		if (!canReactivatePlan.value) return {
			ok: false,
			serverMessage: null
		};
		const source = "settings_billing_panel";
		const startedAt = Date.now();
		const isWorkspaceResubscribe = shouldUseWorkspaceBilling.value;
		useTelemetry()?.trackResubscribeClicked({ source });
		useTelemetry()?.trackBillingEvent({
			operation: "resubscribe",
			stage: "started",
			outcome: "pending",
			source
		});
		isResubscribing.value = true;
		try {
			await resubscribe({ source });
			if (isWorkspaceResubscribe) useTelemetry()?.trackBillingEvent({
				operation: "resubscribe",
				stage: "succeeded",
				outcome: "success",
				source,
				duration_ms: Date.now() - startedAt
			});
			toast.success(t("subscription.resubscribeSuccess"), { duration: 5e3 });
			return { ok: true };
		} catch (error) {
			const serverMessage = error instanceof Error && error.message.trim() ? error.message : null;
			useTelemetry()?.trackBillingEvent({
				operation: "resubscribe",
				stage: "failed",
				outcome: "failure",
				source,
				failure_category: categorizeBillingApiError(error),
				...isWorkspaceResubscribe && { duration_ms: Date.now() - startedAt }
			});
			toast.error(t("g.error"), { description: serverMessage ?? t("subscription.resubscribeFailed") });
			return {
				ok: false,
				serverMessage
			};
		} finally {
			isResubscribing.value = false;
		}
	}
	return {
		isResubscribing,
		handleResubscribe
	};
}
export { usePlanEnded as a, WorkspaceHeaderMenu_default as c, useMessageSupport as d, useSubscriptionActions as f, useBillingBanner as i, WorkspaceMenuButton_default as l, pausedBannerCopy as n, useTeamPlan as o, cloudCreditBannersAllowed as p, usePausedBanner as r, useLongDate as s, useResubscribe as t, useWorkspaceMenuItems as u };
