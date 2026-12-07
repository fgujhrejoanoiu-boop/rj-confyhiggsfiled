import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, P as computed, R as createElementBlock, St as watch, Zt as toDisplayString, et as mergeProps, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { r as pendingServerFact } from "./currentUserAccess-C16fB32U.js";
import { t as BILLING_ACTION_NAME } from "./billingActionNames-DGXsWsp3.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { a as usePlanEnded, n as pausedBannerCopy, s as useLongDate, t as useResubscribe } from "./useResubscribe-CHfQWp9Q.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as useBillingContext } from "./useBillingContext-D5ZiGR-n.js";
import { n as ENTERPRISE_URL } from "./tierPricing-AAuYylEq.js";
import { Hr as createSharedComposable, Ir as useTimestamp } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { t as useBillingCapabilities } from "./useBillingCapabilities-Bg_ipG6r.js";
import { n as usePaymentRecoveryDialog, t as isTopUpDeniedPastDue } from "./usePaymentRecoveryDialog-BoCzMu8P.js";
import { t as useBillingUI } from "./useBillingUI-DOMMxmUz.js";
import { i as isMemberTopUpDenial } from "./AddCreditsRefusalReason-BrH_wv09.js";
import { t as useScheduledPlanChange } from "./useScheduledPlanChange-o0IUjRuu.js";
import { t as useWorkspaceTierLabel } from "./useWorkspaceTierLabel-D8_xXK1Z.js";
import { S as usePlatformPlansLink, t as useBillingDialogs } from "./useBillingDialogs-djulJQA5.js";
var PERSONAL_TIERS = /* @__PURE__ */ new Set([
	"STANDARD",
	"CREATOR",
	"PRO",
	"FOUNDERS_EDITION"
]);
function billingBannerAudience(inputs) {
	if (inputs.isEnterprise) return null;
	if (inputs.isTeamPlan) return "team";
	return inputs.isKnownPersonalTier ? "personal" : null;
}
function classifyTier(tier) {
	return {
		isEnterprise: pendingServerFact("BE-25244", tier === "ENTERPRISE"),
		isKnownPersonalTier: tier != null && PERSONAL_TIERS.has(tier)
	};
}
function readSubscriptionInputs(subscription) {
	return {
		...classifyTier(subscription?.tier),
		isLoaded: subscription !== null,
		hasFunds: subscription?.hasFunds ?? null,
		isCancelled: subscription?.isCancelled ?? false,
		endDate: subscription?.endDate ?? null,
		hasScheduledChange: subscription?.scheduledChange != null
	};
}
function useBillingBannerInternal() {
	const { canAccessSubscriptionFeatures, subscription, isTeamPlan, billingStatus } = useBillingContext();
	const { permissions } = useBillingUI();
	const { flags } = useFeatureFlags();
	const { topUpDenial, runDeniedPaymentPastDue } = useBillingCapabilities();
	const { isPlanEnded, isPlanTerminal } = usePlanEnded();
	const planEndedDismissed = ref(false);
	const outOfCreditsDismissed = ref(false);
	const planChangeDismissed = ref(false);
	useTimestamp({ interval: 6e4 });
	const bannerInputs = computed(() => ({
		billingControlEnabled: flags.billingControlEnabled,
		isTeamPlan: isTeamPlan.value,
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
		...readSubscriptionInputs(subscription.value)
	}));
	const kind = computed(() => null);
	const lifecycleKind = computed(() => null);
	const audience = computed(() => billingBannerAudience(bannerInputs.value));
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
// src/platform/billing/legacy160/platform/billing/components/settings/BillingStatusBanner.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = {
	key: 0,
	class: "@container"
};
var _hoisted_2 = {
	role: "status",
	class: "flex flex-col gap-3 rounded-xl border border-border bg-background p-4 @2xl:flex-row @2xl:items-center @2xl:gap-2"
};
var _hoisted_3 = { class: "flex min-w-0 flex-1 flex-col gap-1" };
var _hoisted_4 = { class: "flex items-center gap-2" };
var _hoisted_5 = { class: "text-sm text-foreground" };
var _hoisted_6 = { class: "m-0 pl-6 text-sm text-muted-foreground" };
var _hoisted_7 = {
	key: 0,
	class: "flex shrink-0 flex-wrap items-center gap-2 pl-6 @2xl:pl-0"
};
var bs = "workspacePanel.billingStatus";
// src/platform/billing/legacy160/platform/billing/components/settings/BillingStatusBanner.vue
var BillingStatusBanner_default = /* @__PURE__ */ defineComponent({
	__name: "BillingStatusBanner",
	props: { section: {} },
	setup(__props) {
		const { t } = useI18n();
		const { longDate } = useLongDate();
		const { nextCreditRefillAt, subscription } = useBillingContext();
		const { permissions, canReactivatePlan, workspaceType } = useBillingUI();
		const { canTopUp, topUpDenial, hasResolvedCapabilities, canManageBilling, canOpenPlans, planKind, runDeniedPaymentPastDue } = useBillingCapabilities();
		const { kind: overallKind, lifecycleKind, audience, dismiss } = useBillingBanner();
		const kind = computed(() => __props.section === "billing" ? lifecycleKind.value : overallKind.value);
		const { formatTierName } = useWorkspaceTierLabel();
		const { isResubscribing, handleResubscribe } = useResubscribe();
		const { scheduledChange, planName: scheduledPlanName, isDisplayable: canShowScheduledChange } = useScheduledPlanChange();
		const { showTopUpCreditsDialog } = useBillingDialogs();
		const { updatePayment, isUpdatingPayment } = usePaymentRecoveryDialog();
		const { button: plansButton, open: openPlans } = usePlatformPlansLink();
		const { isSalesManagedPlan, isEnterprisePlan: isEndedEnterprisePlan } = usePlanEnded();
		const canManage = computed(() => permissions.value.canManageSubscription);
		const isEnterprisePlan = computed(() => pendingServerFact("BE-25244", subscription.value?.tier === "ENTERPRISE"));
		const refillDate = computed(() => longDate(nextCreditRefillAt.value));
		const planEndDate = computed(() => longDate(subscription.value?.endDate));
		const planEndedDate = computed(() => {
			const current = subscription.value;
			return longDate(current?.endedAt === void 0 ? current?.endDate : current.endedAt);
		});
		const planName = computed(() => formatTierName(subscription.value?.tier, false));
		const audienceCopy = {
			team: {
				outOfCreditsBody: `${bs}.outOfCredits.body`,
				outOfCreditsBodyNoDate: `${bs}.outOfCredits.bodyNoDate`,
				outOfCreditsRefusedBody: `${bs}.outOfCredits.refusedBody`,
				outOfCreditsPausedBody: `${bs}.outOfCredits.pausedBody`,
				outOfCreditsPausedBodyNoDate: `${bs}.outOfCredits.pausedBodyNoDate`,
				endingTitle: `${bs}.ending.title`,
				endingBody: `${bs}.ending.body`
			},
			personal: {
				outOfCreditsBody: `${bs}.outOfCredits.personalBody`,
				outOfCreditsBodyNoDate: `${bs}.outOfCredits.personalBodyNoDate`,
				outOfCreditsRefusedBody: `${bs}.outOfCredits.refusedPersonalBody`,
				outOfCreditsPausedBody: `${bs}.outOfCredits.pausedPersonalBody`,
				outOfCreditsPausedBodyNoDate: `${bs}.outOfCredits.pausedPersonalBodyNoDate`,
				endingTitle: `${bs}.ending.personalTitle`,
				endingBody: `${bs}.ending.personalBody`
			}
		};
		const copy = computed(() => audienceCopy[audience.value ?? "team"]);
		const PLAN_LIFECYCLE_KINDS = /* @__PURE__ */ new Set([
			"planEnded",
			"ending",
			"planChange"
		]);
		const isLifecycleKind = computed(() => kind.value !== null && PLAN_LIFECYCLE_KINDS.has(kind.value));
		const isHiddenOnSection = computed(() => {
			if (__props.section === "billing") return !isLifecycleKind.value;
			return __props.section === "members" && workspaceType.value === "personal" && isLifecycleKind.value;
		});
		function planEndedCopy() {
			const date = planEndedDate.value;
			if (audience.value === "personal") {
				const plan = planName.value;
				const body = t(`${bs}.planEnded.personalBody`);
				return {
					title: date ? t(`${bs}.planEnded.personalTitle`, {
						plan,
						date
					}) : t(`${bs}.planEnded.personalTitleNoDate`, { plan }),
					ownerBody: body,
					memberBody: body
				};
			}
			if (!isSalesManagedPlan.value) return {
				title: date ? t(`${bs}.planEnded.teamTitle`, { date }) : t("workspacePanel.members.endedTeamTitle"),
				ownerBody: t(`${bs}.planEnded.teamBody`),
				memberBody: t(`${bs}.planEnded.teamMemberBody`)
			};
			const named = isEndedEnterprisePlan.value;
			return {
				title: date ? t(`${bs}.planEnded.${named ? "enterpriseTitle" : "planTitle"}`, { date }) : t(`workspacePanel.members.${named ? "endedEnterpriseTitle" : "endedPlanTitle"}`),
				ownerBody: t(`${bs}.planEnded.${named ? "enterpriseBody" : "salesBody"}`),
				memberBody: t(`${bs}.planEnded.salesMemberBody`)
			};
		}
		function planEndedAction() {
			if (planKind.value === "sales_managed") return canManage.value ? "contactSales" : null;
			return canOpenPlans.value ? "choosePlan" : null;
		}
		const planEndedView = () => {
			const copy = planEndedCopy();
			return {
				muted: true,
				title: copy.title,
				body: canManage.value ? copy.ownerBody : copy.memberBody,
				action: planEndedAction(),
				dismissible: true
			};
		};
		const outOfCreditsBody = (key, noDateKey) => refillDate.value ? t(key, { date: refillDate.value }) : t(noDateKey);
		const pausedView = () => {
			const paused = pausedBannerCopy(canManageBilling.value);
			return {
				muted: paused.muted,
				title: t(paused.titleKey),
				body: t(paused.bodyKey),
				action: paused.action,
				dismissible: false
			};
		};
		function pastDueBodyKey() {
			if (audience.value === "personal") return `${bs}.outOfCredits.pastDuePersonalBody`;
			return canManageBilling.value ? `${bs}.outOfCredits.pastDueBody` : `${bs}.outOfCredits.pastDueMemberBody`;
		}
		const pastDueView = () => ({
			muted: false,
			title: t(`${bs}.outOfCredits.title`),
			body: t(pastDueBodyKey()),
			action: canManageBilling.value ? "updatePayment" : null,
			dismissible: true
		});
		function refusedOutOfCreditsBody() {
			const denial = topUpDenial.value;
			if (isMemberTopUpDenial(denial)) return outOfCreditsBody(`${bs}.outOfCredits.memberBody`, `${bs}.outOfCredits.memberBodyNoDate`);
			if (denial === "topup_purchases_paused") return outOfCreditsBody(copy.value.outOfCreditsPausedBody, copy.value.outOfCreditsPausedBodyNoDate);
			return t(copy.value.outOfCreditsRefusedBody);
		}
		const outOfCreditsView = () => {
			if (runDeniedPaymentPastDue.value) return pastDueView();
			if (isTopUpDeniedPastDue(topUpDenial.value)) return pastDueView();
			if (canTopUp.value) return {
				muted: false,
				title: t(`${bs}.outOfCredits.title`),
				body: outOfCreditsBody(copy.value.outOfCreditsBody, copy.value.outOfCreditsBodyNoDate),
				action: "addCredits",
				dismissible: true
			};
			if (!hasResolvedCapabilities.value) return null;
			return {
				muted: false,
				title: t(`${bs}.outOfCredits.title`),
				body: refusedOutOfCreditsBody(),
				action: null,
				dismissible: true
			};
		};
		const enterpriseEndingView = () => ({
			muted: true,
			title: t(`${bs}.ending.enterpriseTitle`, { date: planEndDate.value }),
			body: canManage.value ? t(`${bs}.ending.enterpriseBody`) : t(`${bs}.ending.memberBody`),
			action: canManage.value ? "contactSales" : null,
			dismissible: false
		});
		const selfServeEndingView = () => ({
			muted: true,
			title: t(copy.value.endingTitle, {
				plan: planName.value,
				date: planEndDate.value
			}),
			body: canManage.value ? t(copy.value.endingBody) : t(`${bs}.ending.memberBody`),
			action: canManage.value && canReactivatePlan.value ? "reactivate" : null,
			dismissible: false
		});
		const endingView = () => isEnterprisePlan.value ? enterpriseEndingView() : selfServeEndingView();
		const planChangeView = () => canShowScheduledChange.value ? {
			muted: true,
			title: t(`${bs}.planChange.title`, {
				plan: scheduledPlanName.value,
				date: longDate(scheduledChange.value?.effective_at)
			}),
			body: t(`${bs}.planChange.body`),
			action: null,
			dismissible: true
		} : null;
		const bannerViews = {
			paused: pausedView,
			planEnded: planEndedView,
			outOfCredits: outOfCreditsView,
			ending: endingView,
			planChange: planChangeView
		};
		function forBillingTab(view) {
			return {
				...view,
				dismissible: false
			};
		}
		const banner = computed(() => {
			if (!kind.value || isHiddenOnSection.value) return null;
			const view = bannerViews[kind.value]();
			return view && __props.section === "billing" ? forBillingTab(view) : view;
		});
		function handleAddCredits() {
			showTopUpCreditsDialog();
		}
		function handleContactSales() {
			window.open(ENTERPRISE_URL, "_blank", "noopener,noreferrer");
		}
		return (_ctx, _cache) => {
			return banner.value ? (openBlock(), createElementBlock("div", _hoisted_1, [createBaseVNode("div", _hoisted_2, [createBaseVNode("div", _hoisted_3, [createBaseVNode("div", _hoisted_4, [createBaseVNode("i", { class: normalizeClass(banner.value.muted ? "icon-[lucide--circle-alert] text-muted-foreground" : "icon-[lucide--triangle-alert] text-warning") }, null, 2), createBaseVNode("span", _hoisted_5, toDisplayString(banner.value.title), 1)]), createBaseVNode("p", _hoisted_6, toDisplayString(banner.value.body), 1)]), banner.value.dismissible || banner.value.action ? (openBlock(), createElementBlock("div", _hoisted_7, [banner.value.dismissible ? (openBlock(), createBlock(unref(Button_default), {
				key: 0,
				variant: "textonly",
				size: "lg",
				onClick: unref(dismiss)
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingStatus.outOfCredits.dismiss")), 1)]),
				_: 1
			}, 8, ["onClick"])) : createCommentVNode("", true), banner.value.action === "addCredits" ? (openBlock(), createBlock(unref(Button_default), {
				key: 1,
				variant: "secondary",
				size: "lg",
				"data-dd-action-name": unref(BILLING_ACTION_NAME).addCreditsStatusBanner,
				onClick: handleAddCredits
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingStatus.outOfCredits.addCredits")), 1)]),
				_: 1
			}, 8, ["data-dd-action-name"])) : banner.value.action === "reactivate" ? (openBlock(), createBlock(unref(Button_default), {
				key: 2,
				variant: "secondary",
				size: "lg",
				loading: unref(isResubscribing),
				onClick: unref(handleResubscribe)
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingStatus.ending.reactivate")), 1)]),
				_: 1
			}, 8, ["loading", "onClick"])) : banner.value.action === "choosePlan" ? (openBlock(), createBlock(unref(Button_default), mergeProps({ key: 3 }, unref(plansButton), {
				variant: "inverted",
				size: "lg",
				class: "no-underline",
				onClick: unref(openPlans)
			}), {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.plan.actions.choosePlan")) + " ", 1), _cache[0] || (_cache[0] = createBaseVNode("i", {
					class: "icon-[lucide--arrow-up-right]",
					"aria-hidden": "true"
				}, null, -1))]),
				_: 1
			}, 16, ["onClick"])) : banner.value.action === "contactSales" ? (openBlock(), createBlock(unref(Button_default), {
				key: 4,
				variant: "secondary",
				size: "lg",
				onClick: handleContactSales
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingStatus.ending.contactSales")), 1)]),
				_: 1
			})) : banner.value.action === "updatePayment" ? (openBlock(), createBlock(unref(Button_default), {
				key: 5,
				variant: "inverted",
				size: "lg",
				loading: unref(isUpdatingPayment),
				onClick: unref(updatePayment)
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingStatus.updatePayment")), 1)]),
				_: 1
			}, 8, ["loading", "onClick"])) : createCommentVNode("", true)])) : createCommentVNode("", true)])])) : createCommentVNode("", true);
		};
	}
});
export { useBillingBanner as n, BillingStatusBanner_default as t };
