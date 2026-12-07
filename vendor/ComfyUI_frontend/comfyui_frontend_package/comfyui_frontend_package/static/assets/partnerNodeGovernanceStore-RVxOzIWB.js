import "./rolldown-runtime-BRpiWFbD.js";
import { n as api } from "./api-DTnuz4nY.js";
import { t as useTeamWorkspaceStore } from "./teamWorkspaceStore-CSah9ulw.js";
import { Bt as shallowRef, It as readonly, Lt as ref, P as computed, St as watch, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { S as object, T as string, l as array, u as boolean } from "./vendor-zod-D92eNrQO.js";
import { t as useFeatureFlags } from "./useFeatureFlags-C-Rah0yy.js";
// src/platform/settings/composables/useSettingsHeaderCollapse.ts
/**
* Collapses the workspace header in the settings dialog once a workspace panel
* is scrolled, so the panel's controls can take the header's row alongside the
* close button. Shared module state: the dialog is a singleton, and the panel
* that owns the scroller is not the component that renders the header.
*/
var isHeaderCollapsed = ref(false);
/**
* Separate thresholds because collapsing feeds back into its own input:
* lifting the controls row out of the panel body grows the scroller's viewport
* and shrinks its overflow, which can clamp scrollTop back down. With a single
* threshold that clamp re-expands the header, which restores the overflow, and
* a marginally-scrollable panel flip-flops.
*/
var COLLAPSE_ABOVE_PX = 24;
var EXPAND_BELOW_PX = 4;
function useSettingsHeaderCollapse() {
	function handlePanelScroll(event) {
		const scroller = event.target;
		if (!(scroller instanceof HTMLElement)) return;
		const { scrollTop } = scroller;
		if (!isHeaderCollapsed.value && scrollTop > COLLAPSE_ABOVE_PX) isHeaderCollapsed.value = true;
		else if (isHeaderCollapsed.value && scrollTop < EXPAND_BELOW_PX) isHeaderCollapsed.value = false;
	}
	function resetHeaderCollapse() {
		isHeaderCollapsed.value = false;
	}
	return {
		isHeaderCollapsed: readonly(isHeaderCollapsed),
		handlePanelScroll,
		resetHeaderCollapse
	};
}
// src/platform/workspace/api/partnerNodePolicyApi.ts
var partnerProviderSchema = object({
	provider_id: string(),
	display_name: string(),
	node_categories: array(string())
});
var partnerProviderCatalogResponseSchema = object({ providers: array(partnerProviderSchema) });
var partnerProviderPolicyEntrySchema = object({
	provider_id: string(),
	enabled: boolean()
});
var partnerNodePolicyResponseSchema = object({
	enforcement_enabled: boolean(),
	providers: array(partnerProviderPolicyEntrySchema)
});
var PartnerNodePolicyApiError = class extends Error {
	status;
	constructor(status, message) {
		super(message);
		this.status = status;
		this.name = "PartnerNodePolicyApiError";
	}
};
function normalizePolicy(data) {
	return {
		enforcementEnabled: data.enforcement_enabled,
		providers: data.providers.map(({ provider_id, enabled }) => ({
			providerId: provider_id,
			enabled
		}))
	};
}
function throwResponseError(response) {
	throw new PartnerNodePolicyApiError(response.status, response.statusText);
}
async function getPartnerProviders() {
	const response = await api.fetchApi("/providers", { cache: "no-store" });
	if (!response.ok) throwResponseError(response);
	return partnerProviderCatalogResponseSchema.parse(await response.json()).providers.map(({ provider_id, display_name, node_categories }) => ({
		id: provider_id,
		displayName: display_name,
		nodeCategories: node_categories
	}));
}
async function getPartnerNodePolicy() {
	const response = await api.fetchApi("/workspace/provider-policy", { cache: "no-store" });
	if (response.status === 404) return null;
	if (!response.ok) throwResponseError(response);
	return normalizePolicy(partnerNodePolicyResponseSchema.parse(await response.json()));
}
async function updatePartnerNodePolicy(policy) {
	const response = await api.fetchApi("/workspace/provider-policy", {
		method: "PUT",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			enforcement_enabled: policy.enforcementEnabled,
			providers: policy.providers.map(({ providerId, enabled }) => ({
				provider_id: providerId,
				enabled
			}))
		})
	});
	if (!response.ok) throwResponseError(response);
	return normalizePolicy(partnerNodePolicyResponseSchema.parse(await response.json()));
}
// src/platform/workspace/stores/partnerNodeGovernanceStore.ts
var usePartnerNodeGovernanceStore = defineStore("partnerNodeGovernance", () => {
	const { flags } = useFeatureFlags();
	const workspaceStore = useTeamWorkspaceStore();
	const providers = shallowRef([]);
	const policy = shallowRef(null);
	const status = ref("inactive");
	const error = shallowRef(null);
	const activeSaveIdsByWorkspace = shallowRef(/* @__PURE__ */ new Map());
	let requestVersion = 0;
	let nextSaveId = 0;
	const governedWorkspaceId = computed(() => flags.partnerNodeGovernanceEnabled ? workspaceStore.activeWorkspace?.id ?? null : null);
	const isSaving = computed(() => {
		const workspaceId = governedWorkspaceId.value;
		return workspaceId !== null && activeSaveIdsByWorkspace.value.has(workspaceId);
	});
	function createInitialPolicy() {
		return {
			enforcementEnabled: false,
			providers: providers.value.map(({ id }) => ({
				providerId: id,
				enabled: true
			}))
		};
	}
	function isProviderEnabled(providerId) {
		if (!policy.value) return true;
		return policy.value.providers.find((provider) => provider.providerId === providerId)?.enabled === true;
	}
	async function loadPolicy() {
		const workspaceId = governedWorkspaceId.value;
		const version = ++requestVersion;
		if (!workspaceId) {
			providers.value = [];
			policy.value = null;
			status.value = "inactive";
			error.value = null;
			return;
		}
		providers.value = [];
		policy.value = null;
		status.value = "loading";
		error.value = null;
		const [providersResult, policyResult] = await Promise.allSettled([getPartnerProviders(), getPartnerNodePolicy()]);
		if (version !== requestVersion || governedWorkspaceId.value !== workspaceId) return;
		const loadError = policyResult.status === "rejected" ? policyResult.reason : providersResult.status === "rejected" ? providersResult.reason : null;
		if (loadError === null) {
			const nextPolicy = policyResult.status === "fulfilled" ? policyResult.value : null;
			providers.value = providersResult.status === "fulfilled" ? providersResult.value : [];
			policy.value = nextPolicy;
			status.value = nextPolicy ? "configured" : "unconfigured";
			return;
		}
		const ineligible = loadError instanceof PartnerNodePolicyApiError && loadError.status === 403;
		providers.value = ineligible && providersResult.status === "fulfilled" ? providersResult.value : [];
		policy.value = null;
		error.value = loadError instanceof Error ? loadError : /* @__PURE__ */ new Error("Failed to load partner provider policy");
		status.value = ineligible ? "ineligible" : "error";
	}
	async function savePolicy(nextPolicy) {
		const workspaceId = governedWorkspaceId.value;
		if (!workspaceId) return;
		if (activeSaveIdsByWorkspace.value.has(workspaceId)) {
			console.error("Provider policy save already in progress");
			return;
		}
		const version = ++requestVersion;
		const saveId = ++nextSaveId;
		activeSaveIdsByWorkspace.value = new Map(activeSaveIdsByWorkspace.value).set(workspaceId, saveId);
		try {
			const savedPolicy = await updatePartnerNodePolicy(nextPolicy);
			if (version !== requestVersion || governedWorkspaceId.value !== workspaceId) return;
			policy.value = savedPolicy;
			status.value = "configured";
			error.value = null;
		} catch (saveError) {
			if (version !== requestVersion || governedWorkspaceId.value !== workspaceId) return;
			if (saveError instanceof PartnerNodePolicyApiError && saveError.status === 422) await loadPolicy();
			throw saveError;
		} finally {
			if (activeSaveIdsByWorkspace.value.get(workspaceId) === saveId) {
				const nextActiveSaveIds = new Map(activeSaveIdsByWorkspace.value);
				nextActiveSaveIds.delete(workspaceId);
				activeSaveIdsByWorkspace.value = nextActiveSaveIds;
			}
		}
	}
	async function setProviderEnabled(providerId, enabled) {
		if (!providers.value.some(({ id }) => id === providerId)) return;
		const currentPolicy = policy.value ?? createInitialPolicy();
		const nextProviders = currentPolicy.providers.find((provider) => provider.providerId === providerId) ? currentPolicy.providers.map((provider) => provider.providerId === providerId ? {
			...provider,
			enabled
		} : provider) : [...currentPolicy.providers, {
			providerId,
			enabled
		}];
		await savePolicy({
			...currentPolicy,
			enforcementEnabled: currentPolicy.enforcementEnabled || !enabled,
			providers: nextProviders
		});
	}
	async function setProvidersEnabled(providerIds, enabled) {
		const targetIds = new Set(providerIds);
		if (!providers.value.some(({ id }) => targetIds.has(id))) return;
		const currentPolicy = policy.value ?? createInitialPolicy();
		await savePolicy({
			...currentPolicy,
			enforcementEnabled: currentPolicy.enforcementEnabled || !enabled,
			providers: providers.value.map(({ id }) => targetIds.has(id) ? {
				providerId: id,
				enabled
			} : currentPolicy.providers.find(({ providerId }) => providerId === id) ?? {
				providerId: id,
				enabled: false
			})
		});
	}
	async function setAllProvidersEnabled(enabled) {
		const currentPolicy = policy.value ?? createInitialPolicy();
		await savePolicy({
			...currentPolicy,
			enforcementEnabled: currentPolicy.enforcementEnabled || !enabled,
			providers: providers.value.map(({ id }) => ({
				providerId: id,
				enabled
			}))
		});
	}
	async function setEnforcementEnabled(enabled) {
		await savePolicy({
			...policy.value ?? createInitialPolicy(),
			enforcementEnabled: enabled
		});
	}
	watch(governedWorkspaceId, () => void loadPolicy(), { immediate: true });
	return {
		providers,
		policy,
		status,
		error,
		isSaving,
		governedWorkspaceId,
		isProviderEnabled,
		loadPolicy,
		setProviderEnabled,
		setProvidersEnabled,
		setAllProvidersEnabled,
		setEnforcementEnabled
	};
});
export { useSettingsHeaderCollapse as n, usePartnerNodeGovernanceStore as t };
