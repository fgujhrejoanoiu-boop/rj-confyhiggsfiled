import "./rolldown-runtime-BRpiWFbD.js";
import { B as createSlots, Bt as shallowRef, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, St as watch, U as createVNode, Wt as toValue, Xt as normalizeStyle, Zt as toDisplayString, et as mergeProps, ft as renderList, ht as resolveDynamicComponent, mt as resolveComponent, pt as renderSlot, st as onMounted, ut as openBlock, vt as useId } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { a as TooltipTrigger_default, c as Tooltip_default, r as buttonVariants, s as TooltipContent_default, t as Button_default } from "./Button-CoT2AfEN.js";
import { t as Skeleton_default } from "./Skeleton-k1CFyvn_.js";
import { b as refreshBilling, u as paymentIntentSourceForAddCreditsClick } from "./checkoutJourney-DZjESAj8.js";
import { a as useBillingSdkStore, t as useBillingContext } from "./useBillingContext-D5ZiGR-n.js";
import { A as isAutoTopUpNotAvailable, C as CONTACT_SALES_URL, D as planRowAction, E as formatPlanDate, O as autoTopUpOffView, S as usePlatformPlansLink, _ as planDateLine, b as usePlatformBillingLink, d as usePrefetchAddCreditsAutoTopUpOffer, f as useBillingAutoTopUpCard, g as pendingUsageLine, h as formatWholeCredits, k as deriveAutoTopUpSection, m as centsToCredits, p as reportSavedPaymentMethodsReadFailure, s as useTopUpPlanCreditCopy, t as useBillingDialogs, u as platformAutoTopUpPath, v as planUsedPercent, w as deriveBillingTabLoad, y as splitPlanOfPool } from "./useBillingDialogs-djulJQA5.js";
import { t as productLink } from "./productLink-CktLr1mG.js";
import { t as useExternalLink } from "./useExternalLink-NF1bMG6w.js";
import { c as WorkspaceHeaderMenu_default, d as useMessageSupport, n as pausedBannerCopy, p as cloudCreditBannersAllowed, r as usePausedBanner, s as useLongDate } from "./useResubscribe-CHfQWp9Q.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { a as resumeIntent, i as reducePlanConfirm, n as BillingPlanConfirmDialog_default, o as stayIntent, r as PLAN_CONFIRM_CLOSED, t as BillingStatusBanner_default } from "./BillingStatusBanner-BuhTaeV1.js";
import { Qn as useAsyncState, Qr as useIntervalFn, Un as computedAsync, Wn as createReusableTemplate, rr as useDocumentVisibility } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { l as billingApi, t as useBillingCapabilities } from "./useBillingCapabilities-Bg_ipG6r.js";
import { t as useWorkspaceIdentity } from "./workspaceIdentity-BwPVoJEf.js";
import { t as delay } from "./delay-B4tJnmgk.js";
import { k as WorkspaceApiError, t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { n as isMemberTopUpDenial, t as addCreditsAvailability } from "./addCreditsAvailability-1elDhClm.js";
import { a as deriveCreditsCard, i as addCreditsEmphasis, n as useCreditsCardCopy, r as useBillingPlanRow } from "./useCreditsCardCopy-Bt_aJwLY.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { t as CheckoutButton_default } from "./CheckoutButton-iq1w_Y8V.js";
import { t as TooltipProvider_default } from "./TooltipProvider-Brr5ATFC.js";
import { t as getPlanCreditGrant } from "./planCreditGrant-W9YXtOA1.js";
import { n as useRefreshBillingOnReturn, t as useAutoTopUpCardViewed } from "./useAutoTopUpCardViewed-D0MmeZUp.js";
import { a as formatUsdFromCents, i as formatCreditsFromCents, t as centsToCredits$1 } from "./creditsUtil-j6J0cDdw.js";
import { t as useWorkspaceTierLabel } from "./useWorkspaceTierLabel-D8_xXK1Z.js";
import { t as useBillingUI } from "./useBillingUI-DOMMxmUz.js";
import { n as usePaymentRecoveryDialog, t as isTopUpDeniedPastDue } from "./usePaymentRecoveryDialog-BoCzMu8P.js";
import { t as useSubscriptionPaymentRecovery } from "./useSubscriptionPaymentRecovery-IQfE7BCS.js";
// packages/account-core/src/core/billing/billingTab/planCheckoutBanner.ts
/** The Billing-tab plan banner for a served `checkout_state`. */
function planCheckoutBannerFor(operation) {
	switch (operation.checkout_state) {
		case "verify_payment": return {
			kind: "verifyPayment",
			opId: operation.id,
			actionUrl: operation.action_url ?? null
		};
		case "payment_received": return {
			kind: "paymentReceived",
			opId: operation.id
		};
		default: return null;
	}
}
// packages/account-core/src/core/billing/billingTab/planNotStartedBanner.ts
/** The Billing-tab banner for a served unfinished first plan payment, once its operation is read; Cloud only. */
function planNotStartedBannerFor({ isCloud, recovery, planTier, paymentPage }) {
	if (!isCloud || !recovery || paymentPage.kind === "loading") return null;
	return {
		planTier,
		paymentPage
	};
}
// packages/account-core/src/core/billing/billingTab/topupCheckoutBanner.ts
var RANKED_KINDS = [
	"failed",
	"creditsApplying",
	"processing"
];
function servedPaymentAmount(cents) {
	return cents !== null && Number.isSafeInteger(cents) && cents >= 0 ? cents : null;
}
function bannerForCheckout(checkout, newestSessionId) {
	const sessionId = checkout.session_id;
	switch (checkout.state) {
		case "failed": return sessionId === newestSessionId ? {
			kind: "failed",
			sessionId,
			paymentAmountCents: servedPaymentAmount(checkout.payment_amount_cents)
		} : null;
		case "credits_applying": return {
			kind: "creditsApplying",
			sessionId
		};
		case "payment_processing": return {
			kind: "processing",
			sessionId
		};
		default: return null;
	}
}
function topupCheckoutBannerKey(banner) {
	return `${banner.sessionId}:${banner.kind}`;
}
/** The hosted top-up banner to show; a failed one only while newest. */
function selectTopupCheckoutBanner(snapshot, dismissed) {
	const banners = snapshot.checkouts.map((checkout) => bannerForCheckout(checkout, snapshot.newestSessionId)).filter((banner) => banner !== null && !dismissed.has(topupCheckoutBannerKey(banner)));
	for (const kind of RANKED_KINDS) {
		const banner = banners.find((candidate) => candidate.kind === kind);
		if (banner) return banner;
	}
	return null;
}
// packages/account-core/src/core/billing/billingTab/autoTopUpBanner.ts
/** The auto top-up banner for a served failed auto top-up, shown only to who can manage it on an active plan. */
function deriveAutoTopUpBanner(input) {
	if (!input.enabled || !input.canManageAutoTopUp) return null;
	if (input.isPaused || !input.hasActivePlan) return null;
	if (input.status !== "failed") return null;
	return input.disabledReason === "consecutive_declines" ? "autoTopUpOff" : "autoTopUpFailed";
}
// packages/account-core/src/core/billing/billingTab/creditBanner.ts
/** The credit banner: a served auto top-up banner first, then out of credits, then low credits, each until dismissed. */
function deriveLocalCreditBanner(input) {
	if (!input.unifiedBillingSettingsEnabled) return null;
	if (input.autoTopUp) return input.autoTopUp;
	if (input.isCloud && !cloudCreditBannersAllowed(input.subscriptionState, input.isActive)) return null;
	if (input.hasFunds === false && !input.outOfCreditsDismissed) return "outOfCredits";
	if (input.lowBalance === true && !input.lowCreditsDismissed) return "lowCredits";
	return null;
}
// packages/account-ui/src/billing/tab/planRowCopy.ts
/** The plan row's title and status line for a served plan state. */
function planRowText(state, copy, locale, canManageSubscription) {
	const status = statusLine(state, copy, locale, canManageSubscription);
	return {
		title: titleFor(state, copy),
		line: canManageSubscription ? status : [status, copy.managedByOwner].filter(Boolean).join(" ")
	};
}
function titleFor(state, copy) {
	switch (state.kind) {
		case "noPlan": return copy.noPlanTitle;
		case "unknown": return copy.unknownTitle;
		case "ended": return state.planName ?? (state.salesManaged ? copy.salesManagedTitle : copy.unknownTitle);
		case "salesManaged": return state.planName ?? copy.salesManagedTitle;
		default: return state.planName;
	}
}
function statusLine(state, copy, locale, canManageSubscription) {
	switch (state.kind) {
		case "activating": return copy.activating(state.planName);
		case "active": return activeLine(state, copy, locale);
		case "paused": return copy.paused;
		case "noPlan": return canManageSubscription ? noPlanLine(state, copy) : "";
		case "salesManaged": return salesManagedLine(state, copy, locale);
		case "ending": return copy.ending(formatPlanDate(state.endsAt, locale, state.cadence));
		case "ended": return endedLine(state, copy, locale);
		default: return "";
	}
}
function salesManagedLine(state, copy, locale) {
	if (!state.renewsAt) return copy.salesManagedLine;
	return copy.salesManagedRenews(formatPlanDate(state.renewsAt, locale, state.cadence));
}
function endedLine(state, copy, locale) {
	if (!state.endedAt) return copy.endedNoDate;
	return copy.ended(formatPlanDate(state.endedAt, locale, state.cadence));
}
function activeLine(state, copy, locale) {
	const date = formatPlanDate(state.nextInvoice, locale, state.cadence);
	const billed = state.cadence === "monthly" ? copy.activeMonthly(date) : copy.activeYearly(date);
	if (!state.scheduledChange) return billed;
	return `${billed} ${copy.scheduledChange(state.scheduledChange.planName, formatPlanDate(state.scheduledChange.effectiveAt, locale, state.cadence))}`;
}
function noPlanLine(state, copy) {
	if (!state.freeRuns) return copy.noPlanLine;
	return state.freeRuns.remaining > 0 ? copy.freeRunsLeft(state.freeRuns.remaining, state.freeRuns.total) : copy.freeRunsUsed(state.freeRuns.total);
}
// packages/account-ui/src/billing/tab/BillingPlanRow.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$10 = { class: "flex min-w-0 flex-col gap-1" };
// packages/account-ui/src/billing/tab/BillingPlanRow.vue
var BillingPlanRow_default = /* @__PURE__ */ defineComponent({
	__name: "BillingPlanRow",
	props: {
		state: {},
		action: {},
		copy: {},
		locale: {},
		canManageSubscription: { type: Boolean },
		salesVariant: { default: "secondary" },
		addCreditsVariant: { default: "secondary" },
		classes: {}
	},
	emits: ["action"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const text = computed(() => planRowText(__props.state, __props.copy, __props.locale, __props.canManageSubscription));
		const actionVariant = computed(() => {
			if (__props.action === "contactSales") return __props.salesVariant;
			return __props.action === "manage" || __props.addCreditsVariant === "inverted" ? "secondary" : "inverted";
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("section", {
				class: normalizeClass(unref(cn)("flex items-center justify-between gap-4 rounded-xl border border-border px-5 py-4", __props.classes?.root)),
				"data-testid": "billing-plan-row"
			}, [createBaseVNode("div", _hoisted_1$10, [createBaseVNode("h3", { class: normalizeClass(unref(cn)("m-0 text-sm font-semibold wrap-break-word text-foreground", __props.classes?.title)) }, toDisplayString(text.value.title), 3), text.value.line ? (openBlock(), createElementBlock("p", {
				key: 0,
				class: normalizeClass(unref(cn)("m-0 text-sm wrap-break-word text-muted-foreground", __props.classes?.line)),
				"data-testid": "billing-plan-line"
			}, toDisplayString(text.value.line), 3)) : createCommentVNode("", true)]), createBaseVNode("div", { class: normalizeClass(unref(cn)("flex shrink-0 items-center gap-2", __props.classes?.actions)) }, [renderSlot(_ctx.$slots, "leading"), __props.action ? renderSlot(_ctx.$slots, "action", {
				action: __props.action,
				label: __props.copy.actions[__props.action],
				variant: actionVariant.value
			}, () => [createVNode(CheckoutButton_default, {
				variant: actionVariant.value,
				size: "md",
				class: "shrink-0",
				onClick: _cache[0] || (_cache[0] = ($event) => emit("action", __props.action))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(__props.copy.actions[__props.action]) + " ", 1), _cache[1] || (_cache[1] = createBaseVNode("i", {
					class: "icon-[lucide--arrow-up-right]",
					"aria-hidden": "true"
				}, null, -1))]),
				_: 1
			}, 8, ["variant"])], void 0, 0) : createCommentVNode("", true)], 2)], 2);
		};
	}
});
// packages/account-ui/src/billing/tab/AddCreditsAction.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$9 = { key: 0 };
var _hoisted_2$7 = ["id"];
// packages/account-ui/src/billing/tab/AddCreditsAction.vue
var AddCreditsAction_default = /* @__PURE__ */ defineComponent({
	__name: "AddCreditsAction",
	props: {
		availability: {},
		reason: { default: null },
		variant: {},
		size: {},
		buttonClass: {},
		reasonClass: {}
	},
	emits: ["click"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const reasonId = useId();
		return (_ctx, _cache) => {
			return __props.availability.kind !== "hidden" ? (openBlock(), createElementBlock("div", _hoisted_1$9, [createVNode(CheckoutButton_default, {
				variant: __props.variant,
				size: __props.size,
				class: normalizeClass(__props.buttonClass),
				disabled: __props.availability.kind === "disabled",
				"aria-describedby": __props.reason ? unref(reasonId) : void 0,
				onClick: _cache[0] || (_cache[0] = ($event) => emit("click"))
			}, {
				default: withCtx(() => [renderSlot(_ctx.$slots, "default")]),
				_: 3
			}, 8, [
				"variant",
				"size",
				"class",
				"disabled",
				"aria-describedby"
			]), __props.reason ? (openBlock(), createElementBlock("p", {
				key: 0,
				id: unref(reasonId),
				class: normalizeClass(unref(cn)("m-0 text-muted-foreground", __props.reasonClass))
			}, toDisplayString(__props.reason), 11, _hoisted_2$7)) : createCommentVNode("", true)])) : createCommentVNode("", true);
		};
	}
});
// packages/account-ui/src/billing/tab/BillingInfoTip.vue
var BillingInfoTip_default = /* @__PURE__ */ defineComponent({
	__name: "BillingInfoTip",
	props: {
		text: {},
		label: {}
	},
	setup(__props) {
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(Tooltip_default), { "open-on-click": "" }, {
				default: withCtx(() => [createVNode(unref(TooltipTrigger_default), { "as-child": "" }, {
					default: withCtx(() => [createVNode(CheckoutButton_default, {
						"aria-label": __props.label ?? __props.text,
						variant: "muted-textonly",
						size: "icon-sm",
						class: "cursor-help hover:bg-transparent"
					}, {
						default: withCtx(() => [..._cache[0] || (_cache[0] = [createBaseVNode("i", {
							class: "icon-[lucide--info] size-3.5",
							"aria-hidden": "true"
						}, null, -1)])]),
						_: 1
					}, 8, ["aria-label"])]),
					_: 1
				}), createVNode(unref(TooltipContent_default), null, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.text), 1)]),
					_: 1
				})]),
				_: 1
			});
		};
	}
});
// packages/account-ui/src/billing/tab/BillingCreditsBalance.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$8 = { class: "flex min-w-0 flex-col gap-2" };
var _hoisted_2$6 = { class: "text-sm text-muted-foreground" };
// packages/account-ui/src/billing/tab/BillingCreditsBalance.vue
var BillingCreditsBalance_default = /* @__PURE__ */ defineComponent({
	__name: "BillingCreditsBalance",
	props: {
		state: {},
		planCreditNote: {},
		copy: {},
		locale: {},
		classes: {}
	},
	emits: ["retry"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const available = computed(() => __props.state.kind === "unavailable" ? "—" : formatWholeCredits(centsToCredits(__props.state.availableCents), __props.locale));
		const overdrawnLine = computed(() => {
			if (__props.state.kind === "unavailable") return null;
			const overdrawn = centsToCredits(-__props.state.availableCents);
			return overdrawn > 0 ? __props.copy.overdrawn(formatWholeCredits(overdrawn, __props.locale), overdrawn) : null;
		});
		const pendingUsage = computed(() => __props.state.kind === "plan" ? pendingUsageLine(__props.state.pendingChargesCents, __props.copy, __props.locale) : void 0);
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$8, [
				createBaseVNode("span", _hoisted_2$6, toDisplayString(__props.copy.available), 1),
				createBaseVNode("span", {
					class: normalizeClass(unref(cn)("text-2xl font-medium text-foreground", __props.state.kind === "unavailable" && "text-muted-foreground", __props.classes?.available)),
					"data-testid": "billing-credits-available"
				}, toDisplayString(available.value), 3),
				__props.state.kind === "unavailable" ? (openBlock(), createElementBlock("p", {
					key: 0,
					class: normalizeClass(unref(cn)("m-0 flex items-center gap-1 text-sm text-muted-foreground", __props.classes?.note)),
					role: "alert"
				}, [createTextVNode(toDisplayString(__props.copy.unavailable) + " ", 1), renderSlot(_ctx.$slots, "retry", { label: __props.copy.tryAgain }, () => [createVNode(CheckoutButton_default, {
					variant: "link",
					size: "sm",
					onClick: _cache[0] || (_cache[0] = ($event) => emit("retry"))
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.copy.tryAgain), 1)]),
					_: 1
				})])], 2)) : overdrawnLine.value ? (openBlock(), createElementBlock("p", {
					key: 1,
					class: normalizeClass(unref(cn)("m-0 text-sm text-muted-foreground", __props.classes?.note))
				}, toDisplayString(overdrawnLine.value), 3)) : pendingUsage.value ? (openBlock(), createElementBlock("p", {
					key: 2,
					class: normalizeClass(unref(cn)("m-0 text-sm text-muted-foreground", __props.classes?.note))
				}, toDisplayString(pendingUsage.value), 3)) : createCommentVNode("", true),
				__props.planCreditNote ? (openBlock(), createElementBlock("p", {
					key: 3,
					class: normalizeClass(unref(cn)("m-0 text-sm text-muted-foreground", __props.classes?.note)),
					"data-testid": "billing-credits-plan-note"
				}, toDisplayString(__props.planCreditNote), 3)) : createCommentVNode("", true)
			]);
		};
	}
});
// packages/account-ui/src/billing/tab/BillingCreditsPlanCell.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$7 = { class: "flex items-center gap-1 text-sm text-muted-foreground" };
var _hoisted_2$5 = {
	key: 0,
	class: "text-sm text-muted-foreground",
	"data-testid": "billing-credits-plan"
};
var _hoisted_3$3 = { class: "font-semibold text-foreground" };
var _hoisted_4$2 = {
	key: 1,
	class: "text-sm font-semibold text-foreground",
	"data-testid": "billing-credits-plan"
};
var _hoisted_5$2 = {
	key: 2,
	class: "flex flex-col gap-2 pt-2"
};
var _hoisted_6$1 = { class: "flex items-center justify-between gap-2 text-sm text-muted-foreground" };
var _hoisted_7$1 = { "data-testid": "billing-credits-plan-date" };
var _hoisted_8$1 = {
	key: 0,
	"data-testid": "billing-credits-plan-used"
};
var _hoisted_9$1 = ["aria-label", "aria-valuenow"];
// packages/account-ui/src/billing/tab/BillingCreditsPlanCell.vue
var BillingCreditsPlanCell_default = /* @__PURE__ */ defineComponent({
	__name: "BillingCreditsPlanCell",
	props: {
		plan: {},
		copy: {},
		locale: {},
		classes: {}
	},
	setup(__props) {
		const remaining = computed(() => formatWholeCredits(centsToCredits(__props.plan.planCents), __props.locale));
		const planOfPool = computed(() => __props.plan.planPoolCredits ? splitPlanOfPool(__props.copy.planOfPool, formatWholeCredits(__props.plan.planPoolCredits, __props.locale)) : null);
		const usedPercent = computed(() => planUsedPercent(__props.plan));
		const dateLine = computed(() => planDateLine(__props.plan, __props.copy, __props.locale));
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", { class: normalizeClass(unref(cn)("flex flex-1 flex-col gap-2 border-r border-border px-5 py-4", __props.classes?.root)) }, [
				createBaseVNode("span", _hoisted_1$7, [createTextVNode(toDisplayString(__props.copy.plan) + " ", 1), createVNode(BillingInfoTip_default, { text: __props.copy.planTooltip }, null, 8, ["text"])]),
				planOfPool.value ? (openBlock(), createElementBlock("span", _hoisted_2$5, [
					createTextVNode(toDisplayString(planOfPool.value.before), 1),
					createBaseVNode("span", _hoisted_3$3, toDisplayString(remaining.value), 1),
					createTextVNode(toDisplayString(planOfPool.value.after), 1)
				])) : (openBlock(), createElementBlock("span", _hoisted_4$2, toDisplayString(remaining.value), 1)),
				dateLine.value || usedPercent.value !== null ? (openBlock(), createElementBlock("div", _hoisted_5$2, [createBaseVNode("div", _hoisted_6$1, [createBaseVNode("span", _hoisted_7$1, toDisplayString(dateLine.value), 1), usedPercent.value !== null ? (openBlock(), createElementBlock("span", _hoisted_8$1, toDisplayString(__props.copy.planUsed(usedPercent.value)), 1)) : createCommentVNode("", true)]), usedPercent.value !== null ? (openBlock(), createElementBlock("div", {
					key: 0,
					role: "meter",
					"aria-label": __props.copy.plan,
					"aria-valuemin": "0",
					"aria-valuemax": "100",
					"aria-valuenow": usedPercent.value,
					class: normalizeClass(unref(cn)("h-1 overflow-hidden rounded-full bg-accent", __props.classes?.meter))
				}, [createBaseVNode("div", {
					class: "h-full rounded-full bg-foreground",
					style: normalizeStyle({ width: `${usedPercent.value}%` })
				}, null, 4)], 10, _hoisted_9$1)) : createCommentVNode("", true)])) : createCommentVNode("", true)
			], 2);
		};
	}
});
// packages/account-ui/src/billing/tab/BillingCreditsTopUpCell.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$6 = { class: "flex items-center justify-between gap-4" };
var _hoisted_2$4 = { class: "flex flex-col gap-2" };
var _hoisted_3$2 = { class: "flex items-center gap-1 text-sm text-muted-foreground" };
var _hoisted_4$1 = {
	class: "text-sm font-semibold text-foreground",
	"data-testid": "billing-credits-top-up"
};
var _hoisted_5$1 = {
	key: 0,
	class: "text-xs text-muted-foreground"
};
// packages/account-ui/src/billing/tab/BillingCreditsTopUpCell.vue
var BillingCreditsTopUpCell_default = /* @__PURE__ */ defineComponent({
	__name: "BillingCreditsTopUpCell",
	props: {
		topUpCents: {},
		topUpInUse: { type: Boolean },
		copy: {},
		locale: {},
		rootClass: {}
	},
	setup(__props) {
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", { class: normalizeClass(unref(cn)("flex flex-1 flex-col gap-2 px-5 py-4", __props.rootClass)) }, [createBaseVNode("div", _hoisted_1$6, [createBaseVNode("div", _hoisted_2$4, [createBaseVNode("span", _hoisted_3$2, [createTextVNode(toDisplayString(__props.copy.topUp) + " ", 1), createVNode(BillingInfoTip_default, { text: __props.copy.topUpTooltip }, null, 8, ["text"])]), createBaseVNode("span", _hoisted_4$1, toDisplayString(unref(formatWholeCredits)(unref(centsToCredits)(__props.topUpCents), __props.locale)), 1)]), renderSlot(_ctx.$slots, "default")]), __props.topUpInUse ? (openBlock(), createElementBlock("span", _hoisted_5$1, toDisplayString(__props.copy.inUse), 1)) : createCommentVNode("", true)], 2);
		};
	}
});
// packages/account-ui/src/billing/tab/BillingCreditsCard.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$5 = {
	key: 0,
	class: "flex border-t border-border"
};
// packages/account-ui/src/billing/tab/BillingCreditsCard.vue
var BillingCreditsCard_default = /* @__PURE__ */ defineComponent({
	__name: "BillingCreditsCard",
	props: {
		state: {},
		addCredits: {},
		planCreditNote: {},
		copy: {},
		locale: {},
		addCreditsVariant: { default: "secondary" },
		classes: {}
	},
	emits: ["retry", "addCredits"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const [DefineAddCredits, ReuseAddCredits] = createReusableTemplate();
		const showAddCredits = computed(() => __props.addCredits.kind !== "hidden");
		const addCreditsReason = computed(() => __props.addCredits.kind === "disabled" ? __props.copy.addCreditsReason(__props.addCredits.reasonKey) : null);
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock(Fragment, null, [createVNode(unref(DefineAddCredits), null, {
				default: withCtx(() => [renderSlot(_ctx.$slots, "addCreditsAction", {
					availability: __props.addCredits,
					label: __props.copy.addCredits,
					reason: addCreditsReason.value,
					variant: __props.addCreditsVariant
				}, () => [createVNode(AddCreditsAction_default, {
					availability: __props.addCredits,
					reason: addCreditsReason.value,
					variant: __props.addCreditsVariant,
					size: "md",
					class: normalizeClass(unref(cn)("flex max-w-56 shrink-0 flex-col items-end gap-1", __props.classes?.addCredits)),
					"reason-class": "text-right text-xs",
					onClick: _cache[0] || (_cache[0] = ($event) => emit("addCredits"))
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.copy.addCredits), 1)]),
					_: 1
				}, 8, [
					"availability",
					"reason",
					"variant",
					"class"
				])])]),
				_: 3
			}), createVNode(unref(TooltipProvider_default), null, {
				default: withCtx(() => [createBaseVNode("section", {
					class: normalizeClass(unref(cn)("flex flex-col gap-3", __props.classes?.root)),
					"data-testid": "billing-credits-card"
				}, [createBaseVNode("h3", { class: normalizeClass(unref(cn)("m-0 flex items-center gap-1.5 text-base font-medium text-foreground", __props.classes?.title)) }, [createTextVNode(toDisplayString(__props.copy.title) + " ", 1), createVNode(BillingInfoTip_default, {
					text: __props.copy.rateTooltip,
					label: __props.copy.rateInfo
				}, null, 8, ["text", "label"])], 2), createBaseVNode("div", {
					class: normalizeClass(unref(cn)("flex flex-col rounded-xl border border-border", __props.classes?.surface)),
					"data-testid": "billing-credits-surface"
				}, [createBaseVNode("div", { class: normalizeClass(unref(cn)("flex items-start justify-between gap-4 px-5 py-4", __props.classes?.balance)) }, [createVNode(BillingCreditsBalance_default, {
					state: __props.state,
					"plan-credit-note": __props.planCreditNote,
					copy: __props.copy,
					locale: __props.locale,
					classes: {
						available: __props.classes?.available,
						note: __props.classes?.note
					},
					onRetry: _cache[1] || (_cache[1] = ($event) => emit("retry"))
				}, createSlots({ _: 2 }, [_ctx.$slots.retry ? {
					name: "retry",
					fn: withCtx(({ label }) => [renderSlot(_ctx.$slots, "retry", { label })]),
					key: "0"
				} : void 0]), 1032, [
					"state",
					"plan-credit-note",
					"copy",
					"locale",
					"classes"
				]), __props.state.kind === "noPlan" && showAddCredits.value ? (openBlock(), createBlock(unref(ReuseAddCredits), { key: 0 })) : createCommentVNode("", true)], 2), __props.state.kind === "plan" ? (openBlock(), createElementBlock("div", _hoisted_1$5, [createVNode(BillingCreditsPlanCell_default, {
					plan: __props.state,
					copy: __props.copy,
					locale: __props.locale,
					classes: {
						root: __props.classes?.planCell,
						meter: __props.classes?.planMeter
					}
				}, null, 8, [
					"plan",
					"copy",
					"locale",
					"classes"
				]), createVNode(BillingCreditsTopUpCell_default, {
					"top-up-cents": __props.state.topUpCents,
					"top-up-in-use": __props.state.topUpInUse,
					copy: __props.copy,
					locale: __props.locale,
					"root-class": __props.classes?.topUpCell
				}, {
					default: withCtx(() => [showAddCredits.value ? (openBlock(), createBlock(unref(ReuseAddCredits), { key: 0 })) : createCommentVNode("", true)]),
					_: 1
				}, 8, [
					"top-up-cents",
					"top-up-in-use",
					"copy",
					"locale",
					"root-class"
				])])) : createCommentVNode("", true)], 2)], 2)]),
				_: 3
			})], 64);
		};
	}
});
// packages/account-ui/src/billing/tab/autoTopUpCardView.ts
var SERVED_STATUSES = /* @__PURE__ */ new Set([
	"failed",
	"off",
	"on_hold",
	"paused_by_budget",
	"on"
]);
var KEYS = {
	failed: {
		status: "failed",
		action: "update_payment",
		actionLabel: "updatePayment"
	},
	turnedOff: {
		status: "turnedOff",
		action: "update_payment",
		actionLabel: "updatePayment"
	},
	off: {
		status: "off",
		action: "turn_on",
		actionLabel: "turnOn"
	},
	on_hold: {
		status: "onHold",
		action: "update_payment",
		actionLabel: "updatePayment"
	},
	paused_by_budget: {
		status: "limitReached",
		action: "manage",
		actionLabel: "manage"
	},
	maximumReached: {
		status: "maximumReached",
		action: "manage",
		actionLabel: "manage"
	},
	noPaymentMethod: {
		status: "off",
		action: "update_payment",
		actionLabel: "addPaymentMethod"
	},
	noDefaultPaymentMethod: {
		status: "off",
		action: "update_payment",
		actionLabel: "updatePayment"
	},
	on: {
		status: "on",
		action: "manage",
		actionLabel: "manage"
	}
};
/** The card's view for served settings; an unknown served status reads as off. */
function autoTopUpViewKey(settings, offView) {
	const { status } = settings;
	if (!SERVED_STATUSES.has(status)) return "off";
	if (status === "off") return offView;
	if (status === "failed" && settings.disabled_reason === "consecutive_declines") return "turnedOff";
	if (status === "paused_by_budget" && settings.monthly_budget_is_default) return "maximumReached";
	return status;
}
/** The status, action and lines the card shows for served settings. */
function autoTopUpCardView(settings, offView, copy, locale) {
	const key = autoTopUpViewKey(settings, offView);
	return {
		key,
		...KEYS[key],
		lines: linesFor(key, settings, copy, locale)
	};
}
var statusOnly = (key) => ({ copy }) => [{ text: copy[key] }];
var LINES$1 = {
	failed: statusOnly("failed"),
	turnedOff: statusOnly("turnedOff"),
	off: statusOnly("off"),
	noPaymentMethod: statusOnly("noPaymentMethod"),
	noDefaultPaymentMethod: statusOnly("noDefaultPaymentMethod"),
	on_hold: ({ rule, copy }) => [...rule, { text: copy.onHold }],
	paused_by_budget: ({ rule, copy, settings, budgetLine }) => [...rule, settings.paused_by_budget_remainder ? budgetLine(copy.pausedByRemainder, copy.pausedByRemainderNoDate) : budgetLine(copy.paused, copy.pausedNoDate)],
	maximumReached: ({ rule, copy, budgetLine }) => [...rule, budgetLine(copy.maximumReached, copy.maximumReachedNoDate)],
	on: ({ rule, copy, settings, locale, tooltip }) => settings.monthly_budget_cents === null ? rule : [...rule, {
		text: copy.limit(usd(settings.spent_this_cycle_cents, locale), usd(settings.monthly_budget_cents, locale)),
		tooltip
	}]
};
function linesFor(key, settings, copy, locale) {
	const resetsAt = settings.cycle_resets_at;
	const resetDay = resetsAt === null ? null : formatPlanDate(resetsAt, locale, "monthly");
	const tooltip = resetDay === null ? copy.limitTooltipNoDate : copy.limitTooltip(resetDay);
	return LINES$1[key]({
		settings,
		copy,
		locale,
		rule: ruleLines(settings, copy, locale),
		tooltip,
		budgetLine: (dated, undated) => ({
			text: resetDay === null ? undated : dated(resetDay),
			tooltip
		})
	});
}
function ruleLines({ target_credits: target, threshold_credits: threshold }, copy, locale) {
	if (target === null || threshold === null) return [];
	const credits = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
	return [{ text: copy.rule(credits.format(target), credits.format(threshold)) }];
}
function usd(cents, locale) {
	return new Intl.NumberFormat(locale, {
		style: "currency",
		currency: "USD",
		minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
		maximumFractionDigits: 2
	}).format(cents / 100);
}
// packages/account-ui/src/billing/tab/BillingBannerActionButton.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$4 = ["href", "data-variant"];
// packages/account-ui/src/billing/tab/BillingBannerActionButton.vue
var BillingBannerActionButton_default = /* @__PURE__ */ defineComponent({
	__name: "BillingBannerActionButton",
	props: {
		href: {},
		label: {},
		variant: {},
		size: {},
		loading: {
			type: Boolean,
			default: false
		}
	},
	emits: ["click"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		return (_ctx, _cache) => {
			return __props.href ? (openBlock(), createElementBlock("a", {
				key: 0,
				href: __props.href,
				target: "_blank",
				rel: "noopener",
				"data-variant": __props.variant,
				class: normalizeClass(unref(cn)(unref(buttonVariants)({
					variant: __props.variant,
					size: __props.size
				}), "shrink-0 no-underline")),
				onClick: _cache[0] || (_cache[0] = ($event) => emit("click"))
			}, [createTextVNode(toDisplayString(__props.label) + " ", 1), renderSlot(_ctx.$slots, "default")], 10, _hoisted_1$4)) : (openBlock(), createBlock(CheckoutButton_default, {
				key: 1,
				variant: __props.variant,
				size: __props.size,
				loading: __props.loading,
				class: "shrink-0",
				onClick: _cache[1] || (_cache[1] = ($event) => emit("click"))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(__props.label) + " ", 1), renderSlot(_ctx.$slots, "default")]),
				_: 3
			}, 8, [
				"variant",
				"size",
				"loading"
			]));
		};
	}
});
// packages/account-ui/src/billing/tab/BillingAutoTopUpLines.vue
var BillingAutoTopUpLines_default = /* @__PURE__ */ defineComponent({
	__name: "BillingAutoTopUpLines",
	props: {
		lines: {},
		lineClass: {}
	},
	setup(__props) {
		return (_ctx, _cache) => {
			return openBlock(true), createElementBlock(Fragment, null, renderList(__props.lines, (line) => {
				return openBlock(), createElementBlock("p", {
					key: line.text,
					class: normalizeClass(unref(cn)("m-0 flex items-center gap-1 text-sm text-muted-foreground", __props.lineClass)),
					"data-testid": "billing-auto-top-up-line"
				}, [createTextVNode(toDisplayString(line.text) + " ", 1), line.tooltip ? (openBlock(), createBlock(BillingInfoTip_default, {
					key: 0,
					text: line.tooltip
				}, null, 8, ["text"])) : createCommentVNode("", true)], 2);
			}), 128);
		};
	}
});
// packages/account-ui/src/billing/tab/BillingAutoTopUpCard.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$3 = { class: "flex flex-col gap-3" };
var _hoisted_2$3 = { class: "flex min-w-0 flex-col gap-1" };
var OPEN = "icon-[lucide--arrow-up-right]";
// packages/account-ui/src/billing/tab/BillingAutoTopUpCard.vue
var BillingAutoTopUpCard_default = /* @__PURE__ */ defineComponent({
	__name: "BillingAutoTopUpCard",
	props: {
		state: {},
		offView: {},
		setup: {},
		copy: {},
		locale: {},
		actionHref: { default: null },
		actionHidden: {
			type: Boolean,
			default: false
		},
		variants: {},
		classes: {}
	},
	emits: ["action", "retry"],
	setup(__props, { emit: __emit }) {
		const NEUTRAL = {
			border: "border-border",
			text: "text-muted-foreground"
		};
		const DANGER = {
			border: "border-destructive",
			text: "text-destructive"
		};
		const DOT = {
			failed: "bg-destructive",
			turnedOff: "bg-destructive",
			off: "bg-muted-foreground",
			on_hold: "bg-warning",
			paused_by_budget: "bg-warning",
			maximumReached: "bg-warning-background",
			noPaymentMethod: "bg-muted-foreground",
			noDefaultPaymentMethod: "bg-muted-foreground",
			on: "bg-success"
		};
		const DEFAULT_VARIANTS = {
			failed: "inverted",
			turnedOff: "inverted",
			off: "secondary",
			on_hold: "inverted",
			paused_by_budget: "secondary",
			maximumReached: "secondary",
			noPaymentMethod: "secondary",
			noDefaultPaymentMethod: "secondary",
			on: "secondary"
		};
		const emit = __emit;
		const view = computed(() => __props.state.kind === "loaded" ? autoTopUpCardView(__props.state.settings, __props.offView, __props.copy, __props.locale) : null);
		const tone = computed(() => view.value?.key === "failed" || view.value?.key === "turnedOff" ? DANGER : NEUTRAL);
		const actionVariant = computed(() => view.value ? __props.variants?.[view.value.key] ?? DEFAULT_VARIANTS[view.value.key] : void 0);
		return (_ctx, _cache) => {
			return !unref(isAutoTopUpNotAvailable)(__props.setup) ? (openBlock(), createElementBlock("section", {
				key: 0,
				class: normalizeClass(unref(cn)("flex flex-col", __props.classes?.root)),
				"data-testid": "billing-auto-top-up-card"
			}, [__props.state.kind === "loading" ? (openBlock(), createElementBlock("div", {
				key: 0,
				class: normalizeClass(unref(cn)("rounded-xl border border-border px-5 py-4", __props.classes?.card))
			}, [createBaseVNode("div", _hoisted_1$3, [createVNode(unref(Skeleton_default), { class: "h-4 w-1/5" }), createVNode(unref(Skeleton_default), { class: "h-4 w-1/2" })])], 2)) : __props.state.kind === "unavailable" ? (openBlock(), createElementBlock("p", {
				key: 1,
				class: normalizeClass(unref(cn)("m-0 flex items-center gap-1 rounded-xl border border-border px-5 py-4 text-sm text-muted-foreground", __props.classes?.card, __props.classes?.unavailable)),
				role: "alert"
			}, [createTextVNode(toDisplayString(__props.copy.unavailable) + " ", 1), renderSlot(_ctx.$slots, "retry", { label: __props.copy.tryAgain }, () => [createVNode(CheckoutButton_default, {
				variant: "link",
				size: "sm",
				onClick: _cache[0] || (_cache[0] = ($event) => emit("retry"))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(__props.copy.tryAgain), 1)]),
				_: 1
			})])], 2)) : view.value ? (openBlock(), createElementBlock("div", {
				key: 2,
				class: normalizeClass(unref(cn)("flex items-center justify-between gap-4 rounded-xl border px-5 py-4", tone.value.border, __props.classes?.card))
			}, [createBaseVNode("div", _hoisted_2$3, [createBaseVNode("h3", { class: normalizeClass(unref(cn)("m-0 flex items-center gap-2 text-sm font-medium text-foreground", __props.classes?.title)) }, [createTextVNode(toDisplayString(__props.copy.title) + " ", 1), createBaseVNode("span", {
				class: normalizeClass(unref(cn)("flex items-center gap-1 text-xs font-normal", tone.value.text, __props.classes?.status)),
				"data-testid": "billing-auto-top-up-status"
			}, [createBaseVNode("span", {
				class: normalizeClass(unref(cn)("size-1.75 rounded-full", DOT[view.value.key])),
				"aria-hidden": "true"
			}, null, 2), createTextVNode(" " + toDisplayString(__props.copy.status[view.value.status]), 1)], 2)], 2), createVNode(BillingAutoTopUpLines_default, {
				lines: view.value.lines,
				"line-class": __props.classes?.line
			}, null, 8, ["lines", "line-class"])]), !__props.actionHidden ? renderSlot(_ctx.$slots, "action", {
				action: view.value.action,
				label: __props.copy.actions[view.value.actionLabel],
				variant: actionVariant.value,
				icon: OPEN
			}, () => [createVNode(BillingBannerActionButton_default, {
				href: __props.actionHref,
				label: __props.copy.actions[view.value.actionLabel],
				variant: actionVariant.value,
				size: "md",
				class: normalizeClass(__props.classes?.action),
				onClick: _cache[1] || (_cache[1] = ($event) => emit("action", view.value.action))
			}, {
				default: withCtx(() => [createBaseVNode("i", {
					class: normalizeClass(OPEN),
					"aria-hidden": "true"
				})]),
				_: 1
			}, 8, [
				"href",
				"label",
				"variant",
				"class"
			])], void 0, 0) : createCommentVNode("", true)], 2)) : createCommentVNode("", true)], 2)) : createCommentVNode("", true);
		};
	}
});
// packages/account-ui/src/billing/tab/autoTopUpMemberView.ts
var STATUS = {
	off: "off",
	on: "on",
	on_hold: "onHold",
	paused_by_budget: "limitReached",
	failed: "failed"
};
function isServedStatus(status) {
	return Object.hasOwn(STATUS, status);
}
function statusOf(view) {
	if (!isServedStatus(view.status)) return null;
	if (view.status === "failed" && view.disabled_reason === "consecutive_declines") return "turnedOff";
	if (view.status === "paused_by_budget" && view.monthly_budget_is_default) return "maximumReached";
	return STATUS[view.status];
}
function budgetLine({ view, locale }, dated, undated) {
	const resetsAt = view.cycle_resets_at;
	return resetsAt === null ? undated : dated(formatPlanDate(resetsAt, locale, "monthly"));
}
function isWholeCredits(value) {
	return Number.isSafeInteger(value);
}
function ruleLine({ view, copy, locale }) {
	const { target_credits: target, threshold_credits: threshold } = view;
	if (!isWholeCredits(target) || !isWholeCredits(threshold)) return null;
	const credits = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
	return copy.on(credits.format(target), credits.format(threshold));
}
var LINES = {
	on: ruleLine,
	off: ({ copy }) => copy.body,
	limitReached: (context) => budgetLine(context, context.copy.limitReached, context.copy.limitReachedNoDate),
	maximumReached: (context) => budgetLine(context, context.copy.maximumReached, context.copy.maximumReachedNoDate),
	failed: ({ copy }) => copy.failed,
	turnedOff: ({ copy }) => copy.turnedOff,
	onHold: ({ copy }) => copy.onHold
};
/** The status and line for a served member view; null keeps the status-less block. */
function autoTopUpMemberView(view, copy, locale) {
	if (!view) return null;
	const status = statusOf(view);
	if (status === null) return null;
	const line = LINES[status]({
		view,
		copy,
		locale
	});
	return line === null ? null : {
		status,
		line
	};
}
// packages/account-ui/src/billing/tab/BillingAutoTopUpMemberBlock.vue
var BillingAutoTopUpMemberBlock_default = /* @__PURE__ */ defineComponent({
	__name: "BillingAutoTopUpMemberBlock",
	props: {
		copy: {},
		view: {},
		locale: {},
		classes: {}
	},
	setup(__props) {
		const DOT = {
			failed: "bg-destructive",
			turnedOff: "bg-destructive",
			off: "bg-muted-foreground",
			onHold: "bg-warning",
			limitReached: "bg-warning",
			maximumReached: "bg-warning",
			on: "bg-success"
		};
		const DANGER = /* @__PURE__ */ new Set(["failed", "turnedOff"]);
		const memberView = computed(() => autoTopUpMemberView(__props.view, __props.copy, __props.locale));
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				class: normalizeClass(unref(cn)("flex flex-col gap-1 rounded-xl border border-card px-5 py-4", __props.classes?.root)),
				"data-testid": "billing-auto-top-up-member-card"
			}, [createBaseVNode("h3", { class: normalizeClass(unref(cn)("m-0 flex items-center gap-2 text-sm font-medium text-foreground", __props.classes?.title)) }, [createTextVNode(toDisplayString(__props.copy.title) + " ", 1), memberView.value ? (openBlock(), createElementBlock("span", {
				key: 0,
				class: normalizeClass(unref(cn)("flex items-center gap-1 text-xs font-normal", unref(DANGER).has(memberView.value.status) ? "text-destructive" : "text-muted-foreground", __props.classes?.status)),
				"data-testid": "billing-auto-top-up-status"
			}, [createBaseVNode("span", {
				class: normalizeClass(unref(cn)("size-1.75 rounded-full", DOT[memberView.value.status])),
				"aria-hidden": "true"
			}, null, 2), createTextVNode(" " + toDisplayString(__props.copy.status[memberView.value.status]), 1)], 2)) : createCommentVNode("", true)], 2), createBaseVNode("p", { class: normalizeClass(unref(cn)("m-0 text-sm text-muted-foreground", __props.classes?.body)) }, toDisplayString(memberView.value?.line ?? __props.copy.body), 3)], 2);
		};
	}
});
// packages/account-ui/src/billing/tab/billingBannerView.ts
/** The banner view for a served plan checkout state. */
function planCheckoutBannerView(banner, copy) {
	const text = copy.planCheckout[banner.kind];
	if (banner.kind === "verifyPayment") return {
		kind: "planCheckout",
		...text,
		muted: false,
		action: banner.actionUrl ? "verifyPayment" : null,
		href: banner.actionUrl,
		dismissKey: null
	};
	return {
		kind: "planCheckout",
		...text,
		muted: true,
		action: null,
		href: null,
		dismissKey: `${banner.opId}:${banner.kind}`
	};
}
/** The banner view for a served top-up checkout; Add credits only when the caller can top up. */
function topupCheckoutBannerView(banner, copy, canTopUp) {
	const dismissKey = topupCheckoutBannerKey(banner);
	switch (banner.kind) {
		case "failed": return {
			kind: "topupCheckout",
			title: copy.topupCheckout.failedTitle(banner.paymentAmountCents),
			body: copy.topupCheckout.failedBody,
			action: canTopUp ? "addCredits" : null,
			dismissKey
		};
		case "creditsApplying":
		case "processing": return {
			kind: "topupCheckout",
			...copy.topupCheckout[banner.kind],
			action: null,
			dismissKey
		};
	}
}
/** How a banner view renders: tone, shell size, action and dismissal. */
function billingBannerLook(view) {
	switch (view.kind) {
		case "paused": return {
			...look(view.muted, false, view.action),
			windowBreakpoint: true
		};
		case "planCheckout": return {
			...look(view.muted, false, view.action, view.href, view.dismissKey),
			windowBreakpoint: true
		};
		case "planNotStarted": return {
			...look(true, false, view.action, view.href),
			windowBreakpoint: true
		};
		case "topupCheckout": return look(true, true, view.action, null, view.dismissKey);
		case "parked": return {
			...look(false, true, view.action, view.href),
			windowBreakpoint: true
		};
		case "planStatus": return look(true, true, view.action, view.href);
		case "autoTopUp": return look(false, false, view.action, view.href);
		case "credit": return look(false, false, view.action, null, view.dismissKey);
	}
}
function look(muted, roomy, action, href = null, dismissKey = null) {
	return {
		muted,
		roomy,
		windowBreakpoint: false,
		action,
		href,
		dismissKey
	};
}
var CREDIT_SUPPRESSORS = /* @__PURE__ */ new Set([
	"paused",
	"planCheckout",
	"planNotStarted",
	"topupCheckout"
]);
/** Whether a shown paused, checkout or plan-not-started banner hides the credit banners. */
function suppressesCreditBanners(kinds) {
	return kinds.some((kind) => CREDIT_SUPPRESSORS.has(kind));
}
// packages/account-ui/src/billing/tab/BillingBanner.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$2 = ["data-testid"];
var _hoisted_2$2 = { class: "flex items-center gap-2" };
// packages/account-ui/src/billing/tab/BillingBanner.vue
var BillingBanner_default = /* @__PURE__ */ defineComponent({
	__name: "BillingBanner",
	props: {
		view: {},
		copy: {},
		loading: {
			type: Boolean,
			default: false
		},
		addCreditsVariant: { default: "secondary" },
		classes: {}
	},
	emits: ["action", "dismiss"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const look = computed(() => billingBannerLook(__props.view));
		const size = computed(() => look.value.roomy ? "lg" : "md");
		const actionVariant = computed(() => look.value.action === "addCredits" ? __props.addCreditsVariant : "inverted");
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				class: normalizeClass(unref(cn)("@container", __props.classes?.root)),
				"data-testid": `billing-banner-${__props.view.kind}`
			}, [createBaseVNode("div", {
				role: "status",
				class: normalizeClass(unref(cn)("flex flex-col gap-3 rounded-xl border border-border bg-background", look.value.windowBreakpoint ? "sm:flex-row sm:items-center sm:gap-2" : "@2xl:flex-row @2xl:items-center @2xl:gap-2", look.value.roomy ? "p-4" : "p-3", __props.classes?.panel))
			}, [createBaseVNode("div", { class: normalizeClass(unref(cn)("flex min-w-0 flex-1 flex-col", look.value.roomy ? "gap-1" : "gap-2", __props.classes?.text)) }, [createBaseVNode("div", _hoisted_2$2, [createBaseVNode("i", {
				class: normalizeClass(unref(cn)(look.value.muted ? "icon-[lucide--circle-alert] text-muted-foreground" : "icon-[lucide--triangle-alert] text-warning", __props.classes?.icon)),
				"aria-hidden": "true",
				"data-testid": "billing-banner-icon"
			}, null, 2), createBaseVNode("span", { class: normalizeClass(unref(cn)("text-sm text-foreground", __props.classes?.title)) }, toDisplayString(__props.view.title), 3)]), createBaseVNode("p", { class: normalizeClass(unref(cn)("m-0 pl-6 text-sm text-muted-foreground", __props.classes?.body)) }, toDisplayString(__props.view.body), 3)], 2), look.value.dismissKey !== null || look.value.action ? (openBlock(), createElementBlock("div", {
				key: 0,
				class: normalizeClass(unref(cn)("flex shrink-0 flex-wrap items-center gap-2 pl-6", look.value.windowBreakpoint ? "sm:pl-0" : "@2xl:pl-0", __props.classes?.actions))
			}, [look.value.dismissKey !== null ? renderSlot(_ctx.$slots, "dismiss", {
				dismissKey: look.value.dismissKey,
				label: __props.copy.dismiss
			}, () => [createVNode(CheckoutButton_default, {
				variant: "textonly",
				size: size.value,
				onClick: _cache[0] || (_cache[0] = ($event) => emit("dismiss", look.value.dismissKey))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(__props.copy.dismiss), 1)]),
				_: 1
			}, 8, ["size"])], void 0, 0) : createCommentVNode("", true), look.value.action ? renderSlot(_ctx.$slots, "action", {
				action: look.value.action,
				href: look.value.href,
				label: __props.copy.actions[look.value.action],
				variant: actionVariant.value
			}, () => [createVNode(BillingBannerActionButton_default, {
				href: look.value.href,
				label: __props.copy.actions[look.value.action],
				variant: actionVariant.value,
				size: size.value,
				loading: __props.loading,
				onClick: _cache[1] || (_cache[1] = ($event) => emit("action", look.value.action))
			}, null, 8, [
				"href",
				"label",
				"variant",
				"size",
				"loading"
			])], void 0, 1) : createCommentVNode("", true)], 2)) : createCommentVNode("", true)], 2)], 10, _hoisted_1$2);
		};
	}
});
// src/platform/billing/composables/usePlanCheckoutBanner.ts
function usePlanCheckoutBanner() {
	const { flags } = useFeatureFlags();
	const workspaceStore = useWorkspaceIdentity();
	const operation = shallowRef(null);
	const dismissed = shallowRef(/* @__PURE__ */ new Set());
	const shown = computed(() => false);
	let refreshGeneration = 0;
	const banner = computed(() => {
		if (!shown.value || !operation.value) return null;
		const next = planCheckoutBannerFor(operation.value);
		if (!next || dismissed.value.has(`${next.opId}:${next.kind}`)) return null;
		return next;
	});
	function currentRefreshIs(refreshId, launchedGeneration) {
		return refreshId === refreshGeneration && workspaceStore.workspaceTransitionGeneration === launchedGeneration;
	}
	async function refresh() {
		const launchedGeneration = workspaceStore.workspaceTransitionGeneration;
		const refreshId = ++refreshGeneration;
		if (!shown.value) {
			operation.value = null;
			return;
		}
		try {
			const status = await billingApi.getBillingStatus();
			if (!currentRefreshIs(refreshId, launchedGeneration)) return;
			const opId = status.latest_subscription_op_id;
			const nextOperation = opId ? await billingApi.getBillingOpStatus(opId) : null;
			if (!currentRefreshIs(refreshId, launchedGeneration)) return;
			operation.value = nextOperation;
		} catch (error) {
			if (!currentRefreshIs(refreshId, launchedGeneration)) return;
			reportError(error, {
				errorType: "plan_checkout_banner_read_failed",
				surface: "billing"
			});
		}
	}
	function dismiss() {
		if (!banner.value) return;
		dismissed.value = /* @__PURE__ */ new Set([...dismissed.value, `${banner.value.opId}:${banner.value.kind}`]);
	}
	refresh();
	watch(() => workspaceStore.workspaceTransitionGeneration, () => {
		refreshGeneration++;
		operation.value = null;
		dismissed.value = /* @__PURE__ */ new Set();
		refresh();
	});
	watch(useDocumentVisibility(), (visibility) => {
		if (visibility === "visible") refresh();
	});
	watch(shown, () => {
		refresh();
	});
	return {
		banner,
		dismiss
	};
}
// src/platform/billing/components/billingTab/usePlanLifecycleCommands.ts
function isCodedServerRefusal(err) {
	return err instanceof WorkspaceApiError && err.code !== void 0 && err.status !== void 0 && err.status >= 400 && err.status < 500;
}
var REVERT_POLL_INTERVAL_MS = 1500;
var REVERT_POLL_ATTEMPTS = 20;
async function readRevertOperation(opId) {
	try {
		const operation = await billingApi.getBillingOpStatus(opId);
		if (operation.status === "succeeded") return { settled: true };
		if (operation.status === "pending") return null;
		return {
			settled: false,
			cause: operation.error_message ?? `Scheduled change revert ended as ${operation.status}`
		};
	} catch (cause) {
		return {
			settled: false,
			cause
		};
	}
}
async function waitForRevertOperation(opId) {
	for (let attempt = 0; attempt < REVERT_POLL_ATTEMPTS; attempt++) {
		await delay(REVERT_POLL_INTERVAL_MS);
		const settlement = await readRevertOperation(opId);
		if (settlement) return settlement;
	}
	return {
		settled: false,
		cause: "Scheduled change revert did not settle"
	};
}
async function requestRevert() {
	const response = await billingApi.revertScheduledChange();
	return response.status === "pending" ? waitForRevertOperation(response.billing_op_id) : { settled: true };
}
function refusalOf(err, errorType) {
	if (isCodedServerRefusal(err)) return {
		ok: false,
		serverMessage: err.message
	};
	reportError(err, {
		surface: "billing",
		errorType
	});
	return {
		ok: false,
		serverMessage: null
	};
}
/** Revert a scheduled plan change or resume an ending plan, returning the server's refusal as data. */
function usePlanLifecycleCommands() {
	const billing = useBillingContext();
	const capabilities = useBillingCapabilities();
	async function resync() {
		await Promise.allSettled([billing.fetchStatus(), capabilities.refresh()]);
	}
	async function revertScheduledChange() {
		const errorType = "failure_reverting_scheduled_plan_change";
		try {
			const settlement = await requestRevert();
			if (!settlement.settled) {
				reportError(settlement.cause, {
					surface: "billing",
					errorType
				});
				await resync();
				return {
					ok: false,
					serverMessage: null
				};
			}
		} catch (err) {
			return refusalOf(err, errorType);
		}
		await resync();
		return { ok: true };
	}
	async function resumePlan() {
		try {
			await billing.resubscribe({ source: "settings_billing_panel" });
		} catch (err) {
			return refusalOf(err, "failure_resuming_subscription");
		}
		await resync();
		return { ok: true };
	}
	return {
		revertScheduledChange,
		resumePlan
	};
}
// src/platform/billing/components/billingTab/BillingPlanLifecycle.vue
var BillingPlanLifecycle_default = /* @__PURE__ */ defineComponent({
	__name: "BillingPlanLifecycle",
	props: { state: {} },
	setup(__props) {
		const { canRevertScheduledChange, canReactivate } = useBillingCapabilities();
		const { revertScheduledChange, resumePlan } = usePlanLifecycleCommands();
		const confirm = shallowRef(PLAN_CONFIRM_CLOSED);
		const stay = computed(() => stayIntent(__props.state));
		const resume = computed(() => resumeIntent(__props.state));
		function dispatch(event) {
			confirm.value = reducePlanConfirm(confirm.value, event);
		}
		function runIntent(intent) {
			return intent.kind === "stay" ? revertScheduledChange() : resumePlan();
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock(Fragment, null, [
				unref(canRevertScheduledChange) ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [stay.value ? (openBlock(), createBlock(unref(Button_default), {
					key: 0,
					variant: "secondary",
					size: "md",
					class: "shrink-0",
					onClick: _cache[0] || (_cache[0] = ($event) => dispatch({
						type: "opened",
						intent: stay.value
					}))
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.plan.actions.stay", { plan: stay.value.planName })), 1)]),
					_: 1
				})) : createCommentVNode("", true)], 64)) : createCommentVNode("", true),
				unref(canReactivate) ? (openBlock(), createElementBlock(Fragment, { key: 1 }, [resume.value ? (openBlock(), createBlock(unref(Button_default), {
					key: 0,
					variant: "secondary",
					size: "md",
					class: "shrink-0",
					onClick: _cache[1] || (_cache[1] = ($event) => dispatch({
						type: "opened",
						intent: resume.value
					}))
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.plan.actions.resume")), 1)]),
					_: 1
				})) : createCommentVNode("", true)], 64)) : createCommentVNode("", true),
				createVNode(BillingPlanConfirmDialog_default, {
					modelValue: confirm.value,
					"onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => confirm.value = $event),
					run: runIntent
				}, null, 8, ["modelValue"])
			], 64);
		};
	}
});
// src/platform/billing/components/billingTab/useBillingCreditsCard.ts
function useBillingCreditsCard(planRow) {
	const { balance, billingStatus, subscription, currentTeamCreditStop, nextCreditRefillAt, periodCreditGrant } = useBillingContext();
	const planPoolCredits = computed(() => getPlanCreditGrant({
		tier: subscription.value?.tier,
		duration: subscription.value?.duration,
		teamMonthlyCredits: currentTeamCreditStop.value?.credits_monthly
	})?.credits ?? null);
	return { state: computed(() => deriveCreditsCard({
		balance: balance.value,
		planKind: planRow.value.kind,
		billingStatus: billingStatus.value,
		periodCreditGrant: periodCreditGrant.value,
		planPoolCredits: planPoolCredits.value,
		nextCreditRefillAt: nextCreditRefillAt.value,
		endDate: planRow.value.kind === "ending" ? planRow.value.endsAt : null
	})) };
}
// src/platform/billing/composables/useTopupCheckoutBanner.ts
var CREDITS_APPLYING_POLL_MS = 5e3;
var NO_CHECKOUTS = {
	newestSessionId: null,
	checkouts: []
};
function useTopupCheckoutBanner(enabled) {
	const workspaceStore = useWorkspaceIdentity();
	const workspaceScope = () => `${workspaceStore.workspaceTransitionGeneration}:${workspaceStore.activeWorkspaceId}`;
	const reportedSessions = /* @__PURE__ */ new Set();
	let listFailureOpen = false;
	let refreshQueued = false;
	function reportCheckoutReadFailure(error, key) {
		if (key === "list") {
			if (listFailureOpen) return;
			listFailureOpen = true;
		} else if (reportedSessions.has(key)) return;
		else reportedSessions.add(key);
		reportError(error, {
			errorType: "topup_checkout_read_failed",
			surface: "billing"
		});
	}
	async function readTopupCheckouts() {
		const launchedScope = workspaceScope();
		let listed;
		try {
			listed = await billingApi.listTopupCheckouts();
			listFailureOpen = false;
		} catch (error) {
			reportCheckoutReadFailure(error, "list");
			throw error;
		}
		const { checkouts } = listed;
		const reads = await Promise.allSettled(checkouts.map(({ session_id }) => billingApi.getTopupCheckout(session_id)));
		if (workspaceScope() !== launchedScope) return read.state.value;
		const lastKnown = new Map(read.state.value.checkouts.map((known) => [known.session_id, known]));
		return {
			newestSessionId: checkouts[0]?.session_id ?? null,
			checkouts: reads.flatMap((result, index) => {
				if (result.status === "fulfilled") return [result.value];
				const sessionId = checkouts[index]?.session_id;
				if (!sessionId) return [];
				reportCheckoutReadFailure(result.reason, sessionId);
				const known = lastKnown.get(sessionId);
				return known ? [known] : [];
			})
		};
	}
	const read = useAsyncState(readTopupCheckouts, NO_CHECKOUTS, {
		immediate: false,
		resetOnExecute: false
	});
	const dismissed = shallowRef(/* @__PURE__ */ new Set());
	const banner = computed(() => toValue(enabled) ? selectTopupCheckoutBanner(read.state.value, dismissed.value) : null);
	function dismiss() {
		if (!banner.value) return;
		dismissed.value = /* @__PURE__ */ new Set([...dismissed.value, topupCheckoutBannerKey(banner.value)]);
	}
	function executeRead() {
		if (!toValue(enabled)) return;
		if (read.isLoading.value) {
			refreshQueued = true;
			return;
		}
		read.execute();
	}
	watch(read.isLoading, (isLoading) => {
		if (isLoading || !refreshQueued) return;
		refreshQueued = false;
		executeRead();
	});
	const poll = useIntervalFn(executeRead, CREDITS_APPLYING_POLL_MS, { immediate: false });
	watch(() => toValue(enabled) && read.state.value.checkouts.some(({ state }) => state === "credits_applying"), (applying) => applying ? poll.resume() : poll.pause());
	watch(workspaceScope, () => {
		read.state.value = NO_CHECKOUTS;
		dismissed.value = /* @__PURE__ */ new Set();
		executeRead();
	});
	watch(() => toValue(enabled), executeRead, { immediate: true });
	watch(useDocumentVisibility(), (visibility) => {
		if (visibility === "visible") executeRead();
	});
	return {
		banner,
		dismiss
	};
}
// src/platform/billing/components/settings/BillingPlatformHandoffCard.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = {
	key: 0,
	class: "flex flex-col gap-3",
	"data-testid": "billing-handoff"
};
var _hoisted_2$1 = { class: "m-0 text-base font-medium text-foreground" };
var _hoisted_3$1 = {
	class: "flex items-center gap-4 rounded-xl border border-border px-5 py-4",
	"data-testid": "billing-handoff-card"
};
// src/platform/billing/components/settings/BillingPlatformHandoffCard.vue
var BillingPlatformHandoffCard_default = /* @__PURE__ */ defineComponent({
	__name: "BillingPlatformHandoffCard",
	props: { audience: {} },
	setup(__props) {
		const HANDOFF = {
			owner: {
				path: "/profile/billing",
				target: "open_billing"
			},
			member: {
				path: "/profile/usage",
				target: "usage"
			}
		};
		const { href, button, open } = usePlatformBillingLink(() => HANDOFF[__props.audience].path, () => ({ target: HANDOFF[__props.audience].target }));
		return (_ctx, _cache) => {
			const _component_i18n_t = resolveComponent("i18n-t");
			return __props.audience === "owner" || unref(href) ? (openBlock(), createElementBlock("section", _hoisted_1$1, [createBaseVNode("h2", _hoisted_2$1, toDisplayString(_ctx.$t(`workspacePanel.billingTab.handoff.${__props.audience}.label`)), 1), createBaseVNode("div", _hoisted_3$1, [__props.audience === "owner" ? (openBlock(), createBlock(_component_i18n_t, {
				key: 0,
				keypath: "workspacePanel.billingTab.handoff.owner.line",
				tag: "p",
				class: "m-0 text-sm text-muted-foreground"
			}, {
				platform: withCtx(() => [(openBlock(), createBlock(resolveDynamicComponent(unref(href) ? "a" : "button"), mergeProps(unref(href) ? {
					href: unref(href),
					target: "_blank",
					rel: "noopener"
				} : { type: "button" }, {
					class: unref(cn)("text-muted-foreground underline hover:text-foreground", !unref(href) && "cursor-pointer appearance-none border-none bg-transparent p-0 font-[inherit]"),
					onClick: unref(open)
				}), {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.handoff.owner.platform")), 1)]),
					_: 1
				}, 16, ["class", "onClick"]))]),
				_: 1
			})) : createCommentVNode("", true), createVNode(unref(Button_default), mergeProps(unref(button), {
				variant: "secondary",
				size: "md",
				class: "ml-auto shrink-0 no-underline",
				onClick: unref(open)
			}), {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t(`workspacePanel.billingTab.handoff.${__props.audience}.action`)) + " ", 1), _cache[0] || (_cache[0] = createBaseVNode("i", {
					class: "icon-[lucide--arrow-up-right]",
					"aria-hidden": "true"
				}, null, -1))]),
				_: 1
			}, 16, ["onClick"])])])) : createCommentVNode("", true);
		};
	}
});
// src/platform/billing/composables/usePlanRowCopy.ts
var k$1 = "workspacePanel.billingTab.plan";
/** The Billing tab plan row strings in the app locale. */
function usePlanRowCopy() {
	const { t } = useI18n();
	return computed(() => ({
		noPlanTitle: t(`${k$1}.noPlan.title`),
		unknownTitle: t(`${k$1}.unknown.title`),
		salesManagedTitle: t(`${k$1}.salesManaged.title`),
		activating: (plan) => t(`${k$1}.activating`, { plan }),
		activeMonthly: (date) => t(`${k$1}.active.monthly`, { date }),
		activeYearly: (date) => t(`${k$1}.active.yearly`, { date }),
		scheduledChange: (plan, date) => t(`${k$1}.scheduledChange`, {
			plan,
			date
		}),
		paused: t(`${k$1}.paused`),
		noPlanLine: t(`${k$1}.noPlan.localLine`),
		freeRunsLeft: (remaining, total) => t(`${k$1}.noPlan.freeRunsLeft`, {
			remaining,
			total
		}),
		freeRunsUsed: (total) => t(`${k$1}.noPlan.freeRunsUsed`, { total }),
		salesManagedLine: t(`${k$1}.salesManaged.line`),
		salesManagedRenews: (date) => t(`${k$1}.salesManaged.renews`, { date }),
		ending: (date) => t(`${k$1}.ending`, { date }),
		ended: (date) => t(`${k$1}.ended`, { date }),
		endedNoDate: t(`${k$1}.endedNoDate`),
		managedByOwner: t(`${k$1}.managedByOwner`),
		actions: {
			manage: t(`${k$1}.actions.manage`),
			subscribe: t(`${k$1}.actions.subscribe`),
			choosePlan: t(`${k$1}.actions.choosePlan`),
			contactSales: t(`${k$1}.actions.contactSales`)
		}
	}));
}
// src/platform/billing/composables/useAutoTopUpCopy.ts
var k = "workspacePanel.billingTab.autoTopUp";
/** The Billing tab auto top-up card strings in the app locale. */
function useAutoTopUpCardCopy() {
	const { t } = useI18n();
	return computed(() => ({
		title: t(`${k}.title`),
		unavailable: t(`${k}.unavailable`),
		tryAgain: t("workspacePanel.billingTab.tryAgain"),
		status: {
			failed: t(`${k}.status.failed`),
			turnedOff: t(`${k}.status.turnedOff`),
			off: t(`${k}.status.off`),
			on: t(`${k}.status.on`),
			onHold: t(`${k}.status.onHold`),
			limitReached: t(`${k}.status.limitReached`),
			maximumReached: t(`${k}.status.maximumReached`)
		},
		actions: {
			addPaymentMethod: t(`${k}.actions.addPaymentMethod`),
			manage: t(`${k}.actions.manage`),
			turnOn: t(`${k}.actions.turnOn`),
			updatePayment: t(`${k}.actions.updatePayment`)
		},
		failed: t(`${k}.failed`),
		turnedOff: t(`${k}.turnedOff`),
		off: t(`${k}.off`),
		noPaymentMethod: t(`${k}.noPaymentMethod`),
		noDefaultPaymentMethod: t(`${k}.noDefaultPaymentMethod`),
		onHold: t(`${k}.onHold`),
		rule: (target, threshold) => t(`${k}.rule`, {
			target,
			threshold
		}),
		limit: (spent, limit) => t(`${k}.limit`, {
			spent,
			limit
		}),
		limitTooltip: (date) => t(`${k}.limitTooltip`, { date }),
		limitTooltipNoDate: t(`${k}.limitTooltipNoDate`),
		paused: (date) => t(`${k}.paused`, { date }),
		pausedNoDate: t(`${k}.pausedNoDate`),
		pausedByRemainder: (date) => t(`${k}.pausedByRemainder`, { date }),
		pausedByRemainderNoDate: t(`${k}.pausedByRemainderNoDate`),
		maximumReached: (date) => t(`${k}.maximumReached`, { date }),
		maximumReachedNoDate: t(`${k}.maximumReachedNoDate`)
	}));
}
/** The Billing tab auto top-up member block strings in the app locale. */
function useAutoTopUpMemberBlockCopy() {
	const { t } = useI18n();
	return computed(() => ({
		title: t(`${k}.title`),
		body: t(`${k}.member`),
		status: {
			failed: t(`${k}.status.failed`),
			turnedOff: t(`${k}.status.turnedOff`),
			off: t(`${k}.status.off`),
			on: t(`${k}.status.on`),
			onHold: t(`${k}.status.onHold`),
			limitReached: t(`${k}.status.limitReached`),
			maximumReached: t(`${k}.status.maximumReached`)
		},
		on: (target, threshold) => t(`${k}.memberStatus.on`, {
			target,
			threshold
		}),
		limitReached: (date) => t(`${k}.memberStatus.limitReached`, { date }),
		limitReachedNoDate: t(`${k}.memberStatus.limitReachedNoDate`),
		maximumReached: (date) => t(`${k}.memberStatus.maximumReached`, { date }),
		maximumReachedNoDate: t(`${k}.memberStatus.maximumReachedNoDate`),
		failed: t(`${k}.memberStatus.failed`),
		turnedOff: t(`${k}.memberStatus.turnedOff`),
		onHold: t(`${k}.memberStatus.onHold`)
	}));
}
// src/platform/billing/composables/useAutoTopUpCardSection.ts
/** The auto top-up card's served state, copy and Platform link while the card is shown. */
function useAutoTopUpCardSection(shown) {
	const { locale } = useI18n();
	const copy = useAutoTopUpCardCopy();
	const { autoTopUpSetup } = useBillingCapabilities();
	const { scope, state, isReady, ensureRead, retry } = useBillingAutoTopUpCard();
	watch(() => toValue(shown), (visible) => {
		if (visible) ensureRead();
	}, { immediate: true });
	useAutoTopUpCardViewed(() => {
		const current = state.value;
		return toValue(shown) && !isAutoTopUpNotAvailable(autoTopUpSetup.value) && isReady.value && current.kind === "loaded" ? current.settings.status : void 0;
	});
	const offSettings = computed(() => toValue(shown) && state.value.kind === "loaded" && state.value.settings.status === "off" ? state.value.settings : null);
	const savedPaymentMethodsRead = computedAsync(async () => {
		const requestScope = scope.value;
		if (!offSettings.value || autoTopUpOffView({
			setup: autoTopUpSetup.value,
			savedPaymentMethodCount: null
		}) === "off") return null;
		const result = await useBillingSdkStore().readPaymentMethods();
		if (result.status === "ok") return {
			scope: requestScope,
			methods: result.value
		};
		reportSavedPaymentMethodsReadFailure(result.code, "auto_top_up_payment_methods_read_failed");
		return null;
	}, null);
	const offView = computed(() => {
		const read = savedPaymentMethodsRead.value;
		return autoTopUpOffView({
			setup: autoTopUpSetup.value,
			savedPaymentMethodCount: read?.scope === scope.value ? read.methods.length : null
		});
	});
	const action = computed(() => state.value.kind === "loaded" ? autoTopUpCardView(state.value.settings, offView.value, copy.value, locale.value).action : "turn_on");
	const { href, open } = usePlatformBillingLink(() => platformAutoTopUpPath(action.value), () => ({
		target: "auto_top_up",
		action: action.value
	}));
	return {
		setup: autoTopUpSetup,
		state,
		offView,
		copy,
		retry,
		href,
		open
	};
}
// src/platform/billing/composables/useBillingBannerCopy.ts
var bs$1 = "workspacePanel.billingStatus";
var tc = "workspacePanel.billingTab.topupCheckout";
var CONTACT_SUPPORT_URL = productLink("https://comfy.org/contact/", "billing_banner");
/** The Billing tab banner strings in the app locale, with the paused, parked and plan-not-started views. */
function useBillingBannerCopy() {
	const { t, locale } = useI18n();
	const { formatTierName } = useWorkspaceTierLabel();
	function usd(cents) {
		return formatUsdFromCents({
			cents,
			locale: locale.value,
			numberOptions: {
				style: "currency",
				currency: "USD",
				minimumFractionDigits: cents % 100 === 0 ? 0 : 2
			}
		});
	}
	const copy = computed(() => ({
		dismiss: t(`${bs$1}.planCheckout.dismiss`),
		actions: {
			addCredits: t("workspacePanel.billingTab.credits.addCredits"),
			updatePayment: t(`${bs$1}.updatePayment`),
			verifyPayment: t(`${bs$1}.planCheckout.verifyPayment.action`),
			contactSupport: t(`${bs$1}.parked.contactSupport`),
			resumePlan: t(`${bs$1}.ending.reactivate`),
			choosePlan: t("workspacePanel.billingTab.plan.actions.choosePlan"),
			contactSales: t(`${bs$1}.ending.contactSales`),
			finishPayment: t("subscription.signupPaymentRecovery.finishPayment"),
			viewPlans: t(`${bs$1}.planNotStarted.viewPlans`)
		},
		planCheckout: {
			verifyPayment: {
				title: t(`${bs$1}.planCheckout.verifyPayment.title`),
				body: t(`${bs$1}.planCheckout.verifyPayment.body`)
			},
			paymentReceived: {
				title: t(`${bs$1}.planCheckout.paymentReceived.title`),
				body: t(`${bs$1}.planCheckout.paymentReceived.body`)
			}
		},
		topupCheckout: {
			failedTitle: (cents) => cents === null ? t(`${tc}.failed.titleNoAmount`) : t(`${tc}.failed.title`, { amount: usd(cents) }),
			failedBody: t(`${tc}.failed.body`),
			creditsApplying: {
				title: t(`${tc}.creditsApplying.title`),
				body: t(`${tc}.creditsApplying.body`)
			},
			processing: {
				title: t(`${tc}.processing.title`),
				body: t(`${tc}.processing.body`)
			}
		}
	}));
	const topupCopy = computed(() => ({
		...copy.value,
		dismiss: t(`${tc}.dismiss`)
	}));
	function pausedView(canManageBilling) {
		const shown = pausedBannerCopy(canManageBilling);
		return {
			kind: "paused",
			title: t(shown.titleKey),
			body: t(shown.bodyKey),
			muted: shown.muted,
			action: shown.action
		};
	}
	const parkedView = computed(() => ({
		kind: "parked",
		title: t(`${bs$1}.parked.title`),
		body: t(`${bs$1}.parked.body`),
		action: "contactSupport",
		href: CONTACT_SUPPORT_URL
	}));
	function planNotStartedView({ planTier, paymentPage }, canOpenPlans) {
		const plan = formatTierName(planTier, false);
		const title = plan ? t(`${bs$1}.planNotStarted.title`, { plan }) : t(`${bs$1}.planNotStarted.titleNoPlan`);
		switch (paymentPage.kind) {
			case "hostedPage": return {
				kind: "planNotStarted",
				title,
				body: t(`${bs$1}.planNotStarted.body`),
				action: "finishPayment",
				href: null
			};
			case "clientSecretOnly": return {
				kind: "planNotStarted",
				title,
				body: t(`${bs$1}.planNotStarted.body`),
				action: "verifyPayment",
				href: paymentPage.checkoutUrl
			};
			case "unavailable": return {
				kind: "planNotStarted",
				title,
				body: t(`${bs$1}.planNotStarted.bodyUnavailable`),
				action: canOpenPlans ? "viewPlans" : null,
				href: null
			};
		}
	}
	return {
		copy,
		topupCopy,
		pausedView,
		parkedView,
		planNotStartedView
	};
}
// src/platform/billing/composables/useAutoTopUpBannerKind.ts
function useAutoTopUpBannerKind() {
	useBillingContext();
	const { autoTopUpEnabled, canManageAutoTopUp } = useBillingCapabilities();
	const { isPaused } = usePausedBanner();
	const readEnabled = computed(() => {
		if (!autoTopUpEnabled.value) return false;
		return canManageAutoTopUp.value;
	});
	const { state, ensureRead } = useBillingAutoTopUpCard();
	watch(readEnabled, (enabled) => {
		if (enabled) ensureRead();
	}, { immediate: true });
	return computed(() => {
		const read = state.value;
		const loaded = read.kind === "loaded" ? read.settings : null;
		return deriveAutoTopUpBanner({
			enabled: autoTopUpEnabled.value,
			canManageAutoTopUp: canManageAutoTopUp.value,
			isPaused: isPaused.value,
			hasActivePlan: true,
			status: loaded?.status ?? null,
			disabledReason: loaded?.disabled_reason ?? null
		});
	});
}
// src/platform/billing/composables/useCreditBanner.ts
var bs = "workspacePanel.billingStatus";
/** The Billing tab's credit or auto top-up banner, its copy and its handlers. */
function useCreditBanner(suppressed) {
	const billing = useBillingContext();
	const { flags } = useFeatureFlags();
	const { workspaceType } = useBillingUI();
	const { canTopUp, topUpDenial, hasResolvedCapabilities, canManageBilling, runDeniedPaymentPastDue } = useBillingCapabilities();
	const { showTopUpCreditsDialog } = useBillingDialogs();
	const { updatePayment, isUpdatingPayment } = usePaymentRecoveryDialog();
	const { t, locale } = useI18n();
	const { longDate } = useLongDate();
	const outOfCreditsDismissed = ref(false);
	const lowCreditsDismissed = ref(false);
	const { subscription, subscriptionState, balance, isTeamPlan } = billing;
	const autoTopUp = useAutoTopUpBannerKind();
	const { href, open } = usePlatformBillingLink("/profile/billing", {
		target: "auto_top_up",
		action: "update_payment"
	});
	const kind = computed(() => {
		if (toValue(suppressed)) return null;
		return deriveLocalCreditBanner({
			autoTopUp: autoTopUp.value,
			unifiedBillingSettingsEnabled: flags.unifiedBillingSettingsEnabled,
			isCloud: false,
			isActive: subscription.value?.isActive === true,
			subscriptionState: subscriptionState.value,
			hasFunds: subscription.value?.hasFunds ?? null,
			lowBalance: balance.value?.lowBalance,
			outOfCreditsDismissed: outOfCreditsDismissed.value,
			lowCreditsDismissed: lowCreditsDismissed.value
		});
	});
	watch(() => subscription.value?.hasFunds === false, (exhausted) => {
		if (!exhausted) outOfCreditsDismissed.value = false;
	});
	watch(() => balance.value?.lowBalance === true, (low) => {
		if (!low) lowCreditsDismissed.value = false;
	});
	const availableCents = computed(() => {
		const current = balance.value;
		if (!current) return null;
		return current.effectiveBalanceMicros ?? current.amountMicros;
	});
	watch(availableCents, (cents, previous) => {
		if (previous != null && cents !== previous) lowCreditsDismissed.value = false;
	});
	const audience = computed(() => isTeamPlan.value ? "team" : "personal");
	const refillDate = computed(() => longDate(billing.nextCreditRefillAt.value));
	function datedBody(key, noDateKey) {
		return refillDate.value ? t(key, { date: refillDate.value }) : t(noDateKey);
	}
	function pastDueBodyKey() {
		if (audience.value === "personal") return `${bs}.outOfCredits.pastDuePersonalBody`;
		return canManageBilling.value ? `${bs}.outOfCredits.pastDueBody` : `${bs}.outOfCredits.pastDueMemberBody`;
	}
	function creditView(kindKey, body, action) {
		return {
			kind: "credit",
			title: t(`${bs}.${kindKey}.title`),
			body,
			action,
			dismissKey: kindKey
		};
	}
	function refusedOutOfCreditsBody() {
		const denial = topUpDenial.value;
		if (isMemberTopUpDenial(denial)) return datedBody(`${bs}.outOfCredits.memberBody`, `${bs}.outOfCredits.memberBodyNoDate`);
		if (denial === "topup_purchases_paused") return audience.value === "personal" ? datedBody(`${bs}.outOfCredits.pausedPersonalBody`, `${bs}.outOfCredits.pausedPersonalBodyNoDate`) : datedBody(`${bs}.outOfCredits.pausedBody`, `${bs}.outOfCredits.pausedBodyNoDate`);
		return t(audience.value === "personal" ? `${bs}.outOfCredits.refusedPersonalBody` : `${bs}.outOfCredits.refusedBody`);
	}
	function outOfCreditsView() {
		if (runDeniedPaymentPastDue.value || isTopUpDeniedPastDue(topUpDenial.value)) return creditView("outOfCredits", t(pastDueBodyKey()), canManageBilling.value ? "updatePayment" : null);
		if (canTopUp.value) {
			const personal = audience.value === "personal";
			return creditView("outOfCredits", datedBody(personal ? `${bs}.outOfCredits.personalBody` : `${bs}.outOfCredits.body`, personal ? `${bs}.outOfCredits.personalBodyNoDate` : `${bs}.outOfCredits.bodyNoDate`), "addCredits");
		}
		if (!hasResolvedCapabilities.value) return null;
		return creditView("outOfCredits", refusedOutOfCreditsBody(), null);
	}
	function creditsLeft() {
		const cents = availableCents.value;
		if (cents == null) return "";
		return formatCreditsFromCents({
			cents,
			locale: locale.value,
			numberOptions: {
				minimumFractionDigits: 0,
				maximumFractionDigits: 0
			}
		});
	}
	function lowCreditsBodyKey() {
		if (topUpDenial.value === "topup_purchases_paused") return `${bs}.lowCredits.pausedBody`;
		return `${bs}.lowCredits.localBody`;
	}
	function lowCreditsView() {
		return creditView("lowCredits", t(lowCreditsBodyKey(), { credits: creditsLeft() }, centsToCredits$1(availableCents.value ?? 0)), canTopUp.value ? "addCredits" : null);
	}
	const view = computed(() => {
		const shown = kind.value;
		if (shown === "autoTopUpFailed" || shown === "autoTopUpOff") return {
			kind: "autoTopUp",
			title: t(`${bs}.${shown}.title`),
			body: t(`${bs}.${shown}.body`),
			action: "updatePayment",
			href: href.value ?? null
		};
		if (shown === "outOfCredits") return outOfCreditsView();
		if (shown === "lowCredits") return lowCreditsView();
		return null;
	});
	const copy = computed(() => ({
		dismiss: t(`${bs}.outOfCredits.dismiss`),
		actions: {
			addCredits: t(`${bs}.outOfCredits.addCredits`),
			updatePayment: t(`${bs}.updatePayment`),
			verifyPayment: t(`${bs}.planCheckout.verifyPayment.action`),
			contactSupport: t(`${bs}.parked.contactSupport`),
			resumePlan: t(`${bs}.ending.reactivate`),
			choosePlan: t("workspacePanel.billingTab.plan.actions.choosePlan"),
			contactSales: t(`${bs}.ending.contactSales`),
			finishPayment: t("subscription.signupPaymentRecovery.finishPayment"),
			viewPlans: t(`${bs}.planNotStarted.viewPlans`)
		}
	}));
	function dismiss() {
		const visible = kind.value;
		if (visible === "outOfCredits") {
			outOfCreditsDismissed.value = true;
			if (balance.value?.lowBalance === true) lowCreditsDismissed.value = true;
		} else if (visible === "lowCredits") lowCreditsDismissed.value = true;
	}
	function act(action) {
		if (view.value?.kind === "autoTopUp") open();
		else if (action === "addCredits") showTopUpCreditsDialog();
		else if (action === "updatePayment") updatePayment();
	}
	return {
		view,
		copy,
		isUpdatingPayment,
		dismiss,
		act
	};
}
// src/platform/account/components/dialogs/settings/BillingTab.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = {
	class: "flex flex-col gap-12 pt-7 pb-6",
	"data-testid": "billing-tab"
};
var _hoisted_2 = {
	class: "flex flex-col gap-3",
	"data-testid": "billing-plan-section"
};
var _hoisted_3 = { class: "m-0 text-base font-medium text-foreground" };
var _hoisted_4 = {
	key: 0,
	class: "rounded-xl border border-border px-5 py-4",
	"data-testid": "billing-plan-skeleton",
	"aria-busy": "true"
};
var _hoisted_5 = { class: "flex flex-col gap-2" };
var _hoisted_6 = {
	key: 1,
	class: "flex items-center justify-between gap-4 rounded-xl border border-border px-5 py-4",
	role: "alert",
	"data-testid": "billing-load-error"
};
var _hoisted_7 = { class: "m-0 text-sm text-muted-foreground" };
var _hoisted_8 = {
	key: 6,
	class: "flex flex-col gap-3",
	"data-testid": "billing-credits-section"
};
var _hoisted_9 = { class: "flex flex-col gap-6" };
var _hoisted_10 = {
	class: "flex items-center gap-4",
	"data-testid": "billing-footer"
};
// src/platform/account/components/dialogs/settings/BillingTab.vue
var BillingTab_default = /* @__PURE__ */ defineComponent({
	__name: "BillingTab",
	setup(__props) {
		const billing = useBillingContext();
		const workspaceStore = useTeamWorkspaceStore();
		const capabilities = useBillingCapabilities();
		const { isPaused } = usePausedBanner();
		const planCheckout = usePlanCheckoutBanner();
		const topupCheckout = useTopupCheckoutBanner(() => capabilities.canManageBilling.value);
		const signupPayment = useSubscriptionPaymentRecovery("status");
		const planNotStarted = computed(() => planCheckout.banner.value ? null : planNotStartedBannerFor({
			isCloud: false,
			recovery: billing.statusPaymentRecovery.value,
			planTier: signupPayment.recoveryPlanTier.value,
			paymentPage: signupPayment.recoveryPaymentPage.value
		}));
		const suppressCreditBanner = computed(() => suppressesCreditBanners([
			...isPaused.value ? ["paused"] : [],
			...planCheckout.banner.value ? ["planCheckout"] : [],
			...planNotStarted.value ? ["planNotStarted"] : [],
			...topupCheckout.banner.value ? ["topupCheckout"] : []
		]));
		const { copy: bannerCopy, topupCopy: topupBannerCopy, pausedView, parkedView, planNotStartedView } = useBillingBannerCopy();
		const { updatePayment, isUpdatingPayment } = usePaymentRecoveryDialog();
		const { view: creditBanner, copy: creditBannerCopy, isUpdatingPayment: isUpdatingCreditPayment, act: actOnCreditBanner, dismiss: dismissCreditBanner } = useCreditBanner(suppressCreditBanner);
		const { state: planRow } = useBillingPlanRow();
		const planRowCopy = usePlanRowCopy();
		const { locale } = useI18n();
		const { state: creditsCard } = useBillingCreditsCard(planRow);
		const planCreditNote = useTopUpPlanCreditCopy();
		const creditsCardCopy = useCreditsCardCopy();
		const { showTopUpCreditsDialog } = useBillingDialogs();
		const telemetry = useTelemetry();
		const loadErrorKey = "workspacePanel.billingTab.localLoadError";
		const { isLoadingSupport, handleMessageSupport } = useMessageSupport();
		const { buildDocsUrl, docsPaths } = useExternalLink();
		const partnerNodesPricingHref = computed(() => buildDocsUrl(docsPaths.partnerNodesPricing, {
			campaign: "billing_settings",
			includeLocale: true
		}));
		const handoffAudience = computed(() => capabilities.canManageBilling.value ? "owner" : "member");
		const load = computed(() => deriveBillingTabLoad({
			workspaceLoadFailed: workspaceStore.initState === "error",
			billingError: billing.error.value,
			billingInitialized: billing.isInitialized.value,
			capabilitiesReady: capabilities.isReady.value,
			capabilitiesResolved: capabilities.hasResolvedCapabilities.value
		}));
		const action = computed(() => planRowAction(planRow.value, {
			canOpenPlans: capabilities.canOpenPlans.value,
			planKind: capabilities.planKind.value
		}));
		const { state: autoTopUp } = useBillingAutoTopUpCard();
		usePrefetchAddCreditsAutoTopUpOffer();
		const autoTopUpSection = computed(() => deriveAutoTopUpSection({
			autoTopUpEnabled: capabilities.autoTopUpEnabled.value,
			canViewAutoTopUpCard: capabilities.canViewAutoTopUpCard.value,
			canViewAutoTopUpMemberNotice: capabilities.canViewAutoTopUpMemberNotice.value
		}));
		const { state: autoTopUpCardState, offView: autoTopUpOffView, setup: autoTopUpSetup, copy: autoTopUpCardCopy, href: autoTopUpHref, open: openAutoTopUp, retry: retryAutoTopUp } = useAutoTopUpCardSection(() => load.value === "ready" && autoTopUpSection.value.kind === "card");
		const autoTopUpMemberCopy = useAutoTopUpMemberBlockCopy();
		const autoTopUpMemberView = computed(() => capabilities.autoTopUpMemberView.value);
		const salesVariant = computed(() => billing.subscriptionStatus.value === "ended" ? "inverted" : "secondary");
		const addCreditsVariant = computed(() => addCreditsEmphasis({
			availableCents: creditsCard.value.kind === "unavailable" ? null : creditsCard.value.availableCents,
			canTopUp: capabilities.canTopUp.value,
			autoTopUpStatus: autoTopUp.value.kind === "loaded" ? autoTopUp.value.settings.status : null,
			planActionIsPrimary: action.value === "subscribe" || action.value === "choosePlan" && false || action.value === "contactSales" && salesVariant.value === "inverted"
		}));
		const creditBannerAddCreditsVariant = computed(() => planRow.value.kind === "ended" ? "secondary" : addCreditsVariant.value);
		const { button: plansButton, open: openPlans } = usePlatformPlansLink();
		const CONTACT_SALES_BUTTON = {
			as: "a",
			href: productLink(CONTACT_SALES_URL, "billing_plan_row"),
			target: "_blank",
			rel: "noopener"
		};
		function planActionButton(shown) {
			return shown === "contactSales" ? CONTACT_SALES_BUTTON : plansButton.value;
		}
		function followPlanAction(shown) {
			if (shown !== "contactSales") openPlans();
		}
		function planNotStartedButton(shown, href) {
			if (shown === "viewPlans") return plansButton.value;
			return href ? {
				as: "a",
				href,
				target: "_blank",
				rel: "noopener"
			} : { as: "button" };
		}
		function followPlanNotStartedAction(shown) {
			if (shown === "finishPayment") signupPayment.finishPayment();
			else if (shown === "verifyPayment") signupPayment.refreshOnVerificationReturn();
			else if (shown === "viewPlans") openPlans();
		}
		async function retryBalance() {
			await billing.fetchBalance().catch(() => void 0);
		}
		function addCredits(source) {
			telemetry?.trackAddApiCreditButtonClicked({ source });
			showTopUpCreditsDialog({ source: paymentIntentSourceForAddCreditsClick(source) });
		}
		async function retry() {
			if (workspaceStore.initState === "error") await workspaceStore.initialize().catch(() => void 0);
			await Promise.allSettled([billing.initialize(), capabilities.refresh()]);
		}
		onMounted(() => {
			if (billing.isInitialized.value) refreshBilling("account");
			else if (!billing.isLoading.value) billing.initialize().catch(() => void 0);
			capabilities.initialize();
		});
		useRefreshBillingOnReturn({ includeCloud: true });
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [
				createVNode(WorkspaceHeaderMenu_default),
				unref(isPaused) ? (openBlock(), createBlock(unref(BillingBanner_default), {
					key: 0,
					view: unref(pausedView)(unref(capabilities).canManageBilling.value),
					copy: unref(bannerCopy),
					loading: unref(isUpdatingPayment),
					onAction: unref(updatePayment)
				}, null, 8, [
					"view",
					"copy",
					"loading",
					"onAction"
				])) : createCommentVNode("", true),
				unref(planCheckout).banner.value ? (openBlock(), createBlock(unref(BillingBanner_default), {
					key: 1,
					view: unref(planCheckoutBannerView)(unref(planCheckout).banner.value, unref(bannerCopy)),
					copy: unref(bannerCopy),
					onDismiss: unref(planCheckout).dismiss
				}, null, 8, [
					"view",
					"copy",
					"onDismiss"
				])) : createCommentVNode("", true),
				planNotStarted.value ? (openBlock(), createBlock(unref(BillingBanner_default), {
					key: 2,
					view: unref(planNotStartedView)(planNotStarted.value, unref(capabilities).canOpenPlans.value),
					copy: unref(bannerCopy)
				}, {
					action: withCtx(({ action: shown, href, label, variant }) => [createVNode(unref(Button_default), mergeProps(planNotStartedButton(shown, href), {
						variant,
						size: "md",
						class: "shrink-0 no-underline",
						loading: unref(signupPayment).isOpeningPayment.value,
						onClick: ($event) => followPlanNotStartedAction(shown)
					}), {
						default: withCtx(() => [createTextVNode(toDisplayString(label) + " ", 1), _cache[2] || (_cache[2] = createBaseVNode("i", {
							class: "icon-[lucide--arrow-up-right]",
							"aria-hidden": "true"
						}, null, -1))]),
						_: 2
					}, 1040, [
						"variant",
						"loading",
						"onClick"
					])]),
					_: 1
				}, 8, ["view", "copy"])) : createCommentVNode("", true),
				unref(topupCheckout).banner.value ? (openBlock(), createBlock(unref(BillingBanner_default), {
					key: 3,
					view: unref(topupCheckoutBannerView)(unref(topupCheckout).banner.value, unref(topupBannerCopy), unref(capabilities).canTopUp.value),
					copy: unref(topupBannerCopy),
					"add-credits-variant": addCreditsVariant.value,
					onDismiss: unref(topupCheckout).dismiss,
					onAction: _cache[0] || (_cache[0] = ($event) => addCredits("settings_billing_panel"))
				}, null, 8, [
					"view",
					"copy",
					"add-credits-variant",
					"onDismiss"
				])) : createCommentVNode("", true),
				unref(capabilities).hasParkedBillingOperation.value && unref(capabilities).canManageBilling.value ? (openBlock(), createBlock(unref(BillingBanner_default), {
					key: 4,
					view: unref(parkedView),
					copy: unref(bannerCopy)
				}, null, 8, ["view", "copy"])) : createCommentVNode("", true),
				createVNode(BillingStatusBanner_default, { section: "billing" }),
				unref(creditBanner) ? (openBlock(), createBlock(unref(BillingBanner_default), {
					key: 5,
					view: unref(creditBanner),
					copy: unref(creditBannerCopy),
					loading: unref(isUpdatingCreditPayment),
					"add-credits-variant": creditBannerAddCreditsVariant.value,
					onAction: unref(actOnCreditBanner),
					onDismiss: unref(dismissCreditBanner)
				}, null, 8, [
					"view",
					"copy",
					"loading",
					"add-credits-variant",
					"onAction",
					"onDismiss"
				])) : createCommentVNode("", true),
				createBaseVNode("section", _hoisted_2, [createBaseVNode("h2", _hoisted_3, toDisplayString(_ctx.$t("workspacePanel.billingTab.credits.plan")), 1), load.value === "loading" ? (openBlock(), createElementBlock("div", _hoisted_4, [createBaseVNode("div", _hoisted_5, [createVNode(unref(Skeleton_default), { class: "h-6 w-1/3" }), createVNode(unref(Skeleton_default), { class: "h-4 w-2/3" })])])) : load.value === "error" ? (openBlock(), createElementBlock("div", _hoisted_6, [createBaseVNode("p", _hoisted_7, toDisplayString(_ctx.$t(unref(loadErrorKey))), 1), createVNode(unref(Button_default), {
					variant: "secondary",
					size: "md",
					class: "shrink-0",
					onClick: retry
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.tryAgain")), 1)]),
					_: 1
				})])) : (openBlock(), createBlock(unref(BillingPlanRow_default), {
					key: 2,
					state: unref(planRow),
					action: action.value,
					copy: unref(planRowCopy),
					locale: unref(locale),
					"sales-variant": salesVariant.value,
					"add-credits-variant": addCreditsVariant.value,
					"can-manage-subscription": unref(capabilities).canManageSubscription.value
				}, {
					leading: withCtx(() => [createVNode(BillingPlanLifecycle_default, { state: unref(planRow) }, null, 8, ["state"])]),
					action: withCtx(({ action: shown, label, variant }) => [createVNode(unref(Button_default), mergeProps(planActionButton(shown), {
						variant,
						size: "md",
						class: "shrink-0 no-underline",
						onClick: ($event) => followPlanAction(shown)
					}), {
						default: withCtx(() => [createTextVNode(toDisplayString(label) + " ", 1), _cache[3] || (_cache[3] = createBaseVNode("i", {
							class: "icon-[lucide--arrow-up-right]",
							"aria-hidden": "true"
						}, null, -1))]),
						_: 2
					}, 1040, ["variant", "onClick"])]),
					_: 1
				}, 8, [
					"state",
					"action",
					"copy",
					"locale",
					"sales-variant",
					"add-credits-variant",
					"can-manage-subscription"
				]))]),
				load.value === "ready" ? (openBlock(), createElementBlock("section", _hoisted_8, [createVNode(unref(BillingCreditsCard_default), {
					state: unref(creditsCard),
					"add-credits": unref(addCreditsAvailability)({
						resolved: unref(capabilities).hasResolvedCapabilities.value,
						canTopUp: unref(capabilities).canTopUp.value,
						denial: unref(capabilities).topUpDenial.value
					}),
					"add-credits-variant": addCreditsVariant.value,
					"plan-credit-note": unref(planCreditNote),
					copy: unref(creditsCardCopy),
					locale: unref(locale),
					onRetry: retryBalance,
					onAddCredits: _cache[1] || (_cache[1] = ($event) => addCredits("credits_panel"))
				}, null, 8, [
					"state",
					"add-credits",
					"add-credits-variant",
					"plan-credit-note",
					"copy",
					"locale"
				]), autoTopUpSection.value.kind === "card" ? (openBlock(), createBlock(unref(BillingAutoTopUpCard_default), {
					key: 0,
					state: unref(autoTopUpCardState),
					"off-view": unref(autoTopUpOffView),
					setup: unref(autoTopUpSetup),
					copy: unref(autoTopUpCardCopy),
					locale: unref(locale),
					"action-href": unref(autoTopUpHref),
					onAction: unref(openAutoTopUp),
					onRetry: unref(retryAutoTopUp)
				}, null, 8, [
					"state",
					"off-view",
					"setup",
					"copy",
					"locale",
					"action-href",
					"onAction",
					"onRetry"
				])) : autoTopUpSection.value.kind === "memberBlock" ? (openBlock(), createBlock(unref(BillingAutoTopUpMemberBlock_default), {
					key: 1,
					copy: unref(autoTopUpMemberCopy),
					view: autoTopUpMemberView.value,
					locale: unref(locale)
				}, null, 8, [
					"copy",
					"view",
					"locale"
				])) : createCommentVNode("", true)])) : createCommentVNode("", true),
				createBaseVNode("div", _hoisted_9, [createVNode(BillingPlatformHandoffCard_default, { audience: handoffAudience.value }, null, 8, ["audience"]), createBaseVNode("footer", _hoisted_10, [createVNode(unref(Button_default), {
					as: "a",
					href: partnerNodesPricingHref.value,
					target: "_blank",
					rel: "noopener",
					variant: "muted-textonly",
					size: "md",
					class: "no-underline"
				}, {
					default: withCtx(() => [_cache[4] || (_cache[4] = createBaseVNode("i", {
						class: "icon-[lucide--coins] size-3.5",
						"aria-hidden": "true"
					}, null, -1)), createTextVNode(" " + toDisplayString(_ctx.$t("workspacePanel.billingTab.footer.partnerNodesPricing")), 1)]),
					_: 1
				}, 8, ["href"]), createVNode(unref(Button_default), {
					variant: "muted-textonly",
					size: "md",
					loading: unref(isLoadingSupport),
					onClick: unref(handleMessageSupport)
				}, {
					default: withCtx(() => [_cache[5] || (_cache[5] = createBaseVNode("i", {
						class: "icon-[lucide--message-circle] size-3.5",
						"aria-hidden": "true"
					}, null, -1)), createTextVNode(" " + toDisplayString(_ctx.$t("workspacePanel.billingTab.footer.messageSupport")), 1)]),
					_: 1
				}, 8, ["loading", "onClick"])])])
			]);
		};
	}
});
export { BillingTab_default as default };
