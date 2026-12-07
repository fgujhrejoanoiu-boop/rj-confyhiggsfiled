import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, Bt as shallowRef, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, O as Fragment, P as computed, R as createElementBlock, U as createVNode, Zt as toDisplayString, et as mergeProps, ut as openBlock, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { t as BILLING_ACTION_NAME } from "./billingActionNames-DGXsWsp3.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { a as usePlanEnded, i as useBillingBanner, n as pausedBannerCopy, s as useLongDate, t as useResubscribe } from "./useResubscribe-CHfQWp9Q.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { n as isMemberTopUpDenial } from "./addCreditsAvailability-1elDhClm.js";
import { i as Dialog_default, n as DialogOverlay_default, r as DialogContent_default, t as DialogPortal_default } from "./DialogPortal-BgRcAZ6N.js";
import { t as DialogClose_default } from "./DialogClose-DqYiTGne.js";
import { t as DialogDescription_default } from "./DialogDescription-BrOcZ4WM.js";
import { n as DialogFooter_default } from "./useWorkspaceDialogs-DNpVkGxa.js";
import { t as DialogHeader_default } from "./DialogHeader-CFWuIUrk.js";
import { t as DialogTitle_default } from "./DialogTitle-B0XWzFI2.js";
import { E as formatPlanDate, S as usePlatformPlansLink, t as useBillingDialogs } from "./useBillingDialogs-djulJQA5.js";
import { t as useBillingContext } from "./useBillingContext-D5ZiGR-n.js";
import { n as ENTERPRISE_URL } from "./tierPricing-AAuYylEq.js";
import { t as useBillingCapabilities } from "./useBillingCapabilities-Bg_ipG6r.js";
import { n as usePaymentRecoveryDialog, t as isTopUpDeniedPastDue } from "./usePaymentRecoveryDialog-BoCzMu8P.js";
import { t as useScheduledPlanChange } from "./useScheduledPlanChange-o0IUjRuu.js";
import { t as useWorkspaceTierLabel } from "./useWorkspaceTierLabel-D8_xXK1Z.js";
import { t as useBillingUI } from "./useBillingUI-DOMMxmUz.js";
// packages/account-core/src/core/billing/billingTab/planLifecycle.ts
var PLAN_CONFIRM_CLOSED = { phase: "closed" };
/** The Stay on {plan} confirmation for a row whose status carries a scheduled change. */
function stayIntent(state) {
	if (state.kind !== "active" || state.scheduledChange === null) return null;
	return {
		kind: "stay",
		planName: state.planName,
		targetPlanName: state.scheduledChange.planName,
		effectiveAt: state.scheduledChange.effectiveAt
	};
}
/** The Resume plan confirmation for a row whose plan is ending. */
function resumeIntent(state) {
	if (state.kind !== "ending") return null;
	return {
		kind: "resume",
		planName: state.planName,
		renewsAt: state.endsAt
	};
}
function reducePlanConfirm(state, event) {
	switch (event.type) {
		case "opened": return state.phase === "closed" ? {
			phase: "confirming",
			intent: event.intent
		} : state;
		case "submitted": return state.phase === "confirming" || state.phase === "refused" ? {
			phase: "submitting",
			intent: state.intent
		} : state;
		case "settled":
			if (state.phase !== "submitting") return state;
			return event.outcome.ok ? PLAN_CONFIRM_CLOSED : {
				phase: "refused",
				intent: state.intent,
				serverMessage: event.outcome.serverMessage
			};
		case "dismissed": return state.phase === "submitting" ? state : PLAN_CONFIRM_CLOSED;
	}
}
// src/platform/billing/components/billingTab/BillingPlanConfirmDialog.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = { class: "flex flex-col gap-2 px-4 py-2" };
var _hoisted_2$1 = {
	key: 0,
	role: "alert",
	class: "m-0 text-sm wrap-break-word text-destructive"
};
// src/platform/billing/components/billingTab/BillingPlanConfirmDialog.vue
var BillingPlanConfirmDialog_default = /* @__PURE__ */ defineComponent({
	__name: "BillingPlanConfirmDialog",
	props: /*@__PURE__*/ mergeModels({ run: { type: Function } }, {
		"modelValue": { required: true },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		const confirm = useModel(__props, "modelValue");
		const { t, locale } = useI18n();
		function dispatch(event) {
			confirm.value = reducePlanConfirm(confirm.value, event);
		}
		function copyFor(intent) {
			const key = "workspacePanel.billingTab.plan";
			if (intent.kind === "stay") {
				const date = formatPlanDate(intent.effectiveAt, locale.value, null);
				return {
					title: t(`${key}.stayConfirm.title`, { plan: intent.targetPlanName }),
					body: date ? t(`${key}.stayConfirm.body`, {
						current: intent.planName,
						date
					}) : t(`${key}.stayConfirm.bodyNoAmount`, { current: intent.planName }),
					confirm: t(`${key}.actions.stay`, { plan: intent.planName })
				};
			}
			return {
				title: t(`${key}.resumeConfirm.title`, { plan: intent.planName }),
				body: t(`${key}.resumeConfirm.body`, { date: formatPlanDate(intent.renewsAt, locale.value, null) }),
				confirm: t(`${key}.actions.resume`)
			};
		}
		const copy = computed(() => confirm.value.phase === "closed" ? {
			title: "",
			body: "",
			confirm: ""
		} : copyFor(confirm.value.intent));
		function onOpenChange(open) {
			if (!open) dispatch({ type: "dismissed" });
		}
		async function submit() {
			const current = confirm.value;
			if (current.phase !== "confirming" && current.phase !== "refused") return;
			dispatch({ type: "submitted" });
			dispatch({
				type: "settled",
				outcome: await __props.run(current.intent)
			});
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(Dialog_default), {
				open: confirm.value.phase !== "closed",
				"onUpdate:open": onOpenChange
			}, {
				default: withCtx(() => [createVNode(unref(DialogPortal_default), null, {
					default: withCtx(() => [createVNode(unref(DialogOverlay_default)), confirm.value.phase !== "closed" ? (openBlock(), createBlock(unref(DialogContent_default), {
						key: 0,
						size: "sm",
						"data-testid": "billing-plan-confirm"
					}, {
						default: withCtx(() => [
							createVNode(unref(DialogHeader_default), null, {
								default: withCtx(() => [createVNode(unref(DialogTitle_default), null, {
									default: withCtx(() => [createTextVNode(toDisplayString(copy.value.title), 1)]),
									_: 1
								}), createVNode(unref(DialogClose_default), { "aria-label": _ctx.$t("g.close") }, null, 8, ["aria-label"])]),
								_: 1
							}),
							createBaseVNode("div", _hoisted_1$1, [createVNode(unref(DialogDescription_default), null, {
								default: withCtx(() => [createTextVNode(toDisplayString(copy.value.body), 1)]),
								_: 1
							}), confirm.value.phase === "refused" ? (openBlock(), createElementBlock("p", _hoisted_2$1, toDisplayString(confirm.value.serverMessage ?? _ctx.$t("workspacePanel.billingTab.plan.lifecycleRefused")), 1)) : createCommentVNode("", true)]),
							createVNode(unref(DialogFooter_default), null, {
								default: withCtx(() => [createVNode(unref(Button_default), {
									variant: "secondary",
									loading: confirm.value.phase === "submitting",
									onClick: submit
								}, {
									default: withCtx(() => [createTextVNode(toDisplayString(copy.value.confirm), 1)]),
									_: 1
								}, 8, ["loading"])]),
								_: 1
							})
						]),
						_: 1
					})) : createCommentVNode("", true)]),
					_: 1
				})]),
				_: 1
			}, 8, ["open"]);
		};
	}
});
// src/platform/billing/components/settings/BillingStatusBanner.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = {
	role: "status",
	class: "flex flex-col gap-3 rounded-xl border border-border bg-background p-4 @2xl:flex-row @2xl:items-center @2xl:gap-2"
};
var _hoisted_2 = { class: "flex min-w-0 flex-1 flex-col gap-1" };
var _hoisted_3 = { class: "flex items-center gap-2" };
var _hoisted_4 = { class: "text-sm text-foreground" };
var _hoisted_5 = { class: "m-0 pl-6 text-sm text-muted-foreground" };
var _hoisted_6 = {
	key: 0,
	class: "flex shrink-0 flex-wrap items-center gap-2 pl-6 @2xl:pl-0"
};
var bs = "workspacePanel.billingStatus";
var PLANS_CREATOR_ONLY = "not_original_owner";
// src/platform/billing/components/settings/BillingStatusBanner.vue
var BillingStatusBanner_default = /* @__PURE__ */ defineComponent({
	inheritAttrs: false,
	__name: "BillingStatusBanner",
	props: { section: {} },
	setup(__props) {
		const { t } = useI18n();
		const { longDate } = useLongDate();
		const { nextCreditRefillAt, subscription } = useBillingContext();
		const { permissions, canReactivatePlan, workspaceType } = useBillingUI();
		const { canTopUp, topUpDenial, hasResolvedCapabilities, canManageBilling, canOpenPlans, openPlansDenial, planKind, runDeniedPaymentPastDue } = useBillingCapabilities();
		const { kind: overallKind, lifecycleKind, audience, dismiss } = useBillingBanner();
		const kind = computed(() => __props.section === "billing" ? lifecycleKind.value : overallKind.value);
		const { formatTierName } = useWorkspaceTierLabel();
		const { isResubscribing, handleResubscribe } = useResubscribe();
		const resumeConfirm = shallowRef(PLAN_CONFIRM_CLOSED);
		const { scheduledChange, planNameWithPeriod: scheduledPlanName, isDisplayable: canShowScheduledChange } = useScheduledPlanChange();
		const { showTopUpCreditsDialog } = useBillingDialogs();
		const { updatePayment, isUpdatingPayment } = usePaymentRecoveryDialog();
		const { button: plansButton, open: openPlans } = usePlatformPlansLink();
		const { isSalesManagedPlan, isEnterprisePlan: isEndedEnterprisePlan } = usePlanEnded();
		const canManage = computed(() => permissions.value.canManageSubscription);
		const contactSalesVariant = computed(() => kind.value === "planEnded" ? "inverted" : "secondary");
		const isEnterprisePlan = computed(() => subscription.value?.tier === "ENTERPRISE");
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
				ownerBody: openPlansDenial.value === PLANS_CREATOR_ONLY ? t(`${bs}.planEnded.teamNotCreatorBody`) : t(`${bs}.planEnded.teamBody`),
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
		function openResumeConfirm() {
			const endDate = subscription.value?.endDate;
			if (!endDate) return;
			resumeConfirm.value = reducePlanConfirm(resumeConfirm.value, {
				type: "opened",
				intent: {
					kind: "resume",
					planName: planName.value,
					renewsAt: endDate
				}
			});
		}
		function handleContactSales() {
			window.open(ENTERPRISE_URL, "_blank", "noopener,noreferrer");
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock(Fragment, null, [banner.value ? (openBlock(), createElementBlock("div", mergeProps({ key: 0 }, _ctx.$attrs, { class: "@container" }), [createBaseVNode("div", _hoisted_1, [createBaseVNode("div", _hoisted_2, [createBaseVNode("div", _hoisted_3, [createBaseVNode("i", { class: normalizeClass(banner.value.muted ? "icon-[lucide--circle-alert] text-muted-foreground" : "icon-[lucide--triangle-alert] text-warning") }, null, 2), createBaseVNode("span", _hoisted_4, toDisplayString(banner.value.title), 1)]), createBaseVNode("p", _hoisted_5, toDisplayString(banner.value.body), 1)]), banner.value.dismissible || banner.value.action ? (openBlock(), createElementBlock("div", _hoisted_6, [banner.value.dismissible ? (openBlock(), createBlock(unref(Button_default), {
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
				onClick: openResumeConfirm
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingStatus.ending.reactivate")), 1)]),
				_: 1
			}, 8, ["loading"])) : banner.value.action === "choosePlan" ? (openBlock(), createBlock(unref(Button_default), mergeProps({ key: 3 }, unref(plansButton), {
				variant: "inverted",
				size: "lg",
				class: "no-underline",
				onClick: unref(openPlans)
			}), {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.plan.actions.choosePlan")) + " ", 1), _cache[1] || (_cache[1] = createBaseVNode("i", {
					class: "icon-[lucide--arrow-up-right]",
					"aria-hidden": "true"
				}, null, -1))]),
				_: 1
			}, 16, ["onClick"])) : banner.value.action === "contactSales" ? (openBlock(), createBlock(unref(Button_default), {
				key: 4,
				variant: contactSalesVariant.value,
				size: "lg",
				onClick: handleContactSales
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingStatus.ending.contactSales")), 1)]),
				_: 1
			}, 8, ["variant"])) : banner.value.action === "updatePayment" ? (openBlock(), createBlock(unref(Button_default), {
				key: 5,
				variant: "inverted",
				size: "lg",
				loading: unref(isUpdatingPayment),
				onClick: unref(updatePayment)
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingStatus.updatePayment")), 1)]),
				_: 1
			}, 8, ["loading", "onClick"])) : createCommentVNode("", true)])) : createCommentVNode("", true)])], 16)) : createCommentVNode("", true), createVNode(BillingPlanConfirmDialog_default, {
				modelValue: resumeConfirm.value,
				"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => resumeConfirm.value = $event),
				run: unref(handleResubscribe)
			}, null, 8, ["modelValue", "run"])], 64);
		};
	}
});
export { resumeIntent as a, reducePlanConfirm as i, BillingPlanConfirmDialog_default as n, stayIntent as o, PLAN_CONFIRM_CLOSED as r, BillingStatusBanner_default as t };
