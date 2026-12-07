import "./rolldown-runtime-BRpiWFbD.js";
import { P as computed } from "./vendor-vue-core-xxWoVcO6.js";
import { Gn as customStorageEventName } from "./vendor-reka-ui-CdjMsLQH.js";
import { t as safeLocalStorage } from "./safeStorage-BBAnGJwN.js";
import { t as useSafeLocalStorage } from "./useSafeStorage-CuwDwrON.js";
// src/platform/surveys/surveyRegistry.ts
/**
* Registry of all feature surveys.
* Add new surveys here when targeting specific features for feedback.
*/
var FEATURE_SURVEYS = {
	"node-search": {
		featureId: "node-search",
		typeformId: "goZLqjKL",
		triggerThreshold: 3,
		delayMs: 5e3
	},
	"queue-progress-overlay": {
		featureId: "queue-progress-overlay",
		typeformId: "HZ5saxry",
		triggerThreshold: 16,
		delayMs: 5e3
	},
	"error-panel": {
		featureId: "error-panel",
		typeformId: "iFp4p4mV",
		triggerThreshold: 3,
		presentation: "inline-cta"
	},
	"example-workflows": {
		featureId: "example-workflows",
		typeformId: "OnKJQYLE",
		triggerThreshold: 3,
		delayMs: 5e3
	}
};
function getSurveyConfig(featureId) {
	return FEATURE_SURVEYS[featureId];
}
function getEnabledSurveys() {
	return Object.values(FEATURE_SURVEYS).filter((config) => config.enabled !== false);
}
/**
* Surveys that should auto-popup via the global controller.
* Inline-CTA surveys are excluded because their feature-site renders them.
*/
function getFloatingSurveys() {
	return getEnabledSurveys().filter((config) => (config.presentation ?? "floating") === "floating");
}
// src/platform/surveys/useFeatureUsageTracker.ts
var STORAGE_KEY = "Comfy.FeatureUsage";
var pendingUsage = /* @__PURE__ */ new Map();
function latestUsage(storedUsage, currentUsage) {
	if (!storedUsage) return currentUsage;
	if (!currentUsage) return storedUsage;
	return storedUsage.useCount >= currentUsage.useCount ? storedUsage : currentUsage;
}
function incrementUsage(usage, now) {
	return {
		useCount: (usage?.useCount ?? 0) + 1,
		firstUsed: usage?.firstUsed ?? now,
		lastUsed: now
	};
}
function applyPendingUsage(usageData) {
	return {
		...usageData,
		...Object.fromEntries([...pendingUsage].map(([featureId, usage]) => [featureId, latestUsage(usageData[featureId], usage)]))
	};
}
function persistUsageData(featureId, currentUsageData, now) {
	try {
		const oldValue = safeLocalStorage.getItem(STORAGE_KEY);
		const mergedUsageData = applyPendingUsage(oldValue ? JSON.parse(oldValue) : {});
		const usageData = {
			...mergedUsageData,
			[featureId]: incrementUsage(latestUsage(mergedUsageData[featureId], currentUsageData[featureId]), now)
		};
		const newValue = JSON.stringify(usageData);
		if (safeLocalStorage.setItem(STORAGE_KEY, newValue) !== "ok") return;
		pendingUsage.clear();
		const storageArea = safeLocalStorage.asStorage();
		const change = {
			key: STORAGE_KEY,
			oldValue,
			newValue,
			storageArea
		};
		window.dispatchEvent(storageArea instanceof Storage ? new StorageEvent("storage", change) : new CustomEvent(customStorageEventName, { detail: change }));
		return usageData;
	} catch {
		return;
	}
}
/**
* Tracks feature usage for survey eligibility.
* Persists to localStorage.
*/
function useFeatureUsageTracker(featureId) {
	const usageData = useSafeLocalStorage(STORAGE_KEY, {});
	const usage = computed(() => usageData.value[featureId]);
	const useCount = computed(() => usage.value?.useCount ?? 0);
	function trackUsage() {
		const now = Date.now();
		const currentUsageData = usageData.value;
		const existing = currentUsageData[featureId];
		const persistedUsageData = persistUsageData(featureId, currentUsageData, now);
		const nextUsageData = persistedUsageData ?? {
			...currentUsageData,
			[featureId]: incrementUsage(latestUsage(pendingUsage.get(featureId), existing), now)
		};
		if (!persistedUsageData) {
			const nextUsage = nextUsageData[featureId];
			if (nextUsage) pendingUsage.set(featureId, nextUsage);
		}
		usageData.value = nextUsageData;
	}
	function reset() {
		delete usageData.value[featureId];
		pendingUsage.delete(featureId);
	}
	return {
		usage,
		useCount,
		trackUsage,
		reset
	};
}
export { getFloatingSurveys as n, getSurveyConfig as r, useFeatureUsageTracker as t };
