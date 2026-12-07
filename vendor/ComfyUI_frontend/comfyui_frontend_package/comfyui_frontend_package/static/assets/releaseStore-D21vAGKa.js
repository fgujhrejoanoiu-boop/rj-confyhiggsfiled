import "./rolldown-runtime-BRpiWFbD.js";
import { n as useTelemetry } from "./src-lQcnQeYD.js";
import { Xr as until } from "./vendor-reka-ui-CdjMsLQH.js";
import { Lt as ref, P as computed, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { i as require_semver, t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { t as useOnboardingOverlayStore } from "./onboardingOverlayStore-DxpTwYag.js";
import { t as useOnboardingTourStore } from "./onboardingTourStore-v_e2Dubs.js";
import { r as pendingServerFact } from "./currentUserAccess-C16fB32U.js";
import { t as useSystemStatsStore } from "./systemStatsStore-BNWzVqbh.js";
import { A as stringToLocale } from "./formatUtil-CVVfOH6u.js";
import { r as axios } from "./vendor-axios-P5YX29hy.js";
import { s as getComfyApiBaseUrl } from "./useFeatureFlags-C-Rah0yy.js";
import { N as isAbortError } from "./graphTraversalUtil-DQ0GPUCP.js";
// src/platform/updates/common/releaseService.ts
var import_semver = require_semver();
var releaseApiClient = axios.create({ headers: { "Content-Type": "application/json" } });
var useReleaseService = () => {
	const isLoading = ref(false);
	const error = ref(null);
	const handleApiError = (err, context, routeSpecificErrors) => {
		if (!axios.isAxiosError(err)) return err instanceof Error ? `${context}: ${err.message}` : `${context}: Unknown error occurred`;
		const axiosError = err;
		if (axiosError.response) {
			const { status, data } = axiosError.response;
			if (routeSpecificErrors && routeSpecificErrors[status]) return routeSpecificErrors[status];
			switch (status) {
				case 400: return `Bad request: ${data.message || "Invalid input"}`;
				case 401: return "Unauthorized: Authentication required";
				case 403: return `Forbidden: ${data.message || "Access denied"}`;
				case 404: return `Not found: ${data.message || "Resource not found"}`;
				case 500: return `Server error: ${data.message || "Internal server error"}`;
				default: return `${context}: ${data.message || axiosError.message}`;
			}
		}
		return `${context}: ${axiosError.message}`;
	};
	const executeApiRequest = async (apiCall, errorContext, routeSpecificErrors) => {
		isLoading.value = true;
		error.value = null;
		try {
			return (await apiCall()).data;
		} catch (err) {
			if (isAbortError(err)) return null;
			error.value = handleApiError(err, errorContext, routeSpecificErrors);
			return null;
		} finally {
			isLoading.value = false;
		}
	};
	const getReleases = async (params, options = {}) => {
		const { signal, deployEnvironment } = options;
		const endpoint = "/releases";
		return await executeApiRequest(() => releaseApiClient.get(endpoint, {
			baseURL: getComfyApiBaseUrl(),
			params,
			signal,
			headers: deployEnvironment ? { "Comfy-Env": deployEnvironment } : void 0
		}), "Failed to get releases", { 400: "Invalid project or version parameter" });
	};
	return {
		isLoading,
		error,
		getReleases
	};
};
// src/platform/updates/common/releaseStore.ts
var useReleaseStore = defineStore("release", () => {
	const releases = ref([]);
	const isLoading = ref(false);
	const error = ref(null);
	const releaseService = useReleaseService();
	const systemStatsStore = useSystemStatsStore();
	const settingStore = useSettingStore();
	const onboardingTourStore = useOnboardingTourStore();
	const onboardingOverlayStore = useOnboardingOverlayStore();
	const currentVersion = computed(() => systemStatsStore.systemStats?.system.comfyui_version ?? "");
	const locale = computed(() => settingStore.get("Comfy.Locale"));
	const releaseVersion = computed(() => settingStore.get("Comfy.Release.Version"));
	const releaseStatus = computed(() => settingStore.get("Comfy.Release.Status"));
	const releaseTimestamp = computed(() => settingStore.get("Comfy.Release.Timestamp"));
	const showVersionUpdates = computed(() => settingStore.get("Comfy.Notification.ShowVersionUpdates"));
	const recentRelease = computed(() => {
		return releases.value.at(0) ?? null;
	});
	const recentReleases = computed(() => {
		return releases.value.slice(0, 3);
	});
	const THREE_DAYS_MS = 2592e5;
	const compareVersions = (releaseVersion, currentVer) => {
		if ((0, import_semver.valid)(releaseVersion) && (0, import_semver.valid)(currentVer)) return (0, import_semver.compare)(releaseVersion, currentVer);
		return releaseVersion === currentVer ? 0 : 1;
	};
	const isNewVersionAvailable = computed(() => !!recentRelease.value && compareVersions(recentRelease.value.version, currentVersion.value || "0.0.0") > 0);
	const isLatestVersion = computed(() => !!recentRelease.value && compareVersions(recentRelease.value.version, currentVersion.value || "0.0.0") === 0);
	const versionsComparable = computed(() => pendingServerFact("BE-27366", !!recentRelease.value && !!(0, import_semver.valid)(recentRelease.value.version) && !!(0, import_semver.valid)(currentVersion.value)));
	const hasMediumOrHighAttention = computed(() => {
		const attention = recentRelease.value?.attention;
		return attention === "medium" || attention === "high";
	});
	const shouldShowToast = computed(() => {
		return false;
	});
	const shouldShowRedDot = computed(() => {
		if (!versionsComparable.value) return false;
		if (!showVersionUpdates.value) return false;
		if (!isNewVersionAvailable.value) return false;
		const release = recentRelease.value;
		if (!release) return false;
		const { version } = release;
		if (releaseVersion.value === version && releaseStatus.value === "changelog seen") return false;
		if (hasMediumOrHighAttention.value) return true;
		if (releaseVersion.value === version && releaseStatus.value === "skipped" && releaseTimestamp.value && Date.now() - releaseTimestamp.value >= THREE_DAYS_MS) return false;
		return true;
	});
	const shouldShowPopup = computed(() => {
		if (onboardingTourStore.activeTour === "firstRun") return false;
		if (onboardingOverlayStore.active) return false;
		if (!showVersionUpdates.value) return false;
		if (!recentRelease.value) return false;
		if (!versionsComparable.value || !isLatestVersion.value) return false;
		if (releaseVersion.value === recentRelease.value.version && releaseStatus.value === "what's new seen") return false;
		return true;
	});
	const shownSurfaces = /* @__PURE__ */ new Set();
	const resolvedSurfaces = /* @__PURE__ */ new Set();
	function surfaceKey(surface, version) {
		return `${surface}:${version}`;
	}
	function reportSurfaceShown(surface, version) {
		const release = recentRelease.value;
		if (release?.version !== version) return;
		const key = surfaceKey(surface, version);
		if (shownSurfaces.has(key)) return;
		const telemetry = useTelemetry();
		if (!telemetry) return;
		shownSurfaces.add(key);
		telemetry.trackVersionUpdateSurfaceShown({
			surface,
			release_version: version,
			current_version: currentVersion.value,
			attention: release.attention
		});
	}
	function reportSurfaceResolved(surface, version, action) {
		const key = surfaceKey(surface, version);
		if (!shownSurfaces.has(key) || resolvedSurfaces.has(key)) return;
		const telemetry = useTelemetry();
		if (!telemetry) return;
		resolvedSurfaces.add(key);
		telemetry.trackVersionUpdateSurfaceResolved({
			surface,
			release_version: version,
			action
		});
	}
	function handleUpdateClicked(version) {
		if (version !== recentRelease.value?.version) return;
		reportSurfaceResolved("release_toast", version, "update_clicked");
	}
	async function handleSkipRelease(version) {
		if (version !== recentRelease.value?.version || releaseStatus.value === "changelog seen") return;
		await settingStore.setMany({
			"Comfy.Release.Version": version,
			"Comfy.Release.Status": "skipped",
			"Comfy.Release.Timestamp": Date.now()
		});
		reportSurfaceResolved("release_toast", version, "skipped");
	}
	async function handleShowChangelog(version, surface) {
		if (version !== recentRelease.value?.version) return;
		await settingStore.setMany({
			"Comfy.Release.Version": version,
			"Comfy.Release.Status": "changelog seen",
			"Comfy.Release.Timestamp": Date.now()
		});
		reportSurfaceResolved(surface, version, "changelog_opened");
	}
	async function handleWhatsNewSeen(version) {
		if (version !== recentRelease.value?.version) return;
		await settingStore.setMany({
			"Comfy.Release.Version": version,
			"Comfy.Release.Status": "what's new seen",
			"Comfy.Release.Timestamp": Date.now()
		});
		reportSurfaceResolved("whats_new_popup", version, "whats_new_seen");
	}
	async function fetchReleases() {
		if (isLoading.value) return;
		if (!showVersionUpdates.value) return;
		if (systemStatsStore.systemStats?.system.argv?.includes("--disable-api-nodes")) return;
		isLoading.value = true;
		error.value = null;
		try {
			if (!systemStatsStore.systemStats) await until(systemStatsStore.isInitialized);
			const fetchedReleases = await releaseService.getReleases({
				project: "comfyui",
				current_version: currentVersion.value,
				form_factor: systemStatsStore.getFormFactor(),
				locale: stringToLocale(locale.value)
			}, { deployEnvironment: systemStatsStore.systemStats?.system.deploy_environment });
			if (fetchedReleases) releases.value = fetchedReleases;
			else if (releaseService.error.value) error.value = releaseService.error.value;
		} catch (err) {
			error.value = err instanceof Error ? err.message : "Unknown error occurred";
		} finally {
			isLoading.value = false;
		}
	}
	async function initialize() {
		await fetchReleases();
	}
	return {
		releases,
		isLoading,
		error,
		recentRelease,
		recentReleases,
		shouldShowToast,
		shouldShowRedDot,
		shouldShowPopup,
		shouldShowUpdateButton: isNewVersionAvailable,
		reportSurfaceShown,
		handleSkipRelease,
		handleShowChangelog,
		handleWhatsNewSeen,
		handleUpdateClicked,
		fetchReleases,
		initialize
	};
});
export { useReleaseStore as t };
