const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./useFeatureFlags-D1s3JAwn.js","./useFeatureFlags-C-Rah0yy.js","./rolldown-runtime-BRpiWFbD.js","./vendor-vue-core-xxWoVcO6.js","./remoteConfigStore-ClYoBq9k.js","./vendor-reka-ui-CdjMsLQH.js","./useSafeStorage-CuwDwrON.js","./safeStorage-BBAnGJwN.js","./desktopHostSession-CnllDGOS.js","./vendor-zod-D92eNrQO.js","./api-DTnuz4nY.js","./requestTimeout-GIQqyddr.js","./vendor-axios-P5YX29hy.js","./get-BuKyhOX3.js","./toString-C_t_qRR4.js","./vendor-sentry-CWdnZE7U.js","./src-lQcnQeYD.js","./reportError-CUQVjaiG.js","./errorUtil-BGbSgWl-.js","./workflowSchema-B6huQDkk.js","./toastStore-CzWiSO09.js","./i18n-OvyeX6hR.js","./vendor-i18n-n2l7ieho.js","./preload-helper-DoZtAiAe.js","./formatUtil-CVVfOH6u.js","./commands-BXYA0RaQ.js","./main-CA5XIWnE.js","./nodeDefs-CYW1KujQ.js","./settings-C2cS1pKl.js","./devFeatureFlagOverride-BdUcDOk3.js","./vendor-firebase-fr9S0oI4.js","./firebase-CFq09Dz3.js","./delay-B4tJnmgk.js","./globalThis-DFbHzJPE.js","./refreshRemoteConfig-DY1n2Ysg.js","./refreshRemoteConfig-vMnksu9g.js"])))=>i.map(i=>d[i]);
import "./rolldown-runtime-BRpiWFbD.js";
import { At as zGetFeaturesResponse } from "./requestTimeout-GIQqyddr.js";
import { f as t } from "./i18n-OvyeX6hR.js";
import { A as uuid, S as object, k as url, x as number } from "./vendor-zod-D92eNrQO.js";
import { a as desktopWorkflowUrl, n as DESKTOP_HANDOFF_LIFETIME_MS, p as trustedCloudHandoffOrigin, r as DESKTOP_RELAY_PARAM, u as isLocalOrigin } from "./desktopWorkflowHandoff-CTLEEQb8.js";
import { n as useRemoteConfigStore } from "./remoteConfigStore-ClYoBq9k.js";
import { n as api } from "./api-DTnuz4nY.js";
import { t as __vitePreload } from "./preload-helper-DoZtAiAe.js";
// src/platform/openOnCloud/desktopWorkflowRelay.ts
var zRelayRecord = object({
	destination: url().refine((value) => {
		const url = new URL(value);
		return url.origin === trustedCloudHandoffOrigin() && url.hash.startsWith("#desktop_workflow=");
	}),
	expiresAt: number()
});
async function handleDesktopWorkflowHandoff() {
	return redirectDesktopWorkflowRelay();
}
function transferFile(nonce) {
	return `open-on-cloud/${nonce}.json`;
}
async function stageDesktopWorkflowHandoff(filename, workflow, authorize, workspaceId) {
	const { useFeatureFlags } = await __vitePreload(async () => {
		const { useFeatureFlags } = await import("./useFeatureFlags-D1s3JAwn.js");
		return { useFeatureFlags };
	}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33]), import.meta.url);
	const { flags } = useFeatureFlags();
	const isEnabled = () => flags.openOnCloudEnabled && useRemoteConfigStore().config.open_on_cloud_enabled !== false;
	const origin = trustedCloudHandoffOrigin();
	if (!origin || !isEnabled()) return void 0;
	const nonce = crypto.randomUUID();
	const expiresAt = Date.now() + DESKTOP_HANDOFF_LIFETIME_MS;
	const destination = await desktopWorkflowUrl(nonce, {
		filename,
		workflow,
		expiresAt
	}, workspaceId);
	if (!destination || new URL(destination).origin !== origin || authorize && !await authorize() || trustedCloudHandoffOrigin() !== origin || !isEnabled()) return void 0;
	const file = transferFile(nonce);
	if (!(await api.storeUserData(file, {
		destination,
		expiresAt
	}, {
		stringify: true,
		overwrite: false,
		throwOnError: false
	})).ok) return void 0;
	setTimeout(() => {
		api.deleteUserData(file).catch(() => void 0);
	}, DESKTOP_HANDOFF_LIFETIME_MS);
	const relay = new URL(window.location.href);
	relay.search = "";
	relay.hash = "";
	relay.searchParams.set(DESKTOP_RELAY_PARAM, nonce);
	relay.searchParams.set("user", api.user);
	return relay.href;
}
function relayNonce(url) {
	if (!isLocalOrigin(url.origin)) return void 0;
	return uuid().safeParse(url.searchParams.get(DESKTOP_RELAY_PARAM)).data;
}
async function takeRelayDestination(nonce) {
	const file = transferFile(nonce);
	const response = await api.getUserData(file);
	if (!response.ok) return void 0;
	const record = zRelayRecord.safeParse(await response.json().catch(() => null));
	if (!(await api.deleteUserData(file)).ok || !record.success || record.data.expiresAt <= Date.now()) return void 0;
	return record.data.destination;
}
async function relayWorkflow(url) {
	const nonce = relayNonce(url);
	if (!nonce) return false;
	api.user = url.searchParams.get("user") ?? "";
	const destination = await takeRelayDestination(nonce);
	if (!destination) return false;
	window.location.replace(destination);
	return true;
}
function showRelayFailure(message) {
	const splash = document.getElementById("splash-loader");
	if (splash) {
		splash.textContent = message;
		splash.setAttribute("aria-label", message);
	}
	return true;
}
async function redirectDesktopWorkflowRelay() {
	const url = new URL(window.location.href);
	if (!url.searchParams.has("desktop_workflow")) return false;
	const { refreshRemoteConfig } = await __vitePreload(async () => {
		const { refreshRemoteConfig } = await import("./refreshRemoteConfig-DY1n2Ysg.js");
		return { refreshRemoteConfig };
	}, __vite__mapDeps([34,35,2,32,33,31,4,5,3,6,7,17,18,23]), import.meta.url);
	await refreshRemoteConfig({ useAuth: false }).catch(() => void 0);
	const remoteConfigStore = useRemoteConfigStore();
	const rollout = zGetFeaturesResponse.pick({ open_on_cloud_enabled: true }).safeParse(remoteConfigStore.config);
	const isRelay = !!relayNonce(url);
	if (remoteConfigStore.loadState !== "anonymous" || !rollout.success) return isRelay && showRelayFailure(t("openOnCloud.desktopTransferRetry"));
	if (rollout.data.open_on_cloud_enabled === false || !trustedCloudHandoffOrigin()) return isRelay && showRelayFailure(t("openOnCloud.desktopTransferUnavailable"));
	return await relayWorkflow(url).catch(() => false) || showRelayFailure(t("openOnCloud.desktopTransferFailed"));
}
export { stageDesktopWorkflowHandoff as n, handleDesktopWorkflowHandoff as t };
