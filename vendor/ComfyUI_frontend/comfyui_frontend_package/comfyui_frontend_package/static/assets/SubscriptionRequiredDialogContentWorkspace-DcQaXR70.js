import "./rolldown-runtime-BRpiWFbD.js";
import { Dt as withDirectives, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, U as createVNode, Zt as toDisplayString, ft as renderList, mt as resolveComponent, st as onMounted, ut as openBlock, w as vShow } from "./vendor-vue-core-xxWoVcO6.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as DialogTitle_default } from "./DialogTitle-B0XWzFI2.js";
import { a as CreditsLockedNotice_default, i as SubscriptionAddPaymentPreviewWorkspace_default, n as SubscriptionTransitionPreviewWorkspace_default, o as useSubscriptionCheckout, r as SubscriptionSuccessWorkspace_default, t as PricingTierHeading_default } from "./PricingTierHeading-NkiPOPAT.js";
import { n as planCtaActionName } from "./billingActionNames-DGXsWsp3.js";
import { t as PopoverContent_default } from "./PopoverContent-VZGp3LJg.js";
import { Dt as PopoverTrigger_default, Nt as PopoverRoot_default } from "./vendor-reka-ui-CdjMsLQH.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { n as ToggleGroup_default, t as ToggleGroupItem_default } from "./ToggleGroupItem-DKFCUf2m.js";
import { t as useBillingContext } from "./useBillingContext-D5ZiGR-n.js";
import { a as amountForBillingCycle, h as toTierKey, i as TIER_PRICING, l as hasActivePaidPlan, n as ENTERPRISE_URL } from "./tierPricing-AAuYylEq.js";
import { t as useCommandStore } from "./commandStore-BYM_Opso.js";
// src/platform/billing/components/PricingTableWorkspace.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = { class: "flex flex-col gap-6" };
var _hoisted_2$1 = { class: "flex justify-center" };
var _hoisted_3$1 = { class: "flex items-center gap-2" };
var _hoisted_4$1 = {
	key: 0,
	class: "flex items-center rounded-full bg-primary px-1 py-0.5 text-2xs font-bold text-white"
};
var _hoisted_5$1 = { class: "flex flex-col gap-4 xl:flex-row" };
var _hoisted_6 = { class: "flex flex-col gap-4 p-6 pb-0" };
var _hoisted_7 = { class: "flex flex-col" };
var _hoisted_8 = { class: "flex flex-col gap-2" };
var _hoisted_9 = { class: "flex items-baseline gap-2" };
var _hoisted_10 = { class: "text-[28px] leading-normal font-semibold" };
var _hoisted_11 = { class: "text-sm/normal" };
var _hoisted_12 = { class: "flex items-center gap-2" };
var _hoisted_13 = { class: "text-sm text-muted-foreground" };
var _hoisted_14 = { class: "flex items-center gap-2 text-emerald-400" };
var _hoisted_15 = { class: "text-sm" };
var _hoisted_16 = { class: "text-sm font-bold" };
var _hoisted_17 = { class: "flex flex-1 flex-col gap-3 pb-0" };
var _hoisted_18 = { class: "flex items-center justify-between" };
var _hoisted_19 = { class: "text-sm font-normal" };
var _hoisted_20 = { class: "flex items-center gap-1" };
var _hoisted_21 = { class: "text-sm/normal font-bold" };
var _hoisted_22 = { class: "flex items-center justify-between" };
var _hoisted_23 = { class: "text-sm font-normal" };
var _hoisted_24 = { class: "text-sm/normal font-bold" };
var _hoisted_25 = { class: "flex items-center justify-between" };
var _hoisted_26 = { class: "text-sm font-normal" };
var _hoisted_27 = { class: "text-sm/normal font-bold" };
var _hoisted_28 = { class: "flex items-center justify-between" };
var _hoisted_29 = { class: "text-sm font-normal" };
var _hoisted_30 = { class: "flex items-center justify-between" };
var _hoisted_31 = { class: "text-sm font-normal" };
var _hoisted_32 = { class: "flex items-center justify-between" };
var _hoisted_33 = { class: "text-sm font-normal" };
var _hoisted_34 = {
	key: 0,
	class: "icon-[lucide--check] size-3 text-success"
};
var _hoisted_35 = {
	key: 1,
	class: "icon-[lucide--x] size-3"
};
var _hoisted_36 = { class: "flex flex-col gap-2" };
var _hoisted_37 = { class: "flex items-start justify-between" };
var _hoisted_38 = { class: "flex flex-col gap-2" };
var _hoisted_39 = { class: "text-sm/relaxed font-normal" };
var _hoisted_40 = { class: "group flex items-center gap-2 pt-2 text-muted-foreground" };
var _hoisted_41 = { class: "cursor-pointer border-0 bg-transparent p-0 text-sm font-normal group-hover:text-foreground" };
var _hoisted_42 = { class: "flex flex-col gap-2" };
var _hoisted_43 = { class: "text-sm/normal text-foreground" };
var _hoisted_44 = {
	href: "https://cloud.comfy.org/?template=video_wan2_2_14B_i2v",
	target: "_blank",
	rel: "noopener noreferrer",
	class: "flex gap-1 text-sm text-primary no-underline hover:text-primary/80"
};
var _hoisted_45 = { class: "underline" };
var _hoisted_46 = { class: "text-sm/normal font-bold" };
var _hoisted_47 = { class: "flex flex-col p-6" };
var _hoisted_48 = { class: "flex flex-col items-center gap-2" };
var _hoisted_49 = { class: "m-0 text-sm text-muted-foreground" };
var _hoisted_50 = { class: "flex items-center gap-1.5" };
var _hoisted_51 = { class: "text-sm text-muted-foreground" };
// src/platform/billing/components/PricingTableWorkspace.vue
var PricingTableWorkspace_default = /* @__PURE__ */ defineComponent({
	__name: "PricingTableWorkspace",
	props: {
		isLoading: { type: Boolean },
		loadingTier: { default: null }
	},
	emits: ["subscribe", "resubscribe"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const { t, n } = useI18n();
		const commandStore = useCommandStore();
		const billingCycleOptions = [{
			label: t("subscription.yearly"),
			value: "yearly"
		}, {
			label: t("subscription.monthly"),
			value: "monthly"
		}];
		const tiers = [
			{
				id: "STANDARD",
				key: "standard",
				name: t("subscription.tiers.standard.name"),
				pricing: TIER_PRICING.standard,
				maxDuration: t("subscription.maxDuration.standard"),
				customLoRAs: false,
				maxMembers: 1,
				isPopular: false
			},
			{
				id: "CREATOR",
				key: "creator",
				name: t("subscription.tiers.creator.name"),
				pricing: TIER_PRICING.creator,
				maxDuration: t("subscription.maxDuration.creator"),
				customLoRAs: true,
				maxMembers: 5,
				isPopular: true
			},
			{
				id: "PRO",
				key: "pro",
				name: t("subscription.tiers.pro.name"),
				pricing: TIER_PRICING.pro,
				maxDuration: t("subscription.maxDuration.pro"),
				customLoRAs: true,
				maxMembers: 20,
				isPopular: false
			}
		];
		const { plans: apiPlans, currentPlanSlug, fetchPlans, subscription, getMaxSeats } = useBillingContext();
		const isCancelled = computed(() => subscription.value?.isCancelled ?? false);
		const currentBillingCycle = ref("yearly");
		const isYearly = computed(() => currentBillingCycle.value === "yearly");
		const creditsPerMemberLabelKey = computed(() => isYearly.value ? "subscription.yearlyCreditsPerMemberLabel" : "subscription.monthlyCreditsPerMemberLabel");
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
		const currentTierKey = computed(() => subscription.value?.tier ? toTierKey(subscription.value.tier) : null);
		const isYearlySubscription = computed(() => subscription.value?.duration === "ANNUAL");
		const isCurrentPlan = (tierKey) => {
			if (currentPlanSlug.value) return getApiPlanForTier(tierKey, currentBillingCycle.value)?.slug === currentPlanSlug.value;
			if (!currentTierKey.value) return false;
			const selectedIsYearly = currentBillingCycle.value === "yearly";
			return currentTierKey.value === tierKey && isYearlySubscription.value === selectedIsYearly;
		};
		const getButtonLabel = (tier) => {
			const planName = currentBillingCycle.value === "yearly" ? t("subscription.tierNameYearly", { name: tier.name }) : tier.name;
			if (isCurrentPlan(tier.key)) return isCancelled.value ? t("subscription.resubscribeTo", { plan: planName }) : t("subscription.currentPlan");
			return hasActivePaidPlan(subscription.value?.tier) ? t("subscription.changeTo", { plan: planName }) : t("subscription.subscribeTo", { plan: planName });
		};
		const getButtonSeverity = (tier) => {
			if (isCurrentPlan(tier.key)) return isCancelled.value ? "primary" : "secondary";
			if (tier.key === "creator") return "primary";
			return "secondary";
		};
		const isButtonDisabled = (tier) => {
			if (__props.isLoading) return true;
			if (isCurrentPlan(tier.key)) return !isCancelled.value;
			return false;
		};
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
		const maxMembersByTier = computed(() => Object.fromEntries(tiers.map((t) => [t.key, getMaxSeats(t.key)])));
		const getCreditsPerMember = (tier) => getApiPlanForTier(tier.key, currentBillingCycle.value)?.credits ?? amountForBillingCycle(tier.pricing.credits, isYearly.value);
		const getVideoEstimateDisplay = (tier) => Math.round(getCreditsPerMember(tier) * (tier.pricing.videoEstimate / tier.pricing.credits));
		function handleSubscribe(tierKey) {
			if (__props.isLoading) return;
			if (isCurrentPlan(tierKey)) {
				if (isCancelled.value) emit("resubscribe");
				return;
			}
			emit("subscribe", {
				tierKey,
				billingCycle: currentBillingCycle.value
			});
		}
		async function handleContactUs() {
			await commandStore.execute("Comfy.ContactSupport");
		}
		function handleViewEnterprise() {
			window.open(ENTERPRISE_URL, "_blank");
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$1, [
				createBaseVNode("div", _hoisted_2$1, [createVNode(unref(ToggleGroup_default), {
					modelValue: currentBillingCycle.value,
					"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => currentBillingCycle.value = $event),
					type: "single",
					"allow-empty": false,
					class: "rounded-lg bg-secondary p-1.5"
				}, {
					default: withCtx(() => [(openBlock(), createElementBlock(Fragment, null, renderList(billingCycleOptions, (option) => {
						return createVNode(unref(ToggleGroupItem_default), {
							key: option.value,
							value: option.value,
							class: "h-8 w-36 data-[state=on]:bg-foreground data-[state=on]:text-background"
						}, {
							default: withCtx(() => [createBaseVNode("div", _hoisted_3$1, [createBaseVNode("span", null, toDisplayString(option.label), 1), option.value === "yearly" ? (openBlock(), createElementBlock("div", _hoisted_4$1, " -20% ")) : createCommentVNode("", true)])]),
							_: 2
						}, 1032, ["value"]);
					}), 64))]),
					_: 1
				}, 8, ["modelValue"])]),
				createBaseVNode("div", _hoisted_5$1, [(openBlock(), createElementBlock(Fragment, null, renderList(tiers, (tier) => {
					return createBaseVNode("div", {
						key: tier.id,
						class: normalizeClass(unref(cn)("flex flex-1 flex-col rounded-2xl border bg-background shadow-sm", tier.isPopular ? "border-emerald-500" : ""))
					}, [createBaseVNode("div", _hoisted_6, [
						createVNode(PricingTierHeading_default, {
							name: tier.name,
							"is-popular": tier.isPopular
						}, null, 8, ["name", "is-popular"]),
						createBaseVNode("div", _hoisted_7, [createBaseVNode("div", _hoisted_8, [createBaseVNode("div", _hoisted_9, [createBaseVNode("span", _hoisted_10, [withDirectives(createBaseVNode("span", { class: "text-2xl text-muted-foreground line-through" }, " $" + toDisplayString(getMonthlyPrice(tier)), 513), [[vShow, currentBillingCycle.value === "yearly"]]), createTextVNode(" $" + toDisplayString(getPrice(tier)), 1)]), createBaseVNode("span", _hoisted_11, toDisplayString(unref(t)("subscription.usdPerMonthPerMember")), 1)]), createBaseVNode("div", _hoisted_12, [createBaseVNode("span", _hoisted_13, toDisplayString(currentBillingCycle.value === "yearly" ? unref(t)("subscription.billedYearly", { total: `$${getAnnualTotal(tier)}` }) : unref(t)("subscription.billedMonthly")), 1)])])]),
						createBaseVNode("div", { class: normalizeClass(unref(cn)("flex h-10 items-center justify-between rounded-lg px-3", maxMembersByTier.value[tier.key] > 1 ? "bg-emerald-500/20" : "")) }, [maxMembersByTier.value[tier.key] > 1 ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [createBaseVNode("div", _hoisted_14, [_cache[1] || (_cache[1] = createBaseVNode("i", {
							class: "icon-[lucide--users] size-3",
							"aria-hidden": "true"
						}, null, -1)), createBaseVNode("span", _hoisted_15, toDisplayString(unref(t)("subscription.inviteUpTo")), 1)]), createBaseVNode("span", _hoisted_16, toDisplayString(unref(t)("subscription.memberCount", { count: maxMembersByTier.value[tier.key] })), 1)], 64)) : createCommentVNode("", true)], 2),
						createBaseVNode("div", _hoisted_17, [
							createBaseVNode("div", _hoisted_18, [createBaseVNode("span", _hoisted_19, toDisplayString(unref(t)(creditsPerMemberLabelKey.value)), 1), createBaseVNode("div", _hoisted_20, [_cache[2] || (_cache[2] = createBaseVNode("i", { class: "icon-[lucide--coins] text-credit" }, null, -1)), createBaseVNode("span", _hoisted_21, toDisplayString(unref(n)(getCreditsPerMember(tier))), 1)])]),
							createBaseVNode("div", _hoisted_22, [createBaseVNode("span", _hoisted_23, toDisplayString(unref(t)("subscription.maxMembersLabel")), 1), createBaseVNode("span", _hoisted_24, toDisplayString(maxMembersByTier.value[tier.key]), 1)]),
							createBaseVNode("div", _hoisted_25, [createBaseVNode("span", _hoisted_26, toDisplayString(unref(t)("subscription.maxDurationLabel")), 1), createBaseVNode("span", _hoisted_27, toDisplayString(tier.maxDuration), 1)]),
							createBaseVNode("div", _hoisted_28, [createBaseVNode("span", _hoisted_29, toDisplayString(unref(t)("subscription.gpuLabel")), 1), _cache[3] || (_cache[3] = createBaseVNode("i", { class: "icon-[lucide--check] size-3 text-success" }, null, -1))]),
							createBaseVNode("div", _hoisted_30, [createBaseVNode("span", _hoisted_31, toDisplayString(unref(t)("subscription.addCreditsLabel")), 1), _cache[4] || (_cache[4] = createBaseVNode("i", { class: "icon-[lucide--check] size-3 text-success" }, null, -1))]),
							createBaseVNode("div", _hoisted_32, [createBaseVNode("span", _hoisted_33, toDisplayString(unref(t)("subscription.customLoRAsLabel")), 1), tier.customLoRAs ? (openBlock(), createElementBlock("i", _hoisted_34)) : (openBlock(), createElementBlock("i", _hoisted_35))]),
							createBaseVNode("div", _hoisted_36, [createBaseVNode("div", _hoisted_37, [createBaseVNode("div", _hoisted_38, [createBaseVNode("span", _hoisted_39, toDisplayString(unref(t)("subscription.videoEstimateLabel")), 1), createBaseVNode("div", _hoisted_40, [_cache[6] || (_cache[6] = createBaseVNode("i", { class: "icon-[lucide--circle-question-mark] size-3 group-hover:text-foreground" }, null, -1)), createVNode(unref(PopoverRoot_default), null, {
								default: withCtx(() => [createVNode(unref(PopoverTrigger_default), { "as-child": "" }, {
									default: withCtx(() => [createBaseVNode("button", _hoisted_41, toDisplayString(unref(t)("subscription.videoEstimateHelp")), 1)]),
									_: 1
								}), createVNode(unref(PopoverContent_default), {
									align: "start",
									"dismiss-on-viewport-change": "",
									class: "w-auto max-w-sm rounded-lg border-border/50 shadow-lg data-[state=open]:animate-none"
								}, {
									default: withCtx(() => [createBaseVNode("div", _hoisted_42, [createBaseVNode("p", _hoisted_43, toDisplayString(unref(t)("subscription.videoEstimateExplanation")), 1), createBaseVNode("a", _hoisted_44, [createBaseVNode("span", _hoisted_45, toDisplayString(unref(t)("subscription.videoEstimateTryTemplate")), 1), _cache[5] || (_cache[5] = createBaseVNode("span", { class: "no-underline" }, "→", -1))])])]),
									_: 1
								})]),
								_: 1
							})])]), createBaseVNode("span", _hoisted_46, " ~" + toDisplayString(unref(n)(getVideoEstimateDisplay(tier))), 1)])])
						])
					]), createBaseVNode("div", _hoisted_47, [createVNode(unref(Button_default), {
						variant: getButtonSeverity(tier),
						disabled: isButtonDisabled(tier),
						loading: __props.loadingTier === tier.key,
						class: normalizeClass(unref(cn)("h-10 w-full", getButtonTextClass(tier), tier.key === "creator" ? "border-transparent bg-success hover:bg-success/80" : "border-transparent bg-secondary hover:bg-accent focus:bg-muted")),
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
					])])], 2);
				}), 64))]),
				createBaseVNode("div", _hoisted_48, [createBaseVNode("p", _hoisted_49, toDisplayString(_ctx.$t("subscription.haveQuestions")), 1), createBaseVNode("div", _hoisted_50, [
					createVNode(unref(Button_default), {
						variant: "muted-textonly",
						class: "h-6 p-1 text-sm hover:text-foreground",
						onClick: handleContactUs
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("subscription.contactUs")) + " ", 1), _cache[7] || (_cache[7] = createBaseVNode("i", { class: "icon-[lucide--messages-square]" }, null, -1))]),
						_: 1
					}),
					createBaseVNode("span", _hoisted_51, toDisplayString(_ctx.$t("g.or")), 1),
					createVNode(unref(Button_default), {
						variant: "muted-textonly",
						class: "h-6 p-1 text-sm hover:text-foreground",
						onClick: handleViewEnterprise
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("subscription.viewEnterprise")) + " ", 1), _cache[8] || (_cache[8] = createBaseVNode("i", { class: "icon-[lucide--external-link]" }, null, -1))]),
						_: 1
					})
				])])
			]);
		};
	}
});
// src/platform/billing/components/SubscriptionRequiredDialogContentWorkspace.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "relative flex h-full max-h-[90vh] w-[calc(100vw-1rem)] flex-col gap-6 overflow-y-auto rounded-2xl border bg-secondary p-4 pt-8 shadow-2xl sm:max-w-7xl md:px-16 md:py-8" };
var _hoisted_2 = {
	key: 0,
	class: "flex flex-col items-center gap-3"
};
var _hoisted_3 = {
	key: 2,
	class: "text-center text-muted-foreground"
};
var _hoisted_4 = { class: "m-0 text-xl lg:text-2xl" };
var _hoisted_5 = { class: "m-0 mt-2 text-sm" };
// src/platform/billing/components/SubscriptionRequiredDialogContentWorkspace.vue
var SubscriptionRequiredDialogContentWorkspace_default = /* @__PURE__ */ defineComponent({
	__name: "SubscriptionRequiredDialogContentWorkspace",
	props: {
		onClose: { type: Function },
		reason: {},
		paymentIntentSource: {},
		creditsLocked: { type: Boolean },
		isPersonal: {
			type: Boolean,
			default: false
		},
		initialCheckout: {}
	},
	emits: ["close"],
	setup(__props, { emit: __emit }) {
		const { checkoutStep, isLoadingPreview, loadingTier, isSubscribing, isResubscribing, previewData, selectedTierKey, selectedBillingCycle, activeCheckoutActionUrl, authenticationState, parkedCheckoutRecovery, isPolling, paymentCancelable, isCancelingPayment, cancelPaymentError, cancelPayment, handleSubscribeClick, handleBackToPricing, handleAddCreditCard, handleConfirmTransition, handleResubscribe, handleSuccessClose } = useSubscriptionCheckout(__emit, __props.paymentIntentSource, { tierPlanType: __props.isPersonal ? "personal" : "team" });
		onMounted(() => {
			if (__props.initialCheckout?.planMode === "personal") handleSubscribeClick(__props.initialCheckout);
		});
		return (_ctx, _cache) => {
			const _component_i18n_t = resolveComponent("i18n-t");
			return openBlock(), createElementBlock("div", _hoisted_1, [
				createVNode(unref(Button_default), {
					size: "icon",
					variant: "muted-textonly",
					class: "absolute top-2.5 right-2.5 shrink-0 rounded-full hover:bg-white/10",
					"aria-label": _ctx.$t("g.close"),
					onClick: __props.onClose
				}, {
					default: withCtx(() => [..._cache[0] || (_cache[0] = [createBaseVNode("i", { class: "icon-[lucide--x] size-5" }, null, -1)])]),
					_: 1
				}, 8, ["aria-label", "onClick"]),
				unref(checkoutStep) === "pricing" ? (openBlock(), createElementBlock("div", _hoisted_2, [createBaseVNode("div", {
					class: normalizeClass(unref(cn)("flex size-10 items-center justify-center rounded-xl text-lg font-semibold text-white", __props.isPersonal ? "bg-muted-foreground/30" : "bg-primary")),
					"aria-hidden": "true"
				}, toDisplayString(__props.isPersonal ? "P" : "T"), 3), createVNode(unref(DialogTitle_default), { class: "m-0 font-inter text-2xl" }, {
					default: withCtx(() => [createVNode(_component_i18n_t, { keypath: "subscription.plansForWorkspace" }, {
						workspace: withCtx(() => [createBaseVNode("span", { class: normalizeClass(__props.isPersonal ? "text-muted-foreground" : "text-emerald-400") }, toDisplayString(__props.isPersonal ? _ctx.$t("subscription.personalWorkspace") : _ctx.$t("subscription.teamWorkspace")), 3)]),
						_: 1
					})]),
					_: 1
				})])) : createCommentVNode("", true),
				__props.creditsLocked && unref(checkoutStep) === "pricing" ? (openBlock(), createBlock(CreditsLockedNotice_default, {
					key: 1,
					class: "text-center"
				})) : createCommentVNode("", true),
				__props.reason === "out_of_credits" ? (openBlock(), createElementBlock("div", _hoisted_3, [createBaseVNode("h2", _hoisted_4, toDisplayString(_ctx.$t("credits.topUp.insufficientTitle")), 1), createBaseVNode("p", _hoisted_5, toDisplayString(_ctx.$t("credits.topUp.insufficientMessage")), 1)])) : createCommentVNode("", true),
				unref(checkoutStep) === "pricing" ? (openBlock(), createBlock(PricingTableWorkspace_default, {
					key: 3,
					class: "flex-1",
					"is-loading": unref(isLoadingPreview) || unref(isResubscribing),
					"loading-tier": unref(loadingTier),
					onSubscribe: unref(handleSubscribeClick),
					onResubscribe: unref(handleResubscribe)
				}, null, 8, [
					"is-loading",
					"loading-tier",
					"onSubscribe",
					"onResubscribe"
				])) : unref(checkoutStep) === "preview" && unref(previewData) && unref(previewData).transition_type === "new_subscription" ? (openBlock(), createBlock(SubscriptionAddPaymentPreviewWorkspace_default, {
					key: 4,
					"preview-data": unref(previewData),
					"tier-key": unref(selectedTierKey),
					"billing-cycle": unref(selectedBillingCycle),
					"is-loading": unref(isSubscribing) || unref(isPolling),
					"action-url": unref(activeCheckoutActionUrl),
					"authentication-state": unref(authenticationState),
					"parked-checkout-recovery": unref(parkedCheckoutRecovery),
					onAddCreditCard: unref(handleAddCreditCard),
					onBack: unref(handleBackToPricing)
				}, null, 8, [
					"preview-data",
					"tier-key",
					"billing-cycle",
					"is-loading",
					"action-url",
					"authentication-state",
					"parked-checkout-recovery",
					"onAddCreditCard",
					"onBack"
				])) : unref(checkoutStep) === "preview" && unref(previewData) && unref(previewData).transition_type !== "new_subscription" ? (openBlock(), createBlock(SubscriptionTransitionPreviewWorkspace_default, {
					key: 5,
					"preview-data": unref(previewData),
					"is-loading": unref(isSubscribing) || unref(isPolling),
					"action-url": unref(activeCheckoutActionUrl),
					"authentication-state": unref(authenticationState),
					"payment-cancelable": unref(paymentCancelable),
					"canceling-payment": unref(isCancelingPayment),
					"cancel-payment-error": unref(cancelPaymentError),
					onCancelPayment: unref(cancelPayment),
					onConfirm: unref(handleConfirmTransition),
					onBack: unref(handleBackToPricing)
				}, null, 8, [
					"preview-data",
					"is-loading",
					"action-url",
					"authentication-state",
					"payment-cancelable",
					"canceling-payment",
					"cancel-payment-error",
					"onCancelPayment",
					"onConfirm",
					"onBack"
				])) : unref(checkoutStep) === "success" && unref(selectedTierKey) ? (openBlock(), createBlock(SubscriptionSuccessWorkspace_default, {
					key: 6,
					"tier-key": unref(selectedTierKey),
					"preview-data": unref(previewData),
					onClose: unref(handleSuccessClose)
				}, null, 8, [
					"tier-key",
					"preview-data",
					"onClose"
				])) : createCommentVNode("", true)
			]);
		};
	}
});
export { SubscriptionRequiredDialogContentWorkspace_default as default };
