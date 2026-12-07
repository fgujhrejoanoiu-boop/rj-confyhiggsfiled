import "./rolldown-runtime-BRpiWFbD.js";
import { Bn as StorageSerializers } from "./vendor-reka-ui-CdjMsLQH.js";
import { Bt as shallowRef, Lt as ref, P as computed, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { t as useSafeLocalStorage } from "./useSafeStorage-CuwDwrON.js";
// src/platform/remoteConfig/remoteConfigStore.ts
var AGENT_GRANT_FALLBACK_MS = 9e5;
function configValueOrDefault(remoteConfig, key, defaultValue) {
	return remoteConfig[key] || defaultValue;
}
/** Runtime configuration served by `/features`, changed only through its actions. */
var useRemoteConfigStore = defineStore("remoteConfig", () => {
	const config = shallowRef({});
	const loadState = ref("unloaded");
	const authenticatedLoadState = ref("unloaded");
	const errorStatus = ref(null);
	const failure = ref(null);
	const agentGrant = ref();
	const agentGrantValidUntil = ref();
	let agentGrantExpiryTimer;
	const cachedBillingControlEnabled = useSafeLocalStorage("billing_control_enabled", void 0, { serializer: StorageSerializers.boolean });
	const cachedV1PaymentRecovery = useSafeLocalStorage("v1_payment_recovery", void 0, { serializer: StorageSerializers.boolean });
	function publishConfig(next) {
		window.__CONFIG__ = next;
		config.value = next;
	}
	function clearAgentGrant() {
		clearTimeout(agentGrantExpiryTimer);
		agentGrantExpiryTimer = void 0;
		agentGrant.value = void 0;
		agentGrantValidUntil.value = void 0;
	}
	function grantAgentForSession(granted) {
		clearTimeout(agentGrantExpiryTimer);
		agentGrant.value = granted;
		const validUntil = Date.now() + AGENT_GRANT_FALLBACK_MS;
		agentGrantValidUntil.value = validUntil;
		agentGrantExpiryTimer = setTimeout(() => {
			if (agentGrantValidUntil.value !== validUntil) return;
			clearAgentGrant();
		}, AGENT_GRANT_FALLBACK_MS);
	}
	function beginAuthenticatedLoad() {
		authenticatedLoadState.value = "loading";
	}
	function abandonAuthenticatedLoad(previous) {
		authenticatedLoadState.value = previous;
	}
	function acceptConfig(next, authenticated) {
		publishConfig(next);
		errorStatus.value = null;
		failure.value = null;
		loadState.value = authenticated ? "authenticated" : "anonymous";
		if (!authenticated) {
			authenticatedLoadState.value = "unloaded";
			clearAgentGrant();
			return;
		}
		authenticatedLoadState.value = "authenticated";
		cachedBillingControlEnabled.value = Boolean(next.billing_control_enabled);
		cachedV1PaymentRecovery.value = Boolean(next.v1_payment_recovery);
		grantAgentForSession(next["agent-in-app-experience"] === true);
	}
	function failLoad(authenticated, reason = null) {
		failure.value = reason;
		const status = reason?.reason === "http" ? reason.status : void 0;
		const identityRejected = authenticated && (status === 401 || status === 403);
		errorStatus.value = identityRejected ? status : null;
		if (identityRejected) {
			publishConfig({});
			clearAgentGrant();
		}
		if (authenticated) authenticatedLoadState.value = "error";
		loadState.value = "error";
	}
	function invalidate() {
		const { comfy_api_base_url, comfy_cloud_base_url, comfy_platform_base_url } = config.value;
		publishConfig({
			...comfy_api_base_url && { comfy_api_base_url },
			...comfy_cloud_base_url && { comfy_cloud_base_url },
			...comfy_platform_base_url && { comfy_platform_base_url }
		});
		errorStatus.value = null;
		failure.value = null;
		loadState.value = "unloaded";
		authenticatedLoadState.value = "unloaded";
		clearAgentGrant();
	}
	return {
		config: computed(() => config.value),
		loadState: computed(() => loadState.value),
		authenticatedLoadState: computed(() => authenticatedLoadState.value),
		isAuthenticatedConfigLoaded: computed(() => authenticatedLoadState.value === "authenticated"),
		errorStatus: computed(() => errorStatus.value),
		failure: computed(() => failure.value),
		agentGrant: computed(() => agentGrant.value),
		agentGrantValidUntil: computed(() => agentGrantValidUntil.value),
		cachedBillingControlEnabled: computed(() => cachedBillingControlEnabled.value),
		cachedV1PaymentRecovery: computed(() => cachedV1PaymentRecovery.value),
		beginAuthenticatedLoad,
		abandonAuthenticatedLoad,
		acceptConfig,
		failLoad,
		invalidate
	};
});
export { useRemoteConfigStore as n, configValueOrDefault as t };
