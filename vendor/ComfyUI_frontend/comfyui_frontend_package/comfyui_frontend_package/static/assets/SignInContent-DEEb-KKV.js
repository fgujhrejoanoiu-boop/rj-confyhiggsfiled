import "./rolldown-runtime-BRpiWFbD.js";
import { E as withModifiers, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, U as createVNode, Zt as toDisplayString, ct as onUnmounted, et as mergeProps, ut as openBlock } from "./vendor-vue-core-xxWoVcO6.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { n as FieldGroup_default, r as useRegionGate, t as SignUpForm_default } from "./SignUpForm-As383ChP.js";
import { n as isEmbeddedWebView, t as useSocialSignIn } from "./useSocialSignIn-csyAVFWt.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as Message_default } from "./Message-DabkmWOI.js";
import { t as Skeleton_default } from "./Skeleton-k1CFyvn_.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { t as useAuthActions } from "./useAuthActions-Ck1KIQFH.js";
import { f as requestDesktopHostSignIn, i as desktopHostReportsSignInFailures, l as isDesktopHostSessionActive } from "./desktopHostSession-CnllDGOS.js";
import { i as platformSurfaceLink, n as platformLinkRel } from "./platformLink-CmNnauj3.js";
import { i as isHostWhitelisted, o as normalizeHost } from "./refreshRemoteConfig-vMnksu9g.js";
import { i as useIsFieldValid, n as Field, r as useForm } from "./zodTypedSchema-DTzQct9j.js";
import { n as FieldError_default, r as Field_default, t as FieldLabel_default } from "./FieldLabel-C4Mxfbgx.js";
import { t as FieldDescription_default } from "./FieldDescription-B1sX1SZu.js";
import { t as Input_default } from "./Input-D7kAYU0d.js";
import { n as signInSchema, t as apiKeySchema } from "./signInSchema-DC042Oe9.js";
import { i as useAuthStore, p as useApiKeyAuthStore } from "./authStore-DmAXxuET.js";
import { t as productLink } from "./productLink-CktLr1mG.js";
import { $r as useThrottleFn } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { t as AppPasswordInput_default } from "./AppPasswordInput-DsJBFf1g.js";
import { t as AppSpinner_default } from "./AppSpinner-BRAmbZmL.js";
// ../../../../assets/images/comfy-logo-mono.svg
var comfy_logo_mono_default = "" + new URL("images/comfy-logo-mono.svg", import.meta.url).href;
// src/components/dialog/content/signin/ApiKeyForm.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$2 = { class: "flex flex-col gap-6" };
var _hoisted_2$1 = { class: "mb-8 flex flex-col gap-4" };
var _hoisted_3$1 = { class: "my-0 text-2xl/normal font-medium" };
var _hoisted_4$1 = { class: "my-0 text-base text-muted-foreground" };
var _hoisted_5$1 = ["href"];
var _hoisted_6$1 = ["href", "rel"];
var _hoisted_7$1 = ["href"];
var _hoisted_8$1 = { class: "mt-4 flex items-center justify-between" };
// src/components/dialog/content/signin/ApiKeyForm.vue
var ApiKeyForm_default = /* @__PURE__ */ defineComponent({
	__name: "ApiKeyForm",
	emits: ["back", "success"],
	setup(__props, { emit: __emit }) {
		const apiKeyDocsUrl = productLink("https://docs.comfy.org/interface/user#logging-in-with-an-api-key", "api_key_sign_in");
		const whitelistDocsUrl = productLink("https://docs.comfy.org/tutorials/partner-nodes/overview#log-in-with-comfyui-account-api-key-on-non-whitelisted-websites", "api_key_sign_in");
		const authStore = useAuthStore();
		const apiKeyStore = useApiKeyAuthStore();
		const loading = computed(() => authStore.loading);
		const apiKeysUrl = computed(() => platformSurfaceLink("/profile/api-keys", "api-key-form"));
		const { t } = useI18n();
		const emit = __emit;
		const { handleSubmit } = useForm({
			validationSchema: apiKeySchema,
			initialValues: { apiKey: "" }
		});
		const onSubmit = handleSubmit(async ({ apiKey }) => {
			await apiKeyStore.storeApiKey(apiKey);
			emit("success");
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$2, [createBaseVNode("div", _hoisted_2$1, [createBaseVNode("h1", _hoisted_3$1, toDisplayString(unref(t)("auth.apiKey.title")), 1), createBaseVNode("p", _hoisted_4$1, [createTextVNode(toDisplayString(unref(t)("auth.apiKey.description")) + " ", 1), createBaseVNode("a", {
				href: unref(apiKeyDocsUrl),
				target: "_blank",
				class: "underline underline-offset-4 hover:text-foreground"
			}, toDisplayString(unref(t)("g.learnMore")), 9, _hoisted_5$1)])]), createBaseVNode("form", {
				class: "flex flex-col gap-6",
				onSubmit: _cache[1] || (_cache[1] = withModifiers((...args) => unref(onSubmit) && unref(onSubmit)(...args), ["prevent"]))
			}, [createVNode(unref(Field), { name: "apiKey" }, {
				default: withCtx(({ componentField, errors }) => [createVNode(unref(Field_default), { "data-invalid": !!errors.length }, {
					default: withCtx(() => [
						createVNode(unref(FieldLabel_default), { for: "comfy-org-api-key" }, {
							default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("auth.apiKey.label")), 1)]),
							_: 1
						}),
						createVNode(unref(Input_default), mergeProps(componentField, {
							id: "comfy-org-api-key",
							autocomplete: "off",
							type: "password",
							placeholder: unref(t)("auth.apiKey.placeholder"),
							"aria-invalid": !!errors.length
						}), null, 16, ["placeholder", "aria-invalid"]),
						createVNode(unref(FieldDescription_default), null, {
							default: withCtx(() => [
								createTextVNode(toDisplayString(unref(t)("auth.apiKey.helpText")) + " ", 1),
								createBaseVNode("a", {
									href: apiKeysUrl.value,
									target: "_blank",
									rel: unref(platformLinkRel)()
								}, toDisplayString(unref(t)("auth.apiKey.generateKey")), 9, _hoisted_6$1),
								_cache[2] || (_cache[2] = createBaseVNode("span", { class: "mx-1" }, "•", -1)),
								createBaseVNode("a", {
									href: unref(whitelistDocsUrl),
									target: "_blank"
								}, toDisplayString(unref(t)("auth.apiKey.whitelistInfo")), 9, _hoisted_7$1)
							]),
							_: 1
						}),
						errors.length ? (openBlock(), createBlock(unref(FieldError_default), {
							key: 0,
							errors
						}, null, 8, ["errors"])) : createCommentVNode("", true)
					]),
					_: 2
				}, 1032, ["data-invalid"])]),
				_: 1
			}), createBaseVNode("div", _hoisted_8$1, [createVNode(unref(Button_default), {
				type: "button",
				variant: "textonly",
				onClick: _cache[0] || (_cache[0] = ($event) => _ctx.$emit("back"))
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("g.back")), 1)]),
				_: 1
			}), createVNode(unref(Button_default), {
				type: "submit",
				variant: "primary",
				loading: loading.value,
				disabled: loading.value
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("g.save")), 1)]),
				_: 1
			}, 8, ["loading", "disabled"])])], 32)]);
		};
	}
});
// src/components/dialog/content/signin/SignInForm.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1$1 = { class: "flex items-center justify-between" };
var emailInputId = "comfy-org-sign-in-email";
// src/components/dialog/content/signin/SignInForm.vue
var SignInForm_default = /* @__PURE__ */ defineComponent({
	__name: "SignInForm",
	emits: ["submit"],
	setup(__props, { emit: __emit }) {
		const authStore = useAuthStore();
		const authActions = useAuthActions();
		const loading = computed(() => authStore.loading);
		const { t } = useI18n();
		const emit = __emit;
		const { handleSubmit, meta, validateField, values } = useForm({
			validationSchema: signInSchema,
			initialValues: {
				email: "",
				password: ""
			}
		});
		const isEmailValid = useIsFieldValid("email");
		const canResetPassword = computed(() => !!values.email && isEmailValid.value);
		const onSubmit = useThrottleFn(handleSubmit((formValues) => emit("submit", formValues)), 1500);
		async function handleForgotPassword() {
			const { valid } = await validateField("email");
			const email = values.email;
			if (!valid || !email) {
				document.getElementById(emailInputId)?.focus();
				return;
			}
			await authActions.sendPasswordReset(email);
		}
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("form", {
				class: "flex flex-col gap-10",
				onSubmit: _cache[0] || (_cache[0] = withModifiers((...args) => unref(onSubmit) && unref(onSubmit)(...args), ["prevent"]))
			}, [createVNode(unref(FieldGroup_default), null, {
				default: withCtx(() => [createVNode(unref(Field), { name: "email" }, {
					default: withCtx(({ componentField, errors }) => [createVNode(unref(Field_default), { "data-invalid": !!errors.length }, {
						default: withCtx(() => [
							createVNode(unref(FieldLabel_default), { for: emailInputId }, {
								default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("auth.login.emailLabel")), 1)]),
								_: 1
							}),
							createVNode(unref(Input_default), mergeProps(componentField, {
								id: emailInputId,
								autocomplete: "email",
								type: "text",
								placeholder: unref(t)("auth.login.emailPlaceholder"),
								"aria-invalid": !!errors.length
							}), null, 16, ["placeholder", "aria-invalid"]),
							errors.length ? (openBlock(), createBlock(unref(FieldError_default), {
								key: 0,
								errors
							}, null, 8, ["errors"])) : createCommentVNode("", true)
						]),
						_: 2
					}, 1032, ["data-invalid"])]),
					_: 1
				}), createVNode(unref(Field), { name: "password" }, {
					default: withCtx(({ componentField, errors }) => [createVNode(unref(Field_default), { "data-invalid": !!errors.length }, {
						default: withCtx(() => [
							createBaseVNode("div", _hoisted_1$1, [createVNode(unref(FieldLabel_default), { for: "comfy-org-sign-in-password" }, {
								default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("auth.login.passwordLabel")), 1)]),
								_: 1
							}), createVNode(unref(Button_default), {
								type: "button",
								variant: "link",
								size: "unset",
								class: normalizeClass(unref(cn)("p-0 select-none", !canResetPassword.value && "cursor-not-allowed opacity-50")),
								onClick: handleForgotPassword
							}, {
								default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("auth.login.forgotPassword")), 1)]),
								_: 1
							}, 8, ["class"])]),
							createVNode(AppPasswordInput_default, mergeProps(componentField, {
								id: "comfy-org-sign-in-password",
								autocomplete: "current-password",
								placeholder: unref(t)("auth.login.passwordPlaceholder"),
								"aria-invalid": !!errors.length
							}), null, 16, ["placeholder", "aria-invalid"]),
							errors.length ? (openBlock(), createBlock(unref(FieldError_default), {
								key: 0,
								errors
							}, null, 8, ["errors"])) : createCommentVNode("", true)
						]),
						_: 2
					}, 1032, ["data-invalid"])]),
					_: 1
				})]),
				_: 1
			}), loading.value ? (openBlock(), createBlock(AppSpinner_default, {
				key: 0,
				class: "mx-auto size-8"
			})) : (openBlock(), createBlock(unref(Button_default), {
				key: 1,
				type: "submit",
				class: "h-10",
				disabled: !unref(meta).valid
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("auth.login.loginButton")), 1)]),
				_: 1
			}, 8, ["disabled"]))], 32);
		};
	}
});
// src/components/dialog/content/SignInContent.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "w-96 overflow-x-hidden p-2" };
var _hoisted_2 = { class: "mb-8 flex flex-col gap-4" };
var _hoisted_3 = { class: "my-0 text-2xl/normal font-medium" };
var _hoisted_4 = { class: "my-0 text-base" };
var _hoisted_5 = { class: "text-muted-foreground" };
var _hoisted_6 = {
	key: 0,
	"data-testid": "region-check-pending",
	class: "flex flex-col gap-6"
};
var _hoisted_7 = { class: "my-8 flex items-center gap-3" };
var _hoisted_8 = { class: "shrink-0 text-muted-foreground" };
var _hoisted_9 = { class: "flex flex-col gap-6" };
var _hoisted_10 = {
	key: 0,
	class: "my-0 text-xs text-muted-foreground",
	"data-testid": "google-sso-in-app-browser-notice"
};
var _hoisted_11 = ["alt"];
var _hoisted_12 = { class: "text-center text-muted-foreground" };
var _hoisted_13 = ["href", "rel"];
var _hoisted_14 = { class: "mt-8 text-xs text-muted-foreground" };
var _hoisted_15 = ["href"];
var _hoisted_16 = ["href"];
// src/components/dialog/content/SignInContent.vue
var SignInContent_default = /* @__PURE__ */ defineComponent({
	__name: "SignInContent",
	props: { onSuccess: { type: Function } },
	setup(__props) {
		const termsUrl = productLink("https://comfy.org/terms-of-service/", "sign_in_dialog");
		const privacyUrl = productLink("https://comfy.org/privacy-policy/", "sign_in_dialog");
		const { t } = useI18n();
		const authActions = useAuthActions();
		const isSecureContext = window.isSecureContext;
		const isSignIn = ref(true);
		const showApiKeyForm = ref(false);
		const ssoAllowed = isHostWhitelisted(normalizeHost(window.location.hostname));
		const showGoogleSsoInAppBrowserNotice = isEmbeddedWebView();
		const desktopHostSso = isDesktopHostSessionActive();
		const signInWithDesktopHost = async () => {
			if (desktopHostReportsSignInFailures()) {
				if (await requestDesktopHostSignIn()) __props.onSuccess();
				return;
			}
			const toast = useToast();
			const continueInBrowser = toast.info(t("auth.desktopHost.continueInBrowser"), { duration: 6e3 });
			const signedIn = await requestDesktopHostSignIn();
			toast.dismiss(continueInBrowser);
			if (signedIn) {
				__props.onSuccess();
				return;
			}
			toast.error(t("auth.desktopHost.signInFailed"), { duration: 6e3 });
		};
		const apiKeysUrl = computed(() => platformSurfaceLink("/profile/api-keys", "sign-in-dialog"));
		const toggleState = () => {
			isSignIn.value = !isSignIn.value;
			showApiKeyForm.value = false;
		};
		const { signInWithGoogle, signInWithGithub } = useSocialSignIn({
			isNewUser: () => !isSignIn.value,
			onSignedIn: __props.onSuccess
		});
		const signInWithEmail = async (values) => {
			if (await authActions.signInWithEmail(values.email, values.password)) __props.onSuccess();
		};
		const signUpForm = ref(null);
		const signUpWithEmail = async (values, turnstileToken) => {
			if (await authActions.signUpWithEmail(values.email, values.password, turnstileToken)) __props.onSuccess();
			else signUpForm.value?.resetTurnstile();
		};
		const { status: regionStatus } = useRegionGate();
		onUnmounted(() => {
			authActions.accessError.value = false;
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1, [showApiKeyForm.value ? (openBlock(), createBlock(ApiKeyForm_default, {
				key: 0,
				onBack: _cache[0] || (_cache[0] = ($event) => showApiKeyForm.value = false),
				onSuccess: __props.onSuccess
			}, null, 8, ["onSuccess"])) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
				createBaseVNode("div", _hoisted_2, [createBaseVNode("h1", _hoisted_3, toDisplayString(isSignIn.value ? unref(t)("auth.login.title") : unref(t)("auth.signup.title")), 1), createBaseVNode("p", _hoisted_4, [createBaseVNode("span", _hoisted_5, toDisplayString(isSignIn.value ? unref(t)("auth.login.newUser") : unref(t)("auth.signup.alreadyHaveAccount")), 1), createBaseVNode("span", {
					class: "ml-1 cursor-pointer text-blue-500",
					onClick: toggleState
				}, toDisplayString(isSignIn.value ? unref(t)("auth.login.signUp") : unref(t)("auth.signup.signIn")), 1)])]),
				!unref(isSecureContext) ? (openBlock(), createBlock(unref(Message_default), {
					key: 0,
					severity: "warning",
					class: "mb-4"
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("auth.login.insecureContextWarning")), 1)]),
					_: 1
				})) : createCommentVNode("", true),
				isSignIn.value ? (openBlock(), createBlock(SignInForm_default, {
					key: 1,
					onSubmit: signInWithEmail
				})) : (openBlock(), createElementBlock(Fragment, { key: 2 }, [unref(regionStatus) === "pending" ? (openBlock(), createElementBlock("div", _hoisted_6, [
					createVNode(unref(Skeleton_default), { class: "h-10 w-full" }),
					createVNode(unref(Skeleton_default), { class: "h-10 w-full" }),
					createVNode(unref(Skeleton_default), { class: "h-10 w-full" })
				])) : unref(regionStatus) === "blocked" ? (openBlock(), createBlock(unref(Message_default), {
					key: 1,
					severity: "warning",
					class: "mb-4"
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("auth.signup.regionRestrictionChina")), 1)]),
					_: 1
				})) : (openBlock(), createBlock(SignUpForm_default, {
					key: 2,
					ref_key: "signUpForm",
					ref: signUpForm,
					onSubmit: signUpWithEmail
				}, null, 512))], 64)),
				createBaseVNode("div", _hoisted_7, [
					_cache[3] || (_cache[3] = createBaseVNode("div", { class: "grow border-t" }, null, -1)),
					createBaseVNode("span", _hoisted_8, toDisplayString(unref(t)("auth.login.orContinueWith")), 1),
					_cache[4] || (_cache[4] = createBaseVNode("div", { class: "grow border-t" }, null, -1))
				]),
				createBaseVNode("div", _hoisted_9, [
					unref(desktopHostSso) ? (openBlock(), createBlock(unref(Button_default), {
						key: 0,
						type: "button",
						class: "h-10",
						variant: "secondary",
						"data-testid": "desktop-host-sso",
						onClick: signInWithDesktopHost
					}, {
						default: withCtx(() => [_cache[5] || (_cache[5] = createBaseVNode("i", {
							class: "mr-2 icon-[lucide--building-2] size-5",
							"aria-hidden": "true"
						}, null, -1)), createTextVNode(" " + toDisplayString(unref(t)("auth.sso.continueWithSso")), 1)]),
						_: 1
					})) : createCommentVNode("", true),
					unref(ssoAllowed) ? (openBlock(), createElementBlock(Fragment, { key: 1 }, [
						createVNode(unref(Button_default), {
							type: "button",
							class: "h-10",
							variant: "secondary",
							onClick: unref(signInWithGoogle)
						}, {
							default: withCtx(() => [_cache[6] || (_cache[6] = createBaseVNode("i", { class: "pi pi-google mr-2" }, null, -1)), createTextVNode(" " + toDisplayString(isSignIn.value ? unref(t)("auth.login.loginWithGoogle") : unref(t)("auth.signup.signUpWithGoogle")), 1)]),
							_: 1
						}, 8, ["onClick"]),
						createVNode(unref(Button_default), {
							type: "button",
							class: "h-10",
							variant: "secondary",
							onClick: unref(signInWithGithub)
						}, {
							default: withCtx(() => [_cache[7] || (_cache[7] = createBaseVNode("i", { class: "mr-2 icon-[lucide--github]" }, null, -1)), createTextVNode(" " + toDisplayString(isSignIn.value ? unref(t)("auth.login.loginWithGithub") : unref(t)("auth.signup.signUpWithGithub")), 1)]),
							_: 1
						}, 8, ["onClick"]),
						unref(showGoogleSsoInAppBrowserNotice) ? (openBlock(), createElementBlock("p", _hoisted_10, toDisplayString(unref(t)("auth.login.googleSsoInAppBrowserNotice")), 1)) : createCommentVNode("", true)
					], 64)) : createCommentVNode("", true),
					!unref(false) ? (openBlock(), createElementBlock(Fragment, { key: 2 }, [createVNode(unref(Button_default), {
						type: "button",
						class: "h-10",
						variant: "secondary",
						onClick: _cache[1] || (_cache[1] = ($event) => showApiKeyForm.value = true)
					}, {
						default: withCtx(() => [createBaseVNode("img", {
							src: comfy_logo_mono_default,
							class: "mr-2 size-5",
							alt: _ctx.$t("g.comfy")
						}, null, 8, _hoisted_11), createTextVNode(" " + toDisplayString(unref(t)("auth.login.useApiKey")), 1)]),
						_: 1
					}), createBaseVNode("small", _hoisted_12, [createTextVNode(toDisplayString(unref(t)("auth.apiKey.helpText")) + " ", 1), createBaseVNode("a", {
						href: apiKeysUrl.value,
						target: "_blank",
						rel: unref(platformLinkRel)(),
						class: "cursor-pointer text-blue-500"
					}, toDisplayString(unref(t)("auth.apiKey.generateKey")), 9, _hoisted_13)])], 64)) : createCommentVNode("", true),
					createVNode(unref(Message_default), {
						visible: unref(authActions).accessError.value,
						"onUpdate:visible": _cache[2] || (_cache[2] = ($event) => unref(authActions).accessError.value = $event),
						"close-label": _ctx.$t("g.close"),
						severity: "info",
						closable: ""
					}, {
						icon: withCtx(() => [..._cache[8] || (_cache[8] = [createBaseVNode("i", { class: "icon-[lucide--info]" }, null, -1)])]),
						default: withCtx(() => [createTextVNode(" " + toDisplayString(unref(t)("toastMessages.useApiKeyTip")), 1)]),
						_: 1
					}, 8, ["visible", "close-label"])
				]),
				createBaseVNode("p", _hoisted_14, [
					createTextVNode(toDisplayString(unref(t)("auth.login.termsText")) + " ", 1),
					createBaseVNode("a", {
						href: unref(termsUrl),
						target: "_blank",
						class: "cursor-pointer text-blue-500"
					}, toDisplayString(unref(t)("auth.login.termsLink")), 9, _hoisted_15),
					createTextVNode(" " + toDisplayString(unref(t)("auth.login.andText")) + " ", 1),
					createBaseVNode("a", {
						href: unref(privacyUrl),
						target: "_blank",
						class: "cursor-pointer text-blue-500"
					}, toDisplayString(unref(t)("auth.login.privacyLink")), 9, _hoisted_16),
					createTextVNode(". " + toDisplayString(unref(t)("auth.login.questionsContactPrefix")) + " ", 1),
					_cache[9] || (_cache[9] = createBaseVNode("a", {
						href: "mailto:hello@comfy.org",
						class: "cursor-pointer text-blue-500"
					}, " hello@comfy.org", -1)),
					_cache[10] || (_cache[10] = createTextVNode(". ", -1))
				])
			], 64))]);
		};
	}
});
export { SignInContent_default as default };
