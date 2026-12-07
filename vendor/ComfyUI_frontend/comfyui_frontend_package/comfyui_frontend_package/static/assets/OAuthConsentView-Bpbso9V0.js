import "./rolldown-runtime-BRpiWFbD.js";
import { Dt as withDirectives, Et as withCtx, F as createBaseVNode, G as defineComponent, H as createTextVNode, I as createBlock, Jt as normalizeClass, Kt as unref, L as createCommentVNode, Lt as ref, O as Fragment, P as computed, R as createElementBlock, U as createVNode, V as createStaticVNode, Zt as toDisplayString, c as useRoute, ft as renderList, st as onMounted, ut as openBlock, w as vShow } from "./vendor-vue-core-xxWoVcO6.js";
import { t as cn } from "./src-BVoFnOlM.js";
import { J as RadioGroupItem_default, Y as RadioGroupRoot_default } from "./vendor-reka-ui-CdjMsLQH.js";
import { r as useI18n } from "./vendor-i18n-n2l7ieho.js";
import { t as Badge_default } from "./Badge-D4Ax5Ezy.js";
import { t as Button_default } from "./Button-CoT2AfEN.js";
import { t as UserAvatar_default } from "./UserAvatar-BCVl3Sfv.js";
import { t as useAuthActions } from "./useAuthActions-Ck1KIQFH.js";
import { t as useCurrentUser } from "./useCurrentUser-DZl2tIO8.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
import { qt as zOAuthConsentVerifiedClient, wt as zErrorResponse } from "./requestTimeout-GIQqyddr.js";
import { a as isLoopbackHost } from "./refreshRemoteConfig-vMnksu9g.js";
import { i as isOAuthRequestId, n as clearOAuthRequestId, r as getOAuthRequestId } from "./oauthState-Tewq1tk5.js";
import { t as WorkspaceProfilePic_default } from "./WorkspaceProfilePic-CCE1cWJr.js";
// src/platform/cloud/oauth/oauthApi.ts
function isFirstPartyClient(challenge) {
	return challenge.client_provenance === "first_party";
}
var verifiedClientIcons = {
	chatgpt: "icon-[comfy--openai]",
	claude: "icon-[comfy--anthropic]",
	cursor: "icon-[comfy--cursor]"
};
function verifiedClientIcon(platform) {
	return verifiedClientIcons[platform];
}
function verifiedClient(challenge) {
	if (challenge.client_provenance !== "dynamic") return void 0;
	const parsed = zOAuthConsentVerifiedClient.safeParse(challenge.verified_client);
	if (!parsed.success || !parsed.data.display_name.trim()) return void 0;
	return parsed.data;
}
function redirectHost(uri) {
	if (!uri) return void 0;
	try {
		const { protocol, hostname } = new URL(uri);
		return (protocol === "https:" || protocol === "http:") && !isLoopbackHost(hostname) ? hostname : void 0;
	} catch {
		return;
	}
}
var EXECUTABLE_SCHEMES = /* @__PURE__ */ new Set([
	"javascript:",
	"data:",
	"blob:",
	"vbscript:",
	"about:"
]);
var OAuthApiError = class extends Error {
	status;
	code;
	constructor(message, status, code) {
		super(message);
		this.status = status;
		this.code = code;
		this.name = "OAuthApiError";
	}
};
async function readApiError(response) {
	const body = await response.json().catch(() => null);
	const parsed = zErrorResponse.partial().safeParse(body).data;
	return new OAuthApiError(parsed?.message ?? response.statusText, response.status, parsed?.code);
}
function assertChallenge(value) {
	if (typeof value !== "object" || value === null) throw new Error("OAuth consent challenge is invalid");
	const challenge = value;
	if (typeof challenge.oauth_request_id !== "string" || typeof challenge.csrf_token !== "string" || typeof challenge.client_display_name !== "string" || !Array.isArray(challenge.scopes) || !challenge.scopes.every((scope) => typeof scope === "string") || !Array.isArray(challenge.workspaces) || !challenge.workspaces.every(isValidWorkspace) || !isOptionalString(challenge.user_email) || !isOptionalString(challenge.user_display_name)) throw new Error("OAuth consent challenge is invalid");
}
function isOptionalString(value) {
	return value === void 0 || typeof value === "string";
}
function isValidWorkspace(value) {
	if (typeof value !== "object" || value === null) return false;
	const workspace = value;
	return typeof workspace.id === "string" && typeof workspace.name === "string" && (workspace.type === "personal" || workspace.type === "team") && (workspace.role === "owner" || workspace.role === "member");
}
async function fetchOAuthConsentChallenge(oauthRequestId) {
	const response = await fetch(`/oauth/authorize?oauth_request_id=${encodeURIComponent(oauthRequestId)}`, {
		method: "GET",
		credentials: "include"
	});
	if (!response.ok) throw await readApiError(response);
	const challenge = await response.json();
	assertChallenge(challenge);
	return challenge;
}
async function submitOAuthConsentDecision({ oauthRequestId, csrfToken, decision, workspaceId, expectedRedirectUri }) {
	const response = await fetch("/oauth/authorize", {
		method: "POST",
		credentials: "include",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			oauth_request_id: oauthRequestId,
			csrf_token: csrfToken,
			decision,
			workspace_id: workspaceId
		})
	});
	if (!response.ok) throw await readApiError(response);
	const redirectUrl = (await response.json())?.redirect_url;
	if (typeof redirectUrl !== "string") throw new Error("OAuth consent response did not include redirect_url");
	const parseTarget = () => {
		try {
			return new URL(redirectUrl, globalThis.location.origin);
		} catch (err) {
			throw new Error("OAuth consent redirect_url is not a valid URL", { cause: err });
		}
	};
	const target = parseTarget();
	if (EXECUTABLE_SCHEMES.has(target.protocol)) throw new Error("OAuth consent redirect_url has an unsafe scheme");
	if (expectedRedirectUri) {
		const parseExpected = () => {
			try {
				return new URL(expectedRedirectUri);
			} catch (err) {
				throw new Error("OAuth consent challenge redirect_uri is not a valid URL", { cause: err });
			}
		};
		const expected = parseExpected();
		if (!(target.protocol === expected.protocol && target.host === expected.host && target.pathname === expected.pathname)) throw new Error("OAuth consent redirect_url does not match the registered redirect_uri");
	} else if (target.protocol !== "http:" && target.protocol !== "https:") throw new Error("OAuth consent redirect_url has an unsafe scheme");
	globalThis.location.href = target.href;
}
// src/platform/cloud/oauth/OAuthConsentView.vue?vue&type=script&setup=true&lang.ts
var _hoisted_1 = { class: "mx-auto flex min-h-screen max-w-lg flex-col justify-center p-6" };
var _hoisted_2 = {
	key: 0,
	class: "flex flex-col gap-8"
};
var _hoisted_3 = { class: "flex flex-col items-center gap-4 text-center" };
var _hoisted_4 = { class: "flex flex-col items-center gap-2" };
var _hoisted_5 = { class: "m-0 text-2xl/tight font-semibold text-foreground" };
var _hoisted_6 = {
	key: 0,
	class: "m-0 flex items-center gap-1 text-xs wrap-anywhere text-muted-foreground",
	"data-testid": "client-verified"
};
var _hoisted_7 = {
	class: "m-0 text-xs wrap-anywhere text-muted-foreground",
	"data-testid": "client-unverified-notice"
};
var _hoisted_8 = { class: "m-0 text-sm text-muted-foreground" };
var _hoisted_9 = ["aria-label"];
var _hoisted_10 = { class: "flex min-w-0 flex-1 flex-col" };
var _hoisted_11 = {
	key: 0,
	class: "truncate text-sm text-foreground"
};
var _hoisted_12 = { class: "truncate text-xs text-muted-foreground" };
var _hoisted_13 = { class: "flex shrink-0 flex-col items-end" };
var _hoisted_14 = { class: "text-xs text-muted-foreground" };
var _hoisted_15 = { class: "flex flex-col gap-2" };
var _hoisted_16 = { class: "m-0 text-sm font-medium" };
var _hoisted_17 = {
	key: 0,
	class: "rounded-lg bg-ink-400 p-3 text-sm text-muted-foreground"
};
var _hoisted_18 = { class: "flex min-w-0 flex-1 flex-col" };
var _hoisted_19 = { class: "truncate text-sm text-foreground" };
var _hoisted_20 = { class: "text-xs text-muted-foreground" };
var _hoisted_21 = {
	key: 0,
	class: "icon-[lucide--check] text-foreground",
	"aria-hidden": "true"
};
var _hoisted_22 = { class: "flex flex-col gap-3" };
var _hoisted_23 = { class: "m-0 text-sm font-medium" };
var _hoisted_24 = { class: "flex flex-col gap-1.5 rounded-lg bg-ink-400 p-3" };
var _hoisted_25 = { class: "text-xs text-muted-foreground" };
var _hoisted_26 = { class: "m-0 flex scrollbar-custom max-h-72 list-none flex-col gap-1.5 overflow-y-auto p-0" };
var _hoisted_27 = { class: "text-sm" };
var _hoisted_28 = {
	key: 0,
	class: "flex flex-col gap-1.5 rounded-lg bg-ink-400 p-3 text-xs"
};
var _hoisted_29 = { class: "text-muted-foreground" };
var _hoisted_30 = ["title"];
var _hoisted_31 = { class: "flex flex-col gap-2" };
var _hoisted_32 = {
	key: 1,
	class: "flex flex-col gap-4"
};
var _hoisted_33 = {
	role: "alert",
	class: "m-0 rounded-md border border-destructive bg-destructive/10 p-3 text-center text-sm text-destructive"
};
var _hoisted_34 = {
	key: 2,
	class: "m-0 text-center text-sm text-muted-foreground"
};
// src/platform/cloud/oauth/OAuthConsentView.vue
var OAuthConsentView_default = /* @__PURE__ */ defineComponent({
	__name: "OAuthConsentView",
	props: { initialChallenge: {} },
	setup(__props) {
		const { t, te } = useI18n();
		const route = useRoute();
		const { flags } = useFeatureFlags();
		const { userEmail, userPhotoUrl } = useCurrentUser();
		function getDefaultWorkspaceId(source) {
			return source?.workspaces.length === 1 ? source.workspaces[0].id : void 0;
		}
		const challenge = ref(__props.initialChallenge ?? null);
		const selectedWorkspaceId = ref(getDefaultWorkspaceId(__props.initialChallenge));
		const errorMessage = ref("");
		const submitting = ref(null);
		const isSubmitting = computed(() => submitting.value !== null);
		const switchingAccount = ref(false);
		const signInAgainPath = ref();
		const signedInAccount = computed(() => {
			if (!flags.oauthConsentSwitchAccountEnabled) return null;
			const sessionEmail = challenge.value?.user_email;
			if (!sessionEmail) return null;
			return {
				email: sessionEmail,
				displayName: challenge.value?.user_display_name,
				photoUrl: sessionEmail.toLowerCase() === userEmail.value?.toLowerCase() ? userPhotoUrl.value : null
			};
		});
		const resourceName = computed(() => challenge.value?.resource_display_name ?? t("oauth.consent.resourceFallback"));
		const destinationHost = computed(() => redirectHost(challenge.value?.redirect_uri));
		const verified = computed(() => challenge.value && destinationHost.value ? verifiedClient(challenge.value) : void 0);
		const verifiedIconClass = computed(() => {
			const icon = verified.value && verifiedClientIcon(verified.value.platform);
			return cn(icon || "hidden", "shrink-0");
		});
		const selectedWorkspaceIsValid = computed(() => Boolean(selectedWorkspaceId.value && challenge.value?.workspaces.some((workspace) => workspace.id === selectedWorkspaceId.value)));
		function scopeLabel(scope) {
			const key = `oauth.scopes.${scope}.label`;
			return te(key) ? t(key) : scope;
		}
		function workspaceSecondaryLabel(workspace) {
			if (workspace.type === "personal") return t("oauth.workspace.personal");
			return workspace.role === "owner" ? t("oauth.workspace.owner") : t("oauth.workspace.member");
		}
		function requestIdFromRoute() {
			return typeof route.query.oauth_request_id === "string" ? route.query.oauth_request_id : getOAuthRequestId();
		}
		async function loadChallenge() {
			const oauthRequestId = requestIdFromRoute();
			if (!oauthRequestId) {
				errorMessage.value = t("oauth.consent.missingRequest");
				return;
			}
			try {
				const next = await fetchOAuthConsentChallenge(oauthRequestId);
				challenge.value = next;
				selectedWorkspaceId.value = getDefaultWorkspaceId(next);
			} catch (error) {
				if (error instanceof OAuthApiError && error.code === "login_required") {
					errorMessage.value = t("oauth.consent.loginRequired");
					signInAgainPath.value = switchAccountSignInPath(oauthRequestId);
					return;
				}
				errorMessage.value = messageForError(error);
			}
		}
		function signInAgain() {
			if (signInAgainPath.value) window.location.assign(signInAgainPath.value);
		}
		function messageForError(error) {
			if (error instanceof OAuthApiError) {
				if (error.status === 400) return t("oauth.consent.errorExpired");
				if (error.status === 401) return t("oauth.consent.sessionError");
				if (error.status === 403) return forbiddenMessage(error.code);
				if (error.status === 404) return t("oauth.consent.errorUnavailable");
			}
			return t("oauth.consent.genericError");
		}
		function forbiddenMessage(code) {
			return code === "origin_not_allowed" || code === "cross_site_request" ? t("oauth.consent.errorOriginRefused") : t("oauth.consent.errorScopeBroadening");
		}
		async function submit(decision) {
			if (!challenge.value) return;
			if (decision === "allow" && !selectedWorkspaceIsValid.value) return;
			const workspaceId = selectedWorkspaceId.value ?? challenge.value.workspaces[0]?.id;
			if (!workspaceId) {
				errorMessage.value = t("oauth.consent.genericError");
				return;
			}
			errorMessage.value = "";
			submitting.value = decision;
			try {
				await submitOAuthConsentDecision({
					oauthRequestId: challenge.value.oauth_request_id,
					csrfToken: challenge.value.csrf_token,
					decision,
					workspaceId,
					expectedRedirectUri: challenge.value.redirect_uri
				});
				clearOAuthRequestId();
			} catch (error) {
				errorMessage.value = messageForError(error);
			} finally {
				submitting.value = null;
			}
		}
		function switchAccountSignInPath(oauthRequestId) {
			const query = new URLSearchParams({ switchAccount: "true" });
			if (isOAuthRequestId(oauthRequestId)) query.set("oauth_request_id", oauthRequestId);
			return `/cloud/login?${query}`;
		}
		async function switchAccount() {
			if (!challenge.value) return;
			switchingAccount.value = true;
			const signedOut = await useAuthActions().logout({ signInPath: switchAccountSignInPath(challenge.value.oauth_request_id) });
			if (signedOut === false) switchingAccount.value = false;
			else if (signedOut === void 0) window.location.reload();
		}
		onMounted(() => {
			if (!__props.initialChallenge) loadChallenge();
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("main", _hoisted_1, [challenge.value ? (openBlock(), createElementBlock("section", _hoisted_2, [
				createBaseVNode("header", _hoisted_3, [_cache[3] || (_cache[3] = createStaticVNode("<div class=\"flex items-center gap-4\"><div class=\"flex size-14 items-center justify-center rounded-2xl bg-white\"><i class=\"icon-[lucide--app-window] size-8 text-black\" aria-hidden=\"true\" data-testid=\"client-icon\"></i></div><i class=\"icon-[lucide--arrow-left-right] size-6 text-muted-foreground\" aria-hidden=\"true\"></i><div class=\"flex size-14 items-center justify-center rounded-2xl bg-plum-600\"><i class=\"icon-[comfy--comfy-c] size-8 text-white\" aria-hidden=\"true\"></i></div></div>", 1)), createBaseVNode("div", _hoisted_4, [
					createBaseVNode("h1", _hoisted_5, toDisplayString(unref(t)("oauth.consent.title", { client: challenge.value.client_display_name })), 1),
					verified.value ? (openBlock(), createElementBlock("p", _hoisted_6, [createBaseVNode("i", {
						class: normalizeClass(verifiedIconClass.value),
						"aria-hidden": "true",
						"data-testid": "client-verified-icon"
					}, null, 2), createTextVNode(" " + toDisplayString(unref(t)("oauth.consent.verifiedNotice", {
						platform: verified.value.display_name,
						host: destinationHost.value
					})), 1)])) : !unref(isFirstPartyClient)(challenge.value) ? (openBlock(), createElementBlock(Fragment, { key: 1 }, [createVNode(unref(Badge_default), {
						variant: "compact",
						severity: "warning",
						"data-testid": "client-unverified"
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("oauth.consent.unverifiedBadge")), 1)]),
						_: 1
					}), createBaseVNode("p", _hoisted_7, toDisplayString(destinationHost.value ? unref(t)("oauth.consent.unverifiedNotice", { host: destinationHost.value }) : unref(t)("oauth.consent.unverifiedNoticeNoHost")), 1)], 64)) : createCommentVNode("", true),
					createBaseVNode("p", _hoisted_8, toDisplayString(unref(t)("oauth.consent.subtitle", { resource: resourceName.value })), 1)
				])]),
				signedInAccount.value ? (openBlock(), createElementBlock("section", {
					key: 0,
					class: "flex items-center gap-3 rounded-lg bg-ink-400 p-3",
					"aria-label": unref(t)("oauth.consent.signedInAs")
				}, [
					createVNode(unref(UserAvatar_default), {
						label: unref(t)("auth.login.userAvatar"),
						"photo-url": signedInAccount.value.photoUrl,
						class: "shrink-0"
					}, null, 8, ["label", "photo-url"]),
					createBaseVNode("div", _hoisted_10, [signedInAccount.value.displayName ? (openBlock(), createElementBlock("span", _hoisted_11, toDisplayString(signedInAccount.value.displayName), 1)) : createCommentVNode("", true), createBaseVNode("span", _hoisted_12, toDisplayString(signedInAccount.value.email), 1)]),
					createBaseVNode("div", _hoisted_13, [createBaseVNode("span", _hoisted_14, toDisplayString(unref(t)("oauth.consent.notYou")), 1), createVNode(unref(Button_default), {
						variant: "textonly",
						size: "sm",
						loading: switchingAccount.value,
						disabled: isSubmitting.value || switchingAccount.value,
						onClick: switchAccount
					}, {
						default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("oauth.consent.switchAccount")), 1)]),
						_: 1
					}, 8, ["loading", "disabled"])])
				], 8, _hoisted_9)) : createCommentVNode("", true),
				createBaseVNode("section", _hoisted_15, [createBaseVNode("p", _hoisted_16, toDisplayString(unref(t)("oauth.consent.workspaceLabel")), 1), challenge.value.workspaces.length === 0 ? (openBlock(), createElementBlock("div", _hoisted_17, toDisplayString(unref(t)("oauth.consent.noWorkspaces")), 1)) : (openBlock(), createBlock(unref(RadioGroupRoot_default), {
					key: 1,
					modelValue: selectedWorkspaceId.value,
					"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => selectedWorkspaceId.value = $event),
					"aria-label": unref(t)("oauth.consent.workspaceLabel"),
					class: "m-0 flex scrollbar-custom max-h-72 list-none flex-col divide-y divide-white/10 overflow-hidden overflow-y-auto rounded-lg bg-ink-400 p-0"
				}, {
					default: withCtx(() => [(openBlock(true), createElementBlock(Fragment, null, renderList(challenge.value.workspaces, (workspace) => {
						return openBlock(), createBlock(unref(RadioGroupItem_default), {
							key: workspace.id,
							value: workspace.id,
							class: normalizeClass(unref(cn)("flex w-full cursor-pointer items-center gap-3 border-none bg-transparent p-3 text-left transition-colors", "hover:bg-ink-300", "focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset", selectedWorkspaceId.value === workspace.id && "bg-ink-200"))
						}, {
							default: withCtx(() => [
								createVNode(WorkspaceProfilePic_default, {
									class: "size-8 shrink-0 text-sm",
									"workspace-name": workspace.name
								}, null, 8, ["workspace-name"]),
								createBaseVNode("div", _hoisted_18, [createBaseVNode("span", _hoisted_19, toDisplayString(workspace.name), 1), createBaseVNode("span", _hoisted_20, toDisplayString(workspaceSecondaryLabel(workspace)), 1)]),
								selectedWorkspaceId.value === workspace.id ? (openBlock(), createElementBlock("i", _hoisted_21)) : createCommentVNode("", true)
							]),
							_: 2
						}, 1032, ["value", "class"]);
					}), 128))]),
					_: 1
				}, 8, ["modelValue", "aria-label"]))]),
				createBaseVNode("section", _hoisted_22, [
					createBaseVNode("p", _hoisted_23, toDisplayString(unref(t)("oauth.consent.detailsHeader")), 1),
					createBaseVNode("div", _hoisted_24, [createBaseVNode("span", _hoisted_25, toDisplayString(unref(t)("oauth.consent.permissionsHeader")), 1), createBaseVNode("ul", _hoisted_26, [(openBlock(true), createElementBlock(Fragment, null, renderList(challenge.value.scopes, (scope) => {
						return openBlock(), createElementBlock("li", {
							key: scope,
							class: "flex items-center gap-2"
						}, [_cache[4] || (_cache[4] = createBaseVNode("i", {
							class: "icon-[lucide--check] text-brand-yellow",
							"aria-hidden": "true"
						}, null, -1)), createBaseVNode("span", _hoisted_27, toDisplayString(scopeLabel(scope)), 1)]);
					}), 128))])]),
					challenge.value.redirect_uri ? (openBlock(), createElementBlock("div", _hoisted_28, [createBaseVNode("span", _hoisted_29, toDisplayString(unref(t)("oauth.consent.redirectNotice")), 1), createBaseVNode("code", {
						class: "block truncate rounded-md bg-ink-200 px-3 py-2 font-mono text-xs text-foreground",
						title: challenge.value.redirect_uri
					}, toDisplayString(challenge.value.redirect_uri), 9, _hoisted_30)])) : createCommentVNode("", true)
				]),
				withDirectives(createBaseVNode("p", {
					role: "alert",
					class: "m-0 rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive"
				}, toDisplayString(errorMessage.value), 513), [[vShow, errorMessage.value]]),
				createBaseVNode("footer", _hoisted_31, [createVNode(unref(Button_default), {
					variant: "secondary",
					size: "lg",
					class: "w-full bg-ink-500 hover:bg-ink-400",
					loading: submitting.value === "allow",
					disabled: isSubmitting.value || switchingAccount.value || !selectedWorkspaceIsValid.value,
					onClick: _cache[1] || (_cache[1] = ($event) => submit("allow"))
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("oauth.consent.allow")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"]), createVNode(unref(Button_default), {
					variant: "secondary",
					size: "lg",
					class: "w-full bg-ink-600 hover:bg-ink-400",
					loading: submitting.value === "deny",
					disabled: isSubmitting.value || switchingAccount.value,
					onClick: _cache[2] || (_cache[2] = ($event) => submit("deny"))
				}, {
					default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("oauth.consent.deny")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])])
			])) : errorMessage.value ? (openBlock(), createElementBlock("div", _hoisted_32, [createBaseVNode("p", _hoisted_33, toDisplayString(errorMessage.value), 1), signInAgainPath.value ? (openBlock(), createBlock(unref(Button_default), {
				key: 0,
				variant: "secondary",
				size: "lg",
				class: "w-full bg-ink-500 hover:bg-ink-400",
				onClick: signInAgain
			}, {
				default: withCtx(() => [createTextVNode(toDisplayString(unref(t)("oauth.consent.signInAgain")), 1)]),
				_: 1
			})) : createCommentVNode("", true)])) : (openBlock(), createElementBlock("p", _hoisted_34, toDisplayString(unref(t)("oauth.consent.loading")), 1))]);
		};
	}
});
export { OAuthConsentView_default as default };
