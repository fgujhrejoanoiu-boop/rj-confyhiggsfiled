import "./rolldown-runtime-BRpiWFbD.js";
import { Bt as shallowRef, Ft as reactive, It as readonly, Lt as ref, P as computed, St as watch, f as getActivePinia } from "./vendor-vue-core-xxWoVcO6.js";
import { n as useRemoteConfigStore, t as configValueOrDefault } from "./remoteConfigStore-ClYoBq9k.js";
import { t as canDesktopHostIssueBillingHandoff } from "./desktopHostSession-CnllDGOS.js";
import { $ as createTimeoutSignal, Q as combineAbortSignals, Z as awaitWithAbort, et as throwIfAborted, n as api, r as getSessionOverride } from "./api-DTnuz4nY.js";
import { At as zGetFeaturesResponse } from "./requestTimeout-GIQqyddr.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { ur as useEventListener } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as delay } from "./delay-B4tJnmgk.js";
import { t as getDevOverride } from "./devFeatureFlagOverride-BdUcDOk3.js";
// src/platform/billing/billingWeb.ts
/**
* The single narrowing boundary for the raw wire value. Anything but the
* exact `billing_web` variant (absent, a typo, a boolean coerced by an
* override) stays on the provider page, so a bad read can never send a
* customer to an origin that is not serving yet.
*/
function normalizeHostedBillingDestination(value) {
	return value === "billing_web" ? "billing_web" : "stripe";
}
function validateBillingWebUrl(value) {
	try {
		const url = new URL(value);
		if (url.username || url.password) return null;
		if (url.protocol === "https:") return url;
	} catch {
		return null;
	}
	return null;
}
/**
* The server-provided origin (`/api/features`' `billing_web_url`, one per
* environment) takes precedence; `VITE_BILLING_WEB_URL` only fills in when
* the server sends nothing, which is how local dev points itself at a
* `pnpm dev:cloud:billing-web` instance.
*
* A server value that fails validation does *not* fall through to the env
* var: the env fallback exists for local dev against a backend that has no
* billing-web origin configured at all, not for a real deployment that sent
* a broken one. Silently substituting a build-time default for a live
* backend's malformed answer would route a real customer to whatever origin
* happens to be baked into that build. Failing closed to the provider page
* is the safer read, and it matches the fail-closed posture the rest of the
* hosted-billing rollout already takes for an unresolved destination.
*/
function getBillingWebUrl() {
	const fromServer = useRemoteConfigStore().config.billing_web_url;
	if (typeof fromServer === "string" && fromServer !== "") return validateBillingWebUrl(fromServer);
	return null;
}
// src/platform/billing/localBillingWebEnabled.ts
var enabled = ref(false);
var cloudBillingNewUx = ref(false);
var cloudAutoTopUpAtCheckout = ref(false);
function localSurface() {
	return window.__comfyDesktop2 !== void 0 ? "desktop" : "local_web";
}
/** Cloud's `local_billing_web` as the local flag store last read it; false until a read succeeds. */
var localBillingWebEnabled = readonly(enabled);
function setLocalBillingWebEnabled(value) {
	enabled.value = value;
}
function setLocalBillingNewUxEnabled(value) {
	cloudBillingNewUx.value = value;
}
function setLocalAutoTopUpAtCheckoutEnabled(value) {
	cloudAutoTopUpAtCheckout.value = value;
}
function opensLocalBillingHandoff() {
	if (!enabled.value) return false;
	return localSurface() === "local_web" || canDesktopHostIssueBillingHandoff();
}
/** Cloud's `billing_new_ux_enabled` for the signed-in local account, counted only while the handoff its Platform and checkout links need is open. */
function showsCloudBillingNewUxOnLocal() {
	return opensLocalBillingHandoff() && cloudBillingNewUx.value;
}
/** Cloud's `billing_auto_top_up_at_checkout_enabled` for the signed-in local account, counted only on local web, whose handoff carries the auto top-up settings. */
function offersAutoTopUpAtLocalCheckout() {
	return localSurface() === "local_web" && opensLocalBillingHandoff() && cloudAutoTopUpAtCheckout.value;
}
// src/config/comfyApi.ts
var STAGING_API_BASE_URL = "https://stagingapi.comfy.org";
var STAGING_CLOUD_BASE_URL = "https://testcloud.comfy.org";
var STAGING_PLATFORM_BASE_URL = "https://stagingplatform.comfy.org";
var BUILD_TIME_API_BASE_URL = STAGING_API_BASE_URL;
var BUILD_TIME_CLOUD_BASE_URL = STAGING_CLOUD_BASE_URL;
var BUILD_TIME_PLATFORM_BASE_URL = STAGING_PLATFORM_BASE_URL;
function resolveBaseUrl(key, defaultValue) {
	const value = configValueOrDefault(useRemoteConfigStore().config, key, defaultValue);
	try {
		const url = new URL(value);
		if (url.protocol !== "https:" || !url.hostname) return defaultValue;
		return url.href.replace(/\/$/, "");
	} catch {
		return defaultValue;
	}
}
function getComfyApiBaseUrl() {
	return resolveBaseUrl("comfy_api_base_url", BUILD_TIME_API_BASE_URL);
}
function getBuildTimeComfyCloudBaseUrl() {
	return BUILD_TIME_CLOUD_BASE_URL;
}
function getComfyCloudBaseUrl() {
	return resolveBaseUrl("comfy_cloud_base_url", BUILD_TIME_CLOUD_BASE_URL);
}
function getComfyPlatformBaseUrl() {
	return resolveBaseUrl("comfy_platform_base_url", BUILD_TIME_PLATFORM_BASE_URL);
}
// src/platform/openOnCloud/localOpenOnCloudRollout.ts
var zOpenOnCloudRollout = zGetFeaturesResponse.pick({
	open_on_cloud_enabled: true,
	open_on_cloud_use_local_agent_enabled: true,
	open_on_cloud_model_upload_enabled: true
});
var rollout = shallowRef();
var UPLOAD_ROLLOUT_REFRESH_MS = 15e3;
var currentSession;
var localOpenOnCloudRollout = readonly(rollout);
function reportRolloutReadFailure(cause, kind, httpStatus) {
	reportError(cause, {
		errorType: [
			"error_loading_open_on_cloud_rollout",
			kind,
			httpStatus
		].filter((part) => part !== void 0).join("_"),
		surface: "platform",
		level: "warning",
		sentryMode: "once_per_page",
		tags: {
			outcome: "degraded",
			failureKind: kind,
			...httpStatus !== void 0 ? { httpStatus } : {}
		}
	});
}
async function parseRolloutResponse(response) {
	try {
		const served = zOpenOnCloudRollout.safeParse(await response.json());
		if (served.success) return {
			ok: true,
			data: served.data
		};
		return {
			ok: false,
			retryable: false,
			cause: served.error,
			kind: "parse"
		};
	} catch (cause) {
		return {
			ok: false,
			retryable: !(cause instanceof SyntaxError),
			cause,
			kind: "parse"
		};
	}
}
async function requestRollout(endpoint, getToken, signal) {
	try {
		const requestSignal = combineAbortSignals([signal, createTimeoutSignal(5e3)]);
		throwIfAborted(requestSignal);
		const token = await (getToken && awaitWithAbort(getToken(), requestSignal));
		throwIfAborted(requestSignal);
		if (getToken && !token) return {
			ok: false,
			retryable: true,
			cause: /* @__PURE__ */ new Error("Cloud rollout credential unavailable"),
			kind: "credential"
		};
		let response;
		try {
			response = await fetch(endpoint, {
				cache: "no-store",
				credentials: "omit",
				headers: token ? { Authorization: `Bearer ${token}` } : void 0,
				redirect: "error",
				signal: requestSignal
			});
		} catch (cause) {
			return {
				ok: false,
				retryable: true,
				cause,
				kind: "network"
			};
		}
		if (!response.ok) return {
			ok: false,
			retryable: response.status === 429 || response.status >= 500,
			cause: /* @__PURE__ */ new Error(`Cloud features HTTP ${response.status}`),
			kind: "http",
			httpStatus: response.status
		};
		return await parseRolloutResponse(response);
	} catch (cause) {
		return {
			ok: false,
			retryable: true,
			cause,
			kind: "unknown"
		};
	}
}
async function requestRolloutWithRetry(endpoint, getToken, signal) {
	let result = await requestRollout(endpoint, getToken, signal);
	for (const delayMs of [1e3, 1e3]) {
		if (result?.ok !== false || !result.retryable) break;
		await delay(delayMs, { signal });
		result = await requestRollout(endpoint, getToken, signal);
	}
	return result;
}
async function fetchRollout(getToken, signal, retry) {
	try {
		const endpoint = new URL("/api/features", getBuildTimeComfyCloudBaseUrl());
		if (endpoint.protocol !== "https:") return;
		return await (retry ? requestRolloutWithRetry : requestRollout)(endpoint, getToken, signal);
	} catch (cause) {
		return {
			ok: false,
			retryable: false,
			cause,
			kind: "unknown"
		};
	}
}
async function readRollout(session, retry) {
	const { getToken, signal } = session;
	const request = ++session.latestRequest;
	const result = await fetchRollout(getToken, signal, retry);
	if (signal.aborted || request !== session.latestRequest) return false;
	if (result?.ok) {
		const enabled = result.data.open_on_cloud_enabled === true;
		session.transferGrantExpiresAt = enabled && result.data.open_on_cloud_model_upload_enabled === true ? Date.now() + UPLOAD_ROLLOUT_REFRESH_MS : void 0;
		rollout.value = result.data;
		return enabled;
	}
	session.transferGrantExpiresAt = void 0;
	if (!result) return false;
	if (!result.retryable) rollout.value = void 0;
	if (retry) session.startupRetryPending = result.retryable;
	reportRolloutReadFailure(result.cause, result.kind, result.httpStatus);
	return false;
}
function bindLocalOpenOnCloudGrant() {
	const session = currentSession;
	const isCurrent = () => session !== void 0 && currentSession === session;
	async function revalidate() {
		if (!session || !isCurrent()) return false;
		session.revalidation ??= readRollout(session, false).finally(() => {
			session.revalidation = void 0;
		});
		return await session.revalidation;
	}
	function hasModelUploadGrant() {
		return isCurrent() && Date.now() < (session?.transferGrantExpiresAt ?? 0);
	}
	return {
		isCurrent,
		revalidate,
		async allowsModelTransfer({ refresh = false } = {}) {
			if (!session || !isCurrent()) return false;
			if (session.revalidation) await session.revalidation;
			else if (refresh || !hasModelUploadGrant()) await revalidate();
			return hasModelUploadGrant();
		}
	};
}
function startLocalOpenOnCloudRollout(getUserId, getToken) {
	const stop = watch(getUserId, (userId, _, onCleanup) => {
		const controller = new AbortController();
		onCleanup(() => controller.abort());
		currentSession = {
			getToken: userId ? getToken : void 0,
			signal: controller.signal,
			latestRequest: 0,
			startupRetryPending: false
		};
		rollout.value = void 0;
		readRollout(currentSession, true);
	}, {
		immediate: true,
		flush: "sync"
	});
	const stopRecovery = useEventListener(window, ["online", "focus"], () => {
		const session = currentSession;
		if (session?.startupRetryPending) {
			session.startupRetryPending = false;
			readRollout(session, true);
		} else if (session?.getToken) bindLocalOpenOnCloudGrant().revalidate();
	});
	return () => {
		stopRecovery();
		stop();
		currentSession = void 0;
		rollout.value = void 0;
	};
}
// src/platform/remoteConfig/serverFeatureFlag.ts
/**
* Known server feature flags (top-level, not extensions)
*/
var ServerFeatureFlag = /* @__PURE__ */ function(ServerFeatureFlag) {
	ServerFeatureFlag["SUPPORTS_PREVIEW_METADATA"] = "supports_preview_metadata";
	ServerFeatureFlag["MAX_UPLOAD_SIZE"] = "max_upload_size";
	ServerFeatureFlag["MANAGER_SUPPORTS_V4"] = "extension.manager.supports_v4";
	ServerFeatureFlag["MODEL_UPLOAD_BUTTON_ENABLED"] = "model_upload_button_enabled";
	ServerFeatureFlag["ASSET_DELETION_ENABLED"] = "asset_deletion_enabled";
	ServerFeatureFlag["PRIVATE_MODELS_ENABLED"] = "private_models_enabled";
	ServerFeatureFlag["ONBOARDING_SURVEY_ENABLED"] = "onboarding_survey_enabled";
	ServerFeatureFlag["SIGNED_OUT_REROUTE_ENABLED"] = "signed_out_reroute_enabled";
	ServerFeatureFlag["PARTNER_NODE_GOVERNANCE_ENABLED"] = "partner_node_governance_enabled";
	ServerFeatureFlag["PARTNER_RUN_GATE_ENABLED"] = "partner_run_gate_enabled";
	ServerFeatureFlag["PARTNER_NODE_TOKEN"] = "partner_node_token";
	ServerFeatureFlag["DEPLOYMENT_START_ENABLED"] = "deployment_start_enabled";
	ServerFeatureFlag["USER_SECRETS_ENABLED"] = "user_secrets_enabled";
	ServerFeatureFlag["NODE_REPLACEMENTS"] = "node_replacements";
	ServerFeatureFlag["OPEN_ON_CLOUD_ENABLED"] = "open_on_cloud_enabled";
	ServerFeatureFlag["OPEN_ON_CLOUD_MODEL_UPLOAD_ENABLED"] = "open_on_cloud_model_upload_enabled";
	ServerFeatureFlag["OPEN_ON_CLOUD_USE_LOCAL_AGENT_ENABLED"] = "open_on_cloud_use_local_agent_enabled";
	ServerFeatureFlag["DEPLOY_TO_CLOUD"] = "deploy_to_cloud";
	ServerFeatureFlag["NODE_LIBRARY_ESSENTIALS_ENABLED"] = "node_library_essentials_enabled";
	ServerFeatureFlag["COMFYHUB_UPLOAD_ENABLED"] = "comfyhub_upload_enabled";
	ServerFeatureFlag["COMFYHUB_PROFILE_GATE_ENABLED"] = "comfyhub_profile_gate_enabled";
	ServerFeatureFlag["DEPLOYMENT_COMPATIBILITY_MARKS_ENABLED"] = "deployment_compatibility_marks_enabled";
	ServerFeatureFlag["LATE_CUSTOM_NODES_ENABLED"] = "late_custom_nodes_enabled";
	ServerFeatureFlag["CUSTOM_DEPLOYMENTS_EDITOR_ENABLED"] = "custom_deployments_editor_enabled";
	ServerFeatureFlag["RUNTIME_LIBRARY_MODELS_ENABLED"] = "runtime_library_models_enabled";
	ServerFeatureFlag["MODEL_UPLOAD_FOLDERS"] = "model_upload_folders";
	ServerFeatureFlag["HOSTED_BILLING_DESTINATION"] = "hosted_billing_destination";
	ServerFeatureFlag["SHOW_SIGNIN_BUTTON"] = "show_signin_button";
	ServerFeatureFlag["SSO_ENABLED"] = "sso_enabled";
	ServerFeatureFlag["WEB_SESSION_LAPSE_RECOVERY_ENABLED"] = "web_session_lapse_recovery_enabled";
	ServerFeatureFlag["LOCAL_WEB_SSO"] = "local_web_sso";
	ServerFeatureFlag["LOCAL_MCP_CONNECT"] = "local_mcp_connect";
	ServerFeatureFlag["BILLING_CONTROL_ENABLED"] = "billing_control_enabled";
	ServerFeatureFlag["MEMBER_CREDIT_LIMITS_ENABLED"] = "member_credit_limits_enabled";
	ServerFeatureFlag["WORKSPACE_BUDGETS_HARD_CAPS_ENABLED"] = "workspace_budgets_hard_caps_enabled";
	ServerFeatureFlag["BILLING_NEW_UX_ENABLED"] = "billing_new_ux_enabled";
	ServerFeatureFlag["BILLING_AUTO_TOP_UP_AT_CHECKOUT_ENABLED"] = "billing_auto_top_up_at_checkout_enabled";
	ServerFeatureFlag["V1_PAYMENT_RECOVERY"] = "v1_payment_recovery";
	ServerFeatureFlag["UNIFIED_BILLING_SETTINGS"] = "unified_billing_settings";
	ServerFeatureFlag["OAUTH_CONSENT_SWITCH_ACCOUNT_ENABLED"] = "oauth_consent_switch_account_enabled";
	ServerFeatureFlag["SIGNUP_TURNSTILE"] = "signup_turnstile";
	ServerFeatureFlag["SUPPORTS_MODEL_TYPE_TAGS"] = "supports_model_type_tags";
	ServerFeatureFlag["AGENT_IN_APP_EXPERIENCE"] = "agent-in-app-experience";
	ServerFeatureFlag["AGENT_CRDT_DEBUG"] = "Comfy.Agent.CrdtDebug";
	ServerFeatureFlag["AGENT"] = "agent";
	return ServerFeatureFlag;
}({});
// src/composables/useFeatureFlags.ts
/**
* Resolves a feature flag value with session override > dev override >
* remoteConfig > serverFeature priority.
*/
function resolveFlag(flagKey, remoteConfigValue, defaultValue) {
	const sessionOverride = getSessionOverride(flagKey);
	if (sessionOverride !== void 0) return sessionOverride;
	const override = /* @__PURE__ */ getDevOverride(flagKey);
	if (override !== void 0) return override;
	return remoteConfigValue ?? api.getServerFeature(flagKey, defaultValue);
}
/**
* A flag that enables a payment flow: same channels as `resolveFlag`, but only
* a literal `true` counts. A malformed wire value (`'true'`, `1`) or a failed
* lookup resolves to false rather than switching a charge onto a new transport.
*
* Needs no auth gate: the server returns a concrete `false` for these keys to
* an unauthenticated caller, so the anonymous window resolves to the legacy
* rail and cannot enable a flow before authenticated config confirms it.
*/
function resolveStrictBooleanFlag(flagKey, remoteConfigValue) {
	try {
		return resolveFlag(flagKey, remoteConfigValue, false) === true;
	} catch {
		return false;
	}
}
/**
* Resolves a per-user, Cloud-only flag that selects backend behavior. Off the
* Cloud build it is always false; during the auth window it falls back to the
* cached session value so anonymous bootstrap config cannot route the user to
* the wrong backend before authenticated config confirms the flag.
*/
function resolveAuthGatedFlag(store, flagKey, remoteConfigValue, cachedValue) {
	const sessionOverride = getSessionOverride(flagKey);
	if (sessionOverride !== void 0) return sessionOverride;
	const override = /* @__PURE__ */ getDevOverride(flagKey);
	if (override !== void 0) return override;
	return false;
}
/**
* Resolves a per-user allowlist flag. Before the first authenticated answer it
* is off; after one, a failed refresh falls back to that answer so a blip
* cannot pull a granted surface out from under the user mid-session. Unlike
* `resolveAuthGatedFlag` the fallback is never read from storage — a persisted
* grant is what let one browser show the surface while another hid it for the
* same account (PM-1707).
*/
function resolveWhitelistFlag(store, flagKey, remoteConfigValue) {
	const sessionOverride = getSessionOverride(flagKey);
	if (sessionOverride !== void 0) return sessionOverride;
	const override = /* @__PURE__ */ getDevOverride(flagKey);
	if (override !== void 0) return override;
	return false;
}
/**
* Composable for reactive access to server-side feature flags
*/
function useFeatureFlags() {
	const ownerStore = getActivePinia() ? useRemoteConfigStore() : void 0;
	const remoteConfigStore = () => ownerStore ?? useRemoteConfigStore();
	const remoteConfig = () => remoteConfigStore().config;
	const hostedBillingDestination = () => normalizeHostedBillingDestination(resolveFlag(ServerFeatureFlag.HOSTED_BILLING_DESTINATION, remoteConfig().hosted_billing_destination, "stripe"));
	const flags = reactive({
		get supportsPreviewMetadata() {
			return api.getServerFeature(ServerFeatureFlag.SUPPORTS_PREVIEW_METADATA);
		},
		get maxUploadSize() {
			return api.getServerFeature(ServerFeatureFlag.MAX_UPLOAD_SIZE);
		},
		get supportsManagerV4() {
			return api.getServerFeature(ServerFeatureFlag.MANAGER_SUPPORTS_V4);
		},
		get modelUploadButtonEnabled() {
			return resolveFlag(ServerFeatureFlag.MODEL_UPLOAD_BUTTON_ENABLED, remoteConfig().model_upload_button_enabled, false);
		},
		get assetDeletionEnabled() {
			return resolveFlag(ServerFeatureFlag.ASSET_DELETION_ENABLED, void 0, false);
		},
		get privateModelsEnabled() {
			return resolveFlag(ServerFeatureFlag.PRIVATE_MODELS_ENABLED, remoteConfig().private_models_enabled, false);
		},
		get onboardingSurveyEnabled() {
			return resolveFlag(ServerFeatureFlag.ONBOARDING_SURVEY_ENABLED, remoteConfig().onboarding_survey_enabled, false);
		},
		get signedOutRerouteEnabled() {
			return resolveFlag(ServerFeatureFlag.SIGNED_OUT_REROUTE_ENABLED, remoteConfig().signed_out_reroute_enabled, false);
		},
		get partnerNodeGovernanceEnabled() {
			return resolveFlag(ServerFeatureFlag.PARTNER_NODE_GOVERNANCE_ENABLED, remoteConfig().partner_node_governance_enabled, false);
		},
		get partnerRunGateEnabled() {
			return resolveFlag(ServerFeatureFlag.PARTNER_RUN_GATE_ENABLED, remoteConfig().partner_run_gate_enabled, true);
		},
		get deploymentStartEnabled() {
			return resolveStrictBooleanFlag(ServerFeatureFlag.DEPLOYMENT_START_ENABLED, remoteConfig().deployment_start_enabled);
		},
		get partnerNodeTokenEnabled() {
			return resolveStrictBooleanFlag(ServerFeatureFlag.PARTNER_NODE_TOKEN, remoteConfig().partner_node_token);
		},
		get userSecretsEnabled() {
			return resolveFlag(ServerFeatureFlag.USER_SECRETS_ENABLED, remoteConfig().user_secrets_enabled, false);
		},
		get nodeReplacementsEnabled() {
			return api.getServerFeature(ServerFeatureFlag.NODE_REPLACEMENTS, false);
		},
		get openOnCloudEnabled() {
			const served = localOpenOnCloudRollout.value?.open_on_cloud_enabled ?? false;
			return resolveStrictBooleanFlag(ServerFeatureFlag.OPEN_ON_CLOUD_ENABLED, served);
		},
		get openOnCloudModelUploadEnabled() {
			return this.openOnCloudEnabled && localOpenOnCloudRollout.value?.open_on_cloud_model_upload_enabled === true;
		},
		get openOnCloudUseLocalAgentEnabled() {
			const served = localOpenOnCloudRollout.value?.open_on_cloud_use_local_agent_enabled ?? false;
			return resolveStrictBooleanFlag(ServerFeatureFlag.OPEN_ON_CLOUD_USE_LOCAL_AGENT_ENABLED, served);
		},
		get deployToCloud() {
			return api.getServerFeature(ServerFeatureFlag.DEPLOY_TO_CLOUD, false);
		},
		get nodeLibraryEssentialsEnabled() {
			return resolveFlag(ServerFeatureFlag.NODE_LIBRARY_ESSENTIALS_ENABLED, remoteConfig().node_library_essentials_enabled, false);
		},
		get comfyHubUploadEnabled() {
			return resolveFlag(ServerFeatureFlag.COMFYHUB_UPLOAD_ENABLED, remoteConfig().comfyhub_upload_enabled, false);
		},
		get comfyHubProfileGateEnabled() {
			return resolveFlag(ServerFeatureFlag.COMFYHUB_PROFILE_GATE_ENABLED, remoteConfig().comfyhub_profile_gate_enabled, false);
		},
		get deploymentCompatibilityMarksEnabled() {
			return resolveFlag(ServerFeatureFlag.DEPLOYMENT_COMPATIBILITY_MARKS_ENABLED, remoteConfig().deployment_compatibility_marks_enabled, false);
		},
		get runtimeLibraryModelsEnabled() {
			return resolveFlag(ServerFeatureFlag.RUNTIME_LIBRARY_MODELS_ENABLED, remoteConfig().runtime_library_models_enabled, false);
		},
		/** The model folders an uploaded model file may go into; empty when uploads are off. */
		get modelUploadFolders() {
			return resolveFlag(ServerFeatureFlag.MODEL_UPLOAD_FOLDERS, remoteConfig().model_upload_folders, []);
		},
		get lateCustomNodesEnabled() {
			return resolveFlag(ServerFeatureFlag.LATE_CUSTOM_NODES_ENABLED, remoteConfig().late_custom_nodes_enabled, false);
		},
		get customDeploymentsEditorEnabled() {
			return resolveStrictBooleanFlag(ServerFeatureFlag.CUSTOM_DEPLOYMENTS_EDITOR_ENABLED, remoteConfig().custom_deployments_editor_enabled);
		},
		get hostedBillingDestination() {
			return hostedBillingDestination();
		},
		get hostedBillingWebEnabled() {
			return hostedBillingDestination() === "billing_web";
		},
		get showSignInButton() {
			return api.getServerFeature(ServerFeatureFlag.SHOW_SIGNIN_BUTTON, void 0);
		},
		get webSessionLapseRecoveryEnabled() {
			return resolveFlag(ServerFeatureFlag.WEB_SESSION_LAPSE_RECOVERY_ENABLED, remoteConfig().web_session_lapse_recovery_enabled, false);
		},
		get ssoEnabled() {
			return false;
		},
		/** Browser sign-in for a local ComfyUI that Desktop does not host. */
		get localWebSsoEnabled() {
			return resolveStrictBooleanFlag(ServerFeatureFlag.LOCAL_WEB_SSO, remoteConfig().local_web_sso);
		},
		/** Comfy MCP connect surface; local installs only, off unless served true. */
		get localMcpConnectEnabled() {
			return resolveStrictBooleanFlag(ServerFeatureFlag.LOCAL_MCP_CONNECT, remoteConfig().local_mcp_connect);
		},
		get billingControlEnabled() {
			return resolveAuthGatedFlag(remoteConfigStore(), ServerFeatureFlag.BILLING_CONTROL_ENABLED, remoteConfig().billing_control_enabled, remoteConfigStore().cachedBillingControlEnabled);
		},
		get memberCreditLimitsEnabled() {
			return resolveStrictBooleanFlag(ServerFeatureFlag.MEMBER_CREDIT_LIMITS_ENABLED, remoteConfig().member_credit_limits_enabled);
		},
		get workspaceBudgetsHardCapsEnabled() {
			return resolveStrictBooleanFlag(ServerFeatureFlag.WORKSPACE_BUDGETS_HARD_CAPS_ENABLED, remoteConfig().workspace_budgets_hard_caps_enabled);
		},
		get billingNewUxEnabled() {
			return resolveStrictBooleanFlag(ServerFeatureFlag.BILLING_NEW_UX_ENABLED, showsCloudBillingNewUxOnLocal() ? true : remoteConfig().billing_new_ux_enabled);
		},
		get billingAutoTopUpAtCheckoutEnabled() {
			return resolveStrictBooleanFlag(ServerFeatureFlag.BILLING_AUTO_TOP_UP_AT_CHECKOUT_ENABLED, remoteConfig().billing_auto_top_up_at_checkout_enabled);
		},
		/** Top-up, subscription and billing reads run on the billing SDK on Cloud. */
		get billingSdkRailEnabled() {
			return false;
		},
		get unifiedBillingSettingsEnabled() {
			return opensLocalBillingHandoff();
		},
		get oauthConsentSwitchAccountEnabled() {
			return resolveFlag(ServerFeatureFlag.OAUTH_CONSENT_SWITCH_ACCOUNT_ENABLED, remoteConfig().oauth_consent_switch_account_enabled, false);
		},
		get v1PaymentRecovery() {
			return resolveAuthGatedFlag(remoteConfigStore(), ServerFeatureFlag.V1_PAYMENT_RECOVERY, remoteConfig().v1_payment_recovery, remoteConfigStore().cachedV1PaymentRecovery);
		},
		get signupTurnstileMode() {
			return resolveFlag(ServerFeatureFlag.SIGNUP_TURNSTILE, remoteConfig().signup_turnstile, "off");
		},
		get supportsModelTypeTags() {
			return resolveFlag(ServerFeatureFlag.SUPPORTS_MODEL_TYPE_TAGS, remoteConfig().supports_model_type_tags, false);
		},
		get assetsEnabled() {
			return resolveFlag("assets", void 0, false);
		},
		get agentCrdtDebugEnabled() {
			return resolveStrictBooleanFlag(ServerFeatureFlag.AGENT_CRDT_DEBUG, remoteConfig()["Comfy.Agent.CrdtDebug"]);
		},
		get agentInAppExperienceEnabled() {
			return resolveWhitelistFlag(remoteConfigStore(), ServerFeatureFlag.AGENT_IN_APP_EXPERIENCE, remoteConfig()["agent-in-app-experience"]);
		}
	});
	const featureFlag = (featurePath, defaultValue) => computed(() => api.getServerFeature(featurePath, defaultValue));
	return {
		flags: readonly(flags),
		featureFlag
	};
}
export { getBillingWebUrl as _, startLocalOpenOnCloudRollout as a, getComfyCloudBaseUrl as c, localSurface as d, offersAutoTopUpAtLocalCheckout as f, setLocalBillingWebEnabled as g, setLocalBillingNewUxEnabled as h, bindLocalOpenOnCloudGrant as i, getComfyPlatformBaseUrl as l, setLocalAutoTopUpAtCheckoutEnabled as m, ServerFeatureFlag as n, getBuildTimeComfyCloudBaseUrl as o, opensLocalBillingHandoff as p, UPLOAD_ROLLOUT_REFRESH_MS as r, getComfyApiBaseUrl as s, useFeatureFlags as t, localBillingWebEnabled as u };
