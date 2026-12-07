import "./rolldown-runtime-BRpiWFbD.js";
import { Bt as shallowRef, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, St as watch, U as createVNode, Wt as toValue, Xt as normalizeStyle, Zt as toDisplayString, et as mergeProps, ft as renderList, mt as resolveComponent, pt as renderSlot, st as onMounted, ut as openBlock, vt as useId } from "./vendor-vue-core-xxWoVcO6.js";
import { a as TooltipTrigger_default, c as Tooltip_default, s as TooltipContent_default, t as Button_default } from "./Button-CoT2AfEN.js";
import { t as Skeleton_default } from "./Skeleton-k1CFyvn_.js";
import { a as useBillingSdkStore, b as useFreeTierQuota, t as useBillingContext } from "./useBillingContext-D5ZiGR-n.js";
import { S as usePlatformPlansLink, b as usePlatformBillingLink, i as useBillingAutoTopUpCard, n as useTopUpPlanCreditCopy, p as reportSavedPaymentMethodsReadFailure, t as useBillingDialogs, u as platformAutoTopUpPath, x as usePlatformHandoff } from "./useBillingDialogs-djulJQA5.js";
import { t as useExternalLink } from "./useExternalLink-NF1bMG6w.js";
import { c as WorkspaceHeaderMenu_default, d as useMessageSupport, n as pausedBannerCopy, r as usePausedBanner, s as useLongDate } from "./useResubscribe-CHfQWp9Q.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { u as paymentIntentSourceForAddCreditsClick } from "./checkoutJourney-DZjESAj8.js";
import { a as formatUsdFromCents, i as formatCreditsFromCents, r as formatCredits, t as centsToCredits } from "./creditsUtil-j6J0cDdw.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { l as billingApi, t as useBillingCapabilities } from "./useBillingCapabilities-Bg_ipG6r.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { i as isMemberTopUpDenial, n as AddCreditsButton_default, r as addCreditsAvailability, t as AddCreditsRefusalReason_default } from "./AddCreditsRefusalReason-BrH_wv09.js";
import { n as usePaymentRecoveryDialog, t as isTopUpDeniedPastDue } from "./usePaymentRecoveryDialog-BoCzMu8P.js";
import { t as useBillingUI } from "./useBillingUI-DOMMxmUz.js";
import { t as productLink } from "./productLink-CktLr1mG.js";
import { t as BillingStatusBanner_default } from "./BillingStatusBanner-C4cQwky1.js";
import { Qn as useAsyncState, Qr as useIntervalFn, Un as computedAsync, rr as useDocumentVisibility } from "./vendor-reka-ui-CdjMsLQH.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { t as useWorkspaceIdentity } from "./workspaceIdentity-BwPVoJEf.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { U as zAutoReloadSettings } from "./requestTimeout-GIQqyddr.js";
import { n as useRefreshBillingOnReturn, t as useAutoTopUpCardViewed } from "./useAutoTopUpCardViewed-D0MmeZUp.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-CYvlT22i.js";
import { t as clamp } from "./clamp-D6K3QEp8.js";
import { i as Dialog_default, n as DialogOverlay_default, r as DialogContent_default, t as DialogPortal_default } from "./DialogPortal-BgRcAZ6N.js";
import { t as DialogClose_default } from "./DialogClose-DqYiTGne.js";
import { t as DialogDescription_default } from "./DialogDescription-BrOcZ4WM.js";
import { n as DialogFooter_default } from "./useWorkspaceDialogs-DNpVkGxa.js";
import { t as DialogHeader_default } from "./DialogHeader-CFWuIUrk.js";
import { t as DialogTitle_default } from "./DialogTitle-B0XWzFI2.js";
import { t as delay } from "./delay-B4tJnmgk.js";
import { k as WorkspaceApiError, t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { t as getPlanCreditGrant } from "./planCreditGrant-W9YXtOA1.js";
import { f as isSalesManagedTier } from "./tierPricing-AAuYylEq.js";
import { r as resolveSubscriptionTierKey, t as useScheduledPlanChange } from "./useScheduledPlanChange-o0IUjRuu.js";
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingAutoTopUpBanner.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$12 = {
	class: "@container",
	"data-testid": "billing-auto-top-up-banner"
};
var _hoisted_2$12 = {
	role: "status",
	class: "flex flex-col gap-3 rounded-xl border border-border bg-background p-3 @2xl:flex-row @2xl:items-center @2xl:gap-2"
};
var _hoisted_3$11 = { class: "flex min-w-0 flex-1 flex-col gap-2" };
var _hoisted_4$10 = { class: "flex items-center gap-2" };
var _hoisted_5$10 = { class: "text-sm text-foreground" };
var _hoisted_6$7 = { class: "m-0 pl-6 text-sm text-muted-foreground" };
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingAutoTopUpBanner.vue
var BillingAutoTopUpBanner_default = /* @__PURE__ */ defineComponent({
	__name: "BillingAutoTopUpBanner",
	props: { kind: {} },
	setup(__props) {
		const COPY = {
			autoTopUpFailed: {
				title: "workspacePanel.billingStatus.autoTopUpFailed.title",
				body: "workspacePanel.billingStatus.autoTopUpFailed.body"
			},
			autoTopUpOff: {
				title: "workspacePanel.billingStatus.autoTopUpOff.title",
				body: "workspacePanel.billingStatus.autoTopUpOff.body"
			}
		};
		const copy = computed(() => COPY[__props.kind]);
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$12, [createBaseVNode("div", _hoisted_2$12, [createBaseVNode("div", _hoisted_3$11, [createBaseVNode("div", _hoisted_4$10, [_cache[0] || (_cache[0] = createBaseVNode("i", { class: "icon-[lucide--triangle-alert] text-warning" }, null, -1)), createBaseVNode("span", _hoisted_5$10, toDisplayString(_ctx.$t(copy.value.title)), 1)]), createBaseVNode("p", _hoisted_6$7, toDisplayString(_ctx.$t(copy.value.body)), 1)]), renderSlot(_ctx.$slots, "default")])]);
		};
	}
});
// src/platform/billing/legacy160/platform/billing/composables/deriveAutoTopUpBanner.ts
function deriveAutoTopUpBanner(input) {
	if (!input.enabled || !input.canManageAutoTopUp) return null;
	if (input.isPaused || !input.hasActivePlan) return null;
	if (input.status !== "failed") return null;
	return input.disabledReason === "consecutive_declines" ? "autoTopUpOff" : "autoTopUpFailed";
}
// src/platform/billing/legacy160/platform/billing/composables/useAutoTopUpBannerKind.ts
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
// src/platform/billing/legacy160/platform/billing/composables/deriveLocalCreditBanner.ts
function deriveLocalCreditBanner(input) {
	if (!input.unifiedBillingSettingsEnabled) return null;
	if (input.autoTopUp) return input.autoTopUp;
	if (input.isCloud && !input.isActive) return null;
	if (input.hasFunds === false && !input.outOfCreditsDismissed) return "outOfCredits";
	if (input.lowBalance === true && !input.lowCreditsDismissed) return "lowCredits";
	return null;
}
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingLocalCreditBanner.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$11 = {
	key: 1,
	class: "@container",
	"data-testid": "billing-local-credit-banner"
};
var _hoisted_2$11 = {
	role: "status",
	class: "flex flex-col gap-3 rounded-xl border border-border bg-background p-3 @2xl:flex-row @2xl:items-center @2xl:gap-2"
};
var _hoisted_3$10 = { class: "flex min-w-0 flex-1 flex-col gap-2" };
var _hoisted_4$9 = { class: "flex items-center gap-2" };
var _hoisted_5$9 = { class: "text-sm text-foreground" };
var _hoisted_6$6 = { class: "m-0 pl-6 text-sm text-muted-foreground" };
var _hoisted_7$4 = {
	key: 0,
	class: "flex shrink-0 flex-wrap items-center gap-2 pl-6 @2xl:pl-0"
};
var bs = "workspacePanel.billingStatus";
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingLocalCreditBanner.vue
var BillingLocalCreditBanner_default = /* @__PURE__ */ defineComponent({
	__name: "BillingLocalCreditBanner",
	props: {
		suppressed: {
			type: Boolean,
			default: false
		},
		addCreditsVariant: { default: "secondary" }
	},
	setup(__props) {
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
		const subscription = computed(() => billing.subscription?.value ?? null);
		const balance = computed(() => billing.balance?.value ?? null);
		const isTeamPlan = computed(() => billing.isTeamPlan?.value ?? false);
		const autoTopUp = useAutoTopUpBannerKind();
		const { button, open } = usePlatformBillingLink("/profile/billing", {
			target: "auto_top_up",
			action: "update_payment"
		});
		const kind = computed(() => {
			if (__props.suppressed) return null;
			return deriveLocalCreditBanner({
				autoTopUp: autoTopUp.value,
				unifiedBillingSettingsEnabled: flags.unifiedBillingSettingsEnabled,
				isCloud: false,
				isActive: subscription.value?.isActive === true,
				hasFunds: subscription.value?.hasFunds ?? null,
				lowBalance: balance.value?.lowBalance,
				outOfCreditsDismissed: outOfCreditsDismissed.value,
				lowCreditsDismissed: lowCreditsDismissed.value
			});
		});
		const autoTopUpKind = computed(() => kind.value === "autoTopUpFailed" || kind.value === "autoTopUpOff" ? kind.value : null);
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
		const refillDate = computed(() => longDate(billing.nextCreditRefillAt?.value ?? null));
		function datedBody(key, noDateKey) {
			return refillDate.value ? t(key, { date: refillDate.value }) : t(noDateKey);
		}
		function pastDueBodyKey() {
			if (audience.value === "personal") return `${bs}.outOfCredits.pastDuePersonalBody`;
			return canManageBilling.value ? `${bs}.outOfCredits.pastDueBody` : `${bs}.outOfCredits.pastDueMemberBody`;
		}
		function outOfCreditsView() {
			if (runDeniedPaymentPastDue.value || isTopUpDeniedPastDue(topUpDenial.value)) return {
				title: t(`${bs}.outOfCredits.title`),
				body: t(pastDueBodyKey()),
				action: canManageBilling.value ? "updatePayment" : null,
				dismissible: true
			};
			if (canTopUp.value) {
				const bodyKey = audience.value === "personal" ? `${bs}.outOfCredits.personalBody` : `${bs}.outOfCredits.body`;
				const noDateKey = audience.value === "personal" ? `${bs}.outOfCredits.personalBodyNoDate` : `${bs}.outOfCredits.bodyNoDate`;
				return {
					title: t(`${bs}.outOfCredits.title`),
					body: datedBody(bodyKey, noDateKey),
					action: "addCredits",
					dismissible: true
				};
			}
			if (!hasResolvedCapabilities.value) return null;
			return {
				title: t(`${bs}.outOfCredits.title`),
				body: refusedOutOfCreditsBody(),
				action: null,
				dismissible: true
			};
		}
		function refusedOutOfCreditsBody() {
			const denial = topUpDenial.value;
			if (isMemberTopUpDenial(denial)) return datedBody(`${bs}.outOfCredits.memberBody`, `${bs}.outOfCredits.memberBodyNoDate`);
			if (denial === "topup_purchases_paused") return audience.value === "personal" ? datedBody(`${bs}.outOfCredits.pausedPersonalBody`, `${bs}.outOfCredits.pausedPersonalBodyNoDate`) : datedBody(`${bs}.outOfCredits.pausedBody`, `${bs}.outOfCredits.pausedBodyNoDate`);
			return t(audience.value === "personal" ? `${bs}.outOfCredits.refusedPersonalBody` : `${bs}.outOfCredits.refusedBody`);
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
			return {
				title: t(`${bs}.lowCredits.title`),
				body: t(lowCreditsBodyKey(), { credits: creditsLeft() }, centsToCredits(availableCents.value ?? 0)),
				action: canTopUp.value ? "addCredits" : null,
				dismissible: true
			};
		}
		const banner = computed(() => {
			if (kind.value === "outOfCredits") return outOfCreditsView();
			if (kind.value === "lowCredits") return lowCreditsView();
			return null;
		});
		function dismiss() {
			const visible = kind.value;
			if (visible === "outOfCredits") {
				outOfCreditsDismissed.value = true;
				if (balance.value?.lowBalance === true) lowCreditsDismissed.value = true;
			} else if (visible === "lowCredits") lowCreditsDismissed.value = true;
		}
		function handleAddCredits() {
			showTopUpCreditsDialog();
		}
		return (_ctx, _cache) => {
			return autoTopUpKind.value ? (openBlock(), createBlock(BillingAutoTopUpBanner_default, {
				key: 0,
				kind: autoTopUpKind.value
			}, {
				default: withCtx(() => [createVNode(unref(Button_default), mergeProps(unref(button), {
					variant: "inverted",
					size: "md",
					class: "shrink-0",
					onClick: unref(open)
				}), {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingStatus.updatePayment")), 1)]),
					_: 1
				}, 16, ["onClick"])]),
				_: 1
			}, 8, ["kind"])) : banner.value ? (openBlock(), createElementBlock("div", _hoisted_1$11, [createBaseVNode("div", _hoisted_2$11, [createBaseVNode("div", _hoisted_3$10, [createBaseVNode("div", _hoisted_4$9, [_cache[0] || (_cache[0] = createBaseVNode("i", { class: "icon-[lucide--triangle-alert] text-warning" }, null, -1)), createBaseVNode("span", _hoisted_5$9, toDisplayString(banner.value.title), 1)]), createBaseVNode("p", _hoisted_6$6, toDisplayString(banner.value.body), 1)]), banner.value.dismissible || banner.value.action ? (openBlock(), createElementBlock("div", _hoisted_7$4, [banner.value.dismissible ? (openBlock(), createBlock(unref(Button_default), {
				key: 0,
				variant: "textonly",
				size: "md",
				onClick: dismiss
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingStatus.outOfCredits.dismiss")), 1)]),
				_: 1
			})) : createCommentVNode("", true), banner.value.action === "addCredits" ? (openBlock(), createBlock(unref(Button_default), {
				key: 1,
				variant: __props.addCreditsVariant,
				size: "md",
				onClick: handleAddCredits
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingStatus.outOfCredits.addCredits")), 1)]),
				_: 1
			}, 8, ["variant"])) : banner.value.action === "updatePayment" ? (openBlock(), createBlock(unref(Button_default), {
				key: 2,
				variant: "inverted",
				size: "md",
				loading: unref(isUpdatingPayment),
				onClick: unref(updatePayment)
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingStatus.updatePayment")), 1)]),
				_: 1
			}, 8, ["loading", "onClick"])) : createCommentVNode("", true)])) : createCommentVNode("", true)])])) : createCommentVNode("", true);
		};
	}
});
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingPlanCheckoutBanner.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$10 = {
	key: 0,
	role: "status",
	class: "flex flex-col gap-3 rounded-xl border border-border bg-background p-3 sm:flex-row sm:items-center sm:gap-2",
	"data-testid": "billing-plan-checkout-banner"
};
var _hoisted_2$10 = { class: "flex min-w-0 flex-1 flex-col gap-2" };
var _hoisted_3$9 = { class: "flex items-center gap-2" };
var _hoisted_4$8 = { class: "text-sm text-foreground" };
var _hoisted_5$8 = { class: "m-0 pl-6 text-sm text-muted-foreground" };
var _hoisted_6$5 = { class: "flex shrink-0 flex-wrap items-center gap-2 pl-6 sm:pl-0" };
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingPlanCheckoutBanner.vue
var BillingPlanCheckoutBanner_default = /* @__PURE__ */ defineComponent({
	__name: "BillingPlanCheckoutBanner",
	props: { banner: {} },
	emits: ["dismiss"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const { t } = useI18n();
		const copy = computed(() => {
			if (!__props.banner) return null;
			const prefix = `workspacePanel.billingStatus.planCheckout.${__props.banner.kind === "verifyPayment" ? "verifyPayment" : "paymentReceived"}`;
			return {
				title: t(`${prefix}.title`),
				body: t(`${prefix}.body`)
			};
		});
		return (_ctx, _cache) => {
			return __props.banner ? (openBlock(), createElementBlock("div", _hoisted_1$10, [createBaseVNode("div", _hoisted_2$10, [createBaseVNode("div", _hoisted_3$9, [createBaseVNode("i", {
				class: normalizeClass(__props.banner.kind === "verifyPayment" ? "icon-[lucide--triangle-alert] text-warning" : "icon-[lucide--circle-alert] text-muted-foreground"),
				"aria-hidden": "true"
			}, null, 2), createBaseVNode("span", _hoisted_4$8, toDisplayString(copy.value?.title), 1)]), createBaseVNode("p", _hoisted_5$8, toDisplayString(copy.value?.body), 1)]), createBaseVNode("div", _hoisted_6$5, [__props.banner.kind !== "verifyPayment" ? (openBlock(), createBlock(unref(Button_default), {
				key: 0,
				variant: "textonly",
				size: "md",
				onClick: _cache[0] || (_cache[0] = ($event) => emit("dismiss"))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingStatus.planCheckout.dismiss")), 1)]),
				_: 1
			})) : createCommentVNode("", true), __props.banner.kind === "verifyPayment" && __props.banner.actionUrl ? (openBlock(), createBlock(unref(Button_default), {
				key: 1,
				as: "a",
				href: __props.banner.actionUrl,
				target: "_blank",
				rel: "noopener",
				variant: "inverted",
				size: "md",
				class: "no-underline"
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingStatus.planCheckout.verifyPayment.action")), 1)]),
				_: 1
			}, 8, ["href"])) : createCommentVNode("", true)])])) : createCommentVNode("", true);
		};
	}
});
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingParkedBanner.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$9 = {
	key: 0,
	role: "status",
	class: "flex flex-col gap-3 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-center sm:gap-2",
	"data-testid": "billing-parked-banner"
};
var _hoisted_2$9 = { class: "flex min-w-0 flex-1 flex-col gap-1" };
var _hoisted_3$8 = { class: "flex items-center gap-2" };
var _hoisted_4$7 = { class: "text-sm text-foreground" };
var _hoisted_5$7 = { class: "m-0 pl-6 text-sm text-muted-foreground" };
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingParkedBanner.vue
var BillingParkedBanner_default = /* @__PURE__ */ defineComponent({
	__name: "BillingParkedBanner",
	props: { parked: { type: Boolean } },
	setup(__props) {
		const CONTACT_SUPPORT_URL = productLink("https://comfy.org/contact/", "billing_banner");
		return (_ctx, _cache) => {
			return __props.parked ? (openBlock(), createElementBlock("div", _hoisted_1$9, [createBaseVNode("div", _hoisted_2$9, [createBaseVNode("div", _hoisted_3$8, [_cache[0] || (_cache[0] = createBaseVNode("i", { class: "icon-[lucide--triangle-alert] text-warning" }, null, -1)), createBaseVNode("span", _hoisted_4$7, toDisplayString(_ctx.$t("workspacePanel.billingStatus.parked.title")), 1)]), createBaseVNode("p", _hoisted_5$7, toDisplayString(_ctx.$t("workspacePanel.billingStatus.parked.body")), 1)]), createVNode(unref(Button_default), {
				as: "a",
				variant: "inverted",
				size: "lg",
				class: "shrink-0",
				href: unref(CONTACT_SUPPORT_URL),
				target: "_blank",
				rel: "noopener"
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingStatus.parked.contactSupport")), 1)]),
				_: 1
			}, 8, ["href"])])) : createCommentVNode("", true);
		};
	}
});
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingPausedBanner.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$8 = {
	key: 0,
	role: "status",
	class: "flex flex-col gap-3 rounded-xl border border-border bg-background p-3 sm:flex-row sm:items-center sm:gap-2",
	"data-testid": "billing-paused-banner"
};
var _hoisted_2$8 = { class: "flex min-w-0 flex-1 flex-col gap-2" };
var _hoisted_3$7 = { class: "flex items-center gap-2" };
var _hoisted_4$6 = { class: "text-sm text-foreground" };
var _hoisted_5$6 = { class: "m-0 pl-6 text-sm text-muted-foreground" };
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingPausedBanner.vue
var BillingPausedBanner_default = /* @__PURE__ */ defineComponent({
	__name: "BillingPausedBanner",
	props: { canManageBilling: { type: Boolean } },
	setup(__props) {
		const { isPaused } = usePausedBanner();
		const paused = computed(() => pausedBannerCopy(__props.canManageBilling));
		const { updatePayment, isUpdatingPayment } = usePaymentRecoveryDialog();
		return (_ctx, _cache) => {
			return unref(isPaused) ? (openBlock(), createElementBlock("div", _hoisted_1$8, [createBaseVNode("div", _hoisted_2$8, [createBaseVNode("div", _hoisted_3$7, [createBaseVNode("i", { class: normalizeClass(paused.value.muted ? "icon-[lucide--circle-alert] text-muted-foreground" : "icon-[lucide--triangle-alert] text-warning") }, null, 2), createBaseVNode("span", _hoisted_4$6, toDisplayString(_ctx.$t(paused.value.titleKey)), 1)]), createBaseVNode("p", _hoisted_5$6, toDisplayString(_ctx.$t(paused.value.bodyKey)), 1)]), paused.value.action === "updatePayment" ? (openBlock(), createBlock(unref(Button_default), {
				key: 0,
				variant: "inverted",
				size: "md",
				class: "shrink-0",
				loading: unref(isUpdatingPayment),
				onClick: unref(updatePayment)
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingStatus.updatePayment")), 1)]),
				_: 1
			}, 8, ["loading", "onClick"])) : createCommentVNode("", true)])) : createCommentVNode("", true);
		};
	}
});
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingTopupCheckoutBanner.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$7 = {
	key: 0,
	class: "@container"
};
var _hoisted_2$7 = {
	role: "status",
	class: "flex flex-col gap-3 rounded-xl border border-border bg-background p-4 @2xl:flex-row @2xl:items-center @2xl:gap-2",
	"data-testid": "billing-topup-checkout-banner"
};
var _hoisted_3$6 = { class: "flex min-w-0 flex-1 flex-col gap-1" };
var _hoisted_4$5 = { class: "flex items-center gap-2" };
var _hoisted_5$5 = { class: "text-sm text-foreground" };
var _hoisted_6$4 = { class: "m-0 pl-6 text-sm text-muted-foreground" };
var _hoisted_7$3 = { class: "flex shrink-0 flex-wrap items-center gap-2 pl-6 @2xl:pl-0" };
var prefix = "workspacePanel.billingTab.topupCheckout";
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingTopupCheckoutBanner.vue
var BillingTopupCheckoutBanner_default = /* @__PURE__ */ defineComponent({
	__name: "BillingTopupCheckoutBanner",
	props: {
		banner: {},
		canTopUp: { type: Boolean },
		addCreditsVariant: {}
	},
	emits: ["addCredits", "dismiss"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const { t, locale } = useI18n();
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
		function failedTitle(paymentAmountCents) {
			return paymentAmountCents === null ? t(`${prefix}.failed.titleNoAmount`) : t(`${prefix}.failed.title`, { amount: usd(paymentAmountCents) });
		}
		function bannerCopy(shown) {
			switch (shown.kind) {
				case "failed": return {
					title: failedTitle(shown.paymentAmountCents),
					body: t(`${prefix}.failed.body`)
				};
				case "creditsApplying": return {
					title: t(`${prefix}.creditsApplying.title`),
					body: t(`${prefix}.creditsApplying.body`)
				};
				case "processing": return {
					title: t(`${prefix}.processing.title`),
					body: t(`${prefix}.processing.body`)
				};
			}
		}
		const copy = computed(() => __props.banner ? bannerCopy(__props.banner) : {
			title: "",
			body: ""
		});
		return (_ctx, _cache) => {
			return __props.banner ? (openBlock(), createElementBlock("div", _hoisted_1$7, [createBaseVNode("div", _hoisted_2$7, [createBaseVNode("div", _hoisted_3$6, [createBaseVNode("div", _hoisted_4$5, [_cache[2] || (_cache[2] = createBaseVNode("i", {
				class: "icon-[lucide--circle-alert] text-muted-foreground",
				"aria-hidden": "true"
			}, null, -1)), createBaseVNode("span", _hoisted_5$5, toDisplayString(copy.value.title), 1)]), createBaseVNode("p", _hoisted_6$4, toDisplayString(copy.value.body), 1)]), createBaseVNode("div", _hoisted_7$3, [createVNode(unref(Button_default), {
				variant: "textonly",
				size: "lg",
				onClick: _cache[0] || (_cache[0] = ($event) => emit("dismiss"))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t(`${prefix}.dismiss`)), 1)]),
				_: 1
			}), __props.banner.kind === "failed" && __props.canTopUp ? (openBlock(), createBlock(unref(Button_default), {
				key: 0,
				variant: __props.addCreditsVariant,
				size: "lg",
				onClick: _cache[1] || (_cache[1] = ($event) => emit("addCredits"))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.credits.addCredits")), 1)]),
				_: 1
			}, 8, ["variant"])) : createCommentVNode("", true)])])])) : createCommentVNode("", true);
		};
	}
});
// src/platform/billing/legacy160/platform/billing/components/billingTab/planCheckoutBanner.ts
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
// src/platform/billing/legacy160/platform/billing/composables/usePlanCheckoutBanner.ts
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
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingInfoTip.vue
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
					default: withCtx(() => [createVNode(unref(Button_default), {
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
// src/platform/billing/legacy160/platform/billing/components/billingTab/planRow.ts
var CONTACT_SALES_URL = productLink("https://comfy.org/contact/", "billing_plan_row");
var UNKNOWN = { kind: "unknown" };
function toCadence(duration) {
	if (duration === "MONTHLY") return "monthly";
	if (duration === "ANNUAL") return "yearly";
	return null;
}
function endedDate(facts) {
	return facts.endedAt === void 0 ? facts.endDate : facts.endedAt;
}
function endedRow(facts) {
	return {
		kind: "ended",
		planName: facts.planName,
		cadence: toCadence(facts.duration),
		endedAt: endedDate(facts)
	};
}
function salesManagedRow(facts) {
	if (facts.planKind !== "sales_managed") return null;
	switch (facts.billingStatus) {
		case "paused": return null;
	}
	switch (facts.subscriptionStatus) {
		case "active": return {
			kind: "salesManaged",
			planName: facts.planName,
			cadence: toCadence(facts.duration),
			renewsAt: facts.renewalDate
		};
		default: return null;
	}
}
/** Maps the served status fields onto the plan row; whatever they cannot render is `unknown`. */
function derivePlanRow(facts) {
	const { subscriptionStatus, planName, renewalDate, endDate } = facts;
	if (facts.subscriptionState === "activating" && planName !== null) return {
		kind: "activating",
		planName
	};
	if (facts.subscriptionState === "ended") return endedRow(facts);
	switch (subscriptionStatus) {
		case "ended": return endedRow(facts);
	}
	if (subscriptionStatus === null) return {
		kind: "noPlan",
		freeRuns: facts.freeRuns
	};
	const salesManaged = salesManagedRow(facts);
	if (salesManaged) return salesManaged;
	if (planName === null) return UNKNOWN;
	switch (facts.billingStatus) {
		case "paused": return {
			kind: "paused",
			planName
		};
	}
	const cadence = toCadence(facts.duration);
	switch (subscriptionStatus) {
		case "active":
			if (!renewalDate || cadence === null) return UNKNOWN;
			return {
				kind: "active",
				planName,
				cadence,
				nextInvoice: renewalDate,
				scheduledChange: facts.scheduledChange
			};
		case "canceled": return endDate ? {
			kind: "ending",
			planName,
			cadence,
			endsAt: endDate
		} : UNKNOWN;
		default: return UNKNOWN;
	}
}
/** Self-serve actions follow `can_open_plans`. `sales_managed` is Contact sales. */
function planRowAction(state, { canOpenPlans, planKind }) {
	if (planKind === "sales_managed") return "contactSales";
	if (!canOpenPlans) return null;
	switch (state.kind) {
		case "activating":
		case "active":
		case "ending":
		case "paused":
		case "unknown": return "manage";
		case "noPlan": return "subscribe";
		case "ended": return "choosePlan";
		case "salesManaged": return null;
	}
}
function deriveBillingTabLoad(facts) {
	if (facts.workspaceLoadFailed || facts.billingError !== null || facts.capabilitiesReady && !facts.capabilitiesResolved) return "error";
	return facts.billingInitialized && facts.capabilitiesReady ? "ready" : "loading";
}
/** Full month name, no ordinal; the year unless the plan is monthly. */
function formatPlanDate(isoDate, locale, cadence) {
	const date = new Date(isoDate);
	if (Number.isNaN(date.getTime())) return "";
	return new Intl.DateTimeFormat(locale, {
		month: "long",
		day: "numeric",
		...cadence === "monthly" ? {} : { year: "numeric" },
		timeZone: "UTC"
	}).format(date);
}
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingAutoTopUpCard.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$6 = {
	key: 0,
	class: "flex flex-col",
	"data-testid": "billing-auto-top-up-card"
};
var _hoisted_2$6 = {
	key: 0,
	class: "rounded-xl border border-border px-5 py-4"
};
var _hoisted_3$5 = { class: "flex flex-col gap-3" };
var _hoisted_4$4 = {
	key: 1,
	class: "m-0 flex items-center gap-1 rounded-xl border border-border px-5 py-4 text-sm text-muted-foreground",
	role: "alert"
};
var _hoisted_5$4 = { class: "flex min-w-0 flex-col gap-1" };
var _hoisted_6$3 = { class: "m-0 flex items-center gap-2 text-sm font-medium text-foreground" };
var OPEN = "icon-[lucide--arrow-up-right]";
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingAutoTopUpCard.vue
var BillingAutoTopUpCard_default = /* @__PURE__ */ defineComponent({
	__name: "BillingAutoTopUpCard",
	setup(__props) {
		const NEUTRAL = {
			border: "border-border",
			text: "text-muted-foreground"
		};
		const DANGER = {
			border: "border-destructive",
			text: "text-destructive"
		};
		const MANAGE = {
			id: "manage",
			label: "workspacePanel.billingTab.autoTopUp.actions.manage",
			variant: "secondary",
			icon: OPEN
		};
		const UPDATE_PAYMENT = {
			id: "update_payment",
			label: "workspacePanel.billingTab.autoTopUp.actions.updatePayment",
			variant: "inverted",
			icon: OPEN
		};
		const STATUS = {
			failed: {
				...DANGER,
				label: "workspacePanel.billingTab.autoTopUp.status.failed",
				dot: "bg-destructive",
				action: UPDATE_PAYMENT
			},
			turnedOff: {
				...DANGER,
				label: "workspacePanel.billingTab.autoTopUp.status.turnedOff",
				dot: "bg-destructive",
				action: UPDATE_PAYMENT
			},
			off: {
				...NEUTRAL,
				label: "workspacePanel.billingTab.autoTopUp.status.off",
				dot: "bg-muted-foreground",
				action: {
					id: "turn_on",
					label: "workspacePanel.billingTab.autoTopUp.actions.turnOn",
					variant: "secondary",
					icon: OPEN
				}
			},
			on_hold: {
				...NEUTRAL,
				label: "workspacePanel.billingTab.autoTopUp.status.onHold",
				dot: "bg-warning",
				action: UPDATE_PAYMENT
			},
			paused_by_budget: {
				...NEUTRAL,
				label: "workspacePanel.billingTab.autoTopUp.status.limitReached",
				dot: "bg-warning",
				action: MANAGE
			},
			maximumReached: {
				...NEUTRAL,
				label: "workspacePanel.billingTab.autoTopUp.status.maximumReached",
				dot: "bg-warning-background",
				action: MANAGE
			},
			noPaymentMethod: {
				...NEUTRAL,
				label: "workspacePanel.billingTab.autoTopUp.status.off",
				dot: "bg-muted-foreground",
				action: {
					...UPDATE_PAYMENT,
					label: "workspacePanel.billingTab.autoTopUp.actions.addPaymentMethod",
					variant: "secondary",
					icon: OPEN
				}
			},
			noDefaultPaymentMethod: {
				...NEUTRAL,
				label: "workspacePanel.billingTab.autoTopUp.status.off",
				dot: "bg-muted-foreground",
				action: {
					...UPDATE_PAYMENT,
					variant: "secondary",
					icon: OPEN
				}
			},
			on: {
				...NEUTRAL,
				label: "workspacePanel.billingTab.autoTopUp.status.on",
				dot: "bg-success",
				action: MANAGE
			}
		};
		const { t, locale } = useI18n();
		const { autoTopUpSetup } = useBillingCapabilities();
		const { scope, state, isReady, ensureRead, retry } = useBillingAutoTopUpCard();
		ensureRead();
		useAutoTopUpCardViewed(() => {
			const current = state.value;
			return autoTopUpSetup.value?.state !== "unavailable" && isReady.value && current.kind === "loaded" ? current.settings.status : void 0;
		});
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
		function credits(value) {
			return formatCredits({
				value,
				locale: locale.value,
				numberOptions: { maximumFractionDigits: 0 }
			});
		}
		function day(isoDate) {
			return formatPlanDate(isoDate, locale.value, "monthly");
		}
		function limitTooltip(resetsAt) {
			return resetsAt === null ? t("workspacePanel.billingTab.autoTopUp.limitTooltipNoDate") : t("workspacePanel.billingTab.autoTopUp.limitTooltip", { date: day(resetsAt) });
		}
		function ruleLines({ target_credits: targetCredits, threshold_credits: thresholdCredits }) {
			if (targetCredits === null) return [];
			if (thresholdCredits === null) return [];
			return [{ text: t("workspacePanel.billingTab.autoTopUp.rule", {
				target: credits(targetCredits),
				threshold: credits(thresholdCredits)
			}) }];
		}
		function limitLines(settings) {
			if (settings.monthly_budget_cents === null) return [];
			return [{
				text: t("workspacePanel.billingTab.autoTopUp.limit", {
					spent: usd(settings.spent_this_cycle_cents),
					limit: usd(settings.monthly_budget_cents)
				}),
				tooltip: limitTooltip(settings.cycle_resets_at)
			}];
		}
		const BUDGET_COPY = {
			paused: {
				dated: "workspacePanel.billingTab.autoTopUp.paused",
				undated: "workspacePanel.billingTab.autoTopUp.pausedNoDate"
			},
			pausedByRemainder: {
				dated: "workspacePanel.billingTab.autoTopUp.pausedByRemainder",
				undated: "workspacePanel.billingTab.autoTopUp.pausedByRemainderNoDate"
			},
			maximumReached: {
				dated: "workspacePanel.billingTab.autoTopUp.maximumReached",
				undated: "workspacePanel.billingTab.autoTopUp.maximumReachedNoDate"
			}
		};
		function budgetLine(copy, { cycle_resets_at: resetsAt }) {
			const { dated, undated } = BUDGET_COPY[copy];
			return {
				text: resetsAt === null ? t(undated) : t(dated, { date: day(resetsAt) }),
				tooltip: limitTooltip(resetsAt)
			};
		}
		const LINES = {
			failed: () => [{ text: t("workspacePanel.billingTab.autoTopUp.failed") }],
			turnedOff: () => [{ text: t("workspacePanel.billingTab.autoTopUp.turnedOff") }],
			off: () => [{ text: t("workspacePanel.billingTab.autoTopUp.off") }],
			noPaymentMethod: () => [{ text: t("workspacePanel.billingTab.autoTopUp.noPaymentMethod") }],
			noDefaultPaymentMethod: () => [{ text: t("workspacePanel.billingTab.autoTopUp.noDefaultPaymentMethod") }],
			on_hold: (settings) => [...ruleLines(settings), { text: t("workspacePanel.billingTab.autoTopUp.onHold") }],
			paused_by_budget: (settings) => [...ruleLines(settings), budgetLine(settings.paused_by_budget_remainder ? "pausedByRemainder" : "paused", settings)],
			maximumReached: (settings) => [...ruleLines(settings), budgetLine("maximumReached", settings)],
			on: (settings) => [...ruleLines(settings), ...limitLines(settings)]
		};
		function isStatus(status) {
			return zAutoReloadSettings.shape.status.safeParse(status).success;
		}
		const needsDefaultPaymentMethod = computed(() => autoTopUpSetup.value?.state === "frozen" && autoTopUpSetup.value.reason === "default_payment_method_missing");
		const offSettings = computed(() => state.value.kind === "loaded" && state.value.settings.status === "off" ? state.value.settings : null);
		const savedPaymentMethodsRead = computedAsync(async () => {
			const requestScope = scope.value;
			if (!offSettings.value || !needsDefaultPaymentMethod.value) return null;
			const result = await useBillingSdkStore().readPaymentMethods();
			if (result.status === "ok") return {
				scope: requestScope,
				methods: result.value
			};
			reportSavedPaymentMethodsReadFailure(result.code, "auto_top_up_payment_methods_read_failed");
			return null;
		}, null);
		const savedPaymentMethods = computed(() => {
			const read = savedPaymentMethodsRead.value;
			return read?.scope === scope.value ? read.methods : null;
		});
		function offViewKey() {
			if (!needsDefaultPaymentMethod.value) return "off";
			return savedPaymentMethods.value?.length === 0 ? "noPaymentMethod" : "noDefaultPaymentMethod";
		}
		function viewKey(settings) {
			if (!isStatus(settings.status)) return "off";
			if (settings.status === "off") return offViewKey();
			if (settings.status === "failed" && settings.disabled_reason === "consecutive_declines") return "turnedOff";
			if (settings.status === "paused_by_budget" && settings.monthly_budget_is_default) return "maximumReached";
			return settings.status;
		}
		const view = computed(() => {
			if (state.value.kind !== "loaded") return null;
			const { settings } = state.value;
			const key = viewKey(settings);
			return {
				status: STATUS[key],
				lines: LINES[key](settings)
			};
		});
		const action = computed(() => view.value?.status.action.id ?? "turn_on");
		const { button, open } = usePlatformBillingLink(() => platformAutoTopUpPath(action.value), () => ({
			target: "auto_top_up",
			action: action.value
		}));
		return (_ctx, _cache) => {
			return unref(autoTopUpSetup)?.state !== "unavailable" ? (openBlock(), createElementBlock("section", _hoisted_1$6, [unref(state).kind === "loading" ? (openBlock(), createElementBlock("div", _hoisted_2$6, [createBaseVNode("div", _hoisted_3$5, [createVNode(unref(Skeleton_default), { class: "h-4 w-1/5" }), createVNode(unref(Skeleton_default), { class: "h-4 w-1/2" })])])) : unref(state).kind === "unavailable" ? (openBlock(), createElementBlock("p", _hoisted_4$4, [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.autoTopUp.unavailable")) + " ", 1), createVNode(unref(Button_default), {
				variant: "link",
				size: "sm",
				onClick: unref(retry)
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.tryAgain")), 1)]),
				_: 1
			}, 8, ["onClick"])])) : view.value ? (openBlock(), createElementBlock("div", {
				key: 2,
				class: normalizeClass(unref(cn)("flex items-center justify-between gap-4 rounded-xl border px-5 py-4", view.value.status.border))
			}, [createBaseVNode("div", _hoisted_5$4, [createBaseVNode("h3", _hoisted_6$3, [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.autoTopUp.title")) + " ", 1), createBaseVNode("span", {
				class: normalizeClass(unref(cn)("flex items-center gap-1 text-xs font-normal", view.value.status.text)),
				"data-testid": "billing-auto-top-up-status"
			}, [createBaseVNode("span", {
				class: normalizeClass(unref(cn)("size-1.75 rounded-full", view.value.status.dot)),
				"aria-hidden": "true"
			}, null, 2), createTextVNode(" " + toDisplayString(_ctx.$t(view.value.status.label)), 1)], 2)]), (openBlock(true), createElementBlock(Fragment, null, renderList(view.value.lines, (line) => {
				return openBlock(), createElementBlock("p", {
					key: line.text,
					class: "m-0 flex items-center gap-1 text-sm text-muted-foreground",
					"data-testid": "billing-auto-top-up-line"
				}, [createTextVNode(toDisplayString(line.text) + " ", 1), line.tooltip ? (openBlock(), createBlock(BillingInfoTip_default, {
					key: 0,
					text: line.tooltip
				}, null, 8, ["text"])) : createCommentVNode("", true)]);
			}), 128))]), createVNode(unref(Button_default), mergeProps(unref(button), {
				variant: view.value.status.action.variant,
				size: "md",
				class: "shrink-0 no-underline",
				onClick: unref(open)
			}), {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t(view.value.status.action.label)) + " ", 1), createBaseVNode("i", {
					class: normalizeClass(view.value.status.action.icon),
					"aria-hidden": "true"
				}, null, 2)]),
				_: 1
			}, 16, ["variant", "onClick"])], 2)) : createCommentVNode("", true)])) : createCommentVNode("", true);
		};
	}
});
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingAutoTopUpMemberCard.vue
var _sfc_main = {};
var _hoisted_1$5 = {
	class: "flex flex-col gap-1 rounded-xl border border-card px-5 py-4",
	"data-testid": "billing-auto-top-up-member-card"
};
var _hoisted_2$5 = { class: "m-0 text-sm font-medium text-foreground" };
var _hoisted_3$4 = { class: "m-0 text-sm text-muted-foreground" };
function _sfc_render(_ctx, _cache) {
	return openBlock(), createElementBlock("div", _hoisted_1$5, [createBaseVNode("h3", _hoisted_2$5, toDisplayString(_ctx.$t("workspacePanel.billingTab.autoTopUp.title")), 1), createBaseVNode("p", _hoisted_3$4, toDisplayString(_ctx.$t("workspacePanel.billingTab.autoTopUp.member")), 1)]);
}
var BillingAutoTopUpMemberCard_default = /*#__PURE__*/ _plugin_vue_export_helper_default(_sfc_main, [["render", _sfc_render]]);
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingCreditsPlanCell.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$4 = { class: "flex flex-1 flex-col gap-2 border-r border-border px-5 py-4" };
var _hoisted_2$4 = { class: "flex items-center gap-1 text-sm text-muted-foreground" };
var _hoisted_3$3 = { class: "font-semibold text-foreground" };
var _hoisted_4$3 = {
	key: 1,
	class: "text-sm font-semibold text-foreground",
	"data-testid": "billing-credits-plan"
};
var _hoisted_5$3 = {
	key: 2,
	class: "flex flex-col gap-2 pt-2"
};
var _hoisted_6$2 = { class: "flex items-center justify-between gap-2 text-sm text-muted-foreground" };
var _hoisted_7$2 = { "data-testid": "billing-credits-plan-date" };
var _hoisted_8$2 = {
	key: 0,
	"data-testid": "billing-credits-plan-used"
};
var _hoisted_9$2 = ["aria-label", "aria-valuenow"];
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingCreditsPlanCell.vue
var BillingCreditsPlanCell_default = /* @__PURE__ */ defineComponent({
	__name: "BillingCreditsPlanCell",
	props: { plan: {} },
	setup(__props) {
		const { t, locale } = useI18n();
		const { longDate } = useLongDate();
		const WHOLE = { maximumFractionDigits: 0 };
		const PLAN_DATE_KEY = {
			refills: "subscription.refillsDate",
			availableUntil: "workspacePanel.billingTab.credits.availableUntil"
		};
		function credits(cents) {
			return formatCreditsFromCents({
				cents,
				locale: locale.value,
				numberOptions: WHOLE
			});
		}
		const planTotal = computed(() => __props.plan.planPoolCredits ? formatCredits({
			value: __props.plan.planPoolCredits,
			locale: locale.value,
			numberOptions: WHOLE
		}) : null);
		const planUsedPercent = computed(() => {
			if (!__props.plan.showUsage || !__props.plan.planPoolCredits) return null;
			const remaining = centsToCredits(__props.plan.planCents) / __props.plan.planPoolCredits;
			return Math.round(clamp(1 - remaining, 0, 1) * 100);
		});
		const planDateLine = computed(() => {
			if (__props.plan.planDate.kind === "afterPayment") return t("subscription.refillsAfterPayment");
			const date = longDate(__props.plan.planDate.date);
			return date ? t(PLAN_DATE_KEY[__props.plan.planDate.kind], { date }) : "";
		});
		return (_ctx, _cache) => {
			const _component_i18n_t = resolveComponent("i18n-t");
			return openBlock(), createElementBlock("div", _hoisted_1$4, [
				createBaseVNode("span", _hoisted_2$4, [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.credits.plan")) + " ", 1), createVNode(BillingInfoTip_default, { text: _ctx.$t("workspacePanel.billingTab.credits.planTooltip") }, null, 8, ["text"])]),
				planTotal.value ? (openBlock(), createBlock(_component_i18n_t, {
					key: 0,
					keypath: "workspacePanel.billingTab.credits.planOfPool",
					tag: "span",
					class: "text-sm text-muted-foreground",
					"data-testid": "billing-credits-plan"
				}, {
					remaining: withCtx(() => [createBaseVNode("span", _hoisted_3$3, toDisplayString(credits(__props.plan.planCents)), 1)]),
					total: withCtx(() => [createTextVNode(toDisplayString(planTotal.value), 1)]),
					_: 1
				})) : (openBlock(), createElementBlock("span", _hoisted_4$3, toDisplayString(credits(__props.plan.planCents)), 1)),
				planDateLine.value || planUsedPercent.value !== null ? (openBlock(), createElementBlock("div", _hoisted_5$3, [createBaseVNode("div", _hoisted_6$2, [createBaseVNode("span", _hoisted_7$2, toDisplayString(planDateLine.value), 1), planUsedPercent.value !== null ? (openBlock(), createElementBlock("span", _hoisted_8$2, toDisplayString(_ctx.$t("workspacePanel.billingTab.credits.planUsed", { percent: planUsedPercent.value })), 1)) : createCommentVNode("", true)]), planUsedPercent.value !== null ? (openBlock(), createElementBlock("div", {
					key: 0,
					role: "meter",
					"aria-label": _ctx.$t("workspacePanel.billingTab.credits.plan"),
					"aria-valuemin": "0",
					"aria-valuemax": "100",
					"aria-valuenow": planUsedPercent.value,
					class: "h-1 overflow-hidden rounded-full bg-accent"
				}, [createBaseVNode("div", {
					class: "h-full rounded-full bg-foreground",
					style: normalizeStyle({ width: `${planUsedPercent.value}%` })
				}, null, 4)], 8, _hoisted_9$2)) : createCommentVNode("", true)])) : createCommentVNode("", true)
			]);
		};
	}
});
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingCreditsCard.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$3 = {
	class: "flex flex-col gap-3",
	"data-testid": "billing-credits-card"
};
var _hoisted_2$3 = { class: "m-0 flex items-center gap-1.5 text-base font-medium text-foreground" };
var _hoisted_3$2 = {
	class: "flex flex-col rounded-xl border border-border",
	"data-testid": "billing-credits-surface"
};
var _hoisted_4$2 = { class: "flex items-start justify-between gap-4 px-5 py-4" };
var _hoisted_5$2 = { class: "flex min-w-0 flex-col gap-2" };
var _hoisted_6$1 = { class: "text-sm text-muted-foreground" };
var _hoisted_7$1 = {
	key: 0,
	class: "m-0 flex items-center gap-1 text-sm text-muted-foreground",
	role: "alert"
};
var _hoisted_8$1 = {
	key: 1,
	class: "m-0 text-sm text-muted-foreground"
};
var _hoisted_9$1 = {
	key: 2,
	class: "m-0 text-sm text-muted-foreground"
};
var _hoisted_10$1 = {
	key: 3,
	class: "m-0 text-sm text-muted-foreground",
	"data-testid": "billing-credits-plan-note"
};
var _hoisted_11$1 = {
	key: 0,
	class: "flex max-w-56 shrink-0 flex-col items-end gap-1"
};
var _hoisted_12$1 = {
	key: 0,
	class: "flex border-t border-border"
};
var _hoisted_13$1 = { class: "flex flex-1 flex-col gap-2 px-5 py-4" };
var _hoisted_14$1 = { class: "flex items-center justify-between gap-4" };
var _hoisted_15 = { class: "flex flex-col gap-2" };
var _hoisted_16 = { class: "flex items-center gap-1 text-sm text-muted-foreground" };
var _hoisted_17 = {
	class: "text-sm font-semibold text-foreground",
	"data-testid": "billing-credits-top-up"
};
var _hoisted_18 = {
	key: 0,
	class: "flex max-w-56 shrink-0 flex-col items-end gap-1"
};
var _hoisted_19 = {
	key: 0,
	class: "text-xs text-muted-foreground"
};
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingCreditsCard.vue
var BillingCreditsCard_default = /* @__PURE__ */ defineComponent({
	__name: "BillingCreditsCard",
	props: {
		state: {},
		addCredits: {},
		planCreditNote: {},
		addCreditsVariant: { default: "secondary" }
	},
	emits: ["retry", "addCredits"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const { locale } = useI18n();
		const refusalReasonId = useId();
		const WHOLE = { maximumFractionDigits: 0 };
		function credits(cents) {
			return formatCreditsFromCents({
				cents,
				locale: locale.value,
				numberOptions: WHOLE
			});
		}
		const overdrawnCredits = computed(() => __props.state.kind === "unavailable" ? 0 : centsToCredits(-__props.state.availableCents));
		const pendingUsageCredits = computed(() => __props.state.kind === "plan" ? centsToCredits(__props.state.pendingChargesCents ?? 0) : 0);
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("section", _hoisted_1$3, [createBaseVNode("h3", _hoisted_2$3, [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.credits.title")) + " ", 1), createVNode(BillingInfoTip_default, {
				text: _ctx.$t("workspacePanel.billingTab.credits.tooltip"),
				label: _ctx.$t("workspacePanel.billingTab.credits.tooltipLabel")
			}, null, 8, ["text", "label"])]), createBaseVNode("div", _hoisted_3$2, [createBaseVNode("div", _hoisted_4$2, [createBaseVNode("div", _hoisted_5$2, [
				createBaseVNode("span", _hoisted_6$1, toDisplayString(_ctx.$t("workspacePanel.billingTab.credits.available")), 1),
				createBaseVNode("span", {
					class: normalizeClass(unref(cn)("text-2xl font-medium text-foreground", __props.state.kind === "unavailable" && "text-muted-foreground")),
					"data-testid": "billing-credits-available"
				}, toDisplayString(__props.state.kind === "unavailable" ? "—" : credits(__props.state.availableCents)), 3),
				__props.state.kind === "unavailable" ? (openBlock(), createElementBlock("p", _hoisted_7$1, [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.credits.unavailable")) + " ", 1), createVNode(unref(Button_default), {
					variant: "link",
					size: "sm",
					onClick: _cache[0] || (_cache[0] = ($event) => emit("retry"))
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.tryAgain")), 1)]),
					_: 1
				})])) : overdrawnCredits.value > 0 ? (openBlock(), createElementBlock("p", _hoisted_8$1, toDisplayString(_ctx.$t("workspacePanel.billingTab.credits.overdrawn", { count: credits(-__props.state.availableCents) }, overdrawnCredits.value)), 1)) : pendingUsageCredits.value > 0 ? (openBlock(), createElementBlock("p", _hoisted_9$1, toDisplayString(_ctx.$t("workspacePanel.billingTab.credits.pendingUsage", { count: pendingUsageCredits.value.toLocaleString(unref(locale)) }, pendingUsageCredits.value)), 1)) : createCommentVNode("", true),
				__props.planCreditNote ? (openBlock(), createElementBlock("p", _hoisted_10$1, toDisplayString(__props.planCreditNote), 1)) : createCommentVNode("", true)
			]), __props.state.kind === "noPlan" && __props.addCredits.kind !== "hidden" ? (openBlock(), createElementBlock("div", _hoisted_11$1, [createVNode(AddCreditsButton_default, {
				availability: __props.addCredits,
				"reason-id": unref(refusalReasonId),
				variant: __props.addCreditsVariant,
				size: "md",
				onClick: _cache[1] || (_cache[1] = ($event) => emit("addCredits"))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.credits.addCredits")), 1)]),
				_: 1
			}, 8, [
				"availability",
				"reason-id",
				"variant"
			]), createVNode(AddCreditsRefusalReason_default, {
				availability: __props.addCredits,
				"reason-id": unref(refusalReasonId),
				class: "m-0 text-right text-xs text-muted-foreground"
			}, null, 8, ["availability", "reason-id"])])) : createCommentVNode("", true)]), __props.state.kind === "plan" ? (openBlock(), createElementBlock("div", _hoisted_12$1, [createVNode(BillingCreditsPlanCell_default, { plan: __props.state }, null, 8, ["plan"]), createBaseVNode("div", _hoisted_13$1, [createBaseVNode("div", _hoisted_14$1, [createBaseVNode("div", _hoisted_15, [createBaseVNode("span", _hoisted_16, [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.credits.topUp")) + " ", 1), createVNode(BillingInfoTip_default, { text: _ctx.$t("workspacePanel.billingTab.credits.topUpTooltip") }, null, 8, ["text"])]), createBaseVNode("span", _hoisted_17, toDisplayString(credits(__props.state.topUpCents)), 1)]), __props.addCredits.kind !== "hidden" ? (openBlock(), createElementBlock("div", _hoisted_18, [createVNode(AddCreditsButton_default, {
				availability: __props.addCredits,
				"reason-id": unref(refusalReasonId),
				variant: __props.addCreditsVariant,
				size: "md",
				onClick: _cache[2] || (_cache[2] = ($event) => emit("addCredits"))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.credits.addCredits")), 1)]),
				_: 1
			}, 8, [
				"availability",
				"reason-id",
				"variant"
			]), createVNode(AddCreditsRefusalReason_default, {
				availability: __props.addCredits,
				"reason-id": unref(refusalReasonId),
				class: "m-0 text-right text-xs text-muted-foreground"
			}, null, 8, ["availability", "reason-id"])])) : createCommentVNode("", true)]), __props.state.topUpInUse ? (openBlock(), createElementBlock("span", _hoisted_19, toDisplayString(_ctx.$t("workspacePanel.billingTab.credits.inUse")), 1)) : createCommentVNode("", true)])])) : createCommentVNode("", true)])]);
		};
	}
});
// src/platform/billing/legacy160/platform/billing/components/billingTab/planLifecycle.ts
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
// src/platform/billing/legacy160/platform/billing/components/billingTab/usePlanLifecycleCommands.ts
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
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingPlanLifecycle.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$2 = { class: "flex flex-col gap-2 px-4 py-2" };
var _hoisted_2$2 = {
	key: 0,
	role: "alert",
	class: "m-0 text-sm wrap-break-word text-destructive"
};
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingPlanLifecycle.vue
var BillingPlanLifecycle_default = /* @__PURE__ */ defineComponent({
	__name: "BillingPlanLifecycle",
	props: { state: {} },
	setup(__props) {
		const { t, locale } = useI18n();
		const { canRevertScheduledChange, canReactivate } = useBillingCapabilities();
		const { revertScheduledChange, resumePlan } = usePlanLifecycleCommands();
		const confirm = shallowRef(PLAN_CONFIRM_CLOSED);
		const stay = computed(() => stayIntent(__props.state));
		const resume = computed(() => resumeIntent(__props.state));
		function dispatch(event) {
			confirm.value = reducePlanConfirm(confirm.value, event);
		}
		function copyFor(intent) {
			const key = "workspacePanel.billingTab.plan";
			if (intent.kind === "stay") return {
				title: t(`${key}.stayConfirm.title`, { plan: intent.targetPlanName }),
				body: t(`${key}.stayConfirm.bodyNoAmount`, { current: intent.planName }),
				confirm: t(`${key}.actions.stay`, { plan: intent.planName })
			};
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
				outcome: current.intent.kind === "stay" ? await revertScheduledChange() : await resumePlan()
			});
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
				createVNode(unref(Dialog_default), {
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
								createBaseVNode("div", _hoisted_1$2, [createVNode(unref(DialogDescription_default), null, {
									default: withCtx(() => [createTextVNode(toDisplayString(copy.value.body), 1)]),
									_: 1
								}), confirm.value.phase === "refused" ? (openBlock(), createElementBlock("p", _hoisted_2$2, toDisplayString(confirm.value.serverMessage ?? _ctx.$t("workspacePanel.billingTab.plan.lifecycleRefused")), 1)) : createCommentVNode("", true)]),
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
				}, 8, ["open"])
			], 64);
		};
	}
});
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingPlanRow.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = {
	class: "flex items-center justify-between gap-4 rounded-xl border border-border px-5 py-4",
	"data-testid": "billing-plan-row"
};
var _hoisted_2$1 = { class: "flex min-w-0 flex-col gap-1" };
var _hoisted_3$1 = { class: "m-0 text-sm font-semibold wrap-break-word text-foreground" };
var _hoisted_4$1 = {
	key: 0,
	class: "m-0 text-sm wrap-break-word text-muted-foreground",
	"data-testid": "billing-plan-line"
};
var _hoisted_5$1 = { class: "flex shrink-0 items-center gap-2" };
// src/platform/billing/legacy160/platform/billing/components/billingTab/BillingPlanRow.vue
var BillingPlanRow_default = /* @__PURE__ */ defineComponent({
	__name: "BillingPlanRow",
	props: {
		state: {},
		action: {},
		canManageSubscription: { type: Boolean },
		salesVariant: { default: "secondary" },
		addCreditsVariant: { default: "secondary" }
	},
	setup(__props) {
		const { button: plansButton, open: openPlans } = usePlatformPlansLink();
		const { t, locale } = useI18n();
		const title = computed(() => {
			if (__props.state.kind === "noPlan") return t("workspacePanel.billingTab.plan.noPlan.title");
			if (__props.state.kind === "unknown") return t("workspacePanel.billingTab.plan.unknown.title");
			if (__props.state.kind === "ended") return __props.state.planName ?? t("workspacePanel.billingTab.plan.unknown.title");
			if (__props.state.kind === "salesManaged") return __props.state.planName ?? t("workspacePanel.billingTab.plan.salesManaged.title");
			return __props.state.planName;
		});
		function activeLine(state) {
			const key = "workspacePanel.billingTab.plan";
			const billed = t(`${key}.active.${state.cadence}`, { date: formatPlanDate(state.nextInvoice, locale.value, state.cadence) });
			if (!state.scheduledChange) return billed;
			return `${billed} ${t(`${key}.scheduledChange`, {
				plan: state.scheduledChange.planName,
				date: formatPlanDate(state.scheduledChange.effectiveAt, locale.value, state.cadence)
			})}`;
		}
		function noPlanLine(state) {
			const key = "workspacePanel.billingTab.plan.noPlan";
			if (!__props.canManageSubscription) return "";
			if (!state.freeRuns) return t(`${key}.localLine`);
			const { remaining, total } = state.freeRuns;
			return remaining > 0 ? t(`${key}.freeRunsLeft`, {
				remaining,
				total
			}) : t(`${key}.freeRunsUsed`, { total });
		}
		function endedLine(state) {
			const key = "workspacePanel.billingTab.plan";
			if (!state.endedAt) return t(`${key}.endedNoDate`);
			return t(`${key}.ended`, { date: formatPlanDate(state.endedAt, locale.value, state.cadence) });
		}
		const statusLine = computed(() => {
			const key = "workspacePanel.billingTab.plan";
			if (__props.state.kind === "activating") return t(`${key}.activating`, { plan: __props.state.planName });
			if (__props.state.kind === "active") return activeLine(__props.state);
			if (__props.state.kind === "paused") return t(`${key}.paused`);
			if (__props.state.kind === "noPlan") return noPlanLine(__props.state);
			if (__props.state.kind === "salesManaged") return __props.state.renewsAt ? t(`${key}.salesManaged.renews`, { date: formatPlanDate(__props.state.renewsAt, locale.value, __props.state.cadence) }) : t(`${key}.salesManaged.line`);
			if (__props.state.kind === "ending") return t(`${key}.ending`, { date: formatPlanDate(__props.state.endsAt, locale.value, __props.state.cadence) });
			if (__props.state.kind === "ended") return endedLine(__props.state);
			return "";
		});
		const line = computed(() => __props.canManageSubscription ? statusLine.value : [statusLine.value, t("workspacePanel.billingTab.plan.managedByOwner")].filter(Boolean).join(" "));
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("section", _hoisted_1$1, [createBaseVNode("div", _hoisted_2$1, [createBaseVNode("h3", _hoisted_3$1, toDisplayString(title.value), 1), line.value ? (openBlock(), createElementBlock("p", _hoisted_4$1, toDisplayString(line.value), 1)) : createCommentVNode("", true)]), createBaseVNode("div", _hoisted_5$1, [createVNode(BillingPlanLifecycle_default, { state: __props.state }, null, 8, ["state"]), __props.action === "contactSales" ? (openBlock(), createBlock(unref(Button_default), {
				key: 0,
				as: "a",
				href: unref(CONTACT_SALES_URL),
				target: "_blank",
				rel: "noopener",
				variant: __props.salesVariant,
				class: "shrink-0 no-underline"
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.plan.actions.contactSales")) + " ", 1), _cache[0] || (_cache[0] = createBaseVNode("i", {
					class: "icon-[lucide--arrow-up-right]",
					"aria-hidden": "true"
				}, null, -1))]),
				_: 1
			}, 8, ["href", "variant"])) : __props.action ? (openBlock(), createBlock(unref(Button_default), mergeProps({ key: 1 }, unref(plansButton), {
				variant: __props.action === "manage" || __props.addCreditsVariant === "inverted" ? "secondary" : "inverted",
				size: "md",
				class: "shrink-0 no-underline",
				onClick: unref(openPlans)
			}), {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t(`workspacePanel.billingTab.plan.actions.${__props.action}`)) + " ", 1), _cache[1] || (_cache[1] = createBaseVNode("i", {
					class: "icon-[lucide--arrow-up-right]",
					"aria-hidden": "true"
				}, null, -1))]),
				_: 1
			}, 16, ["variant", "onClick"])) : createCommentVNode("", true)])]);
		};
	}
});
// src/platform/billing/legacy160/platform/billing/components/billingTab/creditsCard.ts
var PLAN_USAGE_SHOWN = {
	awaiting_payment_method: true,
	pending_payment: true,
	paid: true,
	payment_failed: true,
	paused: false,
	inactive: true
};
/** Maps the served balance and plan state onto the Credits card. */
function deriveCreditsCard(facts) {
	const { balance } = facts;
	if (!balance || balance.effectiveBalanceAuthoritative === false) return { kind: "unavailable" };
	const availableCents = balance.effectiveBalanceMicros ?? balance.amountMicros;
	if (facts.planKind === "noPlan" || facts.planKind === "ended" || facts.periodCreditGrant?.state === "none") return {
		kind: "noPlan",
		availableCents
	};
	const overdrawn = availableCents < 0;
	const planCents = overdrawn ? 0 : balance.cloudCreditDisplayBalanceCents ?? balance.cloudCreditBalanceMicros ?? 0;
	const topUpCents = overdrawn ? 0 : balance.prepaidBalanceMicros ?? 0;
	return {
		kind: "plan",
		availableCents,
		pendingChargesCents: overdrawn ? void 0 : balance.pendingChargesCents,
		planCents: facts.billingStatus === "paused" ? 0 : planCents,
		planPoolCredits: planPoolCreditsFor(facts),
		topUpCents,
		topUpInUse: planCents === 0 && topUpCents > 0,
		showUsage: facts.billingStatus ? PLAN_USAGE_SHOWN[facts.billingStatus] : true,
		planDate: planDateFor(facts)
	};
}
/** White when out of credits, auto top-up won't refill, and no plan action already takes white. */
function addCreditsEmphasis(facts) {
	return facts.availableCents !== null && facts.availableCents <= 0 && facts.canTopUp && facts.autoTopUpStatus !== "on" && !facts.planActionIsPrimary ? "inverted" : "secondary";
}
function planPoolCreditsFor(facts) {
	const grant = facts.periodCreditGrant;
	if (!grant) return facts.planPoolCredits;
	return grant.state === "amount" ? grant.credits ?? null : null;
}
function planDateFor(facts) {
	if (facts.billingStatus === "paused") return { kind: "afterPayment" };
	switch (facts.planKind) {
		case "ending": return {
			kind: "availableUntil",
			date: facts.endDate
		};
		default: return {
			kind: "refills",
			date: facts.nextCreditRefillAt
		};
	}
}
// src/platform/billing/legacy160/platform/billing/components/billingTab/useBillingCreditsCard.ts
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
// src/platform/billing/legacy160/platform/billing/components/billingTab/useBillingPlanRow.ts
function useBillingPlanRow() {
	const { t } = useI18n();
	const { subscription, subscriptionStatus, subscriptionState, billingStatus, isTeamPlan } = useBillingContext();
	const { quotaEnabled, available, maxAvailable } = useFreeTierQuota();
	const scheduled = useScheduledPlanChange();
	const { planKind } = useBillingCapabilities();
	function planNameFor(tier) {
		if (tier === null || isSalesManagedTier(tier)) return null;
		if (isTeamPlan.value) return t("subscription.teamPlanName");
		return t(`subscription.tiers.${resolveSubscriptionTierKey(tier)}.name`);
	}
	const scheduledChange = computed(() => {
		const change = scheduled.scheduledChange.value;
		const planName = scheduled.planName.value;
		return change && planName ? {
			planName,
			effectiveAt: change.effective_at
		} : null;
	});
	const freeRuns = computed(() => quotaEnabled.value ? {
		remaining: available.value,
		total: maxAvailable.value
	} : null);
	const subscriptionFacts = computed(() => {
		const current = subscription.value;
		if (!current) return {
			duration: null,
			planName: null,
			renewalDate: null,
			endDate: null
		};
		return {
			duration: current.duration,
			planName: planNameFor(current.tier),
			renewalDate: current.renewalDate,
			endDate: current.endDate,
			endedAt: current.endedAt
		};
	});
	return { state: computed(() => derivePlanRow({
		...subscriptionFacts.value,
		subscriptionStatus: subscriptionStatus.value,
		subscriptionState: subscriptionState.value,
		billingStatus: billingStatus.value,
		scheduledChange: scheduledChange.value,
		freeRuns: freeRuns.value,
		planKind: planKind.value
	})) };
}
// src/platform/billing/legacy160/platform/billing/components/billingTab/topupCheckoutBanner.ts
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
// src/platform/billing/legacy160/platform/billing/composables/useTopupCheckoutBanner.ts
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
// src/platform/account/components/dialogs/settings/BillingTabLegacy.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = {
	class: "flex flex-col gap-12 pt-7 pb-6",
	"data-testid": "billing-tab",
	"data-billing-release": "1.60"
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
	key: 0,
	class: "flex flex-col gap-3",
	"data-testid": "billing-credits-section"
};
var _hoisted_9 = { class: "flex flex-col gap-6" };
var _hoisted_10 = {
	key: 0,
	class: "flex flex-col gap-3",
	"data-testid": "billing-handoff"
};
var _hoisted_11 = { class: "m-0 text-base font-medium text-foreground" };
var _hoisted_12 = {
	class: "flex items-center gap-4 rounded-xl border border-border px-5 py-4",
	"data-testid": "billing-handoff-card"
};
var _hoisted_13 = ["href"];
var _hoisted_14 = {
	class: "flex items-center gap-4",
	"data-testid": "billing-footer"
};
// src/platform/account/components/dialogs/settings/BillingTabLegacy.vue
var BillingTabLegacy_default = /* @__PURE__ */ defineComponent({
	__name: "BillingTabLegacy",
	setup(__props) {
		const billing = useBillingContext();
		const workspaceStore = useTeamWorkspaceStore();
		const capabilities = useBillingCapabilities();
		const { isPaused } = usePausedBanner();
		const planCheckout = usePlanCheckoutBanner();
		const topupCheckout = useTopupCheckoutBanner(() => capabilities.canManageBilling.value);
		const suppressCreditBanner = computed(() => isPaused.value || planCheckout.banner.value != null || topupCheckout.banner.value != null);
		const { state: planRow } = useBillingPlanRow();
		const { state: creditsCard } = useBillingCreditsCard(planRow);
		const planCreditNote = useTopUpPlanCreditCopy();
		const { showTopUpCreditsDialog } = useBillingDialogs();
		const telemetry = useTelemetry();
		const loadErrorKey = "workspacePanel.billingTab.localLoadError";
		const { isLoadingSupport, handleMessageSupport } = useMessageSupport();
		const { buildDocsUrl, docsPaths } = useExternalLink();
		const partnerNodesPricingHref = computed(() => buildDocsUrl(docsPaths.partnerNodesPricing, {
			campaign: "billing_settings",
			includeLocale: true
		}));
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
		const addCreditsVariant = computed(() => addCreditsEmphasis({
			availableCents: creditsCard.value.kind === "unavailable" ? null : creditsCard.value.availableCents,
			canTopUp: capabilities.canTopUp.value,
			autoTopUpStatus: autoTopUp.value.kind === "loaded" ? autoTopUp.value.settings.status : null,
			planActionIsPrimary: action.value === "subscribe" || action.value === "choosePlan" && false
		}));
		const creditBannerAddCreditsVariant = computed(() => planRow.value.kind === "ended" ? "secondary" : addCreditsVariant.value);
		const salesVariant = computed(() => billing.subscriptionStatus.value === "ended" ? "inverted" : "secondary");
		const { href: handoffHref, track: trackHandoff, available: handoffAvailable } = usePlatformHandoff(() => HANDOFF[handoffAudience.value].path, () => ({ target: HANDOFF[handoffAudience.value].target }));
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
			if (!billing.isInitialized.value && !billing.isLoading.value) billing.initialize().catch(() => void 0);
			capabilities.initialize();
		});
		useRefreshBillingOnReturn();
		return (_ctx, _cache) => {
			const _component_i18n_t = resolveComponent("i18n-t");
			return openBlock(), createElementBlock("div", _hoisted_1, [
				createVNode(WorkspaceHeaderMenu_default),
				createVNode(BillingPausedBanner_default, { "can-manage-billing": unref(capabilities).canManageBilling.value }, null, 8, ["can-manage-billing"]),
				createVNode(BillingPlanCheckoutBanner_default, {
					banner: unref(planCheckout).banner.value,
					onDismiss: unref(planCheckout).dismiss
				}, null, 8, ["banner", "onDismiss"]),
				createVNode(BillingTopupCheckoutBanner_default, {
					banner: unref(topupCheckout).banner.value,
					"can-top-up": unref(capabilities).canTopUp.value,
					"add-credits-variant": addCreditsVariant.value,
					onDismiss: unref(topupCheckout).dismiss,
					onAddCredits: _cache[0] || (_cache[0] = ($event) => addCredits("settings_billing_panel"))
				}, null, 8, [
					"banner",
					"can-top-up",
					"add-credits-variant",
					"onDismiss"
				]),
				createVNode(BillingParkedBanner_default, { parked: unref(capabilities).hasParkedBillingOperation.value && unref(capabilities).canManageBilling.value }, null, 8, ["parked"]),
				createVNode(BillingStatusBanner_default, { section: "billing" }),
				createVNode(BillingLocalCreditBanner_default, {
					suppressed: suppressCreditBanner.value,
					"add-credits-variant": creditBannerAddCreditsVariant.value
				}, null, 8, ["suppressed", "add-credits-variant"]),
				createBaseVNode("section", _hoisted_2, [createBaseVNode("h2", _hoisted_3, toDisplayString(_ctx.$t("workspacePanel.billingTab.credits.plan")), 1), load.value === "loading" ? (openBlock(), createElementBlock("div", _hoisted_4, [createBaseVNode("div", _hoisted_5, [createVNode(unref(Skeleton_default), { class: "h-6 w-1/3" }), createVNode(unref(Skeleton_default), { class: "h-4 w-2/3" })])])) : load.value === "error" ? (openBlock(), createElementBlock("div", _hoisted_6, [createBaseVNode("p", _hoisted_7, toDisplayString(_ctx.$t(unref(loadErrorKey))), 1), createVNode(unref(Button_default), {
					variant: "secondary",
					size: "md",
					class: "shrink-0",
					onClick: retry
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.tryAgain")), 1)]),
					_: 1
				})])) : (openBlock(), createBlock(BillingPlanRow_default, {
					key: 2,
					state: unref(planRow),
					action: action.value,
					"sales-variant": salesVariant.value,
					"add-credits-variant": addCreditsVariant.value,
					"can-manage-subscription": unref(capabilities).canManageSubscription.value
				}, null, 8, [
					"state",
					"action",
					"sales-variant",
					"add-credits-variant",
					"can-manage-subscription"
				]))]),
				load.value === "ready" ? (openBlock(), createElementBlock("section", _hoisted_8, [createVNode(BillingCreditsCard_default, {
					state: unref(creditsCard),
					"add-credits": unref(addCreditsAvailability)({
						resolved: unref(capabilities).hasResolvedCapabilities.value,
						canTopUp: unref(capabilities).canTopUp.value,
						denial: unref(capabilities).topUpDenial.value
					}),
					"add-credits-variant": addCreditsVariant.value,
					"plan-credit-note": unref(planCreditNote),
					onRetry: retryBalance,
					onAddCredits: _cache[1] || (_cache[1] = ($event) => addCredits("credits_panel"))
				}, null, 8, [
					"state",
					"add-credits",
					"add-credits-variant",
					"plan-credit-note"
				]), unref(capabilities).autoTopUpEnabled.value ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [unref(capabilities).canViewAutoTopUpCard.value ? (openBlock(), createBlock(BillingAutoTopUpCard_default, { key: 0 })) : unref(capabilities).canViewAutoTopUpMemberNotice.value ? (openBlock(), createBlock(BillingAutoTopUpMemberCard_default, { key: 1 })) : createCommentVNode("", true)], 64)) : createCommentVNode("", true)])) : createCommentVNode("", true),
				createBaseVNode("div", _hoisted_9, [unref(handoffAvailable) ? (openBlock(), createElementBlock("section", _hoisted_10, [createBaseVNode("h2", _hoisted_11, toDisplayString(_ctx.$t(`workspacePanel.billingTab.handoff.${handoffAudience.value}.label`)), 1), createBaseVNode("div", _hoisted_12, [handoffAudience.value === "owner" ? (openBlock(), createBlock(_component_i18n_t, {
					key: 0,
					keypath: "workspacePanel.billingTab.handoff.owner.line",
					tag: "p",
					class: "m-0 text-sm text-muted-foreground"
				}, {
					platform: withCtx(() => [createBaseVNode("a", {
						href: unref(handoffHref),
						target: "_blank",
						rel: "noopener",
						class: "text-muted-foreground underline hover:text-foreground",
						onClick: _cache[2] || (_cache[2] = (...args) => unref(trackHandoff) && unref(trackHandoff)(...args))
					}, toDisplayString(_ctx.$t("workspacePanel.billingTab.handoff.owner.platform")), 9, _hoisted_13)]),
					_: 1
				})) : createCommentVNode("", true), createVNode(unref(Button_default), {
					as: "a",
					href: unref(handoffHref),
					target: "_blank",
					rel: "noopener",
					variant: "secondary",
					size: "md",
					class: "ml-auto shrink-0 no-underline",
					onClick: unref(trackHandoff)
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t(`workspacePanel.billingTab.handoff.${handoffAudience.value}.action`)) + " ", 1), _cache[3] || (_cache[3] = createBaseVNode("i", {
						class: "icon-[lucide--arrow-up-right]",
						"aria-hidden": "true"
					}, null, -1))]),
					_: 1
				}, 8, ["href", "onClick"])])])) : createCommentVNode("", true), createBaseVNode("footer", _hoisted_14, [createVNode(unref(Button_default), {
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
export { BillingTabLegacy_default as default };
