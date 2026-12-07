import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, Lt as ref, P as computed, Zt as toDisplayString, ct as onUnmounted, st as onMounted, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as BILLING_ACTION_NAME } from "./billingActionNames-DGXsWsp3.js";
import { $n as useBreakpoints, Hn as breakpointsTailwind } from "./vendor-reka-ui-CdjMsLQH.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as useSubscriptionPaywall } from "./useSubscriptionPaywall-CtBVC7SM.js";
import { t as useRunButtonTelemetry } from "./useRunButtonTelemetry-DrRLinwY.js";
import { t as useBillingContext } from "./useBillingContext-D5ZiGR-n.js";
import { t as useBillingUI } from "./useBillingUI-DOMMxmUz.js";
import { r as pendingServerFact } from "./currentUserAccess-C16fB32U.js";
// src/platform/billing/subscription/composables/useSubscribeCtaPresence.ts
var mountedPrompts = ref(0);
/**
* Registers a mounted Run-slot subscribe prompt for the caller's lifetime.
* The billing flag alone is not evidence a prompt is on screen — builder
* mode unmounts the actionbar, Linear mode needs outputs, and the wrapper
* withholds the prompt for sales-managed and payment-recovery states — so
* anything yielding to the prompt must key on real presence.
*/
function registerSubscribeToRunPrompt() {
	onMounted(() => {
		mountedPrompts.value += 1;
	});
	onUnmounted(() => {
		mountedPrompts.value = Math.max(0, mountedPrompts.value - 1);
	});
}
/** Whether any Run-slot subscribe prompt is currently on screen. */
function useSubscribeToRunPromptPresence() {
	return computed(() => mountedPrompts.value > 0);
}
// src/platform/billing/subscription/utils/subscribeToRunDialogOptions.ts
/** Subscribe to Run paywall options; flags locked credits for a funded account with no plan. */
function subscribeToRunDialogOptions(facts) {
	return {
		reason: "subscribe_to_run",
		...pendingServerFact("BE-24447", facts.hasFunds === true && (facts.subscriptionState === "never_subscribed" || facts.subscriptionState === "ended")) && { creditsLocked: true }
	};
}
// src/platform/billing/subscription/components/SubscribeToRun.vue
var SubscribeToRun_default = /* @__PURE__ */ defineComponent({
	__name: "SubscribeToRun",
	setup(__props) {
		const { t } = useI18n();
		registerSubscribeToRunPrompt();
		const isMdOrLarger = useBreakpoints(breakpointsTailwind).greaterOrEqual("md");
		const { permissions } = useBillingUI();
		const { subscription, subscriptionState } = useBillingContext();
		const { showSubscriptionDialog } = useSubscriptionPaywall();
		const { trackRunButton } = useRunButtonTelemetry();
		const canResubscribe = computed(() => permissions.value.canManageSubscription);
		const buttonLabel = computed(() => {
			if (!canResubscribe.value) return t("subscription.inactive.runLabel");
			return isMdOrLarger.value ? t("subscription.subscribeToRunFull") : t("subscription.subscribeToRun");
		});
		const buttonTooltip = computed(() => canResubscribe.value ? t("subscription.subscribeToRunFull") : t("subscription.inactive.memberRunTooltip"));
		function handleSubscribeToRun() {
			showSubscriptionDialog(subscribeToRunDialogOptions({
				subscriptionState: subscriptionState.value,
				hasFunds: subscription.value?.hasFunds
			}));
		}
		return (_ctx, _cache) => {
			return openBlock(), createBlock(unref(Button_default), {
				tooltip: buttonTooltip.value,
				"tooltip-side": "bottom",
				class: "subscribe-to-run-button h-8 gap-1.5 rounded-lg px-4",
				variant: "subscribe",
				size: "unset",
				"data-testid": "subscribe-to-run-button",
				"data-dd-action-name": unref(BILLING_ACTION_NAME).subscribeToRun,
				onClick: handleSubscribeToRun
			}, {
				default: withCtx(() => [_cache[0] || (_cache[0] = createBaseVNode("i", { class: "icon-[lucide--lock]" }, null, -1)), createTextVNode(" " + toDisplayString(buttonLabel.value), 1)]),
				_: 1
			}, 8, ["tooltip", "data-dd-action-name"]);
		};
	}
});
export { subscribeToRunDialogOptions as n, useSubscribeToRunPromptPresence as r, SubscribeToRun_default as t };
