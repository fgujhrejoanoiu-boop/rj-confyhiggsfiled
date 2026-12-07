import "./rolldown-runtime-BRpiWFbD.js";
import { Qn as useAsyncState } from "./vendor-reka-ui-CdjMsLQH.js";
import { d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { n as api } from "./api-DTnuz4nY.js";
// src/stores/systemStatsStore.ts
var useSystemStatsStore = defineStore("systemStats", () => {
	const fetchSystemStatsData = async () => {
		try {
			return await api.getSystemStats();
		} catch (err) {
			console.error("Error fetching system stats:", err);
			throw err;
		}
	};
	const { state: systemStats, isLoading, error, isReady: isInitialized, execute: refetchSystemStats } = useAsyncState(fetchSystemStatsData, null, { immediate: true });
	function getFormFactor() {
		if (!systemStats.value?.system.os) return "other";
		const os = systemStats.value.system.os.toLowerCase();
		if (os.includes("windows")) return "git-windows";
		if (os.includes("darwin") || os.includes("mac")) return "git-mac";
		if (os.includes("linux")) return "git-linux";
		return "other";
	}
	return {
		systemStats,
		isLoading,
		error,
		isInitialized,
		refetchSystemStats,
		getFormFactor
	};
});
export { useSystemStatsStore as t };
