import "./rolldown-runtime-BRpiWFbD.js";
import { yr as useMagicKeys } from "./vendor-reka-ui-CdjMsLQH.js";
import { Lt as ref, P as computed, Vt as toRaw, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { t as useToast } from "./toastStore-CzWiSO09.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
import { t as useWorkflowStore } from "./workflowStore-m2IvrHtU.js";
import { t as fromZodError } from "./vendor-zod-D92eNrQO.js";
import { Sr as DEFAULT_THEME_PRESET, _r as resolveTheme, gr as useThemeStore, wr as themePresetSchema, yr as BUILT_IN_THEME_PRESETS } from "./litegraph-CwPlehmj.js";
import { t as downloadBlob } from "./downloadUtil-BdXvGyyC.js";
import { t as useErrorHandling } from "./useErrorHandling-ZZUipK13.js";
import { t as safeLocalStorage } from "./safeStorage-BBAnGJwN.js";
import { n as useApp } from "./appInstance-r1LPhlrK.js";
import { a as uploadFile } from "./utils-CHdDX1sS.js";
import { i as useNodeDefStore } from "./nodeDefStore-Co79OQLa.js";
import { t as applyTheme } from "./applyTheme-Cg-2ymig.js";
import { i as useExtensionDialogService } from "./dialogService-BYfPDCyq.js";
import { t as renderMarkdownToHtml } from "./markdownRendererUtil-DuA3ouSC.js";
import { i as useAuthStore, p as useApiKeyAuthStore } from "./authStore-DmAXxuET.js";
import { t as useCommandStore } from "./commandStore-BYM_Opso.js";
import { t as useExecutionErrorStore } from "./executionErrorStore-Cin7GTL1.js";
import { t as useSidebarTabStore } from "./sidebarTabStore-DtXPd1ib.js";
// src/platform/queue/stores/queueSettingsStore.ts
function isInstantMode(mode) {
	return mode === "instant-idle" || mode === "instant-running";
}
function isInstantRunningMode(mode) {
	return mode === "instant-running";
}
var useQueueSettingsStore = defineStore("queueSettingsStore", { state: () => ({
	mode: "disabled",
	batchCount: 1
}) });
// src/platform/theme/themeService.ts
var latestThemeSwitch = 0;
function availableCustomPresetId(id, presets) {
	let candidate = `${id}-custom`;
	let suffix = 2;
	while (Object.hasOwn(presets, candidate) || Object.hasOwn(BUILT_IN_THEME_PRESETS, candidate)) candidate = `${id}-custom-${suffix++}`;
	return candidate;
}
function persistSplashColors() {
	try {
		const body = getComputedStyle(document.body);
		if (safeLocalStorage.setItem("comfy-splash-bg", body.backgroundColor) !== "ok") return;
		safeLocalStorage.setItem("comfy-splash-fg", body.color);
	} catch {
		return;
	}
}
var useThemeService = () => {
	const themeStore = useThemeStore();
	const settingStore = useSettingStore();
	const nodeDefStore = useNodeDefStore();
	const { toastErrorHandler, wrapWithErrorHandling, wrapWithErrorHandlingAsync } = useErrorHandling();
	async function persistCustomThemePresets() {
		await settingStore.set("Comfy.CustomColorPalettes", themeStore.customPresets);
	}
	async function loadCustomThemePresets() {
		const presets = settingStore.exists("Comfy.CustomColorPalettes") ? settingStore.get("Comfy.CustomColorPalettes") : {};
		const conflicts = Object.keys(presets).filter((id) => Object.hasOwn(BUILT_IN_THEME_PRESETS, id));
		const migrated = { ...presets };
		const previousId = settingStore.exists("Comfy.ColorPalette") ? settingStore.get("Comfy.ColorPalette") : DEFAULT_THEME_PRESET.id;
		let activeId = previousId;
		for (const id of conflicts) {
			const newId = availableCustomPresetId(id, migrated);
			migrated[newId] = {
				...migrated[id],
				id: newId
			};
			delete migrated[id];
			if (activeId === id) activeId = newId;
		}
		themeStore.customPresets = migrated;
		if (!Object.hasOwn(themeStore.presetsLookup, activeId)) activeId = DEFAULT_THEME_PRESET.id;
		if (!conflicts.length && activeId === previousId) return;
		await settingStore.setMany({
			"Comfy.CustomColorPalettes": migrated,
			...activeId !== previousId ? { "Comfy.ColorPalette": activeId } : {}
		});
	}
	async function deleteCustomThemePreset(id) {
		if (!themeStore.deleteCustomPreset(id)) {
			toastErrorHandler(/* @__PURE__ */ new Error(`Palette with id ${id} does not exist`));
			return;
		}
		await persistCustomThemePresets();
	}
	function validateThemePreset(data) {
		const result = themePresetSchema.safeParse(data);
		if (!result.success) {
			toastErrorHandler(fromZodError(result.error));
			return false;
		}
		return true;
	}
	async function addCustomThemePreset(data) {
		if (!validateThemePreset(data)) return;
		if (!themeStore.addCustomPreset(data)) {
			toastErrorHandler(/* @__PURE__ */ new Error(`Palette with id ${data.id} already exists`));
			return;
		}
		await persistCustomThemePresets();
		return data;
	}
	async function setActiveTheme(id) {
		const preset = themeStore.presetsLookup[id];
		if (!preset) {
			toastErrorHandler(/* @__PURE__ */ new Error(`Color palette ${id} not found`));
			return;
		}
		const theme = resolveTheme(preset);
		const root = document.documentElement;
		const themeSwitch = ++latestThemeSwitch;
		root.dataset.paletteSwitching = "";
		try {
			applyTheme(theme, {
				style: root.style,
				canvas: useApp().canvas,
				dataTypes: nodeDefStore.nodeDataTypes,
				backgroundImage: settingStore.get("Comfy.Canvas.BackgroundImage")
			});
			if (theme.stylesheet) root.dataset.theme = theme.stylesheet;
			else delete root.dataset.theme;
			themeStore.activePresetId = id;
		} finally {
			requestAnimationFrame(() => requestAnimationFrame(() => {
				if (themeSwitch !== latestThemeSwitch) return;
				delete root.dataset.paletteSwitching;
				persistSplashColors();
			}));
		}
	}
	function exportThemePreset(id) {
		const preset = themeStore.presetsLookup[id];
		if (!preset) {
			toastErrorHandler(/* @__PURE__ */ new Error(`Color palette ${id} not found`));
			return;
		}
		downloadBlob(preset.id + ".json", new Blob([JSON.stringify(toRaw(preset), null, 2)], { type: "application/json" }));
	}
	async function importThemePreset() {
		const text = await (await uploadFile("application/json")).text();
		return addCustomThemePreset(JSON.parse(text));
	}
	return {
		getActiveTheme: () => themeStore.activeTheme,
		loadCustomThemePresets: wrapWithErrorHandlingAsync(loadCustomThemePresets),
		addCustomThemePreset: wrapWithErrorHandlingAsync(addCustomThemePreset),
		deleteCustomThemePreset: wrapWithErrorHandlingAsync(deleteCustomThemePreset),
		setActiveTheme: wrapWithErrorHandlingAsync(setActiveTheme),
		exportThemePreset: wrapWithErrorHandling(exportThemePreset),
		importThemePreset: wrapWithErrorHandlingAsync(importThemePreset)
	};
};
function useLegacyColorPaletteService() {
	const service = useThemeService();
	return {
		getActiveColorPalette: () => service.getActiveTheme().preset,
		addCustomColorPalette: service.addCustomThemePreset,
		deleteCustomColorPalette: service.deleteCustomThemePreset,
		loadColorPalette: service.setActiveTheme,
		exportColorPalette: service.exportThemePreset,
		importColorPalette: service.importThemePreset
	};
}
// src/stores/workspace/bottomPanelStore.ts
var useBottomPanelStore = defineStore("bottomPanel", () => {
	const panels = ref({
		terminal: {
			tabs: [],
			activeTabId: "",
			visible: false
		},
		shortcuts: {
			tabs: [],
			activeTabId: "",
			visible: false
		}
	});
	const activePanel = ref(null);
	const activePanelState = computed(() => activePanel.value ? panels.value[activePanel.value] : null);
	const activeBottomPanelTab = computed(() => {
		const state = activePanelState.value;
		if (!state) return null;
		return state.tabs.find((tab) => tab.id === state.activeTabId) ?? null;
	});
	const bottomPanelVisible = computed({
		get: () => !!activePanel.value,
		set: (visible) => {
			if (!visible) activePanel.value = null;
		}
	});
	const bottomPanelTabs = computed(() => activePanelState.value?.tabs ?? []);
	const activeBottomPanelTabId = computed({
		get: () => activePanelState.value?.activeTabId ?? "",
		set: (tabId) => {
			const state = activePanelState.value;
			if (state) state.activeTabId = tabId;
		}
	});
	const togglePanel = (panelType) => {
		const panel = panels.value[panelType];
		if (panel.tabs.length === 0) return;
		if (activePanel.value === panelType) activePanel.value = null;
		else {
			activePanel.value = panelType;
			if (!panel.activeTabId && panel.tabs.length > 0) panel.activeTabId = panel.tabs[0].id;
		}
	};
	const toggleBottomPanel = () => {
		if (panels.value.terminal.tabs.length > 0) togglePanel("terminal");
		else togglePanel("shortcuts");
	};
	const setActiveTab = (tabId) => {
		const state = activePanelState.value;
		if (state) state.activeTabId = tabId;
	};
	const toggleBottomPanelTab = (tabId) => {
		for (const [panelType, panel] of Object.entries(panels.value)) if (panel.tabs.find((t) => t.id === tabId)) {
			if (activePanel.value === panelType && panel.activeTabId === tabId) activePanel.value = null;
			else {
				activePanel.value = panelType;
				panel.activeTabId = tabId;
			}
			return;
		}
	};
	const registerBottomPanelTab = (tab) => {
		const targetPanel = tab.targetPanel ?? "terminal";
		const panel = panels.value[targetPanel];
		panel.tabs = [...panel.tabs, tab];
		if (panel.tabs.length === 1) panel.activeTabId = tab.id;
		const tabName = tab.title || tab.titleKey || tab.id;
		useCommandStore().registerCommand({
			id: `Workspace.ToggleBottomPanelTab.${tab.id}`,
			icon: "icon-[lucide--list]",
			label: `Toggle ${tabName} Bottom Panel`,
			category: "view-controls",
			function: () => toggleBottomPanelTab(tab.id),
			source: "System"
		});
	};
	const registerExtensionBottomPanelTabs = (extension) => {
		if (extension.bottomPanelTabs) extension.bottomPanelTabs.forEach(registerBottomPanelTab);
	};
	return {
		panels,
		activePanel,
		togglePanel,
		bottomPanelVisible,
		toggleBottomPanel,
		bottomPanelTabs,
		activeBottomPanelTab,
		activeBottomPanelTabId,
		setActiveTab,
		toggleBottomPanelTab,
		registerBottomPanelTab,
		registerExtensionBottomPanelTabs
	};
});
// src/stores/workspaceStore.ts
var legacySeverityKinds = /* @__PURE__ */ new Map([
	["contrast", "info"],
	["error", "error"],
	["info", "info"],
	["secondary", "info"],
	["success", "success"],
	["warn", "warning"],
	["warning", "warning"]
]);
function workspaceStoreSetup() {
	const spinner = ref(false);
	const { shift: shiftDown } = useMagicKeys();
	/**
	* Whether the workspace is in focus mode.
	* When in focus mode, only the graph editor is visible.
	*/
	const focusMode = ref(false);
	const toastStore = useToast();
	let reportedWarningSeverity = false;
	function reportWarningSeverity() {
		if (reportedWarningSeverity) return;
		reportedWarningSeverity = true;
		reportError(/* @__PURE__ */ new Error("toast.add received severity \"warning\""), {
			surface: "platform",
			errorType: "deprecated_toast_warning_severity",
			level: "warning"
		});
	}
	const toast = {
		add: (message) => {
			const severity = message.severity ?? "info";
			if (severity === "warning") reportWarningSeverity();
			const kind = legacySeverityKinds.get(severity);
			if (!kind) {
				console.error(`toast.add: unsupported severity "${severity}"`);
				return;
			}
			toastStore[kind](message.summary ?? message.detail ?? "", {
				closable: message.closable,
				description: message.summary === void 0 ? void 0 : message.detail,
				duration: message.life || void 0
			});
		},
		addAlert: (message) => toastStore.warning(message),
		dismiss: toastStore.dismiss,
		dismissAll: toastStore.dismissAll,
		error: toastStore.error,
		info: toastStore.info,
		loading: toastStore.loading,
		success: toastStore.success,
		warning: toastStore.warning
	};
	const queueSettings = computed(() => useQueueSettingsStore());
	const command = computed(() => ({
		commands: useCommandStore().commands,
		execute: useCommandStore().execute
	}));
	const sidebarTab = computed(() => useSidebarTabStore());
	const setting = computed(() => ({
		settings: useSettingStore().settingsById,
		get: (key) => useSettingStore().get(key),
		set: (key, value) => useSettingStore().set(key, value)
	}));
	const workflow = computed(() => useWorkflowStore());
	const colorPalette = useLegacyColorPaletteService();
	const dialog = computed(() => useExtensionDialogService());
	const bottomPanel = useBottomPanelStore();
	const authStore = useAuthStore();
	const apiKeyStore = useApiKeyAuthStore();
	const isApiKeyLogin = computed(() => apiKeyStore.isAuthenticated);
	const partialUserStore = { isLoggedIn: computed(() => isApiKeyLogin.value || authStore.isAuthenticated) };
	/**
	* Registers a sidebar tab.
	* @param tab The sidebar tab to register.
	* @deprecated Use `sidebarTab.registerSidebarTab` instead.
	*/
	function registerSidebarTab(tab) {
		sidebarTab.value.registerSidebarTab(tab);
	}
	function registerSidebarTabForExtension(tab, extensionName) {
		sidebarTab.value.registerSidebarTab(tab, void 0, extensionName);
	}
	/**
	* Unregisters a sidebar tab.
	* @param id The id of the sidebar tab to unregister.
	* @deprecated Use `sidebarTab.unregisterSidebarTab` instead.
	*/
	function unregisterSidebarTab(id) {
		sidebarTab.value.unregisterSidebarTab(id);
	}
	/**
	* Gets all registered sidebar tabs.
	* @returns All registered sidebar tabs.
	* @deprecated Use `sidebarTab.sidebarTabs` instead.
	*/
	function getSidebarTabs() {
		return sidebarTab.value.sidebarTabs;
	}
	const executionErrorStore = useExecutionErrorStore();
	return {
		spinner,
		shiftDown,
		focusMode,
		toggleFocusMode: () => {
			focusMode.value = !focusMode.value;
		},
		toast,
		queueSettings,
		command,
		sidebarTab,
		setting,
		workflow,
		colorPalette,
		dialog,
		bottomPanel,
		user: partialUserStore,
		lastNodeErrors: computed(() => executionErrorStore.lastNodeErrors),
		lastExecutionError: computed(() => executionErrorStore.lastExecutionError),
		registerSidebarTab,
		registerSidebarTabForExtension,
		unregisterSidebarTab,
		getSidebarTabs,
		renderMarkdownToHtml
	};
}
var useWorkspaceStore = defineStore("workspace", workspaceStoreSetup);
export { isInstantRunningMode as a, isInstantMode as i, useBottomPanelStore as n, useQueueSettingsStore as o, useThemeService as r, useWorkspaceStore as t };
