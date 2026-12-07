import "./rolldown-runtime-BRpiWFbD.js";
import { t as isEqual } from "./isEqual-7EiYd8jm.js";
import { Bt as shallowRef, Lt as ref, Nt as markRaw, P as computed, d as defineStore } from "./vendor-vue-core-xxWoVcO6.js";
import { t as useSettingStore } from "./settingStore-BaLbTeox.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
// src/platform/extensions/stores/extensionStore.ts
/**
* These extensions are always active, even if they are disabled in the setting.
*/
var ALWAYS_ENABLED_EXTENSIONS = [];
var ALWAYS_DISABLED_EXTENSIONS = [
	"pysssss.Locking",
	"pysssss.SnapToGrid",
	"pysssss.FaviconStatus",
	"KJNodes.browserstatus"
];
function withReadOnlyExtensions(disabledNames) {
	const disabled = new Set(disabledNames);
	for (const name of ALWAYS_DISABLED_EXTENSIONS) disabled.add(name);
	for (const name of ALWAYS_ENABLED_EXTENSIONS) disabled.delete(name);
	return disabled;
}
function reportUnsavedSetting(result, subject, errorType) {
	switch (result.status) {
		case "refused":
		case "indeterminate":
			reportError(/* @__PURE__ */ new Error(`Failed to store ${subject}: ${result.statusCode} ${result.statusText || "Request failed"}`), {
				errorType,
				surface: "platform"
			});
			break;
		case "unconfirmed": reportError(result.cause, {
			errorType,
			surface: "platform"
		});
	}
}
var useExtensionStore = defineStore("extension", () => {
	const extensionByName = ref({});
	const extensions = computed(() => Object.values(extensionByName.value));
	const disabledExtensionNames = ref(/* @__PURE__ */ new Set());
	const extensionPathState = shallowRef({
		paths: [],
		disabledAtBoot: /* @__PURE__ */ new Set()
	});
	const extensionPaths = computed(() => extensionPathState.value.paths);
	const isSavingExtensionPaths = ref(false);
	const isAgentCreatedExtension = (extension) => extension.provenance?.createdBy === "comfy-agent" || /^agent\.[^.]+\./.test(extension.name);
	const agentExtensions = computed(() => extensions.value.filter(isAgentCreatedExtension));
	const isExtensionInstalled = (name) => name in extensionByName.value;
	const isExtensionEnabled = (name) => !disabledExtensionNames.value.has(name);
	const enabledExtensions = computed(() => {
		return extensions.value.filter((ext) => isExtensionEnabled(ext.name));
	});
	function isExtensionReadOnly(name) {
		return ALWAYS_DISABLED_EXTENSIONS.includes(name) || ALWAYS_ENABLED_EXTENSIONS.includes(name);
	}
	function registerExtension(extension) {
		if (!extension.name) throw new Error("Extensions must have a 'name' property.");
		if (extension.name in extensionByName.value) throw new Error(`Extension named '${extension.name}' already registered.`);
		if (disabledExtensionNames.value.has(extension.name)) console.warn(`Extension ${extension.name} is disabled.`);
		extensionByName.value[extension.name] = markRaw(extension);
	}
	const registration = shallowRef({ mode: "immediate" });
	const isHoldingCustomNodes = computed(() => registration.value.mode === "holding");
	const areLateCustomNodesPending = computed(() => registration.value.mode !== "immediate");
	/** From now on the extension service holds new extensions instead of registering them. */
	function holdNewCustomNodes() {
		if (registration.value.mode === "immediate") registration.value = {
			mode: "holding",
			held: []
		};
	}
	function holdCustomNode(extension) {
		const current = registration.value;
		if (current.mode === "holding") registration.value = {
			mode: "holding",
			held: [...current.held, extension]
		};
	}
	function releaseHeldCustomNode(extension) {
		const current = registration.value;
		if (current.mode === "holding") registration.value = {
			mode: "holding",
			held: current.held.filter((held) => held !== extension)
		};
	}
	/** Returns the extensions held so far, in registration order; holding goes on. */
	function takeHeldCustomNodes() {
		const current = registration.value;
		if (current.mode !== "holding") return [];
		registration.value = {
			mode: "holding",
			held: []
		};
		return [...current.held];
	}
	/** Ends holding and returns the extensions still held; they stay pending until `finishLateCustomNodes`. */
	function stopHoldingCustomNodes() {
		const current = registration.value;
		if (current.mode !== "holding") return [];
		registration.value = { mode: "starting" };
		return [...current.held];
	}
	function finishLateCustomNodes() {
		registration.value = { mode: "immediate" };
	}
	const nodeDefHooksOwed = ref(false);
	/** The next node definitions fetched go through every extension's `addCustomNodeDefs` before they register. */
	function oweNodeDefHooks() {
		nodeDefHooksOwed.value = true;
	}
	/** Whether the next node definitions fetched are owed to `addCustomNodeDefs`, without settling the debt. */
	function areNodeDefHooksOwed() {
		return nodeDefHooksOwed.value;
	}
	/** Whether fetched node definitions are owed to `addCustomNodeDefs`; settles the debt. */
	function takeOwedNodeDefHooks() {
		const owed = nodeDefHooksOwed.value;
		nodeDefHooksOwed.value = false;
		return owed;
	}
	function unregisterExtension(name) {
		delete extensionByName.value[name];
	}
	function loadDisabledExtensionNames(names) {
		disabledExtensionNames.value = withReadOnlyExtensions(names);
	}
	const enabledByName = computed(() => {
		const disabled = withReadOnlyExtensions(useSettingStore().get("Comfy.Extension.Disabled"));
		return Object.fromEntries(extensions.value.map((ext) => [ext.name, !disabled.has(ext.name)]));
	});
	const changedExtensions = computed(() => extensions.value.filter((ext) => enabledByName.value[ext.name] !== isExtensionEnabled(ext.name)));
	async function setExtensionsEnabled(names, enabled) {
		const settingStore = useSettingStore();
		const editable = new Set(names.filter((name) => !isExtensionReadOnly(name)));
		const disabled = settingStore.get("Comfy.Extension.Disabled");
		const nextDisabled = enabled ? disabled.filter((name) => !editable.has(name)) : [.../* @__PURE__ */ new Set([...disabled, ...editable])];
		if (isEqual(nextDisabled, disabled)) return "unchanged";
		const result = await settingStore.setWithOutcome("Comfy.Extension.Disabled", nextDisabled);
		reportUnsavedSetting(result, "disabled extension names", "failure_saving_extension_name_setting");
		return result.status;
	}
	function loadExtensionPaths(paths, disabledAtBoot) {
		extensionPathState.value = {
			paths: [...new Set(paths)],
			disabledAtBoot: new Set(disabledAtBoot)
		};
	}
	function isExtensionPathEnabledAtBoot(path) {
		return !extensionPathState.value.disabledAtBoot.has(path);
	}
	function getCurrentDisabledExtensionPaths() {
		return useSettingStore().get("Comfy.Extension.DisabledPacks");
	}
	const enabledByPath = computed(() => {
		const disabled = new Set(getCurrentDisabledExtensionPaths());
		return Object.fromEntries(extensionPaths.value.map((path) => [path, !disabled.has(path)]));
	});
	const changedExtensionPaths = computed(() => extensionPaths.value.filter((path) => enabledByPath.value[path] !== isExtensionPathEnabledAtBoot(path)));
	const hasPendingExtensionChanges = computed(() => changedExtensions.value.length > 0 || changedExtensionPaths.value.length > 0);
	async function setExtensionPathEnabled(path, enabled) {
		if (isSavingExtensionPaths.value) return;
		const previousDisabledPaths = getCurrentDisabledExtensionPaths();
		const nextDisabledPaths = enabled ? previousDisabledPaths.filter((disabledPath) => disabledPath !== path) : [.../* @__PURE__ */ new Set([...previousDisabledPaths, path])];
		isSavingExtensionPaths.value = true;
		try {
			const result = await useSettingStore().setWithOutcome("Comfy.Extension.DisabledPacks", nextDisabledPaths);
			reportUnsavedSetting(result, "disabled extension paths", "failure_saving_extension_path_setting");
			return result.status;
		} finally {
			isSavingExtensionPaths.value = false;
		}
	}
	const coreExtensions = ref(/* @__PURE__ */ new Set());
	const coreExtensionsCaptured = ref(false);
	function markCoreExtensions(extensions) {
		for (const extension of extensions) coreExtensions.value.add(extension);
	}
	function captureCoreExtensions() {
		markCoreExtensions(extensions.value);
		coreExtensionsCaptured.value = true;
	}
	function isCoreExtension(name) {
		return isExtensionInstalled(name) && coreExtensions.value.has(extensionByName.value[name]);
	}
	/** Whether a registered extension's commands, keybindings and UI contributions apply. */
	function contributes(name) {
		if (!coreExtensionsCaptured.value || isCoreExtension(name)) return true;
		return isExtensionEnabled(name);
	}
	const thirdPartyExtensions = computed(() => extensions.value.filter((ext) => !isCoreExtension(ext.name)));
	return {
		extensions,
		agentExtensions,
		enabledExtensions,
		extensionPaths,
		isSavingExtensionPaths,
		isExtensionInstalled,
		isAgentCreatedExtension,
		isExtensionEnabled,
		isExtensionReadOnly,
		registerExtension,
		unregisterExtension,
		isHoldingCustomNodes,
		areLateCustomNodesPending,
		holdNewCustomNodes,
		holdCustomNode,
		releaseHeldCustomNode,
		takeHeldCustomNodes,
		stopHoldingCustomNodes,
		finishLateCustomNodes,
		oweNodeDefHooks,
		areNodeDefHooksOwed,
		takeOwedNodeDefHooks,
		loadDisabledExtensionNames,
		enabledByName,
		changedExtensions,
		setExtensionsEnabled,
		loadExtensionPaths,
		isExtensionPathEnabledAtBoot,
		getCurrentDisabledExtensionPaths,
		enabledByPath,
		changedExtensionPaths,
		hasPendingExtensionChanges,
		setExtensionPathEnabled,
		markCoreExtensions,
		captureCoreExtensions,
		contributes,
		isCoreExtension,
		thirdPartyExtensions,
		hasThirdPartyExtensions: computed(() => thirdPartyExtensions.value.length > 0),
		hasEditableAgentExtensions: computed(() => agentExtensions.value.some((ext) => !isExtensionReadOnly(ext.name)))
	};
});
export { useExtensionStore as t };
