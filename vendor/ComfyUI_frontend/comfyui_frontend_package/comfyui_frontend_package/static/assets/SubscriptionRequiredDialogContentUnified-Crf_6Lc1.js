import "./rolldown-runtime-BRpiWFbD.js";
import { $ as mergeModels, Dt as withDirectives, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, St as watch, U as createVNode, Zt as toDisplayString, ft as renderList, st as onMounted, tt as nextTick, ut as openBlock, w as vShow, yt as useModel } from "./vendor-vue-core-xxWoVcO6.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { ur as useEventListener } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as DialogTitle_default } from "./DialogTitle-B0XWzFI2.js";
import { n as usePaymentRecoveryDialog } from "./usePaymentRecoveryDialog-BoCzMu8P.js";
import { a as CreditsLockedNotice_default, i as SubscriptionAddPaymentPreviewWorkspace_default, n as SubscriptionTransitionPreviewWorkspace_default, o as useSubscriptionCheckout, r as SubscriptionSuccessWorkspace_default, s as TEAM_PLAN_CREDIT_STOPS, t as PricingTierHeading_default } from "./PricingTierHeading-NkiPOPAT.js";
import { t as Badge_default } from "./Badge-D4Ax5Ezy.js";
import { t as Card_default } from "./Card-CTxj8AOi.js";
import { n as planCtaActionName, t as BILLING_ACTION_NAME } from "./billingActionNames-DGXsWsp3.js";
import { r as useI18n, t as I18nT } from "./vendor-i18n-n2l7ieho.js";
import { t as Slider_default } from "./Slider-cjg41W39.js";
import { _ as mapApiTeamCreditStops, a as amountForBillingCycle, g as getStopDiscountedMonthlyUsd, h as toTierKey, i as TIER_PRICING, n as ENTERPRISE_URL } from "./tierPricing-AAuYylEq.js";
import { n as ToggleGroup_default, t as ToggleGroupItem_default } from "./ToggleGroupItem-DKFCUf2m.js";
import { t as useBillingContext } from "./useBillingContext-D5ZiGR-n.js";
import { t as useSubscriptionPaymentRecovery } from "./useSubscriptionPaymentRecovery-IQfE7BCS.js";
import { n as formatSubscriptionDate, t as useScheduledPlanChange } from "./useScheduledPlanChange-o0IUjRuu.js";
import { t as useBillingCapabilities } from "./useBillingCapabilities-Bg_ipG6r.js";
import { _ as buildSupportUrl } from "./dialogService-BYfPDCyq.js";
import { i as useAuthStore } from "./authStore-DmAXxuET.js";
import { t as productLink } from "./productLink-CktLr1mG.js";
// src/platform/billing/components/credit-slider/CreditSlider.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$2 = { class: "flex flex-col gap-2" };
var _hoisted_2$2 = { class: "flex flex-wrap items-center gap-x-2 gap-y-1 whitespace-nowrap" };
var _hoisted_3$2 = { class: "flex shrink-0 items-baseline gap-1.5 text-base text-muted-foreground" };
var _hoisted_4$2 = {
	class: "text-[2rem]/none font-semibold text-foreground tabular-nums",
	"data-testid": "credit-slider-price"
};
var _hoisted_5$1 = {
	key: 0,
	class: "tabular-nums line-through",
	"data-testid": "credit-slider-original-price"
};
var _hoisted_6$1 = {
	key: 0,
	"data-testid": "credit-slider-save",
	class: "shrink-0 rounded-full border-2 border-primary px-2 py-1 text-sm font-bold text-primary xl:ms-auto"
};
var _hoisted_7$1 = {
	class: "m-0 text-sm text-muted-foreground tabular-nums",
	"data-testid": "credit-slider-billed-yearly"
};
var _hoisted_8$1 = {
	"data-testid": "credit-slider-stops",
	class: "m-0 flex list-none justify-between p-0"
};
var _hoisted_9$1 = ["data-selected"];
// src/platform/billing/components/credit-slider/CreditSlider.vue
var CreditSlider_default = /* @__PURE__ */ defineComponent({
	__name: "CreditSlider",
	props: /*@__PURE__*/ mergeModels({
		disabled: {
			type: Boolean,
			default: false
		},
		class: { type: [
			Boolean,
			null,
			String,
			Object,
			Array
		] },
		stops: { default: () => TEAM_PLAN_CREDIT_STOPS },
		defaultStopIndex: { default: () => 2 },
		cycle: { default: "yearly" }
	}, {
		"modelValue": { default: TEAM_PLAN_CREDIT_STOPS[2].usd },
		"modelModifiers": {}
	}),
	emits: /*@__PURE__*/ mergeModels(["change"], ["update:modelValue"]),
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		/**
		* v-model carries the selected USD value (one of the `stops`). The literal
		* default keeps `defineModel` statically analyzable; when custom `stops` are
		* passed without a matching v-model, `selectedIndex` falls back to
		* `defaultStopIndex`, so the displayed stop is still correct.
		*/
		const usd = useModel(__props, "modelValue");
		const selectedIndex = computed(() => {
			const i = __props.stops.findIndex((stop) => stop.usd === usd.value);
			if (i !== -1) return i;
			return Math.min(Math.max(__props.defaultStopIndex, 0), Math.max(__props.stops.length - 1, 0));
		});
		const current = computed(() => __props.stops[selectedIndex.value]);
		const effectiveDiscountPercent = computed(() => __props.cycle === "monthly" ? current.value.discountPercentYearly / 2 : current.value.discountPercentYearly);
		const discountedMonthly = computed(() => getStopDiscountedMonthlyUsd(current.value, __props.cycle));
		const saveAmount = computed(() => current.value.usd - discountedMonthly.value);
		const hasDiscount = computed(() => effectiveDiscountPercent.value > 0);
		const displayMonthly = computed(() => Math.round(discountedMonthly.value));
		const displayOriginal = computed(() => Math.round(current.value.usd));
		const displayBilledYearly = computed(() => current.value.periodChargeUsd?.yearly ?? displayMonthly.value * 12);
		/**
		* Bridge the discrete stop index (0..n-1) to the reka-ui slider's `number[]`
		* model. Driving the slider in index space with `step = 1` guarantees the
		* thumb can only land on the fixed stops — never a value in between.
		*/
		const sliderModel = computed({
			get: () => [selectedIndex.value],
			set: ([index]) => {
				const stop = __props.stops[index];
				if (!stop) return;
				usd.value = stop.usd;
				emit("change", {
					index,
					usd: stop.usd,
					credits: stop.credits
				});
			}
		});
		const lastIndex = computed(() => Math.max(__props.stops.length - 1, 0));
		const formatUsd = (value) => `$${value.toLocaleString("en-US")}`;
		const formatCreditsCompact = (value) => new Intl.NumberFormat("en-US", {
			notation: "compact",
			maximumFractionDigits: 1
		}).format(value);
		const { t } = useI18n();
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", { class: normalizeClass(unref(cn)("flex w-full flex-col gap-3", __props.class)) }, [
				createBaseVNode("div", _hoisted_1$2, [createBaseVNode("div", _hoisted_2$2, [createBaseVNode("span", _hoisted_3$2, [
					createBaseVNode("span", _hoisted_4$2, toDisplayString(formatUsd(displayMonthly.value)), 1),
					hasDiscount.value ? (openBlock(), createElementBlock("span", _hoisted_5$1, toDisplayString(formatUsd(displayOriginal.value)), 1)) : createCommentVNode("", true),
					createBaseVNode("span", null, toDisplayString(unref(t)("subscription.usdPerMonth")), 1)
				]), hasDiscount.value ? (openBlock(), createElementBlock("span", _hoisted_6$1, toDisplayString(unref(t)("subscription.creditSliderSave", {
					percent: effectiveDiscountPercent.value,
					amount: formatUsd(saveAmount.value)
				})), 1)) : createCommentVNode("", true)]), createBaseVNode("p", _hoisted_7$1, toDisplayString(__props.cycle === "monthly" ? unref(t)("subscription.billedMonthly") : unref(t)("subscription.billedYearly", { total: formatUsd(displayBilledYearly.value) })), 1)]),
				createVNode(unref(Slider_default), {
					modelValue: sliderModel.value,
					"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => sliderModel.value = $event),
					min: 0,
					max: lastIndex.value,
					step: 1,
					disabled: __props.disabled,
					"range-class": "bg-foreground",
					"thumb-class": "bg-foreground"
				}, null, 8, [
					"modelValue",
					"max",
					"disabled"
				]),
				createBaseVNode("ol", _hoisted_8$1, [(openBlock(true), createElementBlock(Fragment, null, renderList(__props.stops, (stop, i) => {
					return openBlock(), createElementBlock("li", {
						key: stop.usd,
						"data-selected": i === selectedIndex.value ? "" : void 0,
						class: normalizeClass(unref(cn)("flex items-center gap-1 text-xs tabular-nums", i === selectedIndex.value ? "font-semibold text-foreground" : "text-muted-foreground"))
					}, [createBaseVNode("i", {
						class: normalizeClass(unref(cn)("icon-[lucide--coins] size-3", i === selectedIndex.value ? "bg-credit" : "bg-muted-foreground")),
						"aria-hidden": "true"
					}, null, 2), createTextVNode(" " + toDisplayString(formatCreditsCompact(stop.credits)), 1)], 10, _hoisted_9$1);
				}), 128))])
			], 2);
		};
	}
});
// src/platform/billing/components/UnifiedPricingTable.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = { class: "flex flex-col xl:h-full" };
var _hoisted_2$1 = { class: "flex justify-center" };
var _hoisted_3$1 = { class: "flex min-h-0 flex-col gap-6 rounded-2xl bg-background p-8 xl:flex-1" };
var _hoisted_4$1 = { class: "flex justify-center" };
var _hoisted_5 = { class: "flex items-center gap-2" };
var _hoisted_6 = {
	key: 2,
	class: "flex flex-col gap-6 xl:flex-1 xl:flex-row xl:justify-center"
};
var _hoisted_7 = { class: "flex flex-1 flex-col gap-4 p-6 pb-0" };
var _hoisted_8 = { class: "flex flex-col gap-2" };
var _hoisted_9 = { class: "flex items-baseline gap-2" };
var _hoisted_10 = { class: "text-[28px] leading-normal font-semibold tabular-nums" };
var _hoisted_11 = { class: "text-sm/normal" };
var _hoisted_12 = { class: "text-sm text-muted-foreground" };
var _hoisted_13 = { class: "flex flex-col gap-3" };
var _hoisted_14 = { class: "text-sm text-muted-foreground" };
var _hoisted_15 = { class: "text-sm font-normal text-muted-foreground" };
var _hoisted_16 = { class: "mt-auto flex flex-col gap-1" };
var _hoisted_17 = { class: "flex items-center gap-2" };
var _hoisted_18 = { class: "text-sm/normal font-bold tabular-nums" };
var _hoisted_19 = { class: "text-sm text-muted-foreground" };
var _hoisted_20 = { class: "text-sm text-muted-foreground" };
var _hoisted_21 = { class: "flex flex-col gap-2 p-6" };
var _hoisted_22 = {
	key: 0,
	class: "m-0 text-center text-sm text-muted-foreground"
};
var _hoisted_23 = {
	key: 3,
	class: "flex min-h-0 flex-col gap-6 xl:flex-1"
};
var _hoisted_24 = { class: "flex flex-col gap-6 xl:flex-1 xl:flex-row xl:justify-center" };
var _hoisted_25 = { class: "flex flex-[1.6] flex-col gap-6 p-6" };
var _hoisted_26 = { class: "flex flex-col gap-1" };
var _hoisted_27 = { class: "text-base/normal font-bold" };
var _hoisted_28 = { class: "text-sm text-muted-foreground" };
var _hoisted_29 = { class: "flex flex-col gap-1" };
var _hoisted_30 = { class: "flex items-center gap-2" };
var _hoisted_31 = { class: "text-sm/normal font-bold tabular-nums" };
var _hoisted_32 = { class: "text-sm text-muted-foreground" };
var _hoisted_33 = { class: "text-sm text-muted-foreground" };
var _hoisted_34 = { class: "flex flex-1 flex-col gap-4 p-6" };
var _hoisted_35 = { class: "text-base/normal font-bold" };
var _hoisted_36 = { class: "flex flex-col gap-3" };
var _hoisted_37 = { class: "text-sm text-muted-foreground" };
var _hoisted_38 = { class: "text-sm font-normal text-muted-foreground" };
var _hoisted_39 = { class: "flex flex-col gap-3 text-muted-foreground" };
var _hoisted_40 = { class: "text-sm" };
var _hoisted_41 = { class: "flex items-start gap-2" };
var _hoisted_42 = { class: "text-sm font-normal" };
var _hoisted_43 = { class: "text-base/normal font-bold" };
var _hoisted_44 = { class: "flex flex-col gap-3 text-sm/relaxed font-normal text-muted-foreground" };
var _hoisted_45 = { class: "text-sm/relaxed font-normal text-muted-foreground" };
var _hoisted_46 = { class: "mt-auto flex min-h-14 flex-col items-center justify-center gap-2 pt-4 text-sm" };
var _hoisted_47 = {
	key: 0,
	role: "status",
	"data-testid": "pricing-signup-payment-notice",
	class: "flex items-center gap-2 rounded-full bg-foreground px-3 py-1.5 text-background"
};
var _hoisted_48 = ["href"];
var _hoisted_49 = ["disabled"];
var _hoisted_50 = {
	key: 1,
	role: "status",
	"data-testid": "pricing-past-due-notice",
	class: "flex items-center gap-2 rounded-full bg-foreground px-3 py-1.5 text-background"
};
var _hoisted_51 = ["disabled"];
var _hoisted_52 = {
	key: 2,
	role: "status",
	class: "flex items-center gap-2 rounded-full bg-foreground px-3 py-1.5 text-background"
};
var _hoisted_53 = ["href"];
var _hoisted_54 = ["href"];
var _hoisted_55 = ["href"];
var _hoisted_56 = ["href"];
// src/platform/billing/components/UnifiedPricingTable.vue
var UnifiedPricingTable_default = /* @__PURE__ */ defineComponent({
	__name: "UnifiedPricingTable",
	props: {
		isLoading: { type: Boolean },
		loadingTier: { default: null },
		initialPlanMode: { default: "personal" },
		outstandingPaymentRefusals: { default: 0 }
	},
	emits: [
		"subscribe",
		"resubscribe",
		"subscribeTeam"
	],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const { t, n, locale } = useI18n();
		const capabilities = useBillingCapabilities();
		const lifecycleActionPermitted = computed(() => {
			if (!capabilities.snapshotAuthoritative.value) return true;
			return capabilities.canSubscribeSelfServe.value || capabilities.canChangeSeats.value || capabilities.canReactivate.value;
		});
		const canDowngradeToPersonal = computed(() => {
			if (!capabilities.snapshotAuthoritative.value) return true;
			return capabilities.canDowngradeToPersonal.value;
		});
		const planMode = ref(__props.initialPlanMode);
		/** The Wan 2.2 i2v template the video estimates are based on. */
		const VIDEO_TEMPLATE_URL = productLink("https://cloud.comfy.org/?template=video_wan2_2_14B_i2v", "pricing_table");
		const authStore = useAuthStore();
		const questionsUrl = computed(() => buildSupportUrl("question", { email: authStore.userEmail }));
		const CONTACT_SUPPORT_URL = productLink("https://comfy.org/contact/", "pricing_table");
		const PRICING_URL = productLink("https://comfy.org/cloud/pricing/", "pricing_table");
		/** Videos-per-credit ratio is constant across tiers; reuse it for the team
		*  plan's template-based estimate until the BE carries a team figure. */
		const VIDEO_PER_CREDIT = TIER_PRICING.pro.videoEstimate / TIER_PRICING.pro.credits;
		const allPlanScopeOptions = [{
			label: t("subscription.planScope.personal"),
			value: "personal"
		}, {
			label: t("subscription.planScope.team"),
			value: "team"
		}];
		const billingCycleOptions = [{
			label: t("subscription.yearly"),
			value: "yearly"
		}, {
			label: t("subscription.monthly"),
			value: "monthly"
		}];
		/** Team-plan "Details" column perks (DES-197), shown under "Everything in Pro". */
		const teamDetailPerks = [
			t("subscription.teamPlan.perkInviteMembers"),
			t("subscription.teamPlan.perkConcurrentRuns"),
			t("subscription.teamPlan.perkSharedPool"),
			t("subscription.teamPlan.perkRolePermissions")
		];
		const tiers = [
			{
				id: "STANDARD",
				key: "standard",
				name: t("subscription.tiers.standard.name"),
				pricing: TIER_PRICING.standard,
				featuresHeader: t("subscription.whatsIncluded"),
				features: [t("subscription.tiers.standard.feature1"), t("subscription.tiers.standard.feature2")],
				isPopular: false
			},
			{
				id: "CREATOR",
				key: "creator",
				name: t("subscription.tiers.creator.name"),
				pricing: TIER_PRICING.creator,
				featuresHeader: t("subscription.everythingInPlus", { plan: t("subscription.tiers.standard.name") }),
				features: [t("subscription.tiers.creator.feature1")],
				isPopular: true
			},
			{
				id: "PRO",
				key: "pro",
				name: t("subscription.tiers.pro.name"),
				pricing: TIER_PRICING.pro,
				featuresHeader: t("subscription.everythingInPlus", { plan: t("subscription.tiers.creator.name") }),
				features: [t("subscription.tiers.pro.feature1")],
				isPopular: false
			}
		];
		const { plans: apiPlans, fetchPlans, isTeamPlan, subscription, subscriptionStatus, teamCreditStops, currentTeamCreditStop } = useBillingContext();
		const canSelectPersonalPlan = computed(() => !isTeamPlan.value || canDowngradeToPersonal.value);
		const planScopeOptions = computed(() => canSelectPersonalPlan.value ? allPlanScopeOptions : allPlanScopeOptions.filter((option) => option.value === "team"));
		watch(canSelectPersonalPlan, (canSelect) => {
			if (!canSelect) planMode.value = "team";
		}, { immediate: true });
		const { updatePayment, isUpdatingPayment, paymentRecoveryLock, refreshCapabilities } = usePaymentRecoveryDialog();
		const updatePaymentButtonEl = ref(null);
		const showPastDueNotice = computed(() => false);
		const isOwnerNotice = computed(() => paymentRecoveryLock.value === "owner");
		const { subscriptionPaymentRecovery, recoveryPlanTier, isOpeningPayment, finishPayment } = useSubscriptionPaymentRecovery();
		const showSignupPaymentNotice = computed(() => false);
		const signupPaymentTitle = computed(() => {
			const tierKey = recoveryPlanTier.value && toTierKey(recoveryPlanTier.value);
			return tierKey ? t("subscription.signupPaymentRecovery.title", { plan: t(`subscription.tiers.${tierKey}.name`) }) : t("subscription.signupPaymentRecovery.titleNoPlan");
		});
		watch(() => __props.outstandingPaymentRefusals, async () => {
			await refreshCapabilities();
			await nextTick();
			updatePaymentButtonEl.value?.focus();
		});
		const isCancelled = computed(() => subscription.value?.isCancelled ?? false);
		const scheduledPlanChange = useScheduledPlanChange();
		const showScheduledPlanChange = computed(() => scheduledPlanChange.isDisplayable.value && !isCancelled.value);
		const isEnded = computed(() => subscriptionStatus.value === "ended");
		const offersTransition = (isCurrent) => !isCurrent || isCancelled.value;
		const currentBillingCycle = ref("yearly");
		const isYearly = computed(() => currentBillingCycle.value === "yearly");
		const amountForCurrentCycle = (monthlyAmount) => amountForBillingCycle(monthlyAmount, isYearly.value);
		const creditsLabelKey = computed(() => isYearly.value ? "subscription.yearlyCredits" : "subscription.monthlyCredits");
		const teamStops = computed(() => {
			const apiStops = teamCreditStops.value?.stops;
			return apiStops?.length ? mapApiTeamCreditStops(apiStops) : TEAM_PLAN_CREDIT_STOPS;
		});
		const teamDefaultStopIndex = computed(() => teamCreditStops.value?.default_stop_index ?? 2);
		const defaultTeamStop = computed(() => teamStops.value[teamDefaultStopIndex.value] ?? teamStops.value[0]);
		const teamUsd = ref(defaultTeamStop.value.usd);
		const selectedTeamStop = computed(() => teamStops.value.find((stop) => stop.usd === teamUsd.value) ?? defaultTeamStop.value);
		const teamCreditsForCurrentCycle = computed(() => amountForCurrentCycle(selectedTeamStop.value.credits));
		const teamVideoEstimate = computed(() => Math.round(teamCreditsForCurrentCycle.value * VIDEO_PER_CREDIT));
		const isTeamSubscribed = computed(() => currentTeamCreditStop.value !== null && !isEnded.value);
		watch(defaultTeamStop, (stop) => {
			if (currentTeamCreditStop.value) return;
			if (teamStops.value.some((s) => s.usd === teamUsd.value)) return;
			teamUsd.value = stop.usd;
		});
		watch(currentTeamCreditStop, (stop) => {
			if (!stop) return;
			teamUsd.value = stop.stop_usd;
		}, { immediate: true });
		const isTeamCurrentStopSelected = computed(() => {
			const usd = currentTeamCreditStop.value?.stop_usd;
			return usd != null && usd === teamUsd.value && teamStops.value.some((stop) => stop.usd === usd);
		});
		const subscribedCycle = computed(() => subscription.value?.duration === "MONTHLY" ? "monthly" : "yearly");
		const isTeamCurrentPlanSelected = computed(() => isTeamCurrentStopSelected.value && currentBillingCycle.value === subscribedCycle.value);
		const teamButtonLabel = computed(() => {
			if (!isTeamSubscribed.value) return currentBillingCycle.value === "yearly" ? t("subscription.teamPlan.cta") : t("subscription.teamPlan.ctaMonthly");
			if (isTeamCurrentPlanSelected.value) return isCancelled.value ? t("subscription.resubscribe") : t("subscription.teamPlan.currentPlan");
			return t("subscription.teamPlan.changePlan");
		});
		const isTeamButtonDisabled = computed(() => __props.isLoading || !offersTransition(isTeamSubscribed.value && isTeamCurrentPlanSelected.value) || !lifecycleActionPermitted.value);
		const isTeamPlanChange = computed(() => isTeamSubscribed.value && !isTeamCurrentPlanSelected.value);
		onMounted(() => {
			fetchPlans();
		});
		function getApiPlanForTier(tierKey, duration) {
			const apiDuration = duration === "yearly" ? "ANNUAL" : "MONTHLY";
			const apiTier = tierKey.toUpperCase();
			return apiPlans.value.find((p) => p.tier === apiTier && p.duration === apiDuration);
		}
		function getPriceFromApi(tier) {
			const plan = getApiPlanForTier(tier.key, currentBillingCycle.value);
			if (!plan) return null;
			const price = plan.price_cents / 100;
			return currentBillingCycle.value === "yearly" ? price / 12 : price;
		}
		const creditsForTier = (tier) => getApiPlanForTier(tier.key, currentBillingCycle.value)?.credits ?? amountForCurrentCycle(tier.pricing.credits);
		const videoEstimateForTier = (tier) => Math.round(creditsForTier(tier) * (tier.pricing.videoEstimate / tier.pricing.credits));
		const getPlanAction = (tierKey) => getApiPlanForTier(tierKey, currentBillingCycle.value)?.action ?? "none";
		const isSamePlan = (tierKey) => getApiPlanForTier(tierKey, currentBillingCycle.value)?.denied_reason === "same_plan";
		const PLAN_ACTION_LABEL_KEYS = {
			subscribe: "subscription.subscribeTo",
			change: "subscription.changeTo",
			downgrade: "subscription.changeTo",
			reactivate: "subscription.resubscribeTo"
		};
		const DENIED_REASON_COPY_KEYS = {
			not_a_member: "subscription.planUnavailable.notAMember",
			not_workspace_owner: "subscription.planUnavailable.notWorkspaceOwner",
			not_original_owner: "subscription.planUnavailable.notOriginalOwner",
			sales_managed: "subscription.planUnavailable.salesManaged",
			billing_operation_parked: "subscription.planUnavailable.billingOperationParked",
			billing_operation_in_progress: "subscription.planUnavailable.billingOperationInProgress",
			annual_to_monthly_unsupported: "subscription.planUnavailable.annualToMonthlyUnsupported",
			incompatible_transition: "subscription.planUnavailable.incompatibleTransition",
			exceeds_max_seats: "subscription.planUnavailable.exceedsMaxSeats",
			billing_state_unknown: "subscription.planUnavailable.billingStateUnknown"
		};
		const getButtonLabel = (tier) => {
			const planName = currentBillingCycle.value === "yearly" ? t("subscription.tierNameYearly", { name: tier.name }) : tier.name;
			if (isSamePlan(tier.key)) return t("subscription.currentPlan");
			const action = getPlanAction(tier.key);
			if (action === "none") return planName;
			return t(PLAN_ACTION_LABEL_KEYS[action], { plan: planName });
		};
		const getDeniedReasonCopy = (tierKey) => {
			const plan = getApiPlanForTier(tierKey, currentBillingCycle.value);
			if (plan?.action !== "none" || plan.denied_reason === "same_plan") return;
			if (plan.denied_reason === "subscription_change_in_progress") {
				const date = formatSubscriptionDate(plan.denied_reason_params?.effective_at, locale.value);
				return date ? t("subscription.planUnavailable.subscriptionChangeScheduled", { date }) : t("subscription.planUnavailable.subscriptionChangeInProgress");
			}
			if (plan.denied_reason === "billing_operation_in_progress" && showSignupPaymentNotice.value) return;
			const key = plan.denied_reason && DENIED_REASON_COPY_KEYS[plan.denied_reason];
			return t(key || "subscription.planUnavailable.generic");
		};
		const getButtonSeverity = (tier) => {
			if (getPlanAction(tier.key) === "reactivate") return "primary";
			if (isSamePlan(tier.key)) return "secondary";
			if (tier.key === "creator") return "primary";
			return "secondary";
		};
		const isButtonDisabled = (tier) => __props.isLoading || getPlanAction(tier.key) === "none";
		const getButtonTextClass = (tier) => tier.key === "creator" ? "text-sm font-bold leading-normal text-background" : "text-sm font-bold leading-normal";
		const getPrice = (tier) => getPriceFromApi(tier) ?? tier.pricing[currentBillingCycle.value];
		const getMonthlyPrice = (tier) => {
			const plan = getApiPlanForTier(tier.key, "monthly");
			return plan ? plan.price_cents / 100 : tier.pricing.monthly;
		};
		const getAnnualTotal = (tier) => {
			const plan = getApiPlanForTier(tier.key, "yearly");
			return plan ? plan.price_cents / 100 : tier.pricing.yearly * 12;
		};
		function handleSubscribe(tierKey) {
			if (__props.isLoading) return;
			const action = getPlanAction(tierKey);
			if (action === "none") return;
			if (action === "reactivate") {
				emit("resubscribe");
				return;
			}
			emit("subscribe", {
				tierKey,
				billingCycle: currentBillingCycle.value
			});
		}
		function handleSubscribeTeam() {
			if (isTeamButtonDisabled.value) return;
			if (isTeamSubscribed.value && isCancelled.value && isTeamCurrentPlanSelected.value) {
				emit("resubscribe");
				return;
			}
			const stop = selectedTeamStop.value;
			emit("subscribeTeam", {
				stop: {
					id: stop.id,
					usd: stop.usd,
					credits: stop.credits,
					discountedUsd: getStopDiscountedMonthlyUsd(stop, currentBillingCycle.value),
					periodChargeUsd: stop.periodChargeUsd
				},
				billingCycle: currentBillingCycle.value,
				isChange: isTeamPlanChange.value
			});
		}
		function handleViewEnterprise() {
			window.open(ENTERPRISE_URL, "_blank");
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$1, [
				createBaseVNode("div", _hoisted_2$1, [createVNode(unref(ToggleGroup_default), {
					modelValue: planMode.value,
					"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => planMode.value = $event),
					type: "single",
					"allow-empty": false
				}, {
					default: withCtx(() => [(openBlock(true), createElementBlock(Fragment, null, renderList(planScopeOptions.value, (option) => {
						return openBlock(), createBlock(unref(ToggleGroupItem_default), {
							key: option.value,
							value: option.value,
							class: "h-8 rounded-b-none bg-background px-4 text-foreground opacity-50 hover:bg-background hover:opacity-100 data-[state=on]:bg-background data-[state=on]:opacity-100"
						}, {
							default: withCtx(() => [createTextVNode(toDisplayString(option.label), 1)]),
							_: 2
						}, 1032, ["value"]);
					}), 128))]),
					_: 1
				}, 8, ["modelValue"])]),
				createBaseVNode("div", _hoisted_3$1, [
					planMode.value === "personal" ? (openBlock(), createBlock(unref(I18nT), {
						key: 0,
						keypath: "subscription.personalHeader",
						tag: "p",
						class: "m-0 text-center text-sm text-muted-foreground"
					}, {
						action: withCtx(() => [createBaseVNode("button", {
							type: "button",
							class: "cursor-pointer border-none bg-transparent p-0 text-foreground hover:text-muted-foreground",
							onClick: _cache[1] || (_cache[1] = ($event) => planMode.value = "team")
						}, toDisplayString(unref(t)("subscription.personalHeaderAction")), 1)]),
						_: 1
					})) : (openBlock(), createBlock(unref(I18nT), {
						key: 1,
						keypath: "subscription.teamHeader",
						tag: "p",
						class: "m-0 text-center text-sm text-muted-foreground"
					}, {
						learnMore: withCtx(() => [createBaseVNode("button", {
							type: "button",
							class: "cursor-pointer border-none bg-transparent p-0 text-foreground hover:text-muted-foreground",
							onClick: handleViewEnterprise
						}, toDisplayString(unref(t)("subscription.teamHeaderLearnMore")), 1)]),
						_: 1
					})),
					createBaseVNode("div", _hoisted_4$1, [createVNode(unref(ToggleGroup_default), {
						modelValue: currentBillingCycle.value,
						"onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => currentBillingCycle.value = $event),
						type: "single",
						"allow-empty": false,
						class: "rounded-lg bg-secondary p-1.5"
					}, {
						default: withCtx(() => [(openBlock(), createElementBlock(Fragment, null, renderList(billingCycleOptions, (option) => {
							return createVNode(unref(ToggleGroupItem_default), {
								key: option.value,
								value: option.value,
								class: "h-8 min-w-44 px-5 data-[state=on]:bg-foreground data-[state=on]:text-background"
							}, {
								default: withCtx(() => [createBaseVNode("div", _hoisted_5, [createBaseVNode("span", null, toDisplayString(option.label), 1), option.value === "yearly" ? (openBlock(), createBlock(unref(Badge_default), {
									key: 0,
									variant: "pill",
									severity: "default",
									class: "font-bold"
								}, {
									default: withCtx(() => [createTextVNode(toDisplayString(planMode.value === "team" ? unref(t)("subscription.saveYearlyUpTo") : unref(t)("subscription.saveYearly")), 1)]),
									_: 1
								})) : createCommentVNode("", true)])]),
								_: 2
							}, 1032, ["value"]);
						}), 64))]),
						_: 1
					}, 8, ["modelValue"])]),
					planMode.value === "personal" ? (openBlock(), createElementBlock("div", _hoisted_6, [(openBlock(), createElementBlock(Fragment, null, renderList(tiers, (tier) => {
						return createVNode(unref(Card_default), {
							key: tier.id,
							class: "flex flex-col shadow-sm xl:w-80"
						}, {
							default: withCtx(() => [createBaseVNode("div", _hoisted_7, [
								createVNode(PricingTierHeading_default, {
									name: tier.name,
									"is-popular": tier.isPopular
								}, null, 8, ["name", "is-popular"]),
								createBaseVNode("div", _hoisted_8, [createBaseVNode("div", _hoisted_9, [createBaseVNode("span", _hoisted_10, [createTextVNode(" $" + toDisplayString(getPrice(tier)) + " ", 1), withDirectives(createBaseVNode("span", { class: "text-2xl text-muted-foreground line-through" }, " $" + toDisplayString(getMonthlyPrice(tier)), 513), [[vShow, currentBillingCycle.value === "yearly"]])]), createBaseVNode("span", _hoisted_11, toDisplayString(unref(t)("subscription.usdPerMonth")), 1)]), createBaseVNode("span", _hoisted_12, toDisplayString(currentBillingCycle.value === "yearly" ? unref(t)("subscription.billedYearly", { total: `$${getAnnualTotal(tier)}` }) : unref(t)("subscription.billedMonthly")), 1)]),
								_cache[8] || (_cache[8] = createBaseVNode("div", { class: "h-px w-full bg-border" }, null, -1)),
								createBaseVNode("div", _hoisted_13, [createBaseVNode("span", _hoisted_14, toDisplayString(tier.featuresHeader), 1), (openBlock(true), createElementBlock(Fragment, null, renderList(tier.features, (feature) => {
									return openBlock(), createElementBlock("div", {
										key: feature,
										class: "flex items-start gap-2"
									}, [_cache[6] || (_cache[6] = createBaseVNode("i", { class: "mt-0.5 icon-[lucide--check] size-3" }, null, -1)), createBaseVNode("span", _hoisted_15, toDisplayString(feature), 1)]);
								}), 128))]),
								createBaseVNode("div", _hoisted_16, [createBaseVNode("div", _hoisted_17, [
									_cache[7] || (_cache[7] = createBaseVNode("i", {
										class: "icon-[lucide--coins] bg-credit",
										"aria-hidden": "true"
									}, null, -1)),
									createBaseVNode("span", _hoisted_18, toDisplayString(unref(n)(creditsForTier(tier))), 1),
									createBaseVNode("span", _hoisted_19, toDisplayString(unref(t)(creditsLabelKey.value)), 1)
								]), createBaseVNode("span", _hoisted_20, toDisplayString(unref(t)("subscription.videoEstimate", { count: unref(n)(videoEstimateForTier(tier)) })), 1)])
							]), createBaseVNode("div", _hoisted_21, [createVNode(unref(Button_default), {
								variant: getButtonSeverity(tier),
								disabled: isButtonDisabled(tier),
								loading: __props.loadingTier === tier.key,
								class: normalizeClass(unref(cn)("h-10 w-full", getButtonTextClass(tier), tier.key === "creator" ? "border-transparent bg-foreground hover:bg-foreground/90" : "border-transparent bg-secondary hover:bg-accent focus:bg-muted")),
								"data-dd-action-name": unref(planCtaActionName)(tier.key),
								onClick: () => handleSubscribe(tier.key)
							}, {
								default: withCtx(() => [createTextVNode(toDisplayString(getButtonLabel(tier)), 1)]),
								_: 2
							}, 1032, [
								"variant",
								"disabled",
								"loading",
								"class",
								"data-dd-action-name",
								"onClick"
							]), getDeniedReasonCopy(tier.key) ? (openBlock(), createElementBlock("p", _hoisted_22, toDisplayString(getDeniedReasonCopy(tier.key)), 1)) : createCommentVNode("", true)])]),
							_: 2
						}, 1024);
					}), 64))])) : (openBlock(), createElementBlock("div", _hoisted_23, [createBaseVNode("div", _hoisted_24, [createVNode(unref(Card_default), { class: "flex flex-[2.6] flex-col shadow-sm xl:flex-row xl:overflow-hidden" }, {
						default: withCtx(() => [
							createBaseVNode("div", _hoisted_25, [
								createBaseVNode("div", _hoisted_26, [createBaseVNode("span", _hoisted_27, toDisplayString(unref(t)("subscription.teamPlan.name")), 1), createBaseVNode("span", _hoisted_28, toDisplayString(unref(t)("subscription.teamPlan.tagline")), 1)]),
								createVNode(CreditSlider_default, {
									modelValue: teamUsd.value,
									"onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => teamUsd.value = $event),
									stops: teamStops.value,
									"default-stop-index": teamDefaultStopIndex.value,
									cycle: currentBillingCycle.value
								}, null, 8, [
									"modelValue",
									"stops",
									"default-stop-index",
									"cycle"
								]),
								createBaseVNode("div", _hoisted_29, [createBaseVNode("div", _hoisted_30, [
									_cache[9] || (_cache[9] = createBaseVNode("i", {
										class: "icon-[lucide--coins] bg-credit",
										"aria-hidden": "true"
									}, null, -1)),
									createBaseVNode("span", _hoisted_31, toDisplayString(unref(n)(teamCreditsForCurrentCycle.value)), 1),
									createBaseVNode("span", _hoisted_32, toDisplayString(unref(t)(creditsLabelKey.value)), 1)
								]), createBaseVNode("span", _hoisted_33, toDisplayString(unref(t)("subscription.videoEstimate", { count: unref(n)(teamVideoEstimate.value) })), 1)]),
								createVNode(unref(Button_default), {
									variant: "inverted",
									disabled: isTeamButtonDisabled.value,
									class: "mt-auto h-10 w-full text-sm/normal font-bold",
									"data-dd-action-name": unref(BILLING_ACTION_NAME).subscribeTeamPlan,
									onClick: handleSubscribeTeam
								}, {
									default: withCtx(() => [createTextVNode(toDisplayString(teamButtonLabel.value), 1)]),
									_: 1
								}, 8, ["disabled", "data-dd-action-name"])
							]),
							_cache[12] || (_cache[12] = createBaseVNode("div", { class: "h-px w-full shrink-0 self-stretch bg-border xl:h-auto xl:w-px" }, null, -1)),
							createBaseVNode("div", _hoisted_34, [
								createBaseVNode("span", _hoisted_35, toDisplayString(unref(t)("subscription.teamPlan.detailsTitle")), 1),
								createBaseVNode("div", _hoisted_36, [createBaseVNode("span", _hoisted_37, toDisplayString(unref(t)("subscription.everythingInPlus", { plan: unref(t)("subscription.tiers.pro.name") })), 1), (openBlock(), createElementBlock(Fragment, null, renderList(teamDetailPerks, (perk) => {
									return createBaseVNode("div", {
										key: perk,
										class: "flex items-start gap-2"
									}, [_cache[10] || (_cache[10] = createBaseVNode("i", { class: "mt-0.5 icon-[lucide--check] size-3" }, null, -1)), createBaseVNode("span", _hoisted_38, toDisplayString(perk), 1)]);
								}), 64))]),
								createBaseVNode("div", _hoisted_39, [createBaseVNode("span", _hoisted_40, toDisplayString(unref(t)("subscription.teamPlan.comingSoonLabel")), 1), createBaseVNode("div", _hoisted_41, [_cache[11] || (_cache[11] = createBaseVNode("i", { class: "mt-0.5 icon-[lucide--clock] size-3" }, null, -1)), createBaseVNode("span", _hoisted_42, toDisplayString(unref(t)("subscription.teamPlan.perkProjectAssets")), 1)])])
							])
						]),
						_: 1
					}), createVNode(unref(Card_default), { class: "flex flex-1 flex-col gap-4 p-6 shadow-sm" }, {
						default: withCtx(() => [
							createBaseVNode("span", _hoisted_43, toDisplayString(unref(t)("subscription.enterprise.name")), 1),
							createBaseVNode("div", _hoisted_44, [createBaseVNode("span", null, toDisplayString(unref(t)("subscription.enterprise.needMoreMembers")), 1), createBaseVNode("span", null, toDisplayString(unref(t)("subscription.enterprise.flexibility")), 1)]),
							_cache[13] || (_cache[13] = createBaseVNode("div", { class: "h-px w-full bg-border" }, null, -1)),
							createBaseVNode("span", _hoisted_45, toDisplayString(unref(t)("subscription.enterprise.reachOut")), 1),
							createVNode(unref(Button_default), {
								variant: "secondary",
								class: "mt-auto h-10 w-full border-transparent font-bold",
								onClick: handleViewEnterprise
							}, {
								default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("subscription.enterprise.cta")), 1)]),
								_: 1
							})
						]),
						_: 1
					})])]))
				]),
				createBaseVNode("div", _hoisted_46, [
					showSignupPaymentNotice.value ? (openBlock(), createElementBlock("div", _hoisted_47, [
						_cache[14] || (_cache[14] = createBaseVNode("i", {
							class: "icon-[lucide--circle-alert] bg-background",
							"aria-hidden": "true"
						}, null, -1)),
						createBaseVNode("span", null, toDisplayString(signupPaymentTitle.value) + " " + toDisplayString(unref(t)("subscription.signupPaymentRecovery.body")), 1),
						createBaseVNode("a", {
							href: unref(CONTACT_SUPPORT_URL),
							target: "_blank",
							rel: "noopener noreferrer",
							class: "font-inter font-bold text-background no-underline hover:opacity-80"
						}, toDisplayString(unref(t)("subscription.signupPaymentRecovery.contactSupport")), 9, _hoisted_48),
						createBaseVNode("button", {
							type: "button",
							class: "cursor-pointer border-none bg-transparent p-0 font-inter text-sm font-bold text-background hover:opacity-80 disabled:cursor-default disabled:opacity-60",
							disabled: unref(isOpeningPayment),
							onClick: _cache[4] || (_cache[4] = (...args) => unref(finishPayment) && unref(finishPayment)(...args))
						}, toDisplayString(unref(t)("subscription.signupPaymentRecovery.finishPayment")), 9, _hoisted_49)
					])) : showPastDueNotice.value ? (openBlock(), createElementBlock("div", _hoisted_50, [
						_cache[15] || (_cache[15] = createBaseVNode("i", {
							class: "icon-[lucide--info] bg-background",
							"aria-hidden": "true"
						}, null, -1)),
						createBaseVNode("span", null, toDisplayString(unref(t)(isOwnerNotice.value ? "subscription.pastDueNoticeOwner" : "subscription.pastDueNoticeMember")), 1),
						isOwnerNotice.value ? (openBlock(), createElementBlock("button", {
							key: 0,
							ref_key: "updatePaymentButtonEl",
							ref: updatePaymentButtonEl,
							type: "button",
							class: "cursor-pointer border-none bg-transparent p-0 font-inter text-sm font-bold text-background hover:opacity-80 disabled:cursor-default disabled:opacity-60",
							disabled: unref(isUpdatingPayment),
							onClick: _cache[5] || (_cache[5] = (...args) => unref(updatePayment) && unref(updatePayment)(...args))
						}, toDisplayString(unref(t)("subscription.paymentRecovery.ownerCta")), 9, _hoisted_51)) : createCommentVNode("", true)
					])) : createCommentVNode("", true),
					showScheduledPlanChange.value ? (openBlock(), createElementBlock("div", _hoisted_52, [_cache[16] || (_cache[16] = createBaseVNode("i", {
						class: "icon-[lucide--info] bg-background",
						"aria-hidden": "true"
					}, null, -1)), createBaseVNode("span", null, toDisplayString(unref(t)("subscription.scheduledChangeNotice", {
						plan: unref(scheduledPlanChange).planName.value,
						date: unref(scheduledPlanChange).formattedDate.value
					})), 1)])) : createCommentVNode("", true),
					!showSignupPaymentNotice.value && !showPastDueNotice.value && !showScheduledPlanChange.value ? (openBlock(), createBlock(unref(I18nT), {
						key: 3,
						keypath: "subscription.pricingBlurb",
						tag: "p",
						class: "m-0 text-center text-muted-foreground"
					}, {
						seeDetails: withCtx(() => [createBaseVNode("a", {
							href: unref(VIDEO_TEMPLATE_URL),
							target: "_blank",
							rel: "noopener noreferrer",
							class: "cursor-pointer text-foreground no-underline hover:text-muted-foreground"
						}, toDisplayString(unref(t)("subscription.pricingBlurbSeeDetails")), 9, _hoisted_53)]),
						questions: withCtx(() => [createBaseVNode("a", {
							href: questionsUrl.value,
							target: "_blank",
							rel: "noopener noreferrer",
							class: "cursor-pointer text-foreground no-underline hover:text-muted-foreground"
						}, toDisplayString(unref(t)("subscription.pricingBlurbQuestions")), 9, _hoisted_54)]),
						enterpriseDiscussions: withCtx(() => [createBaseVNode("a", {
							href: unref(ENTERPRISE_URL),
							target: "_blank",
							rel: "noopener noreferrer",
							class: "cursor-pointer text-foreground no-underline hover:text-muted-foreground"
						}, toDisplayString(unref(t)("subscription.pricingBlurbEnterprise")), 9, _hoisted_55)]),
						clickHere: withCtx(() => [createBaseVNode("a", {
							href: unref(PRICING_URL),
							target: "_blank",
							rel: "noopener noreferrer",
							class: "cursor-pointer text-foreground no-underline hover:text-muted-foreground"
						}, toDisplayString(unref(t)("subscription.pricingBlurbClickHere")), 9, _hoisted_56)]),
						_: 1
					})) : createCommentVNode("", true)
				])
			]);
		};
	}
});
// src/platform/billing/components/SubscriptionRequiredDialogContentUnified.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = {
	key: 0,
	class: "flex flex-col items-center gap-3"
};
var _hoisted_2 = {
	key: 2,
	class: "text-center text-muted-foreground"
};
var _hoisted_3 = { class: "m-0 text-xl lg:text-2xl" };
var _hoisted_4 = { class: "m-0 mt-2 text-sm" };
// src/platform/billing/components/SubscriptionRequiredDialogContentUnified.vue
var SubscriptionRequiredDialogContentUnified_default = /* @__PURE__ */ defineComponent({
	__name: "SubscriptionRequiredDialogContentUnified",
	props: {
		onClose: { type: Function },
		reason: {},
		paymentIntentSource: {},
		creditsLocked: { type: Boolean },
		initialPlanMode: {},
		initialCheckout: {}
	},
	emits: ["close"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const { paymentRecoveryLock } = usePaymentRecoveryDialog();
		const { checkoutStep, isLoadingPreview, loadingTier, isSubscribing, outstandingPaymentRefusals, isResubscribing, previewData, selectedTierKey, selectedTeamStop, selectedBillingCycle, activeCheckoutActionUrl, authenticationState, parkedCheckoutRecovery, isPolling, paymentCancelable, isCancelingPayment, cancelPaymentError, cancelPayment, isTeamCheckout, previewVariant, handleSubscribeClick, handleSubscribeTeamClick, handleBackToPricing, handleSuccessClose, handleAddCreditCard, handleConfirmTransition, handleTeamSubscribe, handleResubscribe } = useSubscriptionCheckout(emit, __props.paymentIntentSource, { rendersPastDueNotice: () => false });
		const isTeamPreview = computed(() => previewVariant.value === "team-new" || previewVariant.value === "team-change");
		const isPreviewLoading = computed(() => isSubscribing.value || isPolling.value || isTeamPreview.value && isLoadingPreview.value);
		onMounted(() => {
			if (!__props.initialCheckout) return;
			if (__props.initialCheckout.planMode === "team") {
				handleSubscribeTeamClick(__props.initialCheckout);
				return;
			}
			handleSubscribeClick(__props.initialCheckout);
		});
		useEventListener(window, "keydown", (event) => {
			if (event.key !== "Backspace" || checkoutStep.value !== "preview" || isPolling.value) return;
			const target = event.target;
			if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || target instanceof HTMLElement && target.isContentEditable) return;
			event.preventDefault();
			handleBackToPricing();
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", { class: normalizeClass(unref(cn)("relative flex h-full max-h-[90vh] max-w-[min(1280px,95vw)] flex-col gap-4 overflow-y-auto rounded-2xl border bg-secondary p-4 pt-6 shadow-2xl", unref(checkoutStep) === "pricing" && "xl:min-h-[min(740px,90vh)] xl:w-[min(1280px,95vw)]")) }, [
				createVNode(unref(Button_default), {
					size: "icon",
					variant: "muted-textonly",
					class: "absolute top-6 right-4 shrink-0 rounded-full hover:bg-white/10",
					"aria-label": _ctx.$t("g.close"),
					onClick: __props.onClose
				}, {
					default: withCtx(() => [..._cache[2] || (_cache[2] = [createBaseVNode("i", { class: "icon-[lucide--x] size-5" }, null, -1)])]),
					_: 1
				}, 8, ["aria-label", "onClick"]),
				unref(checkoutStep) === "pricing" ? (openBlock(), createElementBlock("div", _hoisted_1, [createVNode(unref(DialogTitle_default), { class: "m-0 text-2xl" }, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("subscription.descriptionWorkspace")), 1)]),
					_: 1
				})])) : createCommentVNode("", true),
				__props.creditsLocked && unref(checkoutStep) === "pricing" ? (openBlock(), createBlock(CreditsLockedNotice_default, {
					key: 1,
					class: "text-center"
				})) : createCommentVNode("", true),
				__props.reason === "out_of_credits" ? (openBlock(), createElementBlock("div", _hoisted_2, [createBaseVNode("h2", _hoisted_3, toDisplayString(_ctx.$t("credits.topUp.insufficientTitle")), 1), createBaseVNode("p", _hoisted_4, toDisplayString(_ctx.$t("credits.topUp.insufficientMessage")), 1)])) : createCommentVNode("", true),
				withDirectives(createVNode(UnifiedPricingTable_default, {
					class: "xl:flex-1",
					"initial-plan-mode": __props.initialPlanMode,
					"is-loading": unref(isLoadingPreview) || unref(isResubscribing),
					"loading-tier": unref(loadingTier),
					"outstanding-payment-refusals": unref(outstandingPaymentRefusals),
					onSubscribe: unref(handleSubscribeClick),
					onResubscribe: unref(handleResubscribe),
					onSubscribeTeam: unref(handleSubscribeTeamClick)
				}, null, 8, [
					"initial-plan-mode",
					"is-loading",
					"loading-tier",
					"outstanding-payment-refusals",
					"onSubscribe",
					"onResubscribe",
					"onSubscribeTeam"
				]), [[vShow, unref(checkoutStep) === "pricing"]]),
				unref(checkoutStep) === "preview" ? (openBlock(), createElementBlock(Fragment, { key: 3 }, [(unref(previewVariant) === "team-change" || unref(previewVariant) === "personal-change") && unref(previewData) ? (openBlock(), createBlock(SubscriptionTransitionPreviewWorkspace_default, {
					key: 0,
					"preview-data": unref(previewData),
					"team-plan": isTeamPreview.value ? unref(selectedTeamStop) : null,
					"is-loading": isPreviewLoading.value,
					"action-url": unref(activeCheckoutActionUrl),
					"authentication-state": unref(authenticationState),
					"payment-cancelable": unref(paymentCancelable),
					"canceling-payment": unref(isCancelingPayment),
					"cancel-payment-error": unref(cancelPaymentError),
					onCancelPayment: unref(cancelPayment),
					onConfirm: _cache[0] || (_cache[0] = ($event) => isTeamPreview.value ? unref(handleTeamSubscribe)($event) : unref(handleConfirmTransition)($event)),
					onBack: unref(handleBackToPricing)
				}, null, 8, [
					"preview-data",
					"team-plan",
					"is-loading",
					"action-url",
					"authentication-state",
					"payment-cancelable",
					"canceling-payment",
					"cancel-payment-error",
					"onCancelPayment",
					"onBack"
				])) : unref(previewVariant) === "team-new" || unref(previewVariant) === "personal-new" ? (openBlock(), createBlock(SubscriptionAddPaymentPreviewWorkspace_default, {
					key: 1,
					"preview-data": unref(previewData),
					"team-plan": isTeamPreview.value ? unref(selectedTeamStop) : null,
					"tier-key": isTeamPreview.value ? void 0 : unref(selectedTierKey) ?? void 0,
					"billing-cycle": unref(selectedBillingCycle),
					"is-loading": isPreviewLoading.value,
					"action-url": unref(activeCheckoutActionUrl),
					"authentication-state": unref(authenticationState),
					"parked-checkout-recovery": unref(parkedCheckoutRecovery),
					onAddCreditCard: _cache[1] || (_cache[1] = ($event) => isTeamPreview.value ? unref(handleTeamSubscribe)() : unref(handleAddCreditCard)()),
					onBack: unref(handleBackToPricing)
				}, null, 8, [
					"preview-data",
					"team-plan",
					"tier-key",
					"billing-cycle",
					"is-loading",
					"action-url",
					"authentication-state",
					"parked-checkout-recovery",
					"onBack"
				])) : createCommentVNode("", true)], 64)) : createCommentVNode("", true),
				unref(checkoutStep) === "success" && (unref(selectedTierKey) || unref(isTeamCheckout)) ? (openBlock(), createBlock(SubscriptionSuccessWorkspace_default, {
					key: 4,
					"tier-key": unref(selectedTierKey),
					"team-plan": unref(selectedTeamStop),
					"preview-data": unref(previewData),
					"billing-cycle": unref(selectedBillingCycle),
					onClose: unref(handleSuccessClose)
				}, null, 8, [
					"tier-key",
					"team-plan",
					"preview-data",
					"billing-cycle",
					"onClose"
				])) : createCommentVNode("", true)
			], 2);
		};
	}
});
export { SubscriptionRequiredDialogContentUnified_default as default };
