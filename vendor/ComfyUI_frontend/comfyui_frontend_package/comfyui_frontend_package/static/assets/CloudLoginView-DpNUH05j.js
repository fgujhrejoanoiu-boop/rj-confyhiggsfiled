import "./rolldown-runtime-BRpiWFbD.js";
import { E as withModifiers, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, U as createVNode, Zt as toDisplayString, c as useRoute, et as mergeProps, l as useRouter, mt as resolveComponent, t as RouterLink, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { t as omit } from "./omit-LTwel6GD.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { r as readSsoError } from "./ssoEntryQuery-BTIBPvEc.js";
import { s as ssoFailureReason } from "./telemetry-9npY_Iva.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as Message_default } from "./Message-DabkmWOI.js";
import { t as useAuthActions } from "./useAuthActions-Ck1KIQFH.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { c as trackSsoSignInFailed } from "./authStoreAccess-rKrdW6_E.js";
import { n as Field, r as useForm } from "./zodTypedSchema-DTzQct9j.js";
import { n as FieldError_default, r as Field_default, t as FieldLabel_default } from "./FieldLabel-C4Mxfbgx.js";
import { t as Input_default } from "./Input-D7kAYU0d.js";
import { t as AppPasswordInput_default } from "./AppPasswordInput-DsJBFf1g.js";
import { n as CLOUD_AUTH_LABEL_CLASS, r as CLOUD_AUTH_LINK_BUTTON_CLASS, t as CLOUD_AUTH_FIELD_CLASS } from "./authClasses-BICQFPM4.js";
import { n as signInSchema } from "./signInSchema-DC042Oe9.js";
import { i as useAuthStore } from "./authStore-DmAXxuET.js";
import { a as CloudSocialAuthButtons_default, i as CloudSsoRequiredNotice_default, n as useSsoSignIn, r as isSsoBusy, t as useCloudAuthPage } from "./useCloudAuthPage-CREicf-6.js";
import { o as readSsoHint } from "./cloudWebSessionStore-CEd_r6v0.js";
import { n as useRemoteConfigStore } from "./remoteConfigStore-ClYoBq9k.js";
// src/platform/cloud/onboarding/components/CloudSignInForm.vue?vue&type=script&setup=true&lang.ts
var emailInputId$1 = "cloud-sign-in-email";
// src/platform/cloud/onboarding/components/CloudSignInForm.vue
var CloudSignInForm_default = /* @__PURE__ */ defineComponent({
	__name: "CloudSignInForm",
	props: {
		authError: {},
		busy: {
			type: Boolean,
			default: false
		}
	},
	emits: ["submit"],
	setup(__props, { emit: __emit }) {
		const authStore = useAuthStore();
		const loading = computed(() => authStore.loading);
		const { t } = useI18n();
		const emit = __emit;
		const { handleSubmit, meta } = useForm({
			validationSchema: signInSchema,
			initialValues: {
				email: "",
				password: ""
			}
		});
		const onSubmit = handleSubmit((values) => emit("submit", values));
		return (_ctx, _cache) => {
			const _component_router_link = resolveComponent("router-link");
			return openBlock(), createElementBlock("form", {
				class: "flex flex-col gap-6",
				onSubmit: _cache[0] || (_cache[0] = withModifiers((...args) => unref(onSubmit) && unref(onSubmit)(...args), ["prevent"]))
			}, [
				createVNode(unref(Field), { name: "email" }, {
					default: withCtx(({ componentField, errors }) => [createVNode(unref(Field_default), { "data-invalid": !!errors.length }, {
						default: withCtx(() => [
							createVNode(unref(FieldLabel_default), {
								for: emailInputId$1,
								class: normalizeClass(unref(CLOUD_AUTH_LABEL_CLASS))
							}, {
								default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("auth.login.emailLabel")), 1)]),
								_: 1
							}, 8, ["class"]),
							createVNode(unref(Input_default), mergeProps(componentField, {
								id: emailInputId$1,
								autocomplete: "email",
								class: unref(CLOUD_AUTH_FIELD_CLASS),
								type: "text",
								placeholder: unref(t)("auth.login.emailPlaceholder"),
								"aria-invalid": !!errors.length
							}), null, 16, [
								"class",
								"placeholder",
								"aria-invalid"
							]),
							errors.length ? (openBlock(), createBlock(unref(FieldError_default), {
								key: 0,
								errors
							}, null, 8, ["errors"])) : createCommentVNode("", true)
						]),
						_: 2
					}, 1032, ["data-invalid"])]),
					_: 1
				}),
				createVNode(unref(Field), { name: "password" }, {
					default: withCtx(({ componentField, errors }) => [createVNode(unref(Field_default), { "data-invalid": !!errors.length }, {
						default: withCtx(() => [
							createVNode(unref(FieldLabel_default), {
								for: "cloud-sign-in-password",
								class: normalizeClass(unref(CLOUD_AUTH_LABEL_CLASS))
							}, {
								default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("auth.login.passwordLabel")), 1)]),
								_: 1
							}, 8, ["class"]),
							createVNode(AppPasswordInput_default, mergeProps(componentField, {
								id: "cloud-sign-in-password",
								autocomplete: "current-password",
								placeholder: unref(t)("auth.login.passwordPlaceholder"),
								class: unref(CLOUD_AUTH_FIELD_CLASS),
								"aria-invalid": !!errors.length
							}), null, 16, [
								"placeholder",
								"class",
								"aria-invalid"
							]),
							errors.length ? (openBlock(), createBlock(unref(FieldError_default), {
								key: 0,
								errors
							}, null, 8, ["errors"])) : createCommentVNode("", true),
							createVNode(_component_router_link, {
								to: { name: "cloud-forgot-password" },
								class: "mt-1 self-start text-sm text-primary-comfy-canvas/70 underline"
							}, {
								default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("auth.login.forgotPassword")), 1)]),
								_: 1
							})
						]),
						_: 2
					}, 1032, ["data-invalid"])]),
					_: 1
				}),
				__props.authError ? (openBlock(), createBlock(unref(Message_default), {
					key: 0,
					severity: "error"
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(__props.authError), 1)]),
					_: 1
				})) : createCommentVNode("", true),
				createVNode(unref(Button_default), {
					type: "submit",
					variant: "brand-solid",
					size: "brand",
					class: "mt-2 w-full",
					loading: loading.value || __props.busy,
					disabled: !unref(meta).valid
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("auth.login.loginButton")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])
			], 32);
		};
	}
});
// src/platform/cloud/onboarding/components/CloudSsoSignIn.vue?vue&type=script&setup=true&lang.ts
var emailInputId = "cloud-sso-email";
// src/platform/cloud/onboarding/components/CloudSsoSignIn.vue
var CloudSsoSignIn_default = /* @__PURE__ */ defineComponent({
	__name: "CloudSsoSignIn",
	props: { state: {} },
	emits: ["submit"],
	setup(__props, { emit: __emit }) {
		const FEEDBACK = {
			"not-sso": {
				key: "auth.sso.notSso",
				severity: "info"
			},
			"invalid-email": {
				key: "auth.sso.invalidEmail",
				severity: "error"
			},
			unavailable: {
				key: "auth.sso.unavailable",
				severity: "error"
			}
		};
		const emit = __emit;
		const { t } = useI18n();
		const busy = computed(() => isSsoBusy(__props.state));
		const email = ref(readSsoHint()?.email ?? "");
		const feedback = computed(() => FEEDBACK[__props.state.phase]);
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("form", {
				class: "flex flex-col gap-4",
				novalidate: "",
				onSubmit: _cache[1] || (_cache[1] = withModifiers(($event) => emit("submit", email.value), ["prevent"]))
			}, [
				createBaseVNode("label", {
					for: emailInputId,
					class: normalizeClass(unref(CLOUD_AUTH_LABEL_CLASS))
				}, toDisplayString(unref(t)("auth.sso.emailLabel")), 3),
				createVNode(unref(Input_default), {
					id: emailInputId,
					modelValue: email.value,
					"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => email.value = $event),
					type: "email",
					autocomplete: "email",
					placeholder: unref(t)("auth.sso.emailPlaceholder"),
					class: normalizeClass(unref(CLOUD_AUTH_FIELD_CLASS))
				}, null, 8, [
					"modelValue",
					"placeholder",
					"class"
				]),
				feedback.value ? (openBlock(), createBlock(unref(Message_default), {
					key: 0,
					severity: feedback.value.severity
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)(feedback.value.key)), 1)]),
					_: 1
				}, 8, ["severity"])) : createCommentVNode("", true),
				createVNode(unref(Button_default), {
					type: "submit",
					variant: "brand-solid",
					size: "brand",
					class: "w-full",
					loading: busy.value,
					disabled: !email.value.trim()
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("auth.sso.submit")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])
			], 32);
		};
	}
});
// src/platform/cloud/onboarding/sso/ssoErrorMessages.ts
var SSO_ERROR_MESSAGE_KEY = {
	SSO_UNAVAILABLE: "auth.sso.errors.unavailable",
	SSO_LINK_CHECK_FAILED: "auth.sso.errors.unavailable",
	SSO_CONFIRM_EXPIRED: "auth.sso.errors.expired",
	SSO_EMAIL_DOMAIN_NOT_ALLOWED: "auth.sso.errors.emailDomainNotAllowed",
	SSO_INVALID_STATE: "auth.sso.errors.expired",
	SSO_NOT_CONFIGURED: "auth.sso.errors.notConfigured",
	SSO_ORG_DISABLED: "auth.sso.errors.orgDisabled",
	SSO_ORG_NOT_ATTACHED: "auth.sso.errors.orgNotAttached",
	SSO_ORG_MISMATCH: "auth.sso.errors.orgMismatch",
	SSO_SEAT_LIMIT_REACHED: "auth.sso.errors.seatLimitReached",
	SSO_USER_SUSPENDED: "auth.sso.errors.suspended",
	SSO_ACCOUNT_DELETED: "auth.sso.errors.accountDeleted",
	SSO_ACCOUNT_CONFLICT: "auth.sso.errors.accountConflict",
	SSO_IDP_ERROR: "auth.sso.errors.idpError",
	RATE_LIMITED: "auth.sso.errors.rateLimited",
	SSO_EXCHANGE_FAILED: "auth.sso.errors.failed",
	SSO_SIGN_IN_FAILED: "auth.sso.errors.failed",
	SESSION_CREATION_FAILED: "auth.sso.errors.failed",
	INTERNAL_ERROR: "auth.sso.errors.failed"
};
// src/platform/cloud/onboarding/CloudLoginView.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "flex w-full flex-col" };
var _hoisted_2 = { class: "mt-8 mb-0 text-2xl/snug font-light tracking-tighter text-primary-comfy-canvas sm:text-3xl/snug lg:text-4xl/snug xl:text-5xl/snug 2xl:text-6xl/snug" };
var _hoisted_3 = { class: "mt-8 mb-0 text-base/snug font-medium text-primary-comfy-canvas xl:text-lg/snug" };
var _hoisted_4 = { key: 0 };
var _hoisted_5 = { class: "mt-12 flex flex-col gap-4 xl:gap-6" };
// src/platform/cloud/onboarding/CloudLoginView.vue
var CloudLoginView_default = /* @__PURE__ */ defineComponent({
	__name: "CloudLoginView",
	setup(__props) {
		const { t } = useI18n();
		const route = useRoute();
		const router = useRouter();
		const authActions = useAuthActions();
		const { flags } = useFeatureFlags();
		const { state: ssoState, busy: ssoBusy, trySso } = useSsoSignIn("cloud_login");
		const remoteConfigStore = useRemoteConfigStore();
		const freeRunsSuffix = computed(() => {
			const offer = remoteConfigStore.config.free_tier_offer;
			if (!offer) return null;
			const key = offer.requires_google_sign_in ? "auth.login.freeRunsSuffixGoogle" : "auth.login.freeRunsSuffix";
			return t(key, { count: offer.job_allowance });
		});
		const { authError, authMode, ssoRequiredNotice, onAuthSuccess, isSecureContext, showGoogleSsoInAppBrowserNotice, switchToEmailForm, switchToSsoForm, switchToSocialLogin, signInWithGoogle, signInWithGithub } = useCloudAuthPage({
			successSummary: "Login Completed",
			defaultRedirect: () => ({ name: "cloud-user-check" })
		});
		const ssoError = readSsoError(route.query.sso_error);
		const ssoErrorKey = computed(() => flags.ssoEnabled && ssoError && SSO_ERROR_MESSAGE_KEY[ssoError]);
		if (flags.ssoEnabled && ssoError) {
			trackSsoSignInFailed(ssoFailureReason(ssoError), "cloud_login");
			router.replace({ query: omit(route.query, ["sso_error"]) });
		}
		const signInWithEmail = async (values) => {
			authError.value = "";
			if (flags.ssoEnabled && await trySso(values.email, "email-sign-in")) return;
			if (await authActions.signInWithEmail(values.email, values.password)) await onAuthSuccess();
		};
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [
				createBaseVNode("h1", _hoisted_2, toDisplayString(unref(t)("auth.login.title")), 1),
				createBaseVNode("p", _hoisted_3, [
					createTextVNode(toDisplayString(unref(t)("auth.login.cloudNewUser")) + " ", 1),
					createVNode(unref(RouterLink), {
						to: {
							name: "cloud-signup",
							query: unref(route).query
						},
						class: "text-brand-yellow no-underline transition-all duration-300 hover:underline"
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("auth.login.cloudSignUp")), 1)]),
						_: 1
					}, 8, ["to"]),
					freeRunsSuffix.value ? (openBlock(), createElementBlock("span", _hoisted_4, toDisplayString(" " + freeRunsSuffix.value), 1)) : createCommentVNode("", true)
				]),
				!unref(isSecureContext) ? (openBlock(), createBlock(unref(Message_default), {
					key: 0,
					severity: "warning",
					class: "mt-4"
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("auth.login.insecureContextWarning")), 1)]),
					_: 1
				})) : createCommentVNode("", true),
				ssoErrorKey.value ? (openBlock(), createBlock(unref(Message_default), {
					key: 1,
					severity: "error",
					class: "mt-4"
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)(ssoErrorKey.value)), 1)]),
					_: 1
				})) : createCommentVNode("", true),
				unref(ssoRequiredNotice) ? (openBlock(), createBlock(CloudSsoRequiredNotice_default, mergeProps({ key: 2 }, unref(ssoRequiredNotice), { class: "mt-4" }), null, 16)) : createCommentVNode("", true),
				createBaseVNode("div", _hoisted_5, [unref(authMode) !== "email" ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
					createVNode(CloudSocialAuthButtons_default, {
						"google-label": unref(t)("auth.login.loginWithGoogle"),
						"github-label": unref(t)("auth.login.loginWithGithub"),
						"show-in-app-browser-notice": unref(showGoogleSsoInAppBrowserNotice),
						onGoogle: unref(signInWithGoogle),
						onGithub: unref(signInWithGithub)
					}, null, 8, [
						"google-label",
						"github-label",
						"show-in-app-browser-notice",
						"onGoogle",
						"onGithub"
					]),
					unref(flags).ssoEnabled && !unref(ssoRequiredNotice) ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [unref(authMode) === "sso" ? (openBlock(), createBlock(CloudSsoSignIn_default, {
						key: 0,
						state: unref(ssoState),
						onSubmit: unref(trySso)
					}, null, 8, ["state", "onSubmit"])) : (openBlock(), createBlock(unref(Button_default), {
						key: 1,
						type: "button",
						variant: "brand-ghost",
						size: "brand",
						class: "w-full gap-3",
						onClick: unref(switchToSsoForm)
					}, {
						default: withCtx(() => [_cache[2] || (_cache[2] = createBaseVNode("i", {
							class: "icon-[lucide--building-2] size-5",
							"aria-hidden": "true"
						}, null, -1)), createTextVNode(" " + toDisplayString(unref(t)("auth.sso.continueWithSso")), 1)]),
						_: 1
					}, 8, ["onClick"]))], 64)) : createCommentVNode("", true),
					createBaseVNode("button", {
						type: "button",
						class: normalizeClass(unref(CLOUD_AUTH_LINK_BUTTON_CLASS)),
						onClick: _cache[0] || (_cache[0] = (...args) => unref(switchToEmailForm) && unref(switchToEmailForm)(...args))
					}, toDisplayString(unref(t)("auth.login.useEmailInstead")), 3)
				], 64)) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [createVNode(CloudSignInForm_default, {
					"auth-error": unref(authError),
					busy: unref(ssoBusy),
					onSubmit: signInWithEmail
				}, null, 8, ["auth-error", "busy"]), createBaseVNode("button", {
					type: "button",
					class: normalizeClass(unref(CLOUD_AUTH_LINK_BUTTON_CLASS)),
					onClick: _cache[1] || (_cache[1] = (...args) => unref(switchToSocialLogin) && unref(switchToSocialLogin)(...args))
				}, toDisplayString(unref(t)("auth.login.backToSocialLogin")), 3)], 64))])
			]);
		};
	}
});
export { CloudLoginView_default as default };
