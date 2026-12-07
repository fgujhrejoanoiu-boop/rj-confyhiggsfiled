import "./rolldown-runtime-BRpiWFbD.js";
import { Bt as shallowRef, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Kt as unref, L as createCommentVNode, P as computed, R as createElementBlock, U as createVNode, Zt as toDisplayString, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as useBillingContext } from "./useBillingContext-D5ZiGR-n.js";
import { t as useErrorHandling } from "./useErrorHandling-ZZUipK13.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { t as AppDialogPanel_default } from "./AppDialogPanel-CAdgkyC8.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as useBillingCapabilities } from "./useBillingCapabilities-Bg_ipG6r.js";
import { r as useDialogService } from "./dialogService-BYfPDCyq.js";
import { t as useDialogStore } from "./dialogStore-Ddforclw.js";
// src/platform/billing/components/SubscriptionPausedDialog.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "m-0 font-inter text-sm text-muted-foreground" };
var _hoisted_2 = {
	key: 0,
	class: "icon-[lucide--loader-circle] animate-spin motion-reduce:animate-none"
};
// src/platform/billing/components/SubscriptionPausedDialog.vue
var SubscriptionPausedDialog_default = /* @__PURE__ */ defineComponent({
	__name: "SubscriptionPausedDialog",
	props: {
		canManage: { type: Boolean },
		status: {},
		isUpdatingPayment: {
			type: Boolean,
			default: false
		},
		onClose: { type: Function },
		onUpdatePayment: { type: Function }
	},
	setup(__props) {
		const titleKey = computed(() => __props.status === "payment_failed" ? __props.canManage ? "subscription.paymentRecovery.paymentFailedOwnerTitle" : "subscription.paymentRecovery.paymentFailedMemberTitle" : "subscription.paymentRecovery.title");
		const descriptionKey = computed(() => __props.canManage ? __props.status === "payment_failed" ? "subscription.paymentRecovery.paymentFailedOwnerDescription" : "subscription.paymentRecovery.ownerDescription" : __props.status === "payment_failed" ? "subscription.paymentRecovery.paymentFailedMemberDescription" : "subscription.paymentRecovery.memberDescription");
		return (_ctx, _cache) => {
			return openBlock(), createBlock(AppDialogPanel_default, {
				size: "compact",
				class: "w-90 max-w-full",
				onClose: __props.onClose
			}, {
				title: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t(titleKey.value)), 1)]),
				footer: withCtx(() => [createVNode(unref(Button_default), {
					variant: __props.canManage ? "inverted" : "secondary",
					size: "lg",
					disabled: __props.canManage && __props.isUpdatingPayment,
					onClick: _cache[0] || (_cache[0] = ($event) => __props.canManage ? __props.onUpdatePayment() : __props.onClose())
				}, {
					default: withCtx(() => [__props.canManage && __props.isUpdatingPayment ? (openBlock(), createElementBlock("i", _hoisted_2)) : createCommentVNode("", true), createTextVNode(" " + toDisplayString(_ctx.$t(__props.canManage ? "subscription.paymentRecovery.ownerCta" : "subscription.paymentRecovery.memberCta")), 1)]),
					_: 1
				}, 8, ["variant", "disabled"])]),
				default: withCtx(() => [createBaseVNode("p", _hoisted_1, toDisplayString(_ctx.$t(descriptionKey.value)), 1)]),
				_: 1
			}, 8, ["onClose"]);
		};
	}
});
// src/platform/billing/composables/usePaymentRecoveryDialog.ts
var DIALOG_KEY = "subscription-paused";
var paymentPortalRequest = shallowRef(null);
/** Whether the server refused top-up because a subscription payment is past due. */
function isTopUpDeniedPastDue(denial) {
	return denial === "payment_past_due";
}
/** Opens the Update payment dialog, offering the portal only with `can_manage_billing`. */
function usePaymentRecoveryDialog() {
	const { manageSubscription } = useBillingContext();
	const { canManageBilling, paymentRecoveryAvailable, runWorkflowsDenial, refresh: refreshCapabilities } = useBillingCapabilities();
	const dialogService = useDialogService();
	const dialogStore = useDialogStore();
	const { toastErrorHandler } = useErrorHandling();
	const isUpdatingPayment = computed(() => paymentPortalRequest.value !== null);
	const runDeniedPaymentPastDue = computed(() => runWorkflowsDenial.value === "payment_past_due");
	const paymentRecoveryLock = computed(() => paymentRecoveryAvailable.value ? "owner" : runDeniedPaymentPastDue.value ? "member" : null);
	function closePaymentRecoveryDialog() {
		dialogStore.closeDialog({ key: DIALOG_KEY });
	}
	function showUpdatingPayment(isUpdatingPayment) {
		dialogStore.updateDialog({
			key: DIALOG_KEY,
			contentProps: { isUpdatingPayment }
		});
	}
	async function requestPaymentPortal() {
		try {
			return await manageSubscription();
		} catch (error) {
			reportError(error, {
				surface: "billing",
				errorType: "payment_recovery_portal_failure"
			});
			toastErrorHandler(error);
			return {
				ok: false,
				reason: "failed"
			};
		}
	}
	async function openPaymentPortal() {
		showUpdatingPayment(true);
		const outcome = await requestPaymentPortal();
		showUpdatingPayment(false);
		if (outcome.ok) closePaymentRecoveryDialog();
		return outcome;
	}
	/** Opens the billing portal once at a time; the dialog closes only when the portal opened. */
	function updatePayment() {
		paymentPortalRequest.value ??= openPaymentPortal().finally(() => {
			paymentPortalRequest.value = null;
		});
		return paymentPortalRequest.value;
	}
	async function updatePaymentFromDialog(onPortalOpened) {
		if ((await updatePayment()).ok) onPortalOpened?.();
	}
	/** `onPortalOpened` runs each time the billing portal opens from this dialog. */
	function showPaymentRecoveryDialog(onPortalOpened) {
		return dialogService.showLayoutDialog({
			key: DIALOG_KEY,
			component: SubscriptionPausedDialog_default,
			props: {
				canManage: canManageBilling.value,
				status: "payment_failed",
				isUpdatingPayment: isUpdatingPayment.value,
				onClose: closePaymentRecoveryDialog,
				onUpdatePayment: () => updatePaymentFromDialog(onPortalOpened)
			},
			dialogComponentProps: { headless: true }
		});
	}
	return {
		showPaymentRecoveryDialog,
		updatePayment,
		isUpdatingPayment,
		paymentRecoveryLock,
		refreshCapabilities
	};
}
export { usePaymentRecoveryDialog as n, isTopUpDeniedPastDue as t };
