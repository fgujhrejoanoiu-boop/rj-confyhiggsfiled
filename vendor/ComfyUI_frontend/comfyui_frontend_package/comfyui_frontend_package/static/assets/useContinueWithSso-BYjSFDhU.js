import "./rolldown-runtime-BRpiWFbD.js";
import { Lt as ref, P as computed, l as useRouter } from "./vendor-vue-core-xxWoVcO6.js";
import { a as ssoStartUrl, t as SSO_ENTRY_OPEN_QUERY } from "./ssoEntryQuery-BTIBPvEc.js";
import { t as useErrorHandling } from "./useErrorHandling-ZZUipK13.js";
import { a as trackSsoContinueClicked, n as useAuthStoreAccess } from "./authStoreAccess-rKrdW6_E.js";
// src/platform/auth/sso/ssoReturnPath.ts
var SPA_ONLY_CONSENT_PATH = "/oauth/consent";
var SERVED_CONSENT_PATH = "/cloud/oauth/consent";
/**
* The path SSO's callback can land on with a full page load. The server
* serves the consent page only at `/cloud/oauth/consent`, which the SPA then
* redirects; a direct `/oauth/consent` load gets a 404. Remove together with
* that redirect route once BE-4146 serves `/oauth/consent`.
*/
function toSsoReturnPath(fullPath) {
	const url = new URL(fullPath, "http://sso.invalid");
	if (url.pathname.replace(/\/+$/, "") !== SPA_ONLY_CONSENT_PATH) return fullPath;
	return `${SERVED_CONSENT_PATH}${url.search}${url.hash}`;
}
// src/platform/auth/sso/useContinueWithSso.ts
/** Signs out of Firebase and leaves for the refusing organization's SSO. */
function useContinueWithSso(context) {
	const router = useRouter();
	const authStore = useAuthStoreAccess();
	const { toastErrorHandler } = useErrorHandling();
	const knownEmail = computed(() => context().email ?? authStore.userEmail);
	const leaving = ref(false);
	/** The SSO start URL, or undefined when the sign-in page must ask for an email. */
	function ssoDestination() {
		const { returnTo, organizationId } = context();
		const back = {
			returnTo: toSsoReturnPath(returnTo ?? router.currentRoute.value.fullPath),
			origin: window.location.origin
		};
		if (organizationId) return ssoStartUrl({
			organizationId,
			email: knownEmail.value ?? void 0,
			...back
		});
		if (!knownEmail.value) return void 0;
		return ssoStartUrl({
			email: knownEmail.value,
			...back
		});
	}
	async function continueWithSso() {
		leaving.value = true;
		const ssoTarget = ssoDestination();
		const target = ssoTarget ?? router.resolve({
			name: "cloud-login",
			query: SSO_ENTRY_OPEN_QUERY
		}).href;
		try {
			if (authStore.currentUser) await authStore.logout();
		} catch (error) {
			leaving.value = false;
			toastErrorHandler(error);
			return;
		}
		if (ssoTarget) trackSsoContinueClicked("cloud_app");
		window.location.assign(target);
	}
	return {
		knownEmail,
		leaving,
		continueWithSso
	};
}
export { toSsoReturnPath as n, useContinueWithSso as t };
