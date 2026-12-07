import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, L as createCommentVNode, Lt as ref, P as computed, R as createElementBlock, Zt as toDisplayString, c as useRoute, l as useRouter, st as onMounted, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as comfy_logo_single_default } from "./comfy-logo-single-RaQXFHuB.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as AppSpinner_default } from "./AppSpinner-BRAmbZmL.js";
import { t as useAuthActions } from "./useAuthActions-Ck1KIQFH.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { t as useBillingCapabilities } from "./useBillingCapabilities-Bg_ipG6r.js";
import { t as useBillingContext } from "./useBillingContext-D5ZiGR-n.js";
import { t as useBillingUI } from "./useBillingUI-DOMMxmUz.js";
import { t as useErrorHandling } from "./useErrorHandling-ZZUipK13.js";
import { t as useSubscriptionDialog } from "./useSubscriptionDialog-elvv4Tun.js";
import { t as getPricingCheckoutSelection } from "./usePricingTableUrlLoader-DMAeowHn.js";
// src/platform/cloud/onboarding/CloudSubscriptionRedirectView.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex size-full items-center justify-center bg-secondary" };
var _hoisted_2 = { class: "flex flex-col items-center gap-4" };
var _hoisted_3 = ["alt"];
var _hoisted_4 = {
	key: 0,
	class: "font-inter text-base/normal font-normal text-foreground"
};
// src/platform/cloud/onboarding/CloudSubscriptionRedirectView.vue
var CloudSubscriptionRedirectView_default = /* @__PURE__ */ defineComponent({
	__name: "CloudSubscriptionRedirectView",
	setup(__props) {
		function isBillingCycle(value) {
			return value === "monthly" || value === "yearly";
		}
		function isCheckoutTierKey(value) {
			return [
				"standard",
				"creator",
				"pro"
			].includes(value);
		}
		function isPaidPersonalTierKey(value) {
			return isCheckoutTierKey(value) || value === "founder";
		}
		function firstQueryValue(value) {
			return (Array.isArray(value) ? value[0] : value) ?? null;
		}
		function subscribeLinkFrom(query) {
			const tierKey = firstQueryValue(query.tier);
			const cycle = firstQueryValue(query.cycle);
			const billingCycle = cycle && isBillingCycle(cycle) ? cycle : "monthly";
			if (tierKey === "team") {
				const stopId = firstQueryValue(query.stop);
				return stopId ? {
					tierKey,
					stopId,
					billingCycle
				} : null;
			}
			return tierKey && isPaidPersonalTierKey(tierKey) ? {
				tierKey,
				billingCycle
			} : null;
		}
		const { t } = useI18n();
		const route = useRoute();
		const router = useRouter();
		const { reportError } = useAuthActions();
		const { wrapWithErrorHandlingAsync } = useErrorHandling();
		const { showPricingTable } = useSubscriptionDialog();
		const { flags } = useFeatureFlags();
		const { permissions } = useBillingUI();
		const { canOpenPlans, hasResolvedCapabilities, initialize: initializeCapabilities, refresh: refreshCapabilities } = useBillingCapabilities();
		const { canAccessSubscriptionFeatures, isInitialized, teamCreditStops, initialize, fetchPlans, manageSubscription } = useBillingContext();
		const selectedTierKey = ref(null);
		const tierDisplayName = computed(() => {
			if (!selectedTierKey.value) return "";
			return {
				free: t("subscription.tiers.free.name"),
				standard: t("subscription.tiers.standard.name"),
				creator: t("subscription.tiers.creator.name"),
				pro: t("subscription.tiers.pro.name"),
				founder: t("subscription.tiers.founder.name")
			}[selectedTierKey.value];
		});
		const isTeamCheckout = ref(false);
		const planLabel = computed(() => isTeamCheckout.value ? t("subscription.teamPlan.name") : tierDisplayName.value);
		function personalPricingOptions(tierKey, billingCycle) {
			const options = {
				reason: "deep_link",
				sameTab: true,
				planMode: "personal"
			};
			return isCheckoutTierKey(tierKey) ? {
				...options,
				initialCheckout: {
					planMode: "personal",
					tierKey,
					billingCycle
				}
			} : options;
		}
		async function teamPricingOptions(stopId, billingCycle) {
			if (!teamCreditStops.value) await fetchPlans().catch(reportError);
			return {
				reason: "deep_link",
				sameTab: true,
				planMode: "team",
				initialCheckout: getPricingCheckoutSelection("team", stopId, billingCycle, teamCreditStops.value)
			};
		}
		async function leftWithoutPlans() {
			if (!flags.billingNewUxEnabled) {
				if (!canAccessSubscriptionFeatures.value) return false;
				await manageSubscription();
				return true;
			}
			await initializeCapabilities();
			if (!hasResolvedCapabilities.value) await refreshCapabilities();
			if (canOpenPlans.value) return false;
			await router.replace("/");
			return canAccessSubscriptionFeatures.value || permissions.value.canManageSubscription;
		}
		const runRedirect = wrapWithErrorHandlingAsync(async () => {
			const link = subscribeLinkFrom(route.query);
			if (!link) {
				await router.push("/");
				return;
			}
			if (link.tierKey === "team") isTeamCheckout.value = true;
			else selectedTierKey.value = link.tierKey;
			if (!isInitialized.value) await initialize();
			if (await leftWithoutPlans()) return;
			showPricingTable(link.tierKey === "team" ? await teamPricingOptions(link.stopId, link.billingCycle) : personalPricingOptions(link.tierKey, link.billingCycle));
		}, reportError);
		onMounted(() => {
			document.getElementById("splash-loader")?.remove();
			runRedirect();
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [createBaseVNode("div", _hoisted_2, [
				createBaseVNode("img", {
					src: comfy_logo_single_default,
					alt: unref(t)("g.comfyOrgLogoAlt"),
					class: "size-16"
				}, null, 8, _hoisted_3),
				planLabel.value ? (openBlock(), createElementBlock("p", _hoisted_4, toDisplayString(unref(t)("subscription.subscribeTo", { plan: planLabel.value })), 1)) : createCommentVNode("", true),
				planLabel.value ? (openBlock(), createBlock(AppSpinner_default, {
					key: 1,
					class: "size-8"
				})) : createCommentVNode("", true),
				planLabel.value ? (openBlock(), createBlock(unref(Button_default), {
					key: 2,
					as: "a",
					href: "/",
					variant: "link"
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("cloudOnboarding.skipToCloudApp")), 1)]),
					_: 1
				})) : createCommentVNode("", true)
			])]);
		};
	}
});
export { CloudSubscriptionRedirectView_default as default };
