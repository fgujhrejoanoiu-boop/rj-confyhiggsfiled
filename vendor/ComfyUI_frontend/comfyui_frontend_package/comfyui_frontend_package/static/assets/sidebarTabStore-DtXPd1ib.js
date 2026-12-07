import "./rolldown-runtime-BRpiWFbD.js";
import { Lt as ref, P as computed, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { f as t, p as te } from "./i18n-OvyeX6hR.js";
import { t as useCommandStore } from "./commandStore-BYM_Opso.js";
// src/stores/workspace/sidebarTabStore.ts
var useSidebarTabStore = defineStore("sidebarTab", () => {
	const sidebarTabs = ref([]);
	const sourceExtensionNames = ref({});
	const activeSidebarTabId = ref(null);
	const activeSidebarTab = computed(() => {
		return sidebarTabs.value.find((tab) => tab.id === activeSidebarTabId.value) ?? null;
	});
	const toggleSidebarTab = (tabId) => {
		activeSidebarTabId.value = activeSidebarTabId.value === tabId ? null : tabId;
	};
	let registeringExtensionName;
	/**
	* Attributes tabs registered synchronously inside `run` to `extensionName`,
	* whichever `app` reference the extension registers them through.
	*/
	const attributeRegistrationsTo = (extensionName, run) => {
		const previous = registeringExtensionName;
		registeringExtensionName = extensionName;
		try {
			return run();
		} finally {
			registeringExtensionName = previous;
		}
	};
	const registerSidebarTab = (tab, options, sourceExtensionName) => {
		const source = sourceExtensionName ?? registeringExtensionName;
		if (source) sourceExtensionNames.value[tab.id] = source;
		sidebarTabs.value = options?.prepend ? [tab, ...sidebarTabs.value] : [...sidebarTabs.value, tab];
		const labelFunction = () => {
			return `Toggle ${te(tab.title) ? t(tab.title) : tab.title} Sidebar`;
		};
		const tooltipFunction = tab.tooltip ? te(tab.tooltip) ? () => t(String(tab.tooltip)) : tab.tooltip : void 0;
		const menubarLabelFunction = () => {
			const key = {
				"node-library": "sideToolbar.nodeLibrary",
				"model-library": "sideToolbar.modelLibrary",
				workflows: "sideToolbar.workflows",
				assets: "sideToolbar.assets",
				"job-history": "queue.jobHistory"
			}[tab.id];
			if (key && te(key)) return t(key);
			return tab.title;
		};
		useCommandStore().registerCommand({
			id: `Workspace.ToggleSidebarTab.${tab.id}`,
			icon: typeof tab.icon === "string" ? tab.icon : void 0,
			label: labelFunction,
			menubarLabel: menubarLabelFunction,
			tooltip: tooltipFunction,
			versionAdded: "1.3.9",
			category: "view-controls",
			function: async () => {
				if (await tab.onToggle?.()) return;
				toggleSidebarTab(tab.id);
			},
			active: () => activeSidebarTab.value?.id === tab.id,
			source: "System"
		});
	};
	const unregisterSidebarTab = (id) => {
		const index = sidebarTabs.value.findIndex((tab) => tab.id === id);
		if (index !== -1) {
			const tab = sidebarTabs.value[index];
			if (tab.type === "custom" && tab.destroy) tab.destroy();
			const newSidebarTabs = [...sidebarTabs.value];
			newSidebarTabs.splice(index, 1);
			sidebarTabs.value = newSidebarTabs;
			if (activeSidebarTabId.value === id) activeSidebarTabId.value = null;
			delete sourceExtensionNames.value[id];
		}
	};
	const getSourceExtensionName = (id) => sourceExtensionNames.value[id];
	return {
		sidebarTabs,
		activeSidebarTabId,
		activeSidebarTab,
		toggleSidebarTab,
		attributeRegistrationsTo,
		getSourceExtensionName,
		registerSidebarTab,
		unregisterSidebarTab
	};
});
export { useSidebarTabStore as t };
