import "./rolldown-runtime-BRpiWFbD.js";
import { x as FirebaseError } from "./vendor-firebase-fr9S0oI4.js";
import { Lt as ref } from "./vendor-vue-core-xxWoVcO6.js";
import { c as severityForAuthError, o as authErrorMessage, s as classifyAuthError } from "./api-DTnuz4nY.js";
import { t as useErrorHandling } from "./useErrorHandling-ZZUipK13.js";
import { f as t, l as st } from "./i18n-OvyeX6hR.js";
import { zt as main_default } from "./main-CA5XIWnE.js";
import { s as presentSsoRequired } from "./teamWorkspaceStore-CSah9ulw.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import "./storageIO-BoX-YI3j.js";
import "./workflowService-D_zplbSg.js";
import "./workflowStore-m2IvrHtU.js";
import "./dialogService-BYfPDCyq.js";
import { i as useAuthStore, r as SsoRequiredAuthError } from "./authStore-DmAXxuET.js";
// src/composables/auth/useAuthActions.ts
/**
* The app's own auth.errors table, read through vue-i18n at resolution time.
* The key set is the app's, so a code added to main.json renders without the
* package having to know it.
*/
var localizedAuthErrorCopy = () => ({
	...Object.fromEntries(Object.keys(main_default.auth.errors).map((key) => [key, st(`auth.errors.${key}`, t("auth.errors.generic"))])),
	generic: t("auth.errors.generic"),
	signupBlocked: st("auth.errors.signupBlocked", t("auth.errors.generic"))
});
var isPopupTakenOverByDesktop = (classification) => !!window.__comfyDesktop2 && classification.kind === "popup-dismissed" && classification.code === "auth/popup-blocked";
/**
* Service for Firebase Auth actions.
* All actions are wrapped with error handling.
* @returns {Object} - Object containing all Firebase Auth actions
*/
var useAuthActions = () => {
	const authStore = useAuthStore();
	const toast = useToast();
	const { wrapWithErrorHandlingAsync, toastErrorHandler } = useErrorHandling();
	const accessError = ref(false);
	const reportAuthFlowError = (authAction) => (error) => {
		useTelemetry()?.trackAuthFailed({
			error_code: error instanceof FirebaseError ? error.code : "unknown",
			auth_action: authAction
		});
		reportError(error);
	};
	/** Sends an account its SSO organization refused to SSO instead of a failure toast. */
	const presentSsoRefusal = (error) => {
		const presented = presentSsoRequired("customer_create", {
			email: authStore.userEmail ?? void 0,
			organizationId: error.organizationId
		});
		if (presented) authStore.logout().catch(toastErrorHandler);
		return presented;
	};
	const reportError = (error) => {
		if (error instanceof SsoRequiredAuthError && presentSsoRefusal(error)) return;
		const classification = classifyAuthError(error);
		if (isPopupTakenOverByDesktop(classification)) {
			toast.info(t("auth.desktopHost.continueInBrowser"), { duration: 6e3 });
			return;
		}
		const kind = severityForAuthError(classification);
		const notify = (description) => toast[kind](t(`g.${kind}`), { description });
		if (classification.kind === "unauthorized-domain") {
			accessError.value = true;
			notify(t("toastMessages.unauthorizedDomain", {
				domain: window.location.hostname,
				email: "support@comfy.org"
			}));
		} else if (classification.kind !== "unknown") notify(authErrorMessage(classification, localizedAuthErrorCopy()));
		else if (error instanceof FirebaseError) toast.error(t("g.error"), { description: st(`auth.errors.${error.code}`, t("auth.errors.generic")) });
		else toastErrorHandler(error);
	};
	/** `beforeSignOut` runs once unsaved work is settled; false keeps the user signed in. */
	const logout = wrapWithErrorHandlingAsync(async ({ beforeSignOut, signInPath = "/cloud/login" } = {}) => {
		if (beforeSignOut && !await beforeSignOut()) return false;
		await authStore.logout();
		toast.success(t("auth.signOut.success"), {
			description: t("auth.signOut.successDetail"),
			duration: 5e3
		});
		return true;
	}, reportError);
	const sendPasswordReset = wrapWithErrorHandlingAsync(async (email) => {
		await authStore.sendPasswordReset(email);
		toast.success(t("auth.login.passwordResetSent"), {
			description: t("auth.login.passwordResetSentDetail"),
			duration: 5e3
		});
		return true;
	}, reportAuthFlowError("password_reset"));
	const signInWithGoogle = async (options) => await wrapWithErrorHandlingAsync(async () => await authStore.loginWithGoogle(options), reportAuthFlowError(options?.isNewUser ? "google_sign_up" : "google_sign_in"))();
	const signInWithGithub = async (options) => await wrapWithErrorHandlingAsync(async () => await authStore.loginWithGithub(options), reportAuthFlowError(options?.isNewUser ? "github_sign_up" : "github_sign_in"))();
	return {
		logout,
		sendPasswordReset,
		signInWithGoogle,
		signInWithGithub,
		signInWithEmail: wrapWithErrorHandlingAsync(async (email, password) => {
			return await authStore.login(email, password);
		}, reportAuthFlowError("email_sign_in")),
		signUpWithEmail: wrapWithErrorHandlingAsync(async (email, password, turnstileToken) => {
			return await authStore.register(email, password, turnstileToken);
		}, reportAuthFlowError("email_sign_up")),
		accessError,
		reportError
	};
};
export { useAuthActions as t };
