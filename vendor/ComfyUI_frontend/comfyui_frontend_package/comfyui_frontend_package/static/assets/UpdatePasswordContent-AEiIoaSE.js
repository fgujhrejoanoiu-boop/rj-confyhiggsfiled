import "./rolldown-runtime-BRpiWFbD.js";
import { E as withModifiers, Et as withCtx, G as defineComponent, H as createTextVNode, Kt as unref, Lt as ref, R as createElementBlock, U as createVNode, Zt as toDisplayString, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useForm } from "./zodTypedSchema-DTzQct9j.js";
import { t as PasswordFields_default } from "./PasswordFields-CqOP7lwY.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as AUTH_ERROR_CODES_MAP_DO_NOT_USE_INTERNALLY, x as FirebaseError } from "./vendor-firebase-fr9S0oI4.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { t as useAuthActions } from "./useAuthActions-Ck1KIQFH.js";
import { t as useErrorHandling } from "./useErrorHandling-ZZUipK13.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { r as useDialogService } from "./dialogService-BYfPDCyq.js";
import { i as useAuthStore } from "./authStore-DmAXxuET.js";
import { i as updatePasswordSchema } from "./signInSchema-DC042Oe9.js";
// src/composables/auth/useUpdatePassword.ts
/**
* Password update with recovery from Firebase auth/requires-recent-login:
* the user is asked to confirm, signed out, sent through `requestSignIn`,
* and the update is retried after a successful sign-in.
*/
function useUpdatePassword(requestSignIn) {
	const authStore = useAuthStore();
	const toast = useToast();
	const dialogService = useDialogService();
	const { wrapWithErrorHandlingAsync } = useErrorHandling();
	const { reportError } = useAuthActions();
	return wrapWithErrorHandlingAsync(async (newPassword) => {
		await authStore.updatePassword(newPassword);
		toast.success(t("auth.passwordUpdate.success"), {
			description: t("auth.passwordUpdate.successDetail"),
			duration: 5e3
		});
	}, reportError, void 0, [{
		shouldHandle: (error) => error instanceof FirebaseError && error.code === AUTH_ERROR_CODES_MAP_DO_NOT_USE_INTERNALLY.CREDENTIAL_TOO_OLD_LOGIN_AGAIN,
		recover: async (_error, retry, args) => {
			if (!await dialogService.confirm({
				title: t("auth.reauthRequired.title"),
				message: t("auth.reauthRequired.message"),
				type: "default"
			})) return;
			await authStore.logout();
			if (await requestSignIn()) await retry(...args);
		}
	}]);
}
// src/components/dialog/content/UpdatePasswordContent.vue
var UpdatePasswordContent_default = /* @__PURE__ */ defineComponent({
	__name: "UpdatePasswordContent",
	props: {
		requestSignIn: { type: Function },
		onSuccess: { type: Function }
	},
	setup(__props) {
		const updatePassword = useUpdatePassword(__props.requestSignIn);
		const loading = ref(false);
		const { handleSubmit } = useForm({
			validationSchema: updatePasswordSchema,
			initialValues: {
				password: "",
				confirmPassword: ""
			}
		});
		const onSubmit = handleSubmit(async ({ password }) => {
			loading.value = true;
			try {
				await updatePassword(password);
				__props.onSuccess();
			} finally {
				loading.value = false;
			}
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("form", {
				"data-testid": "update-password-dialog",
				class: "flex w-96 flex-col gap-6",
				onSubmit: _cache[0] || (_cache[0] = withModifiers((...args) => unref(onSubmit) && unref(onSubmit)(...args), ["prevent"]))
			}, [createVNode(PasswordFields_default), createVNode(unref(Button_default), {
				type: "submit",
				class: "mt-4 h-10",
				loading: loading.value
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(_ctx.$t("userSettings.updatePassword")), 1)]),
				_: 1
			}, 8, ["loading"])], 32);
		};
	}
});
export { UpdatePasswordContent_default as default };
