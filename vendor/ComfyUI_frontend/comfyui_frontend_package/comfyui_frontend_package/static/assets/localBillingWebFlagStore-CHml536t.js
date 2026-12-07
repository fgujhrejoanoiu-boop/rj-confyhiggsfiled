import "./rolldown-runtime-BRpiWFbD.js";
import { $ as createTimeoutSignal } from "./api-DTnuz4nY.js";
import { Qr as useIntervalFn } from "./vendor-reka-ui-CdjMsLQH.js";
import { P as computed, St as watch, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { S as object, v as literal } from "./vendor-zod-D92eNrQO.js";
import { c as getComfyCloudBaseUrl, d as localSurface, g as setLocalBillingWebEnabled, h as setLocalBillingNewUxEnabled, m as setLocalAutoTopUpAtCheckoutEnabled, u as localBillingWebEnabled } from "./useFeatureFlags-C-Rah0yy.js";
import { o as desktopHostTokenRecoveries, s as desktopHostUser } from "./desktopHostSession-CnllDGOS.js";
import { t as useWorkspaceIdentity } from "./workspaceIdentity-BwPVoJEf.js";
import { i as useAuthStore } from "./authStore-DmAXxuET.js";
import { t as getDevOverride } from "./devFeatureFlagOverride-BdUcDOk3.js";
// src/platform/billing/stores/localBillingWebFlagStore.ts
var REREAD_INTERVAL_MS = 6e5;
var READ_TIMEOUT_MS = 1e4;
var zLocalBillingWeb = object({ local_billing_web: literal(true) });
var zBillingNewUx = object({ billing_new_ux_enabled: literal(true) });
var zAutoTopUpAtCheckout = object({ billing_auto_top_up_at_checkout_enabled: literal(true) });
var ALL_OFF = {
	localBillingWeb: false,
	billingNewUx: false,
	autoTopUpAtCheckout: false
};
async function readServedFlags() {
	try {
		const token = await useAuthStore().getIdToken();
		if (!token) return ALL_OFF;
		const response = await fetch(new URL("/api/features", getComfyCloudBaseUrl()), {
			cache: "no-store",
			headers: {
				Authorization: `Bearer ${token}`,
				"X-Comfy-Surface": localSurface()
			},
			signal: createTimeoutSignal(READ_TIMEOUT_MS)
		});
		if (!response.ok) return ALL_OFF;
		const served = await response.json();
		return {
			localBillingWeb: zLocalBillingWeb.safeParse(served).success,
			billingNewUx: zBillingNewUx.safeParse(served).success,
			autoTopUpAtCheckout: zAutoTopUpAtCheckout.safeParse(served).success
		};
	} catch {
		return ALL_OFF;
	}
}
async function readLocalCloudFlags() {
	const override = /* @__PURE__ */ getDevOverride("local_billing_web");
	if (typeof override === "boolean") return {
		...ALL_OFF,
		localBillingWeb: override
	};
	return readServedFlags();
}
var generation = 0;
var useLocalBillingWebFlagStore = defineStore("localBillingWebFlag", () => {
	function apply(flags) {
		setLocalBillingWebEnabled(flags.localBillingWeb);
		setLocalBillingNewUxEnabled(flags.billingNewUx);
		setLocalAutoTopUpAtCheckoutEnabled(flags.autoTopUpAtCheckout);
	}
	function clear() {
		generation++;
		apply(ALL_OFF);
	}
	async function reread() {
		const current = ++generation;
		const flags = await readLocalCloudFlags();
		if (current === generation) apply(flags);
	}
	{
		const authStore = useAuthStore();
		const workspaceIdentity = useWorkspaceIdentity();
		watch([() => authStore.userId ?? null, () => workspaceIdentity.activeWorkspaceId ?? desktopHostUser.value?.workspaceId ?? null], ([userId]) => {
			clear();
			if (userId) reread();
		}, { immediate: true });
		watch(desktopHostUser, (user, previous) => {
			if (user && user.id === previous?.id && user.workspaceId === previous.workspaceId) reread();
		});
		watch(desktopHostTokenRecoveries, () => {
			if (authStore.userId) reread();
		});
		useIntervalFn(() => {
			if (authStore.userId) reread();
		}, REREAD_INTERVAL_MS);
	}
	return { enabled: computed(() => localBillingWebEnabled.value) };
});
export { useLocalBillingWebFlagStore };
