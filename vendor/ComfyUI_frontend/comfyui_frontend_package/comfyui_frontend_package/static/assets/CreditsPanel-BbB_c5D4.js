import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, St as watch, U as createVNode, Wt as toValue, Xt as normalizeStyle, Zt as toDisplayString, ft as renderList, ht as resolveDynamicComponent, st as onMounted, ut as openBlock, vt as useId } from "./vendor-vue-core-xxWoVcO6.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as Badge_default } from "./Badge-D4Ax5Ezy.js";
import { t as Message_default } from "./Message-DabkmWOI.js";
import { t as AppPagination_default } from "./AppPagination-ogh7AngS.js";
import { t as AppSpinner_default } from "./AppSpinner-BRAmbZmL.js";
import { a as TableBody_default, i as TableCell_default, n as TableHeader_default, o as Table_default, r as TableHead_default, t as TableRow_default } from "./TableRow-CE7qc1WH.js";
import { t as useBillingContext, y as useBillingRouting } from "./useBillingContext-D5ZiGR-n.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { c as readOnRail, l as billingApi, o as useBillingReadRail, t as useBillingCapabilities } from "./useBillingCapabilities-Bg_ipG6r.js";
import { t as useWorkspaceIdentity } from "./workspaceIdentity-BwPVoJEf.js";
import { d as usePrefetchAddCreditsAutoTopUpOffer, l as usePendingTopup, r as useAutoTopUpSetupPrompt, t as useBillingDialogs } from "./useBillingDialogs-djulJQA5.js";
import { i as formatCreditsFromCents, o as isSubCreditCharge, r as formatCredits, s as microUsdToCredits, t as centsToCredits } from "./creditsUtil-j6J0cDdw.js";
import { f as t, n as i18n, t as d } from "./i18n-OvyeX6hR.js";
import { t as useExternalLink } from "./useExternalLink-NF1bMG6w.js";
import { t as BILLING_ACTION_NAME } from "./billingActionNames-DGXsWsp3.js";
import { ur as useEventListener } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as Skeleton_default } from "./Skeleton-k1CFyvn_.js";
import { t as useErrorHandling } from "./useErrorHandling-ZZUipK13.js";
import { f as isSalesManagedTier, h as toTierKey, o as getTierCredits, t as DEFAULT_TIER_KEY } from "./tierPricing-AAuYylEq.js";
import { t as clamp } from "./clamp-D6K3QEp8.js";
import { u as paymentIntentSourceForAddCreditsClick } from "./checkoutJourney-DZjESAj8.js";
import { n as usePaymentRecoveryDialog } from "./usePaymentRecoveryDialog-BoCzMu8P.js";
import { t as addCreditsAvailability } from "./addCreditsAvailability-1elDhClm.js";
import { n as AddCreditsButton_default, r as addCreditsAvailability$1, t as AddCreditsRefusalReason_default } from "./AddCreditsRefusalReason-BrH_wv09.js";
import { p as openSupportForm } from "./dialogService-BYfPDCyq.js";
// src/platform/billing/composables/readWorkspaceBillingEvents.ts
/** Undefined when the scope moved on under the read. */
function readWorkspaceBillingEvents(params) {
	const rail = useBillingReadRail();
	return rail === null ? billingApi.getBillingEvents(params) : readOnRail(() => rail.readEvents(params), "getBillingEvents");
}
// src/platform/billing/api/customerEventParams.ts
var TOOLTIP_PARAM_ALLOWLIST = [
	"credits_used",
	"amount",
	"model",
	"api_name",
	"endpoint",
	"subscription_id",
	"gpu_seconds",
	"duration",
	"charge_micro_usd",
	"input_tokens",
	"output_tokens",
	"cached_input_tokens"
];
var DETAILS_COLUMN_PARAM_KEYS = {
	credit_added: ["amount"],
	api_usage_completed: ["api_name", "model"]
};
function presentTooltipParamKeys(params) {
	return TOOLTIP_PARAM_ALLOWLIST.filter((key) => params[key] != null && params[key] !== "");
}
function hasParamsBeyondDetailsColumn(event) {
	const shownInDetails = DETAILS_COLUMN_PARAM_KEYS[event.event_type ?? ""] ?? [];
	return presentTooltipParamKeys(event.params || {}).some((key) => !shownInDetails.includes(key));
}
function toFiniteNumber(raw) {
	const value = typeof raw === "string" && raw.trim() ? Number(raw) : raw;
	return typeof value === "number" && Number.isFinite(value) ? value : void 0;
}
// src/platform/billing/api/customerEventsService.ts
var EventType = /* @__PURE__ */ function(EventType) {
	EventType["CREDIT_ADDED"] = "credit_added";
	EventType["ACCOUNT_CREATED"] = "account_created";
	EventType["API_USAGE_STARTED"] = "api_usage_started";
	EventType["API_USAGE_COMPLETED"] = "api_usage_completed";
	return EventType;
}({});
var useCustomerEventsService = () => {
	function formatEventType(eventType) {
		switch (eventType) {
			case "credit_added":
			case "topup_completed": return t("credits.eventTypes.creditAdded");
			case "account_created": return t("credits.eventTypes.accountCreated");
			case "api_usage_completed": return t("credits.eventTypes.apiUsage");
			case "gpu_usage": return t("credits.eventTypes.gpuUsage");
			case "api_node_usage": return t("credits.eventTypes.apiNodeUsage");
			case "agent_usage": return t("credits.eventTypes.agentUsage");
			case "router_usage": return t("credits.eventTypes.routerUsage");
			default: return eventType;
		}
	}
	function formatDate(dateString) {
		const date = new Date(dateString);
		return d(date, {
			month: "short",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit"
		});
	}
	function formatJsonKey(key) {
		return key.split("_").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
	}
	function formatJsonValue(value) {
		if (typeof value === "number") return value.toLocaleString();
		if (typeof value === "string") {
			const date = new Date(value);
			if (!Number.isNaN(date.getTime()) && /^\d{4}-\d{2}-\d{2}T/.test(value)) return d(date, {
				dateStyle: "medium",
				timeStyle: "short"
			});
		}
		return value;
	}
	function getEventSeverity(eventType) {
		switch (eventType) {
			case "credit_added":
			case "topup_completed": return "success";
			case "account_created": return "info";
			case "api_usage_completed":
			case "gpu_usage":
			case "api_node_usage":
			case "agent_usage":
			case "router_usage": return "warning";
			default: return "info";
		}
	}
	function formatChargeCredits(microUsd) {
		const credits = microUsdToCredits(microUsd);
		if (isSubCreditCharge(credits)) return `${t("credits.lessThanOne")} ${t("credits.creditUnit", 2)}`;
		return `${formatCredits({
			value: credits,
			locale: i18n.global.locale.value,
			numberOptions: {
				minimumFractionDigits: 0,
				maximumFractionDigits: 0
			}
		})} ${t("credits.creditUnit", Math.round(credits))}`;
	}
	function formatTooltipParam(key, value) {
		const microUsd = key === "charge_micro_usd" ? toFiniteNumber(value) : void 0;
		if (microUsd !== void 0) return `${t("credits.charge")}: ${formatChargeCredits(microUsd)}`;
		return `${formatJsonKey(key)}: ${formatJsonValue(value)}`;
	}
	function getTooltipContent(event) {
		const params = event.params || {};
		return presentTooltipParamKeys(params).map((key) => formatTooltipParam(key, params[key])).join("\n");
	}
	function formatAmount(amountMicros) {
		if (!amountMicros) return "0.00";
		return (amountMicros / 100).toFixed(2);
	}
	return {
		formatEventType,
		getEventSeverity,
		formatAmount,
		hasAdditionalInfo: hasParamsBeyondDetailsColumn,
		formatDate,
		formatJsonKey,
		formatJsonValue,
		getTooltipContent
	};
};
// src/platform/billing/components/settings/UsageLogsTable.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$3 = {
	key: 0,
	class: "flex items-center justify-center p-8"
};
var _hoisted_2$3 = {
	key: 1,
	class: "p-4"
};
var _hoisted_3$3 = {
	key: 0,
	class: "font-semibold text-success"
};
var _hoisted_4$3 = { key: 1 };
var _hoisted_5$3 = {
	key: 2,
	class: "flex flex-col gap-1"
};
var _hoisted_6$3 = { class: "font-semibold" };
var _hoisted_7$3 = { class: "text-muted-foreground" };
// src/platform/billing/components/settings/UsageLogsTable.vue
var UsageLogsTable_default = /* @__PURE__ */ defineComponent({
	__name: "UsageLogsTable",
	setup(__props, { expose: __expose }) {
		const { t } = useI18n();
		const { flags } = useFeatureFlags();
		const events = ref([]);
		const loading = ref(true);
		const error = ref(null);
		const customerEventService = useCustomerEventsService();
		const { shouldUseWorkspaceBilling } = useBillingRouting();
		const routingPending = computed(() => !shouldUseWorkspaceBilling.value);
		const pagination = ref({
			page: 1,
			limit: 7,
			total: 0
		});
		const showMemberColumn = computed(() => flags.billingNewUxEnabled && events.value.some((e) => e.member_display_name || e.member_email));
		function memberLabel(event) {
			const name = event.member_display_name || event.member_email;
			if (!name) return "-";
			return event.member_former ? t("credits.formerMember", { name }) : name;
		}
		function eventAmount(event) {
			return toFiniteNumber(event.params?.amount);
		}
		let latestLoadToken = 0;
		const loadEvents = async () => {
			const loadToken = ++latestLoadToken;
			if (routingPending.value) {
				dropRenderedEvents();
				error.value = workspaceInitSettled.value ? t("credits.loadEventsError") : null;
				loading.value = !workspaceInitSettled.value;
				return;
			}
			loading.value = true;
			error.value = null;
			try {
				const response = await readWorkspaceBillingEvents({
					page: pagination.value.page,
					limit: pagination.value.limit
				});
				const completedTopup = usePendingTopup().consumeCompletedTopup(response?.events);
				if (completedTopup) {
					const telemetry = useTelemetry();
					telemetry?.trackApiCreditTopupSucceeded();
					telemetry?.trackBillingEvent({
						operation: "topup",
						stage: "succeeded",
						outcome: "success",
						duration_ms: Date.now() - completedTopup.startedAtMs
					});
				}
				if (loadToken !== latestLoadToken) return;
				if (response === void 0) {
					dropRenderedEvents();
					return;
				}
				if (response) {
					if (response.events) events.value = response.events;
					if (response.page) pagination.value.page = response.page;
					if (response.limit) pagination.value.limit = response.limit;
					if (response.total != null) pagination.value.total = response.total;
				} else error.value = t("credits.loadEventsError");
			} catch (err) {
				if (loadToken !== latestLoadToken) return;
				error.value = t("credits.loadEventsUnknownError");
				console.error("Error loading events:", err);
			} finally {
				if (loadToken === latestLoadToken) loading.value = false;
			}
		};
		const onPageChange = (page) => {
			pagination.value.page = page;
			loadEvents().catch((error) => {
				console.error("Error loading events:", error);
			});
		};
		/**
		* Forget what is on screen. A superseded read and a workspace switch both mean
		* the rendered rows belong to a scope this table has left, so they go before
		* the next read rather than after it settles.
		*/
		const dropRenderedEvents = () => {
			events.value = [];
			pagination.value = {
				...pagination.value,
				page: 1,
				total: 0
			};
		};
		const refresh = async () => {
			pagination.value.page = 1;
			await loadEvents();
		};
		const workspaceStore = useWorkspaceIdentity();
		const workspaceInitSettled = computed(() => workspaceStore.initSettled);
		watch([
			shouldUseWorkspaceBilling,
			() => workspaceStore.activeWorkspaceId,
			workspaceInitSettled
		], ([, workspaceId], previous) => {
			if (previous !== void 0 && previous[1] !== workspaceId) dropRenderedEvents();
			refresh().catch((error) => {
				console.error("Error loading events:", error);
			});
		}, { immediate: true });
		__expose({ refresh });
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", null, [loading.value ? (openBlock(), createElementBlock("div", _hoisted_1$3, [createVNode(AppSpinner_default)])) : error.value ? (openBlock(), createElementBlock("div", _hoisted_2$3, [createVNode(unref(Message_default), { severity: "error" }, {
				default: withCtx(() => [createTextVNode(toDisplayString(error.value), 1)]),
				_: 1
			})])) : (openBlock(), createElementBlock(Fragment, { key: 2 }, [createVNode(unref(Table_default), null, {
				default: withCtx(() => [createVNode(unref(TableHeader_default), null, {
					default: withCtx(() => [createVNode(unref(TableRow_default), null, {
						default: withCtx(() => [
							createVNode(unref(TableHead_default), null, {
								default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("credits.eventType")), 1)]),
								_: 1
							}),
							createVNode(unref(TableHead_default), null, {
								default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("credits.details")), 1)]),
								_: 1
							}),
							createVNode(unref(TableHead_default), null, {
								default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("credits.time")), 1)]),
								_: 1
							}),
							showMemberColumn.value ? (openBlock(), createBlock(unref(TableHead_default), { key: 0 }, {
								default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("credits.member")), 1)]),
								_: 1
							})) : createCommentVNode("", true),
							createVNode(unref(TableHead_default), null, {
								default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("credits.additionalInfo")), 1)]),
								_: 1
							})
						]),
						_: 1
					})]),
					_: 1
				}), createVNode(unref(TableBody_default), null, {
					default: withCtx(() => [(openBlock(true), createElementBlock(Fragment, null, renderList(events.value, (event, index) => {
						return openBlock(), createBlock(unref(TableRow_default), { key: event.event_id ?? index }, {
							default: withCtx(() => [
								createVNode(unref(TableCell_default), null, {
									default: withCtx(() => [createVNode(unref(Badge_default), {
										variant: "badge",
										severity: unref(customerEventService).getEventSeverity(event.event_type ?? "")
									}, {
										default: withCtx(() => [createTextVNode(toDisplayString(unref(customerEventService).formatEventType(event.event_type ?? "")), 1)]),
										_: 2
									}, 1032, ["severity"])]),
									_: 2
								}, 1024),
								createVNode(unref(TableCell_default), null, {
									default: withCtx(() => [event.event_type === unref(EventType).CREDIT_ADDED ? (openBlock(), createElementBlock("div", _hoisted_3$3, toDisplayString(_ctx.$t("credits.added")) + " $" + toDisplayString(unref(customerEventService).formatAmount(eventAmount(event))), 1)) : event.event_type === unref(EventType).ACCOUNT_CREATED ? (openBlock(), createElementBlock("div", _hoisted_4$3, toDisplayString(_ctx.$t("credits.accountInitialized")), 1)) : event.event_type === unref(EventType).API_USAGE_COMPLETED ? (openBlock(), createElementBlock("div", _hoisted_5$3, [createBaseVNode("div", _hoisted_6$3, toDisplayString(event.params?.api_name || _ctx.$t("credits.api")), 1), createBaseVNode("div", _hoisted_7$3, toDisplayString(_ctx.$t("credits.model")) + ": " + toDisplayString(event.params?.model || "-"), 1)])) : createCommentVNode("", true)]),
									_: 2
								}, 1024),
								createVNode(unref(TableCell_default), null, {
									default: withCtx(() => [createTextVNode(toDisplayString(unref(customerEventService).formatDate(event.createdAt ?? "")), 1)]),
									_: 2
								}, 1024),
								showMemberColumn.value ? (openBlock(), createBlock(unref(TableCell_default), { key: 0 }, {
									default: withCtx(() => [createTextVNode(toDisplayString(memberLabel(event)), 1)]),
									_: 2
								}, 1024)) : createCommentVNode("", true),
								createVNode(unref(TableCell_default), null, {
									default: withCtx(() => [unref(customerEventService).hasAdditionalInfo(event) ? (openBlock(), createBlock(unref(Button_default), {
										key: 0,
										tooltip: unref(customerEventService).getTooltipContent(event),
										variant: "textonly",
										size: "icon-sm",
										"aria-label": _ctx.$t("credits.additionalInfo")
									}, {
										default: withCtx(() => [..._cache[0] || (_cache[0] = [createBaseVNode("i", { class: "icon-[lucide--info]" }, null, -1)])]),
										_: 1
									}, 8, ["tooltip", "aria-label"])) : createCommentVNode("", true)]),
									_: 2
								}, 1024)
							]),
							_: 2
						}, 1024);
					}), 128))]),
					_: 1
				})]),
				_: 1
			}), pagination.value.total > pagination.value.limit ? (openBlock(), createBlock(AppPagination_default, {
				key: 0,
				page: pagination.value.page,
				total: pagination.value.total,
				"items-per-page": pagination.value.limit,
				class: "mt-3",
				"onUpdate:page": onPageChange
			}, null, 8, [
				"page",
				"total",
				"items-per-page"
			])) : createCommentVNode("", true)], 64))]);
		};
	}
});
// src/platform/billing/subscription/composables/useSubscriptionCredits.ts
/**
* Composable for handling subscription credit calculations and formatting.
*/
/**
* Formats a cent value to display credits.
* Backend returns cents despite the *_micros naming convention.
*/
function formatBalance(maybeCents, locale) {
	return formatCreditsFromCents({
		cents: maybeCents ?? 0,
		locale,
		numberOptions: {
			minimumFractionDigits: 0,
			maximumFractionDigits: 0
		}
	});
}
function useSubscriptionCredits() {
	const billingContext = useBillingContext();
	const { locale } = useI18n();
	const totalCredits = computed(() => {
		return formatBalance(toValue(billingContext.balance)?.amountMicros, locale.value);
	});
	const monthlyBonusCredits = computed(() => {
		return formatBalance(toValue(billingContext.balance)?.cloudCreditBalanceMicros, locale.value);
	});
	const prepaidCredits = computed(() => {
		return formatBalance(toValue(billingContext.balance)?.prepaidBalanceMicros, locale.value);
	});
	const isLoadingBalance = computed(() => toValue(billingContext.isLoading));
	const creditsFromMicros = (maybeCents) => centsToCredits(maybeCents ?? 0);
	return {
		totalCredits,
		monthlyBonusCredits,
		prepaidCredits,
		monthlyBonusCreditsValue: computed(() => creditsFromMicros(toValue(billingContext.balance)?.cloudCreditBalanceMicros)),
		prepaidCreditsValue: computed(() => creditsFromMicros(toValue(billingContext.balance)?.prepaidBalanceMicros)),
		isLoadingBalance
	};
}
// src/platform/billing/subscription/utils/creditsProgress.ts
/**
* Computes monthly credit usage for the credits bar. `remaining` clamps to the
* allowance, and `used` is its complement, so `used + remaining` always equals
* `monthlyTotal` — a balance above the allowance cannot read as more left than
* the plan grants.
*/
function computeMonthlyUsage(monthlyRemaining, monthlyTotal) {
	if (monthlyTotal <= 0) return {
		used: 0,
		remaining: 0,
		usedFraction: 0
	};
	const remaining = clamp(monthlyRemaining, 0, monthlyTotal);
	const used = monthlyTotal - remaining;
	return {
		used,
		remaining,
		usedFraction: used / monthlyTotal
	};
}
// src/platform/billing/subscription/components/CreditsTile.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$2 = { class: "flex flex-col gap-1" };
var _hoisted_2$2 = { class: "text-sm text-muted-foreground" };
var _hoisted_3$2 = { class: "flex flex-wrap items-center gap-1 text-sm" };
var _hoisted_4$2 = { class: "text-muted-foreground" };
var _hoisted_5$2 = {
	key: 2,
	class: "flex items-baseline gap-2"
};
var _hoisted_6$2 = { class: "text-2xl leading-none font-bold" };
var _hoisted_7$2 = { class: "text-sm text-muted-foreground @max-[300px]:hidden" };
var _hoisted_8$2 = {
	key: 0,
	class: "flex items-start gap-2 rounded-lg bg-background p-3 text-sm"
};
var _hoisted_9$1 = { class: "flex flex-col gap-1" };
var _hoisted_10$1 = { class: "text-foreground" };
var _hoisted_11$1 = { class: "text-muted-foreground" };
var _hoisted_12$1 = { class: "flex items-center justify-between text-sm" };
var _hoisted_13$1 = { class: "text-foreground" };
var _hoisted_14$1 = { class: "text-muted-foreground" };
var _hoisted_15$1 = [
	"aria-valuenow",
	"aria-valuemax",
	"aria-valuetext"
];
var _hoisted_16$1 = { class: "flex items-center justify-between gap-2 text-sm" };
var _hoisted_17$1 = {
	key: 1,
	class: "text-muted-foreground @max-[300px]:hidden"
};
var _hoisted_18$1 = {
	key: 3,
	class: "flex items-center gap-1 font-bold text-foreground"
};
var _hoisted_19$1 = { class: "@max-[180px]:hidden" };
var _hoisted_20$1 = { class: "hidden @max-[180px]:inline" };
var _hoisted_21$1 = { class: "flex flex-col gap-2 text-sm" };
var _hoisted_22$1 = { class: "flex items-center justify-between gap-2 @max-[300px]:flex-col @max-[300px]:items-start" };
var _hoisted_23$1 = { class: "flex items-center gap-1 text-foreground" };
var _hoisted_24$1 = {
	key: 0,
	class: "flex h-3.5 items-center rounded-full bg-foreground px-1 text-2xs/none font-semibold text-background uppercase"
};
var _hoisted_25$1 = {
	key: 1,
	class: "flex items-center gap-1 font-bold text-foreground"
};
var _hoisted_26$1 = {
	key: 0,
	class: "text-muted-foreground @max-[300px]:hidden"
};
var _hoisted_27$1 = { class: "flex flex-col gap-2 text-sm" };
var _hoisted_28$1 = { class: "flex items-center justify-between gap-2" };
var _hoisted_29$1 = { class: "flex items-center gap-1" };
var _hoisted_30$1 = { class: "flex items-center gap-1 font-bold" };
var _hoisted_31$1 = {
	key: 2,
	class: "flex flex-col gap-3"
};
var _hoisted_32$1 = ["id"];
var _hoisted_33 = {
	key: 3,
	class: "text-sm text-muted-foreground"
};
// src/platform/billing/subscription/components/CreditsTile.vue
var CreditsTile_default$1 = /* @__PURE__ */ defineComponent({
	__name: "CreditsTile",
	props: {
		zeroState: {
			type: Boolean,
			default: false
		},
		inactivePlan: { type: Boolean }
	},
	setup(__props) {
		const { locale, t } = useI18n();
		const { subscription, balance, balanceReadFailed, canAccessSubscriptionFeatures, currentTeamCreditStop, subscriptionStatus, fetchBalance, fetchStatus } = useBillingContext();
		const { canTopUp, topUpDenial, hasResolvedCapabilities, paymentRecoveryAvailable } = useBillingCapabilities();
		const { updatePayment, isUpdatingPayment } = usePaymentRecoveryDialog();
		const addCredits = computed(() => addCreditsAvailability({
			resolved: hasResolvedCapabilities.value,
			canTopUp: canTopUp.value,
			denial: topUpDenial.value
		}));
		const refusalReasonId = useId();
		const refusalReason = computed(() => addCredits.value.kind === "disabled" ? t(addCredits.value.reasonKey) : null);
		const { prepaidCredits, totalCredits, monthlyBonusCreditsValue, prepaidCreditsValue, isLoadingBalance } = useSubscriptionCredits();
		const { wrapWithErrorHandlingAsync } = useErrorHandling();
		const { shouldUseWorkspaceBilling } = useBillingRouting();
		const workspaceStore = useWorkspaceIdentity();
		const { showTopUpCreditsDialog } = useBillingDialogs();
		usePrefetchAddCreditsAutoTopUpOffer();
		const telemetry = useTelemetry();
		const { pendingTopupNeedsRefresh, consumeCompletedTopup } = usePendingTopup();
		const tierKey = computed(() => {
			const tier = subscription.value?.tier;
			if (!tier) return DEFAULT_TIER_KEY;
			return toTierKey(tier) ?? "standard";
		});
		const isAnnualBilling = computed(() => subscription.value?.duration === "ANNUAL");
		const isDurationUnknown = computed(() => !!subscription.value?.tier && !subscription.value.duration && tierKey.value !== "free" && tierKey.value !== "founder");
		const creditPoolTotalCredits = computed(() => {
			if (isDurationUnknown.value) return null;
			const monthlyCredits = currentTeamCreditStop.value?.credits_monthly ?? (isSalesManagedTier(subscription.value?.tier) ? null : getTierCredits(tierKey.value));
			if (monthlyCredits === null) return null;
			return isAnnualBilling.value ? monthlyCredits * 12 : monthlyCredits;
		});
		const showsInactivePlanState = computed(() => __props.inactivePlan === true);
		const inactiveCreditsNote = computed(() => {
			if (!isSalesManagedTier(subscription.value?.tier)) return t("subscription.reactivateToUseCredits");
			return prepaidCreditsValue.value > 0 ? t("subscription.salesManagedInactiveCreditsNote") : t("subscription.salesManagedCreditsEndedNote");
		});
		const usage = computed(() => computeMonthlyUsage(monthlyBonusCreditsValue.value, creditPoolTotalCredits.value ?? 0));
		const refillsDateShort = computed(() => {
			const raw = subscription.value?.renewalDate;
			if (!raw) return "";
			const date = new Date(raw);
			return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString(locale.value, {
				month: "short",
				day: "numeric"
			});
		});
		const hasRefillsDate = computed(() => refillsDateShort.value !== "");
		const refillsLabel = computed(() => hasRefillsDate.value ? t("subscription.refillsDate", { date: refillsDateShort.value }) : t("subscription.refillsNextCycle"));
		const allowanceLabel = computed(() => t(isAnnualBilling.value ? "subscription.yearly" : "subscription.monthly"));
		const usedAfterAllowanceLabel = computed(() => t(isAnnualBilling.value ? "subscription.usedAfterYearly" : "subscription.usedAfterMonthly"));
		const formatCreditCount = (value) => formatCredits({
			value,
			locale: locale.value,
			numberOptions: { maximumFractionDigits: 0 }
		});
		const creditPoolTotalDisplay = computed(() => {
			const total = creditPoolTotalCredits.value;
			return total === null ? "—" : formatCreditCount(total);
		});
		const usedDisplay = computed(() => formatCreditCount(usage.value.used));
		const monthlyRemainingDisplay = computed(() => formatCreditCount(usage.value.remaining));
		const compactNumber = computed(() => new Intl.NumberFormat(locale.value, { notation: "compact" }));
		const monthlyRemainingCompact = computed(() => compactNumber.value.format(usage.value.remaining));
		const creditPoolTotalCompact = computed(() => {
			const total = creditPoolTotalCredits.value;
			return total === null ? "—" : compactNumber.value.format(total);
		});
		const displayTotal = computed(() => {
			if (showsInactivePlanState.value) return formatCreditCount(0);
			if (!__props.zeroState) return totalCredits.value;
			const cents = balance.value?.effectiveBalanceMicros ?? balance.value?.amountMicros ?? 0;
			return formatCreditsFromCents({
				cents,
				locale: locale.value,
				numberOptions: {
					minimumFractionDigits: 0,
					maximumFractionDigits: 0
				}
			});
		});
		const retainsPrepaidWhileInactive = computed(() => isSalesManagedTier(subscription.value?.tier));
		const displayPrepaid = computed(() => {
			if (__props.zeroState) return formatCreditCount(0);
			if (showsInactivePlanState.value && !retainsPrepaidWhileInactive.value) return formatCreditCount(0);
			return prepaidCredits.value;
		});
		const usedBarWidth = computed(() => `${(usage.value.usedFraction * 100).toFixed(2)}%`);
		const monthlyUsageLabel = computed(() => t(isAnnualBilling.value ? "subscription.yearlyUsageProgress" : "subscription.monthlyUsageProgress", {
			used: usedDisplay.value,
			total: creditPoolTotalDisplay.value
		}));
		const isBalanceUnavailable = computed(() => balanceReadFailed.value && !isLoadingBalance.value && balance.value == null);
		const isRetryingBalance = ref(false);
		async function retryBalance() {
			isRetryingBalance.value = true;
			try {
				await handleRefresh();
			} finally {
				isRetryingBalance.value = false;
			}
		}
		const showBreakdown = computed(() => canAccessSubscriptionFeatures.value && !__props.zeroState && !showsInactivePlanState.value && !isBalanceUnavailable.value);
		const showBar = computed(() => false);
		const creditsUseNote = computed(() => {
			return null;
		});
		const isMonthlyDepleted = computed(() => showBar.value && !isLoadingBalance.value && balance.value != null && monthlyBonusCreditsValue.value <= 0);
		const isAllowanceDepleted = computed(() => isMonthlyDepleted.value || isDurationUnknown.value && false);
		const isOutOfCredits = computed(() => isAllowanceDepleted.value && prepaidCreditsValue.value <= 0);
		const isSpendingAdditional = computed(() => isAllowanceDepleted.value && prepaidCreditsValue.value > 0);
		const emptyStateNotice = computed(() => {
			if (isOutOfCredits.value) return {
				title: hasRefillsDate.value ? t("subscription.outOfCreditsTitle", { date: refillsDateShort.value }) : t("subscription.outOfCreditsTitleNoDate"),
				description: t("subscription.outOfCreditsDescription")
			};
			if (isMonthlyDepleted.value) return {
				title: hasRefillsDate.value ? t(isAnnualBilling.value ? "subscription.yearlyCreditsUsedUpTitle" : "subscription.monthlyCreditsUsedUpTitle", { date: refillsDateShort.value }) : t(isAnnualBilling.value ? "subscription.yearlyCreditsUsedUpTitleNoDate" : "subscription.monthlyCreditsUsedUpTitleNoDate"),
				description: t("subscription.monthlyCreditsUsedUpDescription")
			};
			return null;
		});
		async function refreshCredits() {
			const results = await Promise.allSettled([fetchBalance(), fetchStatus()]);
			for (const result of results) if (result.status === "rejected") throw result.reason;
			if (!pendingTopupNeedsRefresh()) return;
			if (!shouldUseWorkspaceBilling.value) return;
			const workspaceId = workspaceStore.activeWorkspaceId;
			const response = await readWorkspaceBillingEvents({
				page: 1,
				limit: 10
			});
			if (!response || workspaceStore.activeWorkspaceId !== workspaceId) return;
			const completedTopup = consumeCompletedTopup(response.events);
			if (completedTopup) {
				telemetry?.trackApiCreditTopupSucceeded();
				telemetry?.trackBillingEvent({
					operation: "topup",
					stage: "succeeded",
					outcome: "success",
					duration_ms: Date.now() - completedTopup.startedAtMs
				});
			}
		}
		let refreshRequested = false;
		let activeRefresh = null;
		async function refreshLatestCredits() {
			refreshRequested = true;
			if (activeRefresh) return activeRefresh;
			activeRefresh = (async () => {
				let lastError;
				while (refreshRequested) {
					refreshRequested = false;
					try {
						await refreshCredits();
						lastError = void 0;
					} catch (error) {
						lastError = error;
					}
				}
				if (lastError) throw lastError;
			})();
			try {
				await activeRefresh;
			} finally {
				activeRefresh = null;
			}
		}
		const handleRefresh = wrapWithErrorHandlingAsync(refreshLatestCredits);
		function handleAddCredits() {
			telemetry?.trackAddApiCreditButtonClicked({ source: "credits_panel" });
			showTopUpCreditsDialog({ source: paymentIntentSourceForAddCreditsClick("credits_panel") });
		}
		async function handleWindowFocus() {
			if (pendingTopupNeedsRefresh()) await handleRefresh();
		}
		useEventListener(window, "focus", () => void handleWindowFocus());
		watch(shouldUseWorkspaceBilling, (known) => {
			if (known && pendingTopupNeedsRefresh()) handleRefresh();
		});
		onMounted(handleRefresh);
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				"data-testid": "credits-tile",
				class: normalizeClass(unref(cn)("@container relative flex flex-col gap-6 rounded-2xl border bg-card px-6 py-5", __props.inactivePlan && "text-muted-foreground"))
			}, [
				createVNode(unref(Button_default), {
					variant: "muted-textonly",
					size: "icon-sm",
					class: "absolute top-4 right-4",
					loading: unref(isLoadingBalance),
					"aria-label": _ctx.$t("subscription.refreshCredits"),
					onClick: unref(handleRefresh)
				}, {
					default: withCtx(() => [..._cache[0] || (_cache[0] = [createBaseVNode("i", { class: "icon-[lucide--refresh-cw] text-muted-foreground" }, null, -1)])]),
					_: 1
				}, 8, [
					"loading",
					"aria-label",
					"onClick"
				]),
				createBaseVNode("div", _hoisted_1$2, [createBaseVNode("div", _hoisted_2$2, toDisplayString(_ctx.$t("subscription.totalCredits")), 1), unref(isLoadingBalance) ? (openBlock(), createBlock(unref(Skeleton_default), {
					key: 0,
					class: "h-8 w-32"
				})) : isBalanceUnavailable.value ? (openBlock(), createElementBlock(Fragment, { key: 1 }, [_cache[1] || (_cache[1] = createBaseVNode("span", {
					class: "text-2xl leading-none font-bold text-muted-foreground",
					"data-testid": "credits-total-unavailable"
				}, "—", -1)), createBaseVNode("span", _hoisted_3$2, [createBaseVNode("span", _hoisted_4$2, toDisplayString(_ctx.$t("profileMenu.balanceUnavailable")), 1), createVNode(unref(Button_default), {
					variant: "link",
					size: "link",
					class: "py-0 text-foreground underline",
					loading: isRetryingBalance.value,
					onClick: retryBalance
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.tryAgain")), 1)]),
					_: 1
				}, 8, ["loading"])])], 64)) : (openBlock(), createElementBlock("div", _hoisted_5$2, [
					createBaseVNode("i", { class: normalizeClass(unref(cn)("icon-[lucide--coins] self-center", !__props.inactivePlan && "text-credit")) }, null, 2),
					createBaseVNode("span", _hoisted_6$2, toDisplayString(displayTotal.value), 1),
					createBaseVNode("span", _hoisted_7$2, toDisplayString(_ctx.$t("subscription.remaining")), 1)
				]))]),
				showBreakdown.value ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
					emptyStateNotice.value ? (openBlock(), createElementBlock("div", _hoisted_8$2, [_cache[2] || (_cache[2] = createBaseVNode("i", { class: "mt-0.5 icon-[lucide--info] text-foreground" }, null, -1)), createBaseVNode("div", _hoisted_9$1, [createBaseVNode("span", _hoisted_10$1, toDisplayString(emptyStateNotice.value.title), 1), createBaseVNode("span", _hoisted_11$1, toDisplayString(emptyStateNotice.value.description), 1)])])) : createCommentVNode("", true),
					showBar.value ? (openBlock(), createElementBlock("div", {
						key: 1,
						class: normalizeClass(unref(cn)("flex flex-col gap-2", isMonthlyDepleted.value && "opacity-30"))
					}, [
						createBaseVNode("div", _hoisted_12$1, [createBaseVNode("span", _hoisted_13$1, toDisplayString(allowanceLabel.value), 1), createBaseVNode("span", _hoisted_14$1, toDisplayString(refillsLabel.value), 1)]),
						createBaseVNode("div", {
							role: "progressbar",
							"aria-valuenow": usage.value.used,
							"aria-valuemin": 0,
							"aria-valuemax": creditPoolTotalCredits.value ?? 0,
							"aria-valuetext": monthlyUsageLabel.value,
							class: "h-2 w-full overflow-hidden rounded-full bg-accent"
						}, [createBaseVNode("div", {
							class: "h-full rounded-full bg-credit",
							style: normalizeStyle({ width: usedBarWidth.value })
						}, null, 4)], 8, _hoisted_15$1),
						createBaseVNode("div", _hoisted_16$1, [unref(isLoadingBalance) ? (openBlock(), createBlock(unref(Skeleton_default), {
							key: 0,
							class: "h-4 w-20 @max-[300px]:hidden"
						})) : (openBlock(), createElementBlock("span", _hoisted_17$1, toDisplayString(_ctx.$t("subscription.creditsUsed", { used: usedDisplay.value })), 1)), unref(isLoadingBalance) ? (openBlock(), createBlock(unref(Skeleton_default), {
							key: 2,
							class: "h-4 w-36"
						})) : (openBlock(), createElementBlock("span", _hoisted_18$1, [
							_cache[3] || (_cache[3] = createBaseVNode("i", { class: "icon-[lucide--coins] text-credit" }, null, -1)),
							createBaseVNode("span", _hoisted_19$1, toDisplayString(_ctx.$t("subscription.creditsLeftOfTotal", {
								remaining: monthlyRemainingDisplay.value,
								total: creditPoolTotalDisplay.value
							})), 1),
							createBaseVNode("span", _hoisted_20$1, toDisplayString(_ctx.$t("subscription.creditsLeftOfTotal", {
								remaining: monthlyRemainingCompact.value,
								total: creditPoolTotalCompact.value
							})), 1)
						]))])
					], 2)) : createCommentVNode("", true),
					_cache[6] || (_cache[6] = createBaseVNode("div", { class: "h-px w-full bg-border" }, null, -1)),
					createBaseVNode("div", _hoisted_21$1, [createBaseVNode("div", _hoisted_22$1, [createBaseVNode("span", _hoisted_23$1, [
						createTextVNode(toDisplayString(_ctx.$t("subscription.additionalCredits")) + " ", 1),
						createVNode(unref(Button_default), {
							tooltip: _ctx.$t("subscription.additionalCreditsTooltip"),
							variant: "muted-textonly",
							size: "icon-sm",
							"aria-label": _ctx.$t("subscription.additionalCreditsInfo")
						}, {
							default: withCtx(() => [..._cache[4] || (_cache[4] = [createBaseVNode("i", { class: "icon-[lucide--info]" }, null, -1)])]),
							_: 1
						}, 8, ["tooltip", "aria-label"]),
						isSpendingAdditional.value ? (openBlock(), createElementBlock("span", _hoisted_24$1, toDisplayString(_ctx.$t("subscription.additionalCreditsInUse")), 1)) : createCommentVNode("", true)
					]), unref(isLoadingBalance) ? (openBlock(), createBlock(unref(Skeleton_default), {
						key: 0,
						class: "h-4 w-12"
					})) : (openBlock(), createElementBlock("span", _hoisted_25$1, [_cache[5] || (_cache[5] = createBaseVNode("i", { class: "icon-[lucide--coins] text-credit" }, null, -1)), createTextVNode(" " + toDisplayString(displayPrepaid.value), 1)]))]), !isDurationUnknown.value ? (openBlock(), createElementBlock("span", _hoisted_26$1, toDisplayString(usedAfterAllowanceLabel.value), 1)) : createCommentVNode("", true)])
				], 64)) : showsInactivePlanState.value && !isBalanceUnavailable.value ? (openBlock(), createElementBlock(Fragment, { key: 1 }, [_cache[9] || (_cache[9] = createBaseVNode("div", { class: "h-px w-full bg-border" }, null, -1)), createBaseVNode("div", _hoisted_27$1, [createBaseVNode("div", _hoisted_28$1, [createBaseVNode("span", _hoisted_29$1, [createTextVNode(toDisplayString(_ctx.$t("subscription.additionalCredits")) + " ", 1), createVNode(unref(Button_default), {
					tooltip: _ctx.$t("subscription.additionalCreditsTooltip"),
					variant: "muted-textonly",
					size: "icon-sm",
					"aria-label": _ctx.$t("subscription.additionalCreditsInfo")
				}, {
					default: withCtx(() => [..._cache[7] || (_cache[7] = [createBaseVNode("i", { class: "icon-[lucide--info]" }, null, -1)])]),
					_: 1
				}, 8, ["tooltip", "aria-label"])]), createBaseVNode("span", _hoisted_30$1, [_cache[8] || (_cache[8] = createBaseVNode("i", { class: "icon-[lucide--coins]" }, null, -1)), createTextVNode(" " + toDisplayString(displayPrepaid.value), 1)])]), createBaseVNode("span", null, toDisplayString(inactiveCreditsNote.value), 1)])], 64)) : createCommentVNode("", true),
				addCredits.value.kind !== "hidden" || unref(paymentRecoveryAvailable) ? (openBlock(), createElementBlock("div", _hoisted_31$1, [
					addCredits.value.kind !== "hidden" ? (openBlock(), createBlock(unref(Button_default), {
						key: 0,
						variant: isOutOfCredits.value ? "inverted" : "secondary",
						size: "lg",
						class: normalizeClass(unref(cn)("w-full font-normal", !isOutOfCredits.value && "bg-muted text-foreground")),
						disabled: addCredits.value.kind === "disabled",
						"aria-describedby": refusalReason.value ? unref(refusalReasonId) : void 0,
						"data-dd-action-name": unref(BILLING_ACTION_NAME).addCreditsTile,
						onClick: handleAddCredits
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("subscription.addCredits")), 1)]),
						_: 1
					}, 8, [
						"variant",
						"class",
						"disabled",
						"aria-describedby",
						"data-dd-action-name"
					])) : createCommentVNode("", true),
					refusalReason.value ? (openBlock(), createElementBlock("p", {
						key: 1,
						id: unref(refusalReasonId),
						class: "m-0 text-sm text-muted-foreground"
					}, toDisplayString(refusalReason.value), 9, _hoisted_32$1)) : createCommentVNode("", true),
					unref(paymentRecoveryAvailable) ? (openBlock(), createBlock(unref(Button_default), {
						key: 2,
						variant: "secondary",
						size: "lg",
						class: "w-full font-normal",
						loading: unref(isUpdatingPayment),
						onClick: unref(updatePayment)
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingStatus.updatePayment")), 1)]),
						_: 1
					}, 8, ["loading", "onClick"])) : createCommentVNode("", true),
					creditsUseNote.value && addCredits.value.kind === "enabled" ? (openBlock(), createElementBlock("span", _hoisted_33, toDisplayString(creditsUseNote.value), 1)) : createCommentVNode("", true)
				])) : createCommentVNode("", true)
			], 2);
		};
	}
});
// src/platform/billing/legacy160/platform/billing/subscription/components/CreditsTile.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = { class: "flex flex-col gap-1" };
var _hoisted_2$1 = { class: "text-sm text-muted-foreground" };
var _hoisted_3$1 = { class: "flex flex-wrap items-center gap-1 text-sm" };
var _hoisted_4$1 = { class: "text-muted-foreground" };
var _hoisted_5$1 = {
	key: 2,
	class: "flex items-baseline gap-2"
};
var _hoisted_6$1 = { class: "text-2xl leading-none font-bold" };
var _hoisted_7$1 = { class: "text-sm text-muted-foreground @max-[300px]:hidden" };
var _hoisted_8$1 = {
	key: 0,
	class: "flex items-start gap-2 rounded-lg bg-background p-3 text-sm"
};
var _hoisted_9 = { class: "flex flex-col gap-1" };
var _hoisted_10 = { class: "text-foreground" };
var _hoisted_11 = { class: "text-muted-foreground" };
var _hoisted_12 = { class: "flex items-center justify-between text-sm" };
var _hoisted_13 = { class: "text-foreground" };
var _hoisted_14 = { class: "text-muted-foreground" };
var _hoisted_15 = [
	"aria-valuenow",
	"aria-valuemax",
	"aria-valuetext"
];
var _hoisted_16 = { class: "flex items-center justify-between gap-2 text-sm" };
var _hoisted_17 = {
	key: 1,
	class: "text-muted-foreground @max-[300px]:hidden"
};
var _hoisted_18 = {
	key: 3,
	class: "flex items-center gap-1 font-bold text-foreground"
};
var _hoisted_19 = { class: "@max-[180px]:hidden" };
var _hoisted_20 = { class: "hidden @max-[180px]:inline" };
var _hoisted_21 = { class: "flex flex-col gap-2 text-sm" };
var _hoisted_22 = { class: "flex items-center justify-between gap-2 @max-[300px]:flex-col @max-[300px]:items-start" };
var _hoisted_23 = { class: "flex items-center gap-1 text-foreground" };
var _hoisted_24 = {
	key: 0,
	class: "flex h-3.5 items-center rounded-full bg-foreground px-1 text-2xs/none font-semibold text-background uppercase"
};
var _hoisted_25 = {
	key: 1,
	class: "flex items-center gap-1 font-bold text-foreground"
};
var _hoisted_26 = {
	key: 0,
	class: "text-muted-foreground @max-[300px]:hidden"
};
var _hoisted_27 = { class: "flex flex-col gap-2 text-sm" };
var _hoisted_28 = { class: "flex items-center justify-between gap-2" };
var _hoisted_29 = { class: "flex items-center gap-1" };
var _hoisted_30 = { class: "flex items-center gap-1 font-bold" };
var _hoisted_31 = {
	key: 2,
	class: "flex flex-col gap-3"
};
var _hoisted_32 = {
	key: 1,
	class: "text-sm text-muted-foreground"
};
// src/platform/billing/legacy160/platform/billing/subscription/components/CreditsTile.vue
var CreditsTile_default = /* @__PURE__ */ defineComponent({
	__name: "CreditsTile",
	props: {
		zeroState: {
			type: Boolean,
			default: false
		},
		inactivePlan: { type: Boolean }
	},
	setup(__props) {
		const { locale, t } = useI18n();
		const { subscription, balance, balanceReadFailed, canAccessSubscriptionFeatures, currentTeamCreditStop, subscriptionStatus, fetchBalance, fetchStatus } = useBillingContext();
		const { canTopUp, topUpDenial, hasResolvedCapabilities, paymentRecoveryAvailable } = useBillingCapabilities();
		const { updatePayment, isUpdatingPayment } = usePaymentRecoveryDialog();
		const addCredits = computed(() => addCreditsAvailability$1({
			resolved: hasResolvedCapabilities.value,
			canTopUp: canTopUp.value,
			denial: topUpDenial.value
		}));
		const refusalReasonId = useId();
		const { prepaidCredits, totalCredits, monthlyBonusCreditsValue, prepaidCreditsValue, isLoadingBalance } = useSubscriptionCredits();
		const { wrapWithErrorHandlingAsync } = useErrorHandling();
		const { shouldUseWorkspaceBilling } = useBillingRouting();
		const workspaceStore = useWorkspaceIdentity();
		const { showTopUpCreditsDialog } = useBillingDialogs();
		useAutoTopUpSetupPrompt();
		const telemetry = useTelemetry();
		const { pendingTopupNeedsRefresh, consumeCompletedTopup } = usePendingTopup();
		const tierKey = computed(() => {
			const tier = subscription.value?.tier;
			if (!tier) return DEFAULT_TIER_KEY;
			return toTierKey(tier) ?? "standard";
		});
		const isAnnualBilling = computed(() => subscription.value?.duration === "ANNUAL");
		const isDurationUnknown = computed(() => !!subscription.value?.tier && !subscription.value.duration && tierKey.value !== "free" && tierKey.value !== "founder");
		const creditPoolTotalCredits = computed(() => {
			if (isDurationUnknown.value) return null;
			const monthlyCredits = currentTeamCreditStop.value?.credits_monthly ?? (isSalesManagedTier(subscription.value?.tier) ? null : getTierCredits(tierKey.value));
			if (monthlyCredits === null) return null;
			return isAnnualBilling.value ? monthlyCredits * 12 : monthlyCredits;
		});
		const showsInactivePlanState = computed(() => __props.inactivePlan === true);
		const inactiveCreditsNote = computed(() => {
			if (!isSalesManagedTier(subscription.value?.tier)) return t("subscription.reactivateToUseCredits");
			return prepaidCreditsValue.value > 0 ? t("subscription.salesManagedInactiveCreditsNote") : t("subscription.salesManagedCreditsEndedNote");
		});
		const usage = computed(() => computeMonthlyUsage(monthlyBonusCreditsValue.value, creditPoolTotalCredits.value ?? 0));
		const refillsDateShort = computed(() => {
			const raw = subscription.value?.renewalDate;
			if (!raw) return "";
			const date = new Date(raw);
			return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString(locale.value, {
				month: "short",
				day: "numeric"
			});
		});
		const hasRefillsDate = computed(() => refillsDateShort.value !== "");
		const refillsLabel = computed(() => hasRefillsDate.value ? t("subscription.refillsDate", { date: refillsDateShort.value }) : t("subscription.refillsNextCycle"));
		const allowanceLabel = computed(() => t(isAnnualBilling.value ? "subscription.yearly" : "subscription.monthly"));
		const usedAfterAllowanceLabel = computed(() => t(isAnnualBilling.value ? "subscription.usedAfterYearly" : "subscription.usedAfterMonthly"));
		const formatCreditCount = (value) => formatCredits({
			value,
			locale: locale.value,
			numberOptions: { maximumFractionDigits: 0 }
		});
		const creditPoolTotalDisplay = computed(() => {
			const total = creditPoolTotalCredits.value;
			return total === null ? "—" : formatCreditCount(total);
		});
		const usedDisplay = computed(() => formatCreditCount(usage.value.used));
		const monthlyRemainingDisplay = computed(() => formatCreditCount(usage.value.remaining));
		const compactNumber = computed(() => new Intl.NumberFormat(locale.value, { notation: "compact" }));
		const monthlyRemainingCompact = computed(() => compactNumber.value.format(usage.value.remaining));
		const creditPoolTotalCompact = computed(() => {
			const total = creditPoolTotalCredits.value;
			return total === null ? "—" : compactNumber.value.format(total);
		});
		const displayTotal = computed(() => {
			if (showsInactivePlanState.value) return formatCreditCount(0);
			if (!__props.zeroState) return totalCredits.value;
			const cents = balance.value?.effectiveBalanceMicros ?? balance.value?.amountMicros ?? 0;
			return formatCreditsFromCents({
				cents,
				locale: locale.value,
				numberOptions: {
					minimumFractionDigits: 0,
					maximumFractionDigits: 0
				}
			});
		});
		const retainsPrepaidWhileInactive = computed(() => isSalesManagedTier(subscription.value?.tier));
		const displayPrepaid = computed(() => {
			if (__props.zeroState) return formatCreditCount(0);
			if (showsInactivePlanState.value && !retainsPrepaidWhileInactive.value) return formatCreditCount(0);
			return prepaidCredits.value;
		});
		const usedBarWidth = computed(() => `${(usage.value.usedFraction * 100).toFixed(2)}%`);
		const monthlyUsageLabel = computed(() => t(isAnnualBilling.value ? "subscription.yearlyUsageProgress" : "subscription.monthlyUsageProgress", {
			used: usedDisplay.value,
			total: creditPoolTotalDisplay.value
		}));
		const isBalanceUnavailable = computed(() => balanceReadFailed.value && !isLoadingBalance.value && balance.value == null);
		const isRetryingBalance = ref(false);
		async function retryBalance() {
			isRetryingBalance.value = true;
			try {
				await handleRefresh();
			} finally {
				isRetryingBalance.value = false;
			}
		}
		const showBreakdown = computed(() => canAccessSubscriptionFeatures.value && !__props.zeroState && !showsInactivePlanState.value && !isBalanceUnavailable.value);
		const showBar = computed(() => false);
		const topUpCreditsUseNote = computed(() => {
			if (addCredits.value.kind !== "enabled" || true) return null;
			return t(subscriptionStatus.value === "ended" ? "subscription.resubscribeToUseCredits" : "subscription.subscribeToUseCredits");
		});
		const isMonthlyDepleted = computed(() => showBar.value && !isLoadingBalance.value && balance.value != null && monthlyBonusCreditsValue.value <= 0);
		const isAllowanceDepleted = computed(() => isMonthlyDepleted.value || isDurationUnknown.value && false);
		const isOutOfCredits = computed(() => isAllowanceDepleted.value && prepaidCreditsValue.value <= 0);
		const isSpendingAdditional = computed(() => isAllowanceDepleted.value && prepaidCreditsValue.value > 0);
		const emptyStateNotice = computed(() => {
			if (isOutOfCredits.value) return {
				title: hasRefillsDate.value ? t("subscription.outOfCreditsTitle", { date: refillsDateShort.value }) : t("subscription.outOfCreditsTitleNoDate"),
				description: t("subscription.outOfCreditsDescription")
			};
			if (isMonthlyDepleted.value) return {
				title: hasRefillsDate.value ? t(isAnnualBilling.value ? "subscription.yearlyCreditsUsedUpTitle" : "subscription.monthlyCreditsUsedUpTitle", { date: refillsDateShort.value }) : t(isAnnualBilling.value ? "subscription.yearlyCreditsUsedUpTitleNoDate" : "subscription.monthlyCreditsUsedUpTitleNoDate"),
				description: t("subscription.monthlyCreditsUsedUpDescription")
			};
			return null;
		});
		async function refreshCredits() {
			const results = await Promise.allSettled([fetchBalance(), fetchStatus()]);
			for (const result of results) if (result.status === "rejected") throw result.reason;
			if (!pendingTopupNeedsRefresh()) return;
			if (!shouldUseWorkspaceBilling.value) return;
			const workspaceId = workspaceStore.activeWorkspaceId;
			const response = await readWorkspaceBillingEvents({
				page: 1,
				limit: 10
			});
			if (!response || workspaceStore.activeWorkspaceId !== workspaceId) return;
			const completedTopup = consumeCompletedTopup(response.events);
			if (completedTopup) {
				telemetry?.trackApiCreditTopupSucceeded();
				telemetry?.trackBillingEvent({
					operation: "topup",
					stage: "succeeded",
					outcome: "success",
					duration_ms: Date.now() - completedTopup.startedAtMs
				});
			}
		}
		let refreshRequested = false;
		let activeRefresh = null;
		async function refreshLatestCredits() {
			refreshRequested = true;
			if (activeRefresh) return activeRefresh;
			activeRefresh = (async () => {
				let lastError;
				while (refreshRequested) {
					refreshRequested = false;
					try {
						await refreshCredits();
						lastError = void 0;
					} catch (error) {
						lastError = error;
					}
				}
				if (lastError) throw lastError;
			})();
			try {
				await activeRefresh;
			} finally {
				activeRefresh = null;
			}
		}
		const handleRefresh = wrapWithErrorHandlingAsync(refreshLatestCredits);
		function handleAddCredits() {
			telemetry?.trackAddApiCreditButtonClicked({ source: "credits_panel" });
			showTopUpCreditsDialog({ source: paymentIntentSourceForAddCreditsClick("credits_panel") });
		}
		async function handleWindowFocus() {
			if (pendingTopupNeedsRefresh()) await handleRefresh();
		}
		useEventListener(window, "focus", () => void handleWindowFocus());
		watch(shouldUseWorkspaceBilling, (known) => {
			if (known && pendingTopupNeedsRefresh()) handleRefresh();
		});
		onMounted(handleRefresh);
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", {
				"data-billing-release": "1.60",
				"data-testid": "credits-tile",
				class: normalizeClass(unref(cn)("@container relative flex flex-col gap-6 rounded-2xl border bg-card px-6 py-5", __props.inactivePlan && "text-muted-foreground"))
			}, [
				createVNode(unref(Button_default), {
					variant: "muted-textonly",
					size: "icon-sm",
					class: "absolute top-4 right-4",
					loading: unref(isLoadingBalance),
					"aria-label": _ctx.$t("subscription.refreshCredits"),
					onClick: unref(handleRefresh)
				}, {
					default: withCtx(() => [..._cache[0] || (_cache[0] = [createBaseVNode("i", { class: "icon-[lucide--refresh-cw] text-muted-foreground" }, null, -1)])]),
					_: 1
				}, 8, [
					"loading",
					"aria-label",
					"onClick"
				]),
				createBaseVNode("div", _hoisted_1$1, [createBaseVNode("div", _hoisted_2$1, toDisplayString(_ctx.$t("subscription.totalCredits")), 1), unref(isLoadingBalance) ? (openBlock(), createBlock(unref(Skeleton_default), {
					key: 0,
					class: "h-8 w-32"
				})) : isBalanceUnavailable.value ? (openBlock(), createElementBlock(Fragment, { key: 1 }, [_cache[1] || (_cache[1] = createBaseVNode("span", {
					class: "text-2xl leading-none font-bold text-muted-foreground",
					"data-testid": "credits-total-unavailable"
				}, "—", -1)), createBaseVNode("span", _hoisted_3$1, [createBaseVNode("span", _hoisted_4$1, toDisplayString(_ctx.$t("profileMenu.balanceUnavailable")), 1), createVNode(unref(Button_default), {
					variant: "link",
					size: "link",
					class: "py-0 text-foreground underline",
					loading: isRetryingBalance.value,
					onClick: retryBalance
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingTab.tryAgain")), 1)]),
					_: 1
				}, 8, ["loading"])])], 64)) : (openBlock(), createElementBlock("div", _hoisted_5$1, [
					createBaseVNode("i", { class: normalizeClass(unref(cn)("icon-[lucide--coins] self-center", !__props.inactivePlan && "text-credit")) }, null, 2),
					createBaseVNode("span", _hoisted_6$1, toDisplayString(displayTotal.value), 1),
					createBaseVNode("span", _hoisted_7$1, toDisplayString(_ctx.$t("subscription.remaining")), 1)
				]))]),
				showBreakdown.value ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
					emptyStateNotice.value ? (openBlock(), createElementBlock("div", _hoisted_8$1, [_cache[2] || (_cache[2] = createBaseVNode("i", { class: "mt-0.5 icon-[lucide--info] text-foreground" }, null, -1)), createBaseVNode("div", _hoisted_9, [createBaseVNode("span", _hoisted_10, toDisplayString(emptyStateNotice.value.title), 1), createBaseVNode("span", _hoisted_11, toDisplayString(emptyStateNotice.value.description), 1)])])) : createCommentVNode("", true),
					showBar.value ? (openBlock(), createElementBlock("div", {
						key: 1,
						class: normalizeClass(unref(cn)("flex flex-col gap-2", isMonthlyDepleted.value && "opacity-30"))
					}, [
						createBaseVNode("div", _hoisted_12, [createBaseVNode("span", _hoisted_13, toDisplayString(allowanceLabel.value), 1), createBaseVNode("span", _hoisted_14, toDisplayString(refillsLabel.value), 1)]),
						createBaseVNode("div", {
							role: "progressbar",
							"aria-valuenow": usage.value.used,
							"aria-valuemin": 0,
							"aria-valuemax": creditPoolTotalCredits.value ?? 0,
							"aria-valuetext": monthlyUsageLabel.value,
							class: "h-2 w-full overflow-hidden rounded-full bg-accent"
						}, [createBaseVNode("div", {
							class: "h-full rounded-full bg-credit",
							style: normalizeStyle({ width: usedBarWidth.value })
						}, null, 4)], 8, _hoisted_15),
						createBaseVNode("div", _hoisted_16, [unref(isLoadingBalance) ? (openBlock(), createBlock(unref(Skeleton_default), {
							key: 0,
							class: "h-4 w-20 @max-[300px]:hidden"
						})) : (openBlock(), createElementBlock("span", _hoisted_17, toDisplayString(_ctx.$t("subscription.creditsUsed", { used: usedDisplay.value })), 1)), unref(isLoadingBalance) ? (openBlock(), createBlock(unref(Skeleton_default), {
							key: 2,
							class: "h-4 w-36"
						})) : (openBlock(), createElementBlock("span", _hoisted_18, [
							_cache[3] || (_cache[3] = createBaseVNode("i", { class: "icon-[lucide--coins] text-credit" }, null, -1)),
							createBaseVNode("span", _hoisted_19, toDisplayString(_ctx.$t("subscription.creditsLeftOfTotal", {
								remaining: monthlyRemainingDisplay.value,
								total: creditPoolTotalDisplay.value
							})), 1),
							createBaseVNode("span", _hoisted_20, toDisplayString(_ctx.$t("subscription.creditsLeftOfTotal", {
								remaining: monthlyRemainingCompact.value,
								total: creditPoolTotalCompact.value
							})), 1)
						]))])
					], 2)) : createCommentVNode("", true),
					_cache[6] || (_cache[6] = createBaseVNode("div", { class: "h-px w-full bg-border" }, null, -1)),
					createBaseVNode("div", _hoisted_21, [createBaseVNode("div", _hoisted_22, [createBaseVNode("span", _hoisted_23, [
						createTextVNode(toDisplayString(_ctx.$t("subscription.additionalCredits")) + " ", 1),
						createVNode(unref(Button_default), {
							tooltip: _ctx.$t("subscription.additionalCreditsTooltip"),
							variant: "muted-textonly",
							size: "icon-sm",
							"aria-label": _ctx.$t("subscription.additionalCreditsInfo")
						}, {
							default: withCtx(() => [..._cache[4] || (_cache[4] = [createBaseVNode("i", { class: "icon-[lucide--info]" }, null, -1)])]),
							_: 1
						}, 8, ["tooltip", "aria-label"]),
						isSpendingAdditional.value ? (openBlock(), createElementBlock("span", _hoisted_24, toDisplayString(_ctx.$t("subscription.additionalCreditsInUse")), 1)) : createCommentVNode("", true)
					]), unref(isLoadingBalance) ? (openBlock(), createBlock(unref(Skeleton_default), {
						key: 0,
						class: "h-4 w-12"
					})) : (openBlock(), createElementBlock("span", _hoisted_25, [_cache[5] || (_cache[5] = createBaseVNode("i", { class: "icon-[lucide--coins] text-credit" }, null, -1)), createTextVNode(" " + toDisplayString(displayPrepaid.value), 1)]))]), !isDurationUnknown.value ? (openBlock(), createElementBlock("span", _hoisted_26, toDisplayString(usedAfterAllowanceLabel.value), 1)) : createCommentVNode("", true)])
				], 64)) : showsInactivePlanState.value && !isBalanceUnavailable.value ? (openBlock(), createElementBlock(Fragment, { key: 1 }, [_cache[9] || (_cache[9] = createBaseVNode("div", { class: "h-px w-full bg-border" }, null, -1)), createBaseVNode("div", _hoisted_27, [createBaseVNode("div", _hoisted_28, [createBaseVNode("span", _hoisted_29, [createTextVNode(toDisplayString(_ctx.$t("subscription.additionalCredits")) + " ", 1), createVNode(unref(Button_default), {
					tooltip: _ctx.$t("subscription.additionalCreditsTooltip"),
					variant: "muted-textonly",
					size: "icon-sm",
					"aria-label": _ctx.$t("subscription.additionalCreditsInfo")
				}, {
					default: withCtx(() => [..._cache[7] || (_cache[7] = [createBaseVNode("i", { class: "icon-[lucide--info]" }, null, -1)])]),
					_: 1
				}, 8, ["tooltip", "aria-label"])]), createBaseVNode("span", _hoisted_30, [_cache[8] || (_cache[8] = createBaseVNode("i", { class: "icon-[lucide--coins]" }, null, -1)), createTextVNode(" " + toDisplayString(displayPrepaid.value), 1)])]), createBaseVNode("span", null, toDisplayString(inactiveCreditsNote.value), 1)])], 64)) : createCommentVNode("", true),
				addCredits.value.kind !== "hidden" || unref(paymentRecoveryAvailable) ? (openBlock(), createElementBlock("div", _hoisted_31, [
					createVNode(AddCreditsButton_default, {
						availability: addCredits.value,
						"reason-id": unref(refusalReasonId),
						variant: isOutOfCredits.value ? "inverted" : "secondary",
						size: "lg",
						class: normalizeClass(unref(cn)("w-full font-normal", !isOutOfCredits.value && "bg-muted text-foreground")),
						"data-dd-action-name": unref(BILLING_ACTION_NAME).addCreditsTile,
						onClick: handleAddCredits
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("subscription.addCredits")), 1)]),
						_: 1
					}, 8, [
						"availability",
						"reason-id",
						"variant",
						"class",
						"data-dd-action-name"
					]),
					createVNode(AddCreditsRefusalReason_default, {
						availability: addCredits.value,
						"reason-id": unref(refusalReasonId),
						class: "m-0 text-sm text-muted-foreground"
					}, null, 8, ["availability", "reason-id"]),
					unref(paymentRecoveryAvailable) ? (openBlock(), createBlock(unref(Button_default), {
						key: 0,
						variant: "secondary",
						size: "lg",
						class: "w-full font-normal",
						loading: unref(isUpdatingPayment),
						onClick: unref(updatePayment)
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("workspacePanel.billingStatus.updatePayment")), 1)]),
						_: 1
					}, 8, ["loading", "onClick"])) : createCommentVNode("", true),
					topUpCreditsUseNote.value ? (openBlock(), createElementBlock("span", _hoisted_32, toDisplayString(topUpCreditsUseNote.value), 1)) : createCommentVNode("", true)
				])) : createCommentVNode("", true)
			], 2);
		};
	}
});
// src/platform/billing/components/settings/CreditsPanel.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { key: 0 };
var _hoisted_2 = { class: "mb-2 text-2xl font-bold" };
var _hoisted_3 = {
	key: 1,
	class: "rounded-2xl border p-6"
};
var _hoisted_4 = { class: "mb-4 flex items-center justify-between" };
var _hoisted_5 = { class: "m-0 text-base font-semibold" };
var _hoisted_6 = {
	key: 3,
	class: "flex items-center justify-between"
};
var _hoisted_7 = { class: "m-0" };
var _hoisted_8 = {
	key: 5,
	class: "flex gap-2"
};
// src/platform/billing/components/settings/CreditsPanel.vue
var CreditsPanel_default = /* @__PURE__ */ defineComponent({
	__name: "CreditsPanel",
	props: { embedded: {
		type: Boolean,
		default: false
	} },
	setup(__props) {
		const { flags } = useFeatureFlags();
		const creditsTile = computed(() => flags.billingNewUxEnabled ? CreditsTile_default$1 : CreditsTile_default);
		const { buildDocsUrl, docsPaths } = useExternalLink();
		const { balance, manageSubscription } = useBillingContext();
		const telemetry = useTelemetry();
		const usageLogsTableRef = ref(null);
		watch(balance, (next, previous) => {
			if (!next || !previous) return;
			usageLogsTableRef.value?.refresh();
		});
		const handleCreditsHistoryClick = async () => {
			await manageSubscription();
		};
		const handleMessageSupport = () => {
			telemetry?.trackHelpResourceClicked({
				resource_type: "help_feedback",
				is_external: true,
				source: "credits_panel"
			});
			openSupportForm("billing");
		};
		const handleFaqClick = () => {
			window.open(buildDocsUrl("/tutorials/api-nodes/faq", {
				campaign: "credits_settings",
				includeLocale: true
			}), "_blank", "noopener,noreferrer");
		};
		const handleOpenPartnerNodesInfo = () => {
			window.open(buildDocsUrl(docsPaths.partnerNodesPricing, {
				campaign: "credits_settings",
				includeLocale: true
			}), "_blank", "noopener,noreferrer");
		};
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", { class: normalizeClass(unref(cn)("credits-container flex flex-col gap-4", __props.embedded ? "shrink-0" : "h-full")) }, [
				!__props.embedded ? (openBlock(), createElementBlock("div", _hoisted_1, [createBaseVNode("h2", _hoisted_2, toDisplayString(_ctx.$t("credits.credits")), 1), _cache[0] || (_cache[0] = createBaseVNode("div", { class: "my-4 border-t" }, null, -1))])) : createCommentVNode("", true),
				__props.embedded ? (openBlock(), createElementBlock("div", _hoisted_3, [createBaseVNode("div", _hoisted_4, [createBaseVNode("h3", _hoisted_5, toDisplayString(_ctx.$t("credits.workspaceCredits")), 1), createVNode(unref(Button_default), {
					variant: "secondary",
					size: "lg",
					onClick: handleCreditsHistoryClick
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("subscription.manageBilling")), 1)]),
					_: 1
				})]), (openBlock(), createBlock(resolveDynamicComponent(creditsTile.value), { class: "max-w-md" }))])) : (openBlock(), createBlock(resolveDynamicComponent(creditsTile.value), { key: 2 })),
				!__props.embedded ? (openBlock(), createElementBlock("div", _hoisted_6, [createBaseVNode("h3", _hoisted_7, toDisplayString(_ctx.$t("credits.activity")), 1), createVNode(unref(Button_default), {
					variant: "muted-textonly",
					onClick: handleCreditsHistoryClick
				}, {
					default: withCtx(() => [_cache[1] || (_cache[1] = createBaseVNode("i", { class: "icon-[lucide--arrow-up-right]" }, null, -1)), createTextVNode(" " + toDisplayString(_ctx.$t("credits.invoiceHistory")), 1)]),
					_: 1
				})])) : createCommentVNode("", true),
				!__props.embedded ? (openBlock(), createBlock(UsageLogsTable_default, {
					key: 4,
					ref_key: "usageLogsTableRef",
					ref: usageLogsTableRef
				}, null, 512)) : createCommentVNode("", true),
				!__props.embedded ? (openBlock(), createElementBlock("div", _hoisted_8, [
					createVNode(unref(Button_default), {
						variant: "muted-textonly",
						onClick: handleFaqClick
					}, {
						default: withCtx(() => [_cache[2] || (_cache[2] = createBaseVNode("i", { class: "icon-[lucide--circle-question-mark]" }, null, -1)), createTextVNode(" " + toDisplayString(_ctx.$t("credits.faqs")), 1)]),
						_: 1
					}),
					createVNode(unref(Button_default), {
						variant: "muted-textonly",
						onClick: handleOpenPartnerNodesInfo
					}, {
						default: withCtx(() => [_cache[3] || (_cache[3] = createBaseVNode("i", { class: "icon-[lucide--circle-question-mark]" }, null, -1)), createTextVNode(" " + toDisplayString(_ctx.$t("subscription.partnerNodesCredits")), 1)]),
						_: 1
					}),
					createVNode(unref(Button_default), {
						variant: "muted-textonly",
						onClick: handleMessageSupport
					}, {
						default: withCtx(() => [_cache[4] || (_cache[4] = createBaseVNode("i", { class: "icon-[lucide--messages-square]" }, null, -1)), createTextVNode(" " + toDisplayString(_ctx.$t("credits.messageSupport")), 1)]),
						_: 1
					})
				])) : createCommentVNode("", true)
			], 2);
		};
	}
});
export { UsageLogsTable_default as i, CreditsTile_default as n, CreditsTile_default$1 as r, CreditsPanel_default as t };
