import "./rolldown-runtime-BRpiWFbD.js";
import { Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, L as createCommentVNode, O as Fragment, P as computed, R as createElementBlock, Zt as toDisplayString, c as useRoute, it as onBeforeUnmount, l as useRouter, t as RouterLink, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { a as isDesktopLoginRedemptionSettled, n as desktopLoginRedemptionStatus, o as releaseDesktopLoginRedemptionStatus, r as hasPendingDesktopLoginCode, s as restoreShownDesktopLoginRedemptionStatus, t as claimDesktopLoginRedemptionStatus } from "./desktopLoginRedemption-CQDcz5lG.js";
// src/platform/cloud/onboarding/CloudDesktopLoginView.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex h-full items-center justify-center p-6" };
var _hoisted_2 = { class: "max-w-[100vw] text-center lg:w-[500px]" };
var _hoisted_3 = { class: "mb-3 text-xl text-foreground" };
var _hoisted_4 = { class: "mb-5 text-muted-foreground" };
var _hoisted_5 = {
	role: "status",
	class: "sr-only"
};
// src/platform/cloud/onboarding/CloudDesktopLoginView.vue
var CloudDesktopLoginView_default = /* @__PURE__ */ defineComponent({
	__name: "CloudDesktopLoginView",
	setup(__props) {
		const { t } = useI18n();
		const route = useRoute();
		const router = useRouter();
		claimDesktopLoginRedemptionStatus();
		if (!hasPendingDesktopLoginCode() && desktopLoginRedemptionStatus.value === "idle" && !restoreShownDesktopLoginRedemptionStatus()) router.replace({
			path: "/",
			query: route.query,
			hash: route.hash
		});
		const isSettled = computed(() => isDesktopLoginRedemptionSettled(desktopLoginRedemptionStatus.value));
		onBeforeUnmount(releaseDesktopLoginRedemptionStatus);
		const isDeclined = computed(() => desktopLoginRedemptionStatus.value === "declined");
		const copy = computed(() => {
			switch (desktopLoginRedemptionStatus.value) {
				case "redeeming": return {
					heading: t("desktopLogin.redeemingSummary"),
					detail: t("desktopLogin.redeemingDetail")
				};
				case "redeemed": return {
					heading: t("desktopLogin.successSummary"),
					detail: t("desktopLogin.successDetail")
				};
				case "failed": return {
					heading: t("desktopLogin.failedSummary"),
					detail: t("desktopLogin.failedDetail")
				};
				case "expired": return {
					heading: t("desktopLogin.expiredSummary"),
					detail: t("desktopLogin.expiredDetail")
				};
				case "declined": return {
					heading: t("desktopLogin.declinedSummary"),
					detail: t("desktopLogin.declinedDetail")
				};
				case "sso_unavailable": return {
					heading: t("desktopLogin.ssoUnavailableSummary"),
					detail: t("desktopLogin.ssoUnavailableDetail")
				};
				default: return {
					heading: t("desktopLogin.approvalPendingSummary"),
					detail: t("desktopLogin.approvalPendingDetail")
				};
			}
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [createBaseVNode("div", _hoisted_2, [
				createBaseVNode("h2", _hoisted_3, toDisplayString(copy.value.heading), 1),
				createBaseVNode("p", _hoisted_4, toDisplayString(copy.value.detail), 1),
				createBaseVNode("p", _hoisted_5, [isDeclined.value ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [createTextVNode(toDisplayString(copy.value.heading) + " " + toDisplayString(copy.value.detail), 1)], 64)) : createCommentVNode("", true)]),
				isSettled.value ? (openBlock(), createBlock(unref(RouterLink), {
					key: 0,
					to: {
						path: "/",
						query: unref(route).query,
						hash: unref(route).hash
					},
					class: "text-sm text-blue-400 no-underline"
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("desktopLogin.continueToCloud")), 1)]),
					_: 1
				}, 8, ["to"])) : createCommentVNode("", true)
			])]);
		};
	}
});
export { CloudDesktopLoginView_default as default };
